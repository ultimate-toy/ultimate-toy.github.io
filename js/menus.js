// ============================================================
//  ULTIMATE TOY - Tous les menus
// ============================================================
(function () {
  const S = () => UT.Save.data;
  const ui = () => document.getElementById('ui');
  const BOT_NAMES = ['Kaz', 'Ziggy', 'Momo', 'Rex', 'Lulu', 'Tito', 'Zara', 'Nox', 'Pico', 'Bobo', 'Jinx', 'Milo', 'Sasha', 'Vex'];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  // texte venu d'un joueur : jamais lu comme du code par la page
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const titre = h => UT.Lettres ? UT.Lettres.titre(h) : h; // lettrage du logo
  function on(e, fn) {
    e.addEventListener('click', ev => { UT.Audio.resume(); fn(ev); });
    return e;
  }
  function clear() { if (Menu.ecoute) { Menu.ecoute = false; if (!UT.App.match) UT.Audio.music('menu'); } ui().innerHTML = ''; Previews.clear(); Menu.back = null; Menu.nav = null; if (UT.MenuFX) UT.MenuFX.onClear(); }
  function launch(cfg) { if (UT.Lobby && UT.Lobby.versus && !cfg.training) UT.Lobby.versus(cfg, () => UT.App.startMatch(cfg)); else UT.App.startMatch(cfg); }
  function walletHTML() {
    return `<div class="cur"><span class="ico-gold"></span>${S().gold}</div><div class="cur"><span class="ico-coin"></span>${S().coins}</div>`;
  }
  function curIco(cur) { return cur === 'coins' ? '<span class="ico-coin"></span>' : '<span class="ico-gold"></span>'; }

  function screen(title, onBack, cls) {
    clear();
    const vitrine = cls === 'shop' || cls === 'casier'; // la boutique et le casier ont leur musique
    if (vitrine !== (UT.Audio.piste === 'boutique')) UT.Audio.music(vitrine ? 'boutique' : 'menu');
    const s = el('div', 'screen ' + (cls || ''));
    const top = el('div', 'topbar');
    if (onBack) {
      top.appendChild(on(el('button', 'back', '◀ Retour'), () => { UT.Audio.play('back'); onBack(); }));
      Menu.back = onBack;
    }
    top.appendChild(titre(el('h1', '', title)));
    top.appendChild(el('div', 'spacer'));
    const w = el('div', 'wallet', walletHTML());
    top.appendChild(w);
    s.appendChild(top);
    const c = el('div', 'content');
    s.appendChild(c);
    ui().appendChild(s);
    return { s, c, top, refresh() { w.innerHTML = walletHTML(); } };
  }

  function toast(msg) {
    const t = document.getElementById('toast');
    t.innerHTML = msg;
    t.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('on'), 2200);
  }

  function modal(title, html, buttons) {
    const bg = el('div', 'modal-bg');
    const m = el('div', 'modal', `<h2>${title}</h2><div>${html}</div>`);
    titre(m.firstChild);
    const row = el('div', 'row');
    (buttons || [{ label: 'OK' }]).forEach(b => {
      row.appendChild(on(el('button', 'btn ' + (b.cls || ''), b.label), () => { bg.remove(); b.fn && b.fn(); }));
    });
    m.appendChild(row);
    bg.appendChild(m);
    ui().appendChild(bg);
    return bg;
  }

  // ---------------- Aperçus des Toys (menus) ----------------
  // illustration fixe du Toy aux couleurs de sa tenue, redessinée seulement si sa taille ou sa tenue change
  const Previews = {
    items: new Set(),
    add(cv, o) { o.cv = cv; this.items.add(o); return o; },
    clear() { this.items.clear(); },
    draw() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const o of this.items) {
        const cv = o.cv;
        if (!cv.isConnected) { this.items.delete(o); continue; }
        const w = cv.clientWidth, h = cv.clientHeight;
        if (!w || !h) continue;
        if (o.cos) { UT.Cosmo.apercu(o); continue; } // emote, podium ou effet KO animé
        const skin = o.skin || UT.Save.skinFor(o.char).id, n = o.pose === 'auto' ? Math.floor((performance.now() - (o.t0 || (o.t0 = performance.now()))) / 6000) % 4 : o.pose || 0;
        const pic = o.buste ? UT.Assets.toyPic(o.char, skin, true) : UT.Assets.posePic(o.char, skin, n);
        if (!pic && o.vu) continue; // la pose suivante se prépare : on garde celle d'avant
        o.vu = !!pic;
        const key = Math.round(w * dpr) + 'x' + Math.round(h * dpr) + skin + (o.facing || 1) + !!pic + n;
        if (o.drawn === key) continue;
        o.drawn = key;
        if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
        const ctx = cv.getContext('2d');
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, cv.width, cv.height);
        if (!pic) continue; // pas encore prête : redessinée dès qu'elle l'est
        if (o.buste) { // vignette de boutique : le Toy en gros plan, de la tête aux cuisses
          const r = pic.height / pic.width, bw = Math.min(cv.width * 1.12, cv.height * 1.5 / r);
          UT.Assets.drawToyPic(ctx, pic, cv.width / 2, cv.height * 0.05 + bw * r, bw * r, 1);
          continue;
        }
        const sc = cv.height / (o.zoom || 200);
        const x = cv.width / 2, y = cv.height * (o.floor || 0.9);
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath(); ctx.ellipse(x, y + 2 * sc, 40 * sc, 9 * sc, 0, 0, Math.PI * 2); ctx.fill();
        UT.Assets.drawToyPic(ctx, pic, x, y + 2 * sc, 150 * sc, o.facing || 1, cv.width * 0.96);
      }
    }
  };
  UT.Previews = Previews;

  function palFor(charId, skinId) {
    const sk = UT.Catalog.skins.find(s => s.id === skinId);
    return Object.assign({}, UT.CHARS[charId].pal, sk ? sk.pal : {});
  }
  function previewCanvas(charId, skinId, anim, cls) {
    const cv = el('canvas', cls || '');
    Previews.add(cv, { char: charId, skin: skinId, pal: palFor(charId, skinId), anim: anim || 'idle' });
    return cv;
  }

  // ---------------- Menu principal ----------------
  const Menu = { back: null, nav: null };

  function showMain() {
    if (UT.Lobby && UT.Lobby.hub) return UT.Lobby.hub();
    clear();
    UT.Audio.music('menu');
    UT.App.menuBg.mode = 'main';
    const s = el('div', 'screen main-menu clear');
    const top = el('div', 'topbar');
    top.appendChild(el('h1', 'logo', 'Ultimate Toy<small>arena brawler</small>'));
    top.appendChild(el('div', 'spacer'));
    top.appendChild(el('div', 'profile', `<span class="lvl">Niv ${UT.Save.level()}</span> ${S().name}`));
    top.appendChild(el('div', 'wallet', walletHTML()));
    s.appendChild(top);
    const daily = S().daily.last !== UT.Save.today();
    const items = [
      ['Jouer', 'Partie rapide', showPlay, true],
      ['Jeu en ligne', 'FFA · 1v1 · 2v2', showOnline],
      ['Partie personnalisée', 'Tes règles', () => showLobby('custom')],
      ['Hors ligne', 'Bots et local', showOffline],
      ['Entraînement', 'Teste tes combos', showTraining],
      ['Tournoi', '8 joueurs', showTournament],
      ['Casier', 'Skins, emotes…', () => showLocker('skins')],
      ['Toy Store', 'Boutique', () => showStore('legends')],
      ['Toys', 'Tous les personnages', showLegends],
      ['Paramètres', 'Son, contrôles', showSettings],
      ['Récompenses', daily ? '🎁 Dispo !' : 'Missions', showRewards],
      ['Amis', S().friends.length + ' amis', showFriends]
    ];
    const list = el('div', 'menu-list');
    items.forEach(([label, sub, fn, big], i) => {
      const b = el('button', 'mbtn' + (big ? ' big' : ''), `<span class="num">${i + 1}</span><span>${label}</span><span class="sub">${sub}</span>`);
      on(b, () => { UT.Audio.play('select'); fn(); });
      b.addEventListener('mouseenter', () => { UT.Audio.play('hover'); setFocus(i); });
      list.appendChild(b);
    });
    s.appendChild(list);
    s.appendChild(el('div', 'side-info', 'ZQSD/flèches : bouger · J : attaque · K : spé · Espace : saut<br>v1.0 — Ultimate Toy'));
    ui().appendChild(s);
    const btns = [...list.children];
    let focus = -1;
    function setFocus(i) { focus = i; btns.forEach((b, k) => b.classList.toggle('focus', k === i)); }
    Menu.nav = code => {
      if (code === 'ArrowDown' || code === 'KeyS') { setFocus((focus + 1) % btns.length); UT.Audio.play('hover'); }
      else if (code === 'ArrowUp' || code === 'KeyW') { setFocus((focus - 1 + btns.length) % btns.length); UT.Audio.play('hover'); }
      else if ((code === 'Enter' || code === 'Space' || code === 'KeyJ') && focus >= 0) btns[focus].click();
    };
    Menu.nav.full = true;
    Menu.nav.focus = () => { if (focus < 0) setFocus(0); };
  }

  // ---------------- Sélection du Toy ----------------
  function charSelect(o) {
    UT.App.menuBg.mode = 'dim';
    const sc = screen(o.title || 'Choisis ton Toy', o.onBack);
    sc.c.style.display = 'flex'; sc.c.style.flexDirection = 'column';
    let cur = o.initial || S().lastChar;
    if (!UT.Save.owns('legends', cur)) cur = UT.Save.mainToy();
    const wrap = el('div', 'cs');
    const list = el('div', 'cs-list');
    const detail = el('div', 'cs-detail');
    wrap.appendChild(list); wrap.appendChild(detail);
    sc.c.appendChild(wrap);

    function renderList() {
      list.innerHTML = '';
      for (const id of UT.CHAR_ORDER) {
        const c = UT.CHARS[id];
        const owned = UT.Save.owns('legends', id);
        // « focus » : le cadre de sélection (clavier / manette) se place sur le Toy choisi
        const card = el('div', 'card cs-item' + (id === cur ? ' sel focus' : '') + (owned ? '' : ' locked'));
        card.dataset.ok = owned ? (o.btnLabel || 'Combattre').replace(/ !$/, '') : UT.Save.bientot(id) ? 'Bientôt' : 'Débloquer'; // A / ✕ sur la liste = ce bouton
        card.appendChild(UT.Assets.portraitCanvas(id, 60));
        const tx = el('div', '', `<h3>${c.name}</h3><p>${owned ? c.title : '🔒 ' + prixToy(id)}</p>`);
        card.appendChild(tx);
        on(card, () => { cur = id; UT.Audio.play('select'); renderList(); renderDetail(); });
        list.appendChild(card);
      }
    }
    function renderDetail() {
      detail.innerHTML = '';
      const c = UT.CHARS[cur];
      const owned = UT.Save.owns('legends', cur);
      const skin = UT.Save.skinFor(cur);
      const stg = el('div', 'cs-stage');
      stageArt(stg, cur, skin.id);
      stg.appendChild(el('div', 'name', c.name));
      stg.appendChild(el('div', 'title2', c.title));
      detail.appendChild(stg);
      const info = el('div', 'cs-info');
      info.appendChild(el('div', 'panel', statsHTML(c)));
      info.appendChild(el('div', 'panel movelist', `<h4>Attaques spé</h4>
        ${UT.nomPouvoir(c)}${c.id === 'nasta' ? '<b>Attaque maintenue :</b> Brique de Lait <small class="tech">il boit, sa jauge de Toy Mouv monte</small><br>' : ''}${c.lourd ? `<b>Coup lourd :</b> ${c.lourd} <small class="tech">${c.id === 'nasta' ? 'une direction + attaque maintenue' : 'garde attaque appuyé, puis lâche'}</small><br>` : ''}<b>Spé neutre :</b> ${UT.nomSpe(c, 'nspec')}<br><b>Spé côté :</b> ${UT.nomSpe(c, 'sspec')}<br>
        <b>Spé haut :</b> ${UT.nomSpe(c, 'uspec')}<br><b>Spé bas :</b> ${UT.nomSpe(c, 'dspec')}${mouvLine(cur)}`));
      const sk = el('div', 'panel', '<h4>Skin</h4>');
      const chips = el('div', 'skins');
      for (const s of UT.Catalog.skins.filter(s => s.char === cur)) {
        const own = UT.Save.owns('skins', s.id);
        const chip = el('span', 'chip' + (s.id === skin.id ? ' sel' : '') + (own ? '' : ' lock'), (own ? '' : '🔒 ') + s.name);
        if (own && s.story) on(chip, () => toast(PASPRETE));
        else if (own) on(chip, () => { S().equip.skin[cur] = s.id; UT.Save.save(); renderDetail(); });
        else on(chip, () => toast(s.story ? 'Cette tenue se gagne dans le mode Histoire' : 'Achète ce skin dans le Toy Store'));
        chips.appendChild(chip);
      }
      sk.appendChild(chips);
      info.appendChild(sk);
      if (owned) {
        const go = on(el('button', 'btn huge', o.btnLabel || 'Combattre !'), () => {
          UT.Audio.play('select');
          S().lastChar = cur; UT.Save.save();
          o.onPick(cur, UT.Save.skinFor(cur).id);
        });
        go.dataset.launch = '1'; // Start (manette) appuie dessus de partout
        info.appendChild(go);
      } else if (UT.Save.bientot(cur)) info.appendChild(el('div', 'notice', 'Ce Toy arrive bientôt.'));
      else {
        const L = UT.Catalog.legends[cur], price = UT.Save.toyPrice(cur);
        const buy = on(el('button', 'btn huge', `Débloquer ${price} ${L.cur === 'coins' ? 'Toy Coins' : 'or'}`), () => {
          buyItem('legends', cur, price, L.cur, c.name, () => { sc.refresh(); renderList(); renderDetail(); });
        });
        buy.dataset.nolaunch = '1'; // jamais d'achat avec Start
        info.appendChild(buy);
      }
      detail.appendChild(info);
    }
    renderList(); renderDetail();
    Menu.nav = code => {
      const ids = UT.CHAR_ORDER;
      let i = ids.indexOf(cur);
      if (code === 'ArrowDown' || code === 'KeyS') i = (i + 1) % ids.length;
      else if (code === 'ArrowUp' || code === 'KeyW') i = (i - 1 + ids.length) % ids.length;
      else if (code === 'Enter') { const b = detail.querySelector('.btn.huge'); if (b) b.click(); return; }
      else return;
      cur = ids[i]; UT.Audio.play('hover'); renderList(); renderDetail();
      const sel = list.querySelector('.sel'); if (sel) sel.scrollIntoView({ block: 'nearest' });
    };
    Menu.nav.full = true; // manette : ↑ ↓ change de Toy, A lance le combat
  }

  // « 4000 or », « 300 Toy Coins » ou « Bientôt »
  const prixToy = id => { const p = UT.Save.toyPrice(id); return p < 0 ? 'Bientôt' : p + (UT.Catalog.legends[id].cur === 'coins' ? ' Toy Coins' : ' or'); };
  function buyItem(kind, id, price, cur, name, done) {
    if (UT.Save.owns(kind, id)) { done && done(); return; }
    const curName = cur === 'coins' ? 'Toy Coins' : 'or';
    if (kind === 'legends') {
      price = UT.Save.toyPrice(id);
      if (price < 0) return;
    }
    if (!UT.Save.canAfford(price, cur)) {
      modal('Pas assez !', `Il te faut <b>${price} ${curName}</b> pour <b>${name}</b>.<br>Joue des combats, fais tes missions et récupère tes récompenses quotidiennes.`);
      UT.Audio.play('back');
      return;
    }
    modal('Acheter ?', `<b>${name}</b><br>pour <b>${price} ${curName}</b>`, [
      { label: 'Annuler', cls: 'ghost' },
      { label: 'Acheter', fn: () => { if (UT.Save.buy(kind, id, price, cur)) { UT.Audio.play('coin'); toast('✔ ' + name + ' débloqué !'); done && done(); } } }
    ]);
  }

  // ---------------- Construction d'un combat ----------------
  function humanPlayer(charId, skinId, extra) {
    return Object.assign({ kind: 'human', ctrlType: 'p1', char: charId, skin: skinId, name: S().name, emote: S().equip.emote, ko: S().equip.ko, team: 0, tag: 'J1' }, extra || {});
  }
  function botPlayer(level, extra) {
    const ch = pick(UT.CHAR_ORDER);
    const skins = UT.Catalog.skins.filter(s => s.char === ch && !s.story);
    return Object.assign({ kind: 'bot', level, char: ch, skin: pick(skins).id, name: pick(BOT_NAMES), emote: pick(UT.Catalog.emotes).id, ko: pick(UT.Catalog.koEffects).id, team: 1 }, extra || {});
  }
  function uniqueNames(players) {
    const used = new Set();
    for (const p of players) {
      if (p.kind !== 'bot') { used.add(p.name); continue; }
      let n = p.name, k = 0;
      while (used.has(n)) n = BOT_NAMES[(BOT_NAMES.indexOf(p.name) + (++k)) % BOT_NAMES.length];
      p.name = n; used.add(n);
    }
    return players;
  }

  // ---------------- 1. Jouer (partie rapide) ----------------
  function showPlay() {
    charSelect({
      title: 'Jouer — Partie rapide', onBack: showMain,
      onPick(ch, sk) {
        pickStage({
          current: S().lastStage || 'random', musique: true,
          onPick(k, raw) {
            S().lastStage = raw; UT.Save.save();
            launch({
              mode: 'ffa', stocks: 3, time: 0, stage: k, kind: 'play', rewardMul: 1,
              players: uniqueNames([humanPlayer(ch, sk), botPlayer(2), botPlayer(2), botPlayer(1)])
            });
          }
        });
      }
    });
  }

  // ---------------- 2. Jeu en ligne ----------------
  function showOnline() {
    if (UT.Lobby && UT.Lobby.online) return UT.Lobby.online();
    UT.App.menuBg.mode = 'dim';
    const sc = screen('Jeu en ligne', showMain);
    sc.c.appendChild(el('div', 'notice', '🌐 <b>Mode en ligne :</b> les serveurs ne sont pas encore branchés. En attendant, tu affrontes des bots qui jouent comme des joueurs. Les récompenses sont boostées (x1,5).'));
    const g = el('div', 'grid');
    const modes = [
      ['ffa', '⚔️', 'Free For All', 'Chacun contre tous, 4 joueurs.'],
      ['1v1', '🥊', '1v1', 'Duel contre un joueur.'],
      ['2v2', '🤝', '2v2', 'Jouer en équipe avec un coéquipier.'],
      ['exp', '🧪', 'Expérimental', 'Combats avec des règles expérimentales : gravité basse, dégâts boostés, vitesse +.']
    ];
    for (const [id, icon, name, desc] of modes) {
      const c = el('div', 'card mode-card', `<div class="icon">${icon}</div><h3>${name}</h3><p>${desc}</p>`);
      on(c, () => { UT.Audio.play('select'); onlinePick(id); });
      g.appendChild(c);
    }
    sc.c.appendChild(g);
  }
  function onlinePick(mode) {
    charSelect({
      title: 'En ligne — Choisis ton Toy', onBack: showOnline,
      onPick(ch, sk) {
        const bg = modal('Recherche…', '<div class="spinner"></div><div class="searching">Recherche de joueurs</div>', [{ label: 'Annuler', cls: 'ghost', fn: () => clearTimeout(tm) }]);
        const tm = setTimeout(() => {
          bg.remove();
          let players, cfg = { mode: 'ffa', stocks: 3, time: 0, stage: pick(UT.STAGE_ORDER), kind: 'online', rewardMul: 1.5 };
          if (mode === 'ffa') players = [humanPlayer(ch, sk), botPlayer(2), botPlayer(3), botPlayer(2)];
          else if (mode === '1v1') players = [humanPlayer(ch, sk), botPlayer(3)];
          else if (mode === '2v2') { cfg.mode = 'teams'; players = [humanPlayer(ch, sk, { team: 0 }), botPlayer(3, { team: 0 }), botPlayer(2, { team: 1 }), botPlayer(3, { team: 1 })]; }
          else { cfg.experimental = true; players = [humanPlayer(ch, sk), botPlayer(2), botPlayer(3), botPlayer(2)]; }
          cfg.players = uniqueNames(players);
          launch(cfg);
        }, 1200 + Math.random() * 1500);
      }
    });
  }

  // ---------------- 3/4. Partie personnalisée / Hors ligne (lobby) ----------------
  const SLOT_TYPES = [
    ['p1', 'Joueur 1 (clavier ZQSD / tactile / manette 1)'],
    ['kb2', 'Joueur 2 (clavier flèches)'],
    ['pad1', 'Joueur (manette 2)'], ['pad2', 'Joueur (manette 3)'], ['pad3', 'Joueur (manette 4)'],
    ['bot1', 'Bot facile'], ['bot2', 'Bot moyen'], ['bot3', 'Bot difficile'], ['bot4', 'Bot expert'], ['bot5', 'Bot légende'],
    ['off', 'Fermé']
  ];
  function showOffline() {
    if (UT.Lobby && UT.Lobby.offline) return UT.Lobby.offline(); // un seul écran « Hors ligne »
    UT.App.menuBg.mode = 'dim';
    const sc = screen('Hors ligne', showMain);
    const g = el('div', 'grid');
    const modes = [
      ['bots', '🤖', 'Contre les bots', 'Toi contre 1 à 3 bots, du facile à l\'expert.'],
      ['local', '🎮', 'Multijoueur local', '2 à 4 joueurs sur le même écran (clavier + manettes).'],
      ['local2v2', '🤝', '2v2 local', 'Toi + un ami contre 2 bots, ou en équipes.']
    ];
    for (const [id, icon, name, desc] of modes) {
      const c = el('div', 'card mode-card', `<div class="icon">${icon}</div><h3>${name}</h3><p>${desc}</p>`);
      on(c, () => { UT.Audio.play('select'); showLobby(id); });
      g.appendChild(c);
    }
    sc.c.appendChild(g);
    sc.c.appendChild(el('div', 'notice', '🎮 <b>Joueur 2 au clavier :</b> flèches pour bouger, <kbd>,</kbd> attaque, <kbd>;</kbd> spé, <kbd>Entrée</kbd> saut, <kbd>:</kbd> esquive, <kbd>Maj droite</kbd> garde (ou le pavé numérique). Les manettes sont détectées automatiquement.'));
  }

  function showLobby(preset) {
    if (UT.Lobby && UT.Lobby.salon) return UT.Lobby.salon({ preset });
    UT.App.menuBg.mode = 'dim';
    const titles = { custom: 'Partie personnalisée', bots: 'Contre les bots', local: 'Multijoueur local', local2v2: '2v2 local' };
    const back = preset === 'custom' ? showMain : showOffline;
    const sc = screen(titles[preset] || 'Partie', back);
    const myChar = S().lastChar;
    const st = UT.App.lobbyState && UT.App.lobbyState.preset === preset ? UT.App.lobbyState : {
      preset, mode: preset === 'local2v2' ? 'teams' : 'ffa', stocks: 3, time: 0, stage: 'random', exp: false,
      slots: preset === 'local' ? [{ t: 'p1', c: myChar, team: 0 }, { t: 'kb2', c: 'nasta', team: 1 }, { t: 'off', c: 'random', team: 0 }, { t: 'off', c: 'random', team: 1 }]
        : preset === 'local2v2' ? [{ t: 'p1', c: myChar, team: 0 }, { t: 'kb2', c: 'nasta', team: 0 }, { t: 'bot2', c: 'random', team: 1 }, { t: 'bot2', c: 'random', team: 1 }]
          : preset === 'bots' ? [{ t: 'p1', c: myChar, team: 0 }, { t: 'bot2', c: 'random', team: 1 }, { t: 'off', c: 'random', team: 1 }, { t: 'off', c: 'random', team: 1 }]
            : [{ t: 'p1', c: myChar, team: 0 }, { t: 'bot2', c: 'random', team: 1 }, { t: 'bot2', c: 'random', team: 0 }, { t: 'off', c: 'random', team: 1 }]
    };
    UT.App.lobbyState = st;

    function sel(opts, val, onch) {
      const s = el('select');
      for (const [v, l] of opts) { const o = el('option', '', l); o.value = v; if (String(v) === String(val)) o.selected = true; s.appendChild(o); }
      s.addEventListener('change', () => onch(s.value));
      return s;
    }
    function render() {
      sc.c.innerHTML = '';
      const opts = el('div', 'opts');
      const addOpt = (label, node) => { const d = el('div'); d.appendChild(el('label', '', label)); d.appendChild(node); opts.appendChild(d); };
      addOpt('Mode', sel([['ffa', 'Chacun pour soi'], ['teams', 'Équipes (2v2)']], st.mode, v => { st.mode = v; render(); }));
      addOpt('Vies', sel([[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], st.stocks, v => st.stocks = +v));
      addOpt('Temps', sel([[0, 'Illimité'], [120, '2 min'], [180, '3 min'], [300, '5 min'], [480, '8 min']], st.time, v => st.time = +v));
      addOpt('Arène', sel([['random', 'Aléatoire']].concat(UT.STAGE_ORDER.map(k => [k, UT.STAGES[k].name])), st.stage, v => st.stage = v));
      addOpt('Règles', sel([[0, 'Normales'], [1, 'Expérimentales 🧪']], st.exp ? 1 : 0, v => st.exp = v === '1'));
      sc.c.appendChild(opts);
      const slots = el('div', 'slots');
      st.slots.forEach((sl, i) => {
        const box = el('div', 'slot');
        const color = st.mode === 'teams' ? UT.TEAMCOLORS[sl.team] : UT.PCOLORS[i];
        box.style.borderColor = sl.t === 'off' ? '#fff2' : color;
        box.appendChild(el('div', 'hd', `<span class="dot" style="background:${color}"></span>Place ${i + 1}`));
        box.appendChild(sel(SLOT_TYPES, sl.t, v => { sl.t = v; render(); }));
        if (sl.t !== 'off') {
          const chars = [['random', 'Toy aléatoire']].concat(UT.CHAR_ORDER.filter(id => UT.Save.owns('legends', id) || sl.t.startsWith('bot')).map(id => [id, UT.CHARS[id].name]));
          box.appendChild(sel(chars, sl.c, v => { sl.c = v; }));
          if (st.mode === 'teams') box.appendChild(sel([[0, 'Équipe Rouge'], [1, 'Équipe Bleue']], sl.team, v => { sl.team = +v; render(); }));
        }
        slots.appendChild(box);
      });
      sc.c.appendChild(slots);
      const foot = el('div', 'footer');
      foot.appendChild(el('span', '', '<small>Astuce : branche des manettes pour jouer à 4.</small>'));
      foot.appendChild(on(el('button', 'btn huge', 'Lancer le combat'), start));
      sc.c.appendChild(foot);
    }
    function start() {
      const act = st.slots.filter(s => s.t !== 'off');
      if (act.length < 2) return toast('Il faut au moins 2 combattants');
      if (st.mode === 'teams' && new Set(act.map(s => s.team)).size < 2) return toast('Il faut 2 équipes différentes');
      const types = act.filter(s => !s.t.startsWith('bot')).map(s => s.t);
      if (new Set(types).size !== types.length) return toast('Deux places utilisent les mêmes contrôles');
      let pn = 1;
      const players = act.map(sl => {
        const ch = sl.c === 'random' ? pick(sl.t.startsWith('bot') ? UT.CHAR_ORDER : UT.CHAR_ORDER.filter(c => UT.Save.owns('legends', c))) : sl.c;
        if (sl.t.startsWith('bot')) return botPlayer(+sl.t.slice(3), { char: ch, skin: ch + '_base', team: sl.team });
        const isP1 = sl.t === 'p1';
        const tag = 'J' + (pn++);
        return {
          kind: 'human', ctrlType: sl.t, char: ch, skin: isP1 ? UT.Save.skinFor(ch).id : ch + '_base',
          name: isP1 ? S().name : 'Joueur ' + tag.slice(1), tag, emote: isP1 ? S().equip.emote : 'salut', ko: isP1 ? S().equip.ko : 'classique', team: sl.team
        };
      });
      launch({
        mode: st.mode, stocks: st.stocks, time: st.time, stage: st.stage === 'random' ? pick(UT.STAGE_ORDER) : st.stage,
        experimental: st.exp, kind: 'custom', rewardMul: 1, players: uniqueNames(players), back: () => showLobby(preset)
      });
    }
    render();
  }

  // ---------------- 5. Entraînement ----------------
  function showTraining() {
    charSelect({
      title: 'Entraînement', onBack: showMain, btnLabel: 'S\'entraîner',
      onPick(ch, sk) {
        pickStage({
          title: 'Arène d\'entraînement', current: UT.STAGES[S().lastTrainStage] ? S().lastTrainStage : 'jade', random: false, musique: true,
          onPick(k) {
            S().lastTrainStage = k; UT.Save.save();
            launch({
              mode: 'ffa', stocks: 99, time: 0, stage: k, training: true, kind: 'training',
              players: [humanPlayer(ch, sk), { kind: 'dummy', char: 'elsaho', skin: 'elsaho_nuit', name: 'Mannequin', team: 1, emote: 'salut', ko: 'classique' }]
            });
          }
        });
      }
    });
  }

  // ligne « Toy Mouv » dans la liste des attaques (seulement pour les Toys qui l'ont)
  function mouvLine(id, full) {
    const D = UT.Mouv.DEF[id];
    if (!D) return '';
    const L = UT.Duo ? Object.values(UT.Duo.COMBOS).filter(k => k.t.includes(id)) : [];
    return `<br><b>Toy Mouv :</b> ${D.name}${full ? ' — ' + D.desc : ''}${full ? L.map(K => `<br><b>Attaque en duo avec ${UT.CHARS[K.t.find(t => t !== id)].name} :</b> ${K.nom}, en lançant ton Toy Mouv pendant le sien <small class="tech">${K.d}</small>`).join('') : ''}`;
  }

  function trainingPanel(match) {
    const p = el('div', 'train-panel');
    const dummy = match.fighters[1];
    const modes = [['stand', 'Immobile'], ['jump', 'Saute'], ['attack', 'Attaque'], ['guard', 'Garde'], ['cpu', 'CPU']];
    const render = () => {
      p.innerHTML = '<b style="width:100%;font-size:12px;opacity:.7">MANNEQUIN</b>';
      for (const [m, l] of modes) {
        const c = el('span', 'chip' + (dummy.ctrl.mode === m ? ' sel' : ''), l);
        on(c, () => { dummy.ctrl.mode = m; render(); });
        p.appendChild(c);
      }
      p.appendChild(on(el('span', 'chip', '−50 PV'), () => { dummy.damage = Math.min(UT.MAX_HP - 1, dummy.damage + 50 * UT.MAX_HP / UT.maxHpOf(dummy)); }));
      p.appendChild(on(el('span', 'chip', 'PV au max'), () => { dummy.damage = 0; match.fighters[0].damage = 0; }));
      if (UT.Mouv.has(match.fighters[0])) p.appendChild(on(el('span', 'chip', 'Jauge pleine'), () => { match.fighters[0].mouvG = UT.Mouv.MAX; }));
      const ch = UT.CHAR_ORDER; // pas les Toys cachés encore verrouillés
      p.appendChild(on(el('span', 'chip', 'Changer de Toy'), () => {
        const i = (ch.indexOf(dummy.charId) + 1) % ch.length;
        dummy.charId = ch[i]; dummy.ch = UT.CHARS[ch[i]]; dummy.maxHp = dummy.ch.maxHp; dummy.moves = dummy.ch.moves; dummy.pal = Object.assign({}, dummy.ch.pal);
        UT.Mouv.load(dummy.charId); dummy.mouvG = 0;
      }));
      p.appendChild(on(el('span', 'chip' + (S().settings.hitboxes ? ' sel' : ''), 'Hitbox'), () => { S().settings.hitboxes = !S().settings.hitboxes; UT.Save.save(); render(); }));
    };
    render();
    ui().appendChild(p);
  }

  // ---------------- 6. Tournoi ----------------
  function showTournament() {
    UT.App.menuBg.mode = 'dim';
    const T = UT.App.tour;
    if (!T) {
      const sc = screen('Tournoi', showMain);
      sc.c.appendChild(el('div', 'notice', '🏆 <b>Tournoi à 8 joueurs</b> — 3 rounds en 1v1 (2 vies) : quarts, demies, finale. Les adversaires sont de plus en plus forts.<br>Récompense du champion : <b>600 or + 100 Toy Coins</b>.'));
      sc.c.appendChild(on(el('button', 'btn huge', 'Entrer dans le tournoi'), () => {
        charSelect({
          title: 'Tournoi — Choisis ton Toy', onBack: showTournament, btnLabel: 'Valider',
          onPick(ch, sk) {
            const names = shuffle(BOT_NAMES).slice(0, 7);
            const bots = names.map((n, i) => ({ name: n, char: pick(UT.CHAR_ORDER) }));
            UT.App.tour = { ch, sk, round: 0, bots, alive: [true, true, true, true, true, true, true, true], lost: false, done: false };
            showTournament();
          }
        });
      }));
      return;
    }
    tourInit(T);
    const sc = screen('Tournoi', () => { showMain(); });
    const all = [{ name: S().name, me: true }].concat(T.bots);
    // tableau : ordre des places 0..7 ; je suis la place 0
    const rounds = [[[0, 1], [2, 3], [4, 5], [6, 7]], [[0, 2], [4, 6]], [[0, 4]]];
    const br = el('div', 'bracket');
    const titles = ['Quarts', 'Demies', 'Finale'];
    rounds.forEach((r, ri) => {
      const col = el('div', 'bcol');
      col.appendChild(el('div', '', `<b style="color:var(--gold)">${titles[ri]}</b>`));
      r.forEach(([a, b]) => {
        const ra = T.winners && T.winners[ri - 1], show = ri <= T.round;
        const A = ri === 0 ? a : (T.slotAt[ri][a] ?? a), B = ri === 0 ? b : (T.slotAt[ri][b] ?? b);
        const m = el('div', 'bm' + (ri === T.round && A === 0 && !T.done ? ' cur' : ''));
        if (!show && ri > 0) { m.innerHTML = '<div class="p">?</div><div class="p">?</div>'; }
        else {
          for (const idx of [A, B]) {
            const p = all[idx];
            const lost = T.out && T.out[ri] && T.out[ri].includes(idx);
            m.appendChild(el('div', 'p' + (p.me ? ' me' : '') + (lost ? ' lost' : ''), `<span>${UT.Compte.nom(p.name, p.me)}</span><small>${p.me ? '' : UT.CHARS[p.char].name}</small>`));
          }
        }
        col.appendChild(m);
      });
      br.appendChild(col);
    });
    sc.c.appendChild(br);
    const foot = el('div', 'footer');
    if (T.done) {
      foot.appendChild(el('div', '', T.lost ? '<b>Tu as été éliminé.</b> Retente ta chance !' : '<b style="color:var(--gold)">🏆 Tu es le champion du tournoi !</b>'));
      foot.appendChild(on(el('button', 'btn huge', 'Terminer'), () => { UT.App.tour = null; showMain(); }));
    } else {
      foot.appendChild(on(el('button', 'btn ghost', 'Abandonner'), () => { UT.App.tour = null; showMain(); }));
      foot.appendChild(on(el('button', 'btn huge', `Combattre — ${titles[T.round]}`), () => {
        const oppIdx = T.opp[T.round];
        const opp = all[oppIdx];
        launch({
          mode: 'ffa', stocks: 2, time: 0, stage: UT.STAGE_ORDER[T.round % UT.STAGE_ORDER.length], kind: 'tournament', rewardMul: 1,
          players: [humanPlayer(T.ch, T.sk), botPlayer(T.round + 2, { char: opp.char, skin: opp.char + '_base', name: opp.name })]
        });
      }));
    }
    sc.c.appendChild(foot);
  }
  function tourInit(T) {
    // adversaires selon le tableau ; les autres matchs sont simulés
    if (T.opp) return;
    T.slotAt = [null, {}, {}];
    T.out = [[], [], []];
    T.opp = [1, null, null];
  }
  function tourAdvance(won) {
    const T = UT.App.tour;
    tourInit(T);
    const r = T.round;
    const rounds = [[[0, 1], [2, 3], [4, 5], [6, 7]], [[0, 2], [4, 6]], [[0, 4]]];
    // résultats du round courant
    const winners = [];
    rounds[r].forEach(([a, b]) => {
      const A = r === 0 ? a : T.slotAt[r][a], B = r === 0 ? b : T.slotAt[r][b];
      let w;
      if (A === 0) w = won ? 0 : B;
      else w = Math.random() < 0.5 ? A : B;
      T.out[r].push(w === A ? B : A);
      winners.push(w);
    });
    if (!won) { T.lost = true; T.done = true; return; }
    if (r === 2) { T.done = true; return; }
    // place les gagnants dans le round suivant
    const next = rounds[r + 1];
    let k = 0;
    next.forEach(([a, b]) => { T.slotAt[r + 1][a] = winners[k++]; T.slotAt[r + 1][b] = winners[k++]; });
    T.round++;
    const m = next.find(([a]) => T.slotAt[T.round][a] === 0);
    T.opp[T.round] = T.slotAt[T.round][m[1]];
  }

  // ---------------- Premier lancement : jouer en local ou créer un compte ----------------
  // Les comptes : js/compte.js
  function showWelcome(done) {
    UT.App.menuBg.mode = 'dim';
    const sc = screen('Bienvenue', null);
    Menu.back = null;
    sc.c.appendChild(el('p', 'welcome-lead', 'Comment veux-tu jouer ?'));
    const opts = el('div', 'welcome-opts');
    const local = el('div', 'card welcome-opt', `<h3>Jouer en local</h3><p>Ta progression reste sur cet appareil. Il te faut juste un pseudo.</p>`);
    on(local, () => { UT.Audio.play('select'); askName(); });
    const acc = el('div', 'card welcome-opt', `<h3>Avec un compte</h3><p>Retrouve ta progression sur tous tes appareils et joue avec tes amis.</p>`);
    on(acc, () => { UT.Audio.play('select'); UT.Compte.show(() => showWelcome(done)); });
    opts.appendChild(local); opts.appendChild(acc);
    sc.c.appendChild(opts);

    // 2e étape : le pseudo
    function askName() {
      sc.c.innerHTML = '';
      sc.c.appendChild(el('p', 'welcome-lead', 'Choisis ton pseudo'));
      const box = el('div', 'panel welcome-name');
      const inp = el('input'); inp.type = 'text'; inp.maxLength = 14; inp.placeholder = 'Ton pseudo';
      inp.autocomplete = 'off'; inp.spellcheck = false;
      if (S().name && S().name !== 'Joueur') inp.value = S().name;
      const help = el('p', 'welcome-help', '3 à 14 caractères : lettres, chiffres, espace, _ . -');
      const row = el('div', 'row');
      const rnd = on(el('button', 'btn ghost', 'Au hasard'), () => {
        inp.value = pick(['Toy', 'Kid', 'Boss', 'Ace', 'Ninja', 'Roi', 'Champion']) + (100 + Math.floor(Math.random() * 900));
        check(); UT.Audio.play('hover');
      });
      const ok = on(el('button', 'btn', 'C\'est parti !'), submit);
      ok.dataset.launch = '1';
      row.appendChild(rnd); row.appendChild(ok);
      box.appendChild(inp); box.appendChild(help); box.appendChild(row);
      sc.c.appendChild(box);
      function check() { const v = UT.Save.validName(inp.value); ok.disabled = !v; help.classList.toggle('bad', !v && inp.value.length > 0); return v; }
      function submit() {
        if (!check()) { toast('Pseudo trop court : 3 caractères minimum'); inp.focus(); return; }
        UT.Save.setLocalProfile(inp.value);
        UT.Audio.play('coin'); toast('Bienvenue, ' + S().name + ' !');
        (done || showMain)();
      }
      inp.addEventListener('input', check);
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } e.stopPropagation(); });
      check();
      if (!UT.Input || !UT.Input.isTouchDevice || !UT.Input.isTouchDevice()) setTimeout(() => inp.focus(), 50);
      Menu.back = () => showWelcome(done);
    }
  }

  // ---------------- Premier lancement : le Toy offert ----------------
  // Tous les Toys sont payants, sauf un : le joueur le choisit ici, une seule fois.
  function showStarter(done) {
    UT.App.menuBg.mode = 'dim';
    const sc = screen('Choisis ton Toy offert', null);
    sc.c.appendChild(el('div', 'notice starter-note', `Bienvenue dans <b>Ultimate Toy</b> ! Choisis <b>un Toy offert</b> pour commencer.<br>
      <small>Les autres s'achètent avec l'or gagné en combat : ${UT.Save.TOY_PRICE} or chacun.</small>`));
    const g = el('div', 'grid starter-grid');
    for (const id of UT.CHAR_ORDER) {
      if (UT.Catalog.legends[id].bientot) continue;
      const c = UT.CHARS[id];
      const card = el('div', 'card');
      const cv = UT.Assets.portraitCanvas(id, 120);
      cv.style.cssText = 'width:100%;height:auto;border-radius:10px;';
      card.appendChild(cv);
      card.appendChild(el('h3', '', c.name));
      card.appendChild(el('p', '', c.title));
      on(card, () => {
        UT.Audio.play('select');
        modal(c.name + ' ?', `<b>${c.name}</b> sera ton Toy offert.<br><small>Tu ne pourras choisir qu'une fois.</small>`, [
          { label: 'Changer', cls: 'ghost' },
          { label: 'C\'est lui !', fn: () => {
            if (!UT.Save.chooseStarter(id)) return;
            UT.Audio.play('coin'); toast('✔ ' + c.name + ' est à toi !');
            (done || showMain)();
          } }
        ]);
      });
      g.appendChild(card);
    }
    sc.c.appendChild(g);
    Menu.back = null; // pas de retour : il faut choisir
  }

  // ============================================================
  //  BOUTIQUE ET CASIER : grandes vignettes par rareté, aperçu en grand
  // ============================================================
  const PASPRETE = 'Tu l\'as bien reçue ! Elle n\'est pas encore jouable, elle arrive bientôt.'; // les tenues gagnées dans l'Histoire
  const RARETE = { commun: 'Commun', rare: 'Rare', epique: 'Épique', leg: 'Légendaire', excl: 'Exclusif', toy: 'Toy' };
  const RAYON = { legends: 'Toy', skins: 'Tenue', emotes: 'Emote', podiums: 'Podium', koEffects: 'Effet KO' };
  const EQUIP = { emotes: 'emote', podiums: 'podium', koEffects: 'ko' };
  const objet = (kind, id) => kind === 'legends'
    ? { id, char: id, name: UT.CHARS[id].name, price: UT.Save.toyPrice(id), cur: UT.Catalog.legends[id].cur }
    : Object.assign({}, UT.Catalog[kind].find(x => x.id === id));
  function rarete(kind, it) {
    if (kind === 'legends') return 'toy';
    if (it.story) return 'excl';
    if (it.price <= 0) return 'commun';
    if (it.cur === 'coins') return 'leg';
    return it.price >= 1400 ? 'epique' : 'rare';
  }
  // illustration d'un objet dans sa vignette
  function dessin(kind, it) {
    if (kind === 'legends' || kind === 'skins') {
      const cv = el('canvas', 'sh-pic');
      Previews.add(cv, { char: it.char, skin: kind === 'skins' ? it.id : it.char + '_base', buste: true });
      return cv;
    }
    const cv = el('canvas', 'sh-cos'), moi = UT.Save.mainToy();
    Previews.add(cv, { cos: kind, id: it.id, char: moi, skin: UT.Save.skinFor(moi).id });
    return cv;
  }
  const prixHTML = (kind, it) => UT.Save.owns(kind, it.id) ? it.story ? '✔ Reçue' : '✔ Possédé' : it.story ? 'Mode Histoire' : kind === 'legends' && it.price < 0 ? 'Bientôt' : `${curIco(it.cur)}${it.price}`;
  function vignette(kind, id, fn, cls) {
    const it = objet(kind, id), own = UT.Save.owns(kind, id), r = rarete(kind, it);
    const b = el('button', 'sh-tile r-' + r + (own ? ' own' : '') + (cls ? ' ' + cls : ''));
    b.dataset.key = kind + ':' + id;
    if (r === 'toy') b.style.setProperty('--r', UT.CHARS[id].pal.energy);
    b.appendChild(dessin(kind, it));
    const sub = kind === 'skins' ? UT.CHARS[it.char].name : kind === 'legends' ? UT.CHARS[id].title : RAYON[kind];
    b.appendChild(el('span', 'sh-b', `<span class="sh-n">${it.name}</span><span class="sh-s">${sub}</span><span class="sh-p">${prixHTML(kind, it)}</span>`));
    return on(b, () => fn(b));
  }
  // vitrine : le Toy en grand sur son podium, ou en train de jouer l'emote ou l'effet KO
  function vitrine(o) {
    const d = el('div', 'vt'), P = UT.Catalog.podiums.find(p => p.id === o.podium) || UT.Catalog.podiums[0];
    d.style.setProperty('--p0', P.colors[0]); d.style.setProperty('--p1', P.colors[1]);
    d.appendChild(el('span', 'vt-rayons'));
    const cv = el('canvas', 'vt-scene');
    Previews.add(cv, { cos: o.emote ? 'emotes' : o.ko ? 'koEffects' : 'podiums', id: o.emote || o.ko || P.id, char: o.char, skin: o.skin, grand: true, pose: o.victoire ? 2 : 'auto' });
    d.appendChild(cv);
    return d;
  }
  // barre d'onglets : souris, doigt, flèches, et LB / RB à la manette (A / E au clavier)
  function onglets(cls, list, cur, fn) {
    const t = el('div', cls); t.dataset.tabs = '1';
    const lb = k => el('span', 'tabkey ' + k);
    t.appendChild(lb('l'));
    for (const [id, label] of list) {
      const b = on(el('button', 'ong' + (id === cur ? ' sel' : ''), label), () => {
        UT.Audio.play('hover'); t.querySelectorAll('.ong').forEach(x => x.classList.toggle('sel', x === b)); fn(id);
      });
      b.dataset.key = 'ong:' + id;
      t.appendChild(b);
    }
    t.appendChild(lb('r'));
    return t;
  }
  // au clavier / à la manette : retrouver la vignette d'où on vient
  function reprendre(root, key) {
    const b = key && [...root.querySelectorAll('[data-key]')].find(x => x.dataset.key === key);
    if (!b) return;
    b.scrollIntoView({ block: 'nearest' });
    if (UT.App.inputMode === 'pad' || UT.App.inputMode === 'kb') UT.App.setFocusEl(b);
  }

  // ---------------- 7. Casier ----------------
  // à gauche mes Toys, au milieu l'aperçu en grand, à droite tout ce qui s'équipe
  function showLocker(tab, char) {
    UT.App.menuBg.mode = 'dim';
    let cur = char && UT.CHARS[char] && UT.Save.owns('legends', char) ? char : UT.Save.mainToy(), vu = null;
    const sc = screen('Casier', showMain, 'casier');
    const w = el('div', 'lk'), left = el('div', 'lk-toys'), mid = el('div', 'lk-mid'), right = el('div', 'lk-right'), grid = el('div', 'lk-grid');
    right.appendChild(onglets('ongs', [['skins', 'Tenues'], ['emotes', 'Emotes'], ['podiums', 'Podiums'], ['koEffects', 'Effets KO']], tab, t => { tab = t; vu = null; grille(); milieu(); }));
    right.appendChild(grid); w.appendChild(left); w.appendChild(mid); w.appendChild(right); sc.c.appendChild(w);

    for (const id of UT.CHAR_ORDER) {
      if (!UT.Save.owns('legends', id)) continue;
      const b = el('button', 'lk-t'); b.dataset.key = 'toy:' + id; b.style.setProperty('--r', UT.CHARS[id].pal.energy);
      b.appendChild(UT.Assets.portraitCanvas(id, 96)); b.appendChild(el('span', '', UT.CHARS[id].name));
      on(b, () => { UT.Audio.play('select'); cur = id; vu = null; toys(); if (tab === 'skins') grille(); milieu(); });
      left.appendChild(b);
    }
    if (UT.CHAR_ORDER.some(id => !UT.Save.owns('legends', id))) {
      left.appendChild(on(el('button', 'lk-t plus', '<b>+</b><span>Plus de Toys</span>'), () => { UT.Audio.play('select'); showStore('legends'); }));
    }
    const equipe = () => tab === 'skins' ? UT.Save.skinFor(cur).id : S().equip[EQUIP[tab]];
    const toys = () => left.querySelectorAll('.lk-t').forEach(b => b.classList.toggle('sel', b.dataset.key === 'toy:' + cur));
    function equiper(id) {
      if (tab === 'skins') S().equip.skin[cur] = id; else S().equip[EQUIP[tab]] = id;
      UT.Save.save();
    }
    function choisir(id) {
      // déjà sélectionné mais pas possédé : un 2e appui ouvre l'achat (ou le mode Histoire)
      if (vu === id && !UT.Save.owns(tab, id)) { mid.querySelector('.lk-bar .btn').click(); return; }
      vu = id;
      if (UT.Save.owns(tab, id) && !objet(tab, id).story) { UT.Audio.play('select'); equiper(id); } else UT.Audio.play('hover');
      marques(); milieu();
    }
    function grille() {
      grid.innerHTML = ''; grid.scrollTop = 0; grid.className = 'lk-grid k-' + tab;
      const list = UT.Catalog[tab].filter(x => tab !== 'skins' || x.char === cur);
      for (const x of list) grid.appendChild(vignette(tab, x.id, () => choisir(x.id)));
      marques();
    }
    function marques() {
      const eq = equipe();
      grid.querySelectorAll('.sh-tile').forEach(b => {
        const id = b.dataset.key.split(':')[1], own = UT.Save.owns(tab, id);
        b.classList.toggle('sel', id === (vu || eq)); b.classList.toggle('eq', id === eq); b.classList.toggle('lock', !own);
        b.querySelector('.sh-p').innerHTML = id === eq ? '✔ Équipé' : own && !objet(tab, id).story ? 'Équiper' : prixHTML(tab, objet(tab, id));
      });
    }
    function milieu() {
      const id = vu || equipe(), it = objet(tab, id), own = UT.Save.owns(tab, id), r = rarete(tab, it);
      mid.innerHTML = '';
      const v = vitrine({ char: cur, skin: tab === 'skins' ? id : UT.Save.skinFor(cur).id, podium: tab === 'podiums' ? id : S().equip.podium, victoire: tab === 'podiums', emote: tab === 'emotes' && id, ko: tab === 'koEffects' && id });
      v.appendChild(el('span', 'vt-nom', UT.CHARS[cur].name));
      mid.appendChild(v);
      const bar = el('div', 'lk-bar', `<span class="lk-inf"><span class="rar r-${r}">${RARETE[r]}</span><b>${it.name}</b>${it.desc ? `<small>${it.desc}</small>` : ''}</span>`);
      if (own && it.story) bar.appendChild(el('span', 'lk-ok', '✔ Reçue<small>Pas encore jouable, elle arrive bientôt</small>'));
      else if (own) bar.appendChild(el('span', 'lk-ok', '✔ Équipé'));
      else if (it.story) bar.appendChild(on(el('button', 'btn', 'À gagner dans l\'Histoire'), () => { UT.Audio.play('select'); UT.Story.map(); }));
      else bar.appendChild(on(el('button', 'btn', `Acheter ${curIco(it.cur)} ${it.price}`), () => buyItem(tab, id, it.price, it.cur, it.name, () => { equiper(id); sc.refresh(); grille(); milieu(); reprendre(sc.c, tab + ':' + id); })));
      mid.appendChild(bar);
    }
    toys(); grille(); milieu();
    reprendre(sc.c, 'toy:' + cur);
  }

  // ---------------- 8. Toy Store ----------------
  // tirage du jour : le même toute la journée, un autre demain (tout le reste reste en vente dans les rayons)
  function duJour(list, sel) {
    let a = 7; for (const c of UT.Save.today() + sel) a = Math.imul(a ^ c.charCodeAt(0), 16777619) | 0;
    const rnd = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const L = list.slice();
    for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
    return L;
  }
  const RAYONS = [['une', 'À la une'], ['legends', 'Toys'], ['skins', 'Tenues'], ['emotes', 'Emotes'], ['podiums', 'Podiums'], ['koEffects', 'Effets KO'], ['story', 'Mode Histoire'], ['coins', 'Toy Coins']];
  function showStore(tab, key) {
    UT.App.menuBg.mode = 'dim';
    if (!RAYONS.some(r => r[0] === tab)) tab = 'une';
    const sc = screen('Toy Store', showMain, 'shop');
    const w = el('div', 'sh'), main = el('div', 'sh-main');
    const vend = k => UT.Catalog[k].filter(x => x.price > 0).map(x => x.id);
    const voir = (k, id) => b => { UT.Audio.play('select'); showItem(k, id, tab); };
    const rayon = t => {
      tab = t; main.innerHTML = ''; main.scrollTop = 0;
      if (t === 'coins') {
        main.appendChild(el('div', 'sh-info', `<p><span class="ico-gold"></span> <b>L'or</b> se gagne à chaque combat. Il sert à acheter des Toys et des objets.</p>
          <p><span class="ico-coin"></span> <b>Les Toy Coins</b> sont plus rares : récompenses du jour, missions, tournois et mode Histoire.</p>
          <p>Rien ne s'achète avec de l'argent réel.</p>`));
        main.lastChild.appendChild(on(el('button', 'btn', 'Voir mes récompenses'), () => { UT.Audio.play('select'); showRewards(); }));
        return;
      }
      if (t === 'une') {
        const sk = duJour(vend('skins'), 'skins'), g = el('div', 'sh-une');
        const fin = new Date(); fin.setHours(24, 0, 0, 0);
        const tete = el('div', 'sh-tete', '<b>À la une aujourd\'hui</b><span></span>');
        const heure = () => { const m = Math.max(0, Math.ceil((fin - Date.now()) / 60000)); tete.lastChild.textContent = `Change dans ${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };
        heure(); const tm = setInterval(() => tete.isConnected ? heure() : clearInterval(tm), 20000);
        const toy = duJour(UT.Save.buyableToys(), 'toy')[0];
        [['skins', sk[0], 'grand'], ['legends', toy, 'haut'], ['skins', sk[1]], ['skins', sk[2]], ['skins', sk[3]],
          ['emotes', duJour(vend('emotes'), 'e')[0]], ['podiums', duJour(vend('podiums'), 'p')[0]], ['koEffects', duJour(vend('koEffects'), 'k')[0]]]
          .forEach(([k, id, c]) => g.appendChild(vignette(k, id, voir(k, id), c)));
        main.appendChild(tete); main.appendChild(g);
        return;
      }
      if (t === 'story') main.appendChild(el('div', 'sh-tete', '<b>Tenues exclusives</b><span>Elles se gagnent, elles ne s\'achètent pas. Pas encore jouables, elles arrivent bientôt</span>'));
      const k = t === 'story' ? 'skins' : t, g = el('div', 'sh-grid k-' + k);
      const ids = t === 'legends' ? UT.CHAR_ORDER.filter(id => !UT.Catalog.legends[id].secret) : t === 'story' ? UT.Catalog.skins.filter(x => x.story).map(x => x.id) : vend(t);
      ids.forEach(id => g.appendChild(vignette(k, id, voir(k, id))));
      main.appendChild(g);
    };
    w.appendChild(onglets('sh-nav', RAYONS, tab, rayon)); w.appendChild(main); sc.c.appendChild(w);
    rayon(tab);
    reprendre(sc.c, key || 'ong:' + tab);
  }

  // un article en grand : aperçu à gauche, prix et achat à droite
  function showItem(kind, id, tab) {
    const it = objet(kind, id), own = UT.Save.owns(kind, id), r = rarete(kind, it), key = kind + ':' + id;
    const moi = UT.Save.mainToy(), char = it.char || moi, C = UT.CHARS[char];
    const skin = kind === 'skins' ? id : kind === 'legends' ? id + '_base' : UT.Save.skinFor(moi).id;
    const sc = screen('Toy Store', () => showStore(tab, key), 'shop');
    const w = el('div', 'sh-item');
    const v = vitrine({ char, skin, podium: kind === 'podiums' ? id : S().equip.podium, victoire: kind === 'podiums', emote: kind === 'emotes' && id, ko: kind === 'koEffects' && id });
    v.classList.add('r-' + r); if (r === 'toy') v.style.setProperty('--r', C.pal.energy);
    w.appendChild(v);
    const txt = kind === 'legends' ? C.desc : kind === 'skins' ? `Tenue pour <b>${C.name}</b>.` + (UT.Save.owns('legends', char) ? '' : ' Tu n\'as pas encore ce Toy.')
      : it.desc + ' <small>' + { emotes: 'Se lance en combat avec la touche Emote.', podiums: 'Affiché quand tu gagnes.', koEffects: 'Se voit quand tu éjectes un adversaire.' }[kind] + '</small>';
    const box = el('div', 'sh-box', `<span class="rar r-${r}">${RARETE[r]}${kind === 'legends' ? '' : ' · ' + RAYON[kind]}</span><h2>${it.name}</h2><p>${txt}</p>`);
    if (kind === 'legends') box.appendChild(on(el('button', 'btn ghost', 'Stats et attaques'), () => { UT.Audio.play('select'); showLegend(id); }));
    if (it.char) {
      const autres = UT.Catalog.skins.filter(x => x.char === it.char && x.id !== id && x.price !== 0);
      if (autres.length) {
        box.appendChild(el('h4', '', 'Ses autres tenues'));
        const g = el('div', 'sh-autres');
        autres.forEach(x => g.appendChild(vignette('skins', x.id, () => { UT.Audio.play('select'); showItem('skins', x.id, tab); })));
        box.appendChild(g);
      }
    }
    const pied = el('div', 'sh-pied');
    const casier = () => { UT.Audio.play('select'); if (kind !== 'legends') { if (kind === 'skins') S().equip.skin[char] = id; else S().equip[EQUIP[kind]] = id; UT.Save.save(); } showLocker(kind === 'legends' ? 'skins' : kind, char); };
    if (own) {
      pied.appendChild(el('span', 'lk-ok', it.story ? '✔ Reçue<small>Pas encore jouable, elle arrive bientôt</small>' : '✔ Possédé'));
      if (!it.story && UT.Save.owns('legends', char)) pied.appendChild(on(el('button', 'btn', kind === 'legends' ? 'Voir au casier' : 'Équiper'), casier));
    } else if (it.story) pied.appendChild(on(el('button', 'btn', 'À gagner dans l\'Histoire'), () => { UT.Audio.play('select'); UT.Story.map(); }));
    else if (kind === 'legends' && it.price < 0) pied.appendChild(el('span', 'lk-ok', 'Bientôt<small>Ce Toy n\'est pas encore en vente</small>'));
    else pied.appendChild(on(el('button', 'btn achat', `Acheter ${curIco(it.cur)} ${it.price}`), () => buyItem(kind, id, it.price, it.cur, it.name, () => showItem(kind, id, tab))));
    box.appendChild(pied); w.appendChild(box); sc.c.appendChild(w);
    if (UT.App.inputMode === 'pad' || UT.App.inputMode === 'kb') { const b = pied.querySelector('button'); if (b) UT.App.setFocusEl(b); }
  }

  // les 6 stats d'un Toy : barre + valeur (80 = moyen) et PV réels en combat
  function statsHTML(c) {
    const st = c.stats || {}, hs = Math.round((UT.vitCoups(st.vit || 80) - 1) * 100);
    const rows = UT.STAT_KEYS.map(([k, lb]) => {
      const v = st[k] || 0, tier = v >= 95 ? 'hi' : v < 70 ? 'lo' : 'mid';
      return `<div class="stat s-${k} ${tier}"><span class="sl">${lb}</span><i><b style="width:${Math.min(100, v / 120 * 100)}%"></b></i><span class="sv">${v}</span></div>`;
    }).join('');
    // autre forme (Toyran transformé) : ce qui change, en une ligne
    const fs = UT.FORM_STATS && Object.entries(UT.FORM_STATS).find(([fid]) => UT.FORMS && UT.FORMS[fid] && UT.FORMS[fid].of === c.id);
    const formNote = fs ? `<div class="stat-note">Transformé : ${UT.STAT_KEYS.filter(([k]) => fs[1][k] !== st[k]).map(([k, lb]) => `${lb} ${fs[1][k]}`).join(' · ')}</div>` : '';
    return `<h4>Stats</h4><div class="stats6">${rows}</div><div class="stat-note">${c.maxHp} PV en combat · coups ${hs === 0 ? 'à vitesse normale' : Math.abs(hs) + ' % plus ' + (hs > 0 ? 'rapides' : 'lents')} · total ${UT.STAT_KEYS.reduce((s, [k]) => s + (st[k] || 0), 0)}</div>${formNote}`;
  }
  // scène d'un Toy : grande illustration fixe en pied, aux couleurs du skin choisi
  // fixe : une seule pose (fiche d'un Toy) ; sinon la pose change toutes les 6 s
  function stageArt(stg, id, skinId, fixe) {
    stg.classList.add('has-art');
    const cv = el('canvas', 'stage-pic');
    cv.style.setProperty('--td', (-Math.random() * 4).toFixed(2) + 's');
    Previews.add(cv, { char: id, skin: skinId, pal: palFor(id, skinId), pose: fixe ? 0 : 'auto', zoom: 160, floor: 0.985 });
    stg.appendChild(cv);
  }
  // ---------------- 9. Toys ----------------
  function showLegends() {
    UT.App.menuBg.mode = 'dim';
    const sc = screen('Toys', showMain);
    const g = el('div', 'grid');
    for (const id of UT.CHAR_ORDER) {
      const c = UT.CHARS[id];
      const owned = UT.Save.owns('legends', id);
      const card = el('div', 'card' + (owned ? '' : ' locked'));
      const cv = UT.Assets.portraitCanvas(id, 140);
      cv.style.cssText = 'width:100%;height:auto;border-radius:10px;';
      card.appendChild(cv);
      card.appendChild(el('h3', '', c.name));
      card.appendChild(el('p', '', c.title));
      card.appendChild(el('span', 'tag' + (owned ? ' ok' : ''), owned ? 'Débloqué' : '🔒 ' + prixToy(id)));
      on(card, () => { UT.Audio.play('select'); showLegend(id); });
      g.appendChild(card);
    }
    sc.c.appendChild(g);
  }
  function showLegend(id) {
    const c = UT.CHARS[id];
    const sc = screen(c.name, showLegends);
    const owned = UT.Save.owns('legends', id);
    const wrap = el('div', 'cs legend');
    const left = el('div', 'cs-detail');
    const stg = el('div', 'cs-stage');
    stageArt(stg, id, UT.Save.skinFor(id).id, true);
    stg.appendChild(el('div', 'name', c.name));
    stg.appendChild(el('div', 'title2', c.title));
    left.appendChild(stg);
    const info = el('div', 'cs-info');
    info.appendChild(el('div', 'panel', `<h4>Histoire</h4><p style="margin:0;font-size:14px">${c.desc}</p>`));
    info.appendChild(el('div', 'panel', statsHTML(c)));
    info.appendChild(el('div', 'panel movelist', `<h4>Attaques</h4>
      <b>Attaque classique :</b> au sol, en l'air, à droite / à gauche, haut, bas (glissade en courant + bas)<br>
      <b>Série :</b> trois coups gardent l'ennemi tout près, le quatrième l'envoie plus loin<br>
      <b>Enchaînement :</b> un coup qui touche, puis SPÉ tout de suite<br>
      <b>Marque :</b> trois coups de suite, et le quatrième déclenche son effet<br>
      ${UT.nomPouvoir(c)}${c.id === 'nasta' ? '<b>Attaque maintenue :</b> Brique de Lait <small class="tech">il boit, sa jauge de Toy Mouv monte</small><br>' : ''}${c.lourd ? `<b>Coup lourd :</b> ${c.lourd} <small class="tech">${c.id === 'nasta' ? 'une direction + attaque maintenue' : 'garde attaque appuyé, puis lâche'}</small><br>` : ''}<b>Spé neutre :</b> ${UT.nomSpe(c, 'nspec')}<br><b>Spé côté :</b> ${UT.nomSpe(c, 'sspec')}<br>
      <b>Spé haut :</b> ${UT.nomSpe(c, 'uspec')}<br><b>Spé bas :</b> ${UT.nomSpe(c, 'dspec')}${mouvLine(id, true)}<br>
      <b>Saisie :</b> garde + attaque, puis projection dans une direction`));
    if (owned) info.appendChild(on(el('button', 'btn', 'Essayer en entraînement'), () => {
      launch({ mode: 'ffa', stocks: 99, time: 0, stage: UT.STAGES[S().lastTrainStage] ? S().lastTrainStage : 'jade', training: true, kind: 'training',
        players: [humanPlayer(id, UT.Save.skinFor(id).id), { kind: 'dummy', char: 'elsaho', skin: 'elsaho_nuit', name: 'Mannequin', team: 1 }] });
    }));
    else if (!UT.Save.bientot(id)) {
      const L = UT.Catalog.legends[id], price = UT.Save.toyPrice(id);
      info.appendChild(on(el('button', 'btn', `Débloquer — ${prixToy(id)}`), () => buyItem('legends', id, price, L.cur, c.name, () => showLegend(id))));
    }
    left.appendChild(info);
    wrap.appendChild(left);
    sc.c.appendChild(wrap);
    wrap.style.minHeight = '360px';
    sc.c.appendChild(el('div', 'panel', '<h4>Planche d\'animations</h4>')).appendChild((() => {
      // planche reconstruite à partir des sprites découpés (sans le logo d'origine)
      const S = UT.Sprites;
      if (!S.ready || !S.chars[id]) { const i = el('img', 'sheet'); i.src = c.img; i.alt = c.name; return i; }
      const NAMES = { idle: 'Garde', run: 'Course', walk: 'Marche', dash: 'Sprint', jump: 'Saut', fall: 'Chute', land: 'Atterrissage',
        crouch: 'Accroupi', guard: 'Garde', light: 'Attaques légères', heavy: 'Attaques lourdes', air: 'Attaques aériennes',
        sside: 'Spé côté', sdown: 'Spé bas', sup: 'Spé haut', sneutral: 'Spé neutre', throw: 'Projection', taunt: 'Provocation',
        hurt: 'Touché / Étourdi', ko: 'K.O.' };
      const A = S.chars[id].anims, keys = Object.keys(NAMES).filter(k => A[k] && A[k].length);
      const RH = 150, cv = document.createElement('canvas');
      cv.className = 'sheet';
      cv.width = 1800; cv.height = Math.ceil(keys.length / 2) * RH + 10;
      const x = cv.getContext('2d');
      x.font = '900 20px "Lilita One", sans-serif';
      keys.forEach((k, n) => {
        const X0 = (n % 2) * 900 + 10, Y0 = Math.floor(n / 2) * RH + 6;
        x.fillStyle = 'rgba(255,255,255,0.05)'; x.fillRect(X0, Y0, 880, RH - 8);
        x.fillStyle = '#ffcf33'; x.fillText(NAMES[k].toUpperCase(), X0 + 10, Y0 + 26);
        let cx = X0 + 20;
        for (const fr of A[k]) {
          const s = Math.min(1.1, (RH - 46) / (fr.ay - fr.top + 4));
          if (cx + fr.w * s > X0 + 875) break;
          x.drawImage(fr.c, cx, Y0 + RH - 14 - fr.ay * s, fr.w * s, fr.h * s);
          cx += fr.w * s + 8;
        }
      });
      return cv;
    })());
  }

  // ---------------- 10. Paramètres ----------------
  // ---------- réglage des touches : clavier joueur 1, clavier joueur 2, manette ----------
  let bindTab = 'kb1';
  function bindsPanel() {
    const I = UT.Input;
    if (UT.App.joueAvec === 'pad' && I.padCount()) bindTab = 'pad'; // on ouvre sur l'appareil du joueur
    I.loadBinds();
    const p = el('div', 'panel binds');
    const ACT = [['up', 'Haut / viser haut'], ['down', 'Bas'], ['left', 'Gauche'], ['right', 'Droite'], ['jump', 'Sauter'], ['attack', 'Attaque classique'], ['special', 'Attaque spé'], ['mouv', 'Toy Mouv (jauge pleine)'], ['dodge', 'Esquive / dash'], ['guard', 'Garde'], ['taunt', 'Emote']];
    const draw = () => {
      I.stopCapture();
      p.innerHTML = '<h4>Touches</h4>';
      const tabs = el('div', 'bind-tabs');
      [['kb1', 'Clavier J1'], ['kb2', 'Clavier J2'], ['pad', 'Manette']].forEach(([k, lb]) => {
        tabs.appendChild(on(el('button', 'bind-tab' + (bindTab === k ? ' sel' : ''), lb), () => { bindTab = k; draw(); }));
      });
      p.appendChild(tabs);
      const pad = bindTab === 'pad', m = I.getMap(bindTab);
      if (pad) p.appendChild(padBox());
      const lab = v => pad ? I.padLabel(v) : I.keyLabel(v);
      const grid = el('div', 'bind-grid');
      for (const [a, name] of ACT) {
        const row = el('div', 'bind-row', `<span class="bn">${name}</span>`);
        for (let s = 0; s < 2; s++) {
          const v = m[a][s];
          const b = el('button', 'bind-key' + (v === undefined ? ' empty' : ''), v === undefined ? '—' : lab(v));
          on(b, () => {
            I.stopCapture();
            grid.querySelectorAll('.bind-key.wait').forEach(x => x.classList.remove('wait'));
            b.classList.add('wait');
            b.textContent = pad ? 'Appuie sur un bouton…' : 'Appuie sur une touche…';
            const done = val => {
              if (val === 'Escape' && !pad) { draw(); return; }            // Échap = annuler
              if (val === 'Backspace' || val === 'Delete') { I.setBind(bindTab, a, s, null); draw(); return; } // effacer
              if ((pad ? I.RESERVED_PAD : I.RESERVED_KEYS).includes(val)) { toast(pad ? 'Start est réservé à la pause' : 'Échap et P sont réservés à la pause'); draw(); return; }
              I.setBind(bindTab, a, s, val); UT.Audio.play('select'); draw();
            };
            const alive = () => b.isConnected;
            if (pad) { I.capturePad(done, () => { }, alive); I.captureKey(code => { I.stopCapture(); done(code); }, alive); }
            else I.captureKey(done, alive);
          });
          row.appendChild(b);
        }
        grid.appendChild(row);
      }
      p.appendChild(grid);
      const foot = el('div', 'bind-foot');
      foot.appendChild(el('span', 'bind-help', pad
        ? 'Clique une case puis appuie sur le bouton de la manette. Le stick gauche sert toujours à bouger. Start = pause. Échap = annuler, Retour = effacer.'
        : 'Clique une case puis appuie sur la touche. Échap = annuler, Retour = effacer. Échap / P = pause.'));
      foot.appendChild(on(el('button', 'btn ghost', 'Par défaut'), () => { I.resetBinds(bindTab); toast('Touches remises par défaut'); draw(); }));
      p.appendChild(foot);
      p.appendChild(el('p', 'bind-tips', 'Direction + attaque = attaque dirigée (côté, haut, bas, en l\'air). Courir + bas + attaque = glissade. La garde encaisse les coups, mais elle s\'use. Garde + attaque = saisie. Sur téléphone : joystick à gauche, boutons SAUT / ATT / SPÉ / ESQ / GARDE à droite.'));
    };
    draw();
    // une manette se branche / se débranche : on met l'onglet à jour
    Menu.onPadChange = () => { if (p.isConnected && bindTab === 'pad') draw(); };
    return p;
  }

  // ---------- onglet Manette : manettes détectées, testeur en direct, réglages de base ----------
  function padBox() {
    const I = UT.Input, st = S().settings;
    const box = el('div', 'pad-box');
    const pads = I.padList();
    box.appendChild(el('div', 'pad-status', pads.length
      ? pads.map(q => `<span class="pad-chip ${q.kind}"><b>${q.slot + 1}</b> ${q.name}${q.slot === 0 ? ' · joueur 1' : ''}</span>`).join('')
        + (pads.some(q => !q.standard) ? '<small>Manette non standard : si un bouton ne fait pas la bonne action, change-le ci-dessous.</small>' : '')
      : '<span class="pad-chip off">Aucune manette détectée</span><small>Branche-la (USB ou Bluetooth) puis <b>appuie sur un bouton</b> : le navigateur ne la montre qu\'après un premier appui.</small>'));
    // testeur : les deux sticks (avec la zone morte) et les boutons appuyés, en direct
    const cv = el('canvas', 'pad-test'); cv.width = 520; cv.height = 200;
    const live = el('div', 'pad-live', pads.length ? 'Bouge les sticks et appuie sur les boutons pour les tester' : '');
    if (pads.length) { box.appendChild(cv); box.appendChild(live); }
    const tick = () => {
      if (!cv.isConnected) return;
      requestAnimationFrame(tick);
      const g = I.padAt(0); if (!g) return;
      const x = cv.getContext('2d'), dead = I.padSet('padDead');
      x.clearRect(0, 0, 520, 200);
      [[0, 1, 100, 'Stick gauche · bouger'], [2, 3, 420, 'Stick droit · attaque']].forEach(([ia, ib, cx, lb]) => {
        const R = 70, cy = 92, rx = g.axes[ia] || 0, ry = g.axes[ib] || 0, [sx, sy] = I.stick(rx, ry);
        x.lineWidth = 4; x.strokeStyle = '#120d1a'; x.fillStyle = '#1b2266';
        x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); x.stroke();
        x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.arc(cx, cy, R * dead, 0, 7); x.fill();
        x.fillStyle = sx || sy ? '#ffd23f' : '#f4f1ea';
        x.beginPath(); x.arc(cx + rx * R, cy + ry * R, 16, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#fff'; x.font = '900 15px Nunito, sans-serif'; x.textAlign = 'center'; x.fillText(lb, cx, 192);
      });
      const down = g.buttons.map((b, i) => (b.pressed || b.value > 0.5) ? i : -1).filter(i => i >= 0);
      const txt = down.length ? 'Appuyé : ' + down.map(i => I.padLabel(i)).join(' + ') : 'Bouge les sticks et appuie sur les boutons pour les tester';
      if (live.textContent !== txt) live.textContent = txt;
      // gâchettes (LT / RT) en barres
      [[6, 215], [7, 290]].forEach(([i, bx]) => {
        const v = g.buttons[i] ? g.buttons[i].value : 0;
        x.fillStyle = '#1b2266'; x.fillRect(bx, 30, 18, 120); x.strokeRect(bx, 30, 18, 120);
        x.fillStyle = '#ffd23f'; x.fillRect(bx + 2, 148 - 116 * v, 14, 116 * v);
        x.fillStyle = '#fff'; x.font = '900 13px Nunito, sans-serif'; x.fillText(I.padLabel(i), bx + 9, 22);
      });
    };
    requestAnimationFrame(tick);
    // réglages de base
    const sets = el('div', 'pad-sets');
    const dz = el('div', 'setting', '<span>Zone morte du stick <small>(plus haut = le stick doit être poussé plus loin)</small></span>');
    const dzv = el('b', 'pad-val'), dzi = el('input');
    dzi.type = 'range'; dzi.min = 0.05; dzi.max = 0.5; dzi.step = 0.05; dzi.value = I.padSet('padDead');
    const showDz = () => { dzv.textContent = Math.round(dzi.value * 100) + ' %'; };
    showDz();
    dzi.addEventListener('input', () => { st.padDead = +dzi.value; showDz(); UT.Save.save(); });
    const dzw = el('div', 'pad-range'); dzw.appendChild(dzi); dzw.appendChild(dzv);
    dz.appendChild(dzw); sets.appendChild(dz);
    const tog = (label, key, after) => {
      const r = el('div', 'setting', `<span>${label}</span>`);
      const t = el('div', 'toggle' + (I.padSet(key) ? ' on' : ''));
      on(t, () => { st[key] = !I.padSet(key); t.classList.toggle('on', st[key]); UT.Save.save(); after && after(st[key]); });
      r.appendChild(t); sets.appendChild(r);
    };
    tog('Vibrations <small>(coups reçus, coups donnés, K.O.)</small>', 'padRumble', v => { if (v) I.rumbleSlot(0, 0.7, 0.7, 220, true); });
    tog('Stick droit = attaque dirigée <small>(pousse-le : attaque dans cette direction)</small>', 'padRStick');
    const row = el('div', 'setting', '<span>Tester la vibration</span>');
    row.appendChild(on(el('button', 'btn blue', 'Faire vibrer'), () => {
      if (!I.padCount()) { toast('Aucune manette détectée'); return; }
      if (!pads.some(q => q.rumble)) { toast('Cette manette ne peut pas vibrer dans le navigateur'); return; }
      I.rumbleSlot(0, 1, 1, 400, true);
    }));
    row.appendChild(on(el('button', 'btn ghost', 'Réglages de base'), () => {
      Object.assign(st, I.PAD_SET); I.resetBinds('pad'); UT.Save.save();
      toast('Manette remise aux réglages de base'); Menu.onPadChange && Menu.onPadChange();
    }));
    sets.appendChild(row);
    box.appendChild(sets);
    return box;
  }
  // Éditeur des commandes tactiles : on fait glisser les boutons et le joystick, on règle leur taille
  // et l'opacité du joystick. Enregistré dans settings.touchLayout / touchSize / stickAlpha.
  function touchEditor() {
    const I = UT.Input, Scr = UT.Screen, st = S().settings;
    let layout = st.touchLayout ? JSON.parse(JSON.stringify(st.touchLayout)) : null;
    let size = I.touchSize(), alpha = I.stickAlpha();
    const ACTS = ['attack', 'special', 'jump', 'dodge', 'guard', 'taunt', 'mouv'];
    if (layout && !layout.mouv) layout.mouv = I.MOUV_POS.slice();
    const L = el('div'); L.id = 'touch-edit';
    L.innerHTML = `<div class="te-split"><span>◀ Joystick</span><span>Boutons ▶</span></div>
      <div class="stick-base" data-act="stick"><div class="stick-knob"></div></div>
      <div class="tbtns">${ACTS.map(a => `<div class="tb tb-${a}" data-act="${a}">${a === 'mouv' ? '<i></i><b></b>' : ''}</div>`).join('')}</div>`;
    const apply = () => I.applyTouchLayout(L, layout, size, alpha);
    const bar = el('div', 'te-bar', '<b class="te-t">Fais glisser les boutons</b>');
    const range = (label, min, max, val, fmt, set) => {
      const w = el('label', '', label), r = el('input'), v = el('b', '', fmt(val));
      r.type = 'range'; r.min = min; r.max = max; r.step = 0.05; r.value = val;
      r.addEventListener('input', () => { set(+r.value); v.textContent = fmt(+r.value); apply(); });
      w.appendChild(r); w.appendChild(v); bar.appendChild(w);
      return v2 => { r.value = v2; v.textContent = fmt(v2); };
    };
    const setSize = range('Taille', 0.7, 1.3, size, v => Math.round(v * 100) + ' %', v => { size = v; });
    const setAlpha = range('Joystick', 0.15, 0.65, alpha, v => Math.round(v * 100) + ' %', v => { alpha = v; });
    const close = () => { L.remove(); removeEventListener('keydown', esc, true); };
    const esc = e => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); } };
    L._close = close;
    bar.appendChild(on(el('button', 'btn ghost', 'Par défaut'), () => {
      layout = null; size = 1; alpha = 0.35; setSize(1); setAlpha(0.35); apply();
    }));
    bar.appendChild(on(el('button', 'btn ghost', 'Annuler'), close));
    bar.appendChild(on(el('button', 'btn', 'Valider'), () => {
      st.touchLayout = layout; st.touchSize = size; st.stickAlpha = alpha; UT.Save.save();
      I.applyTouchLayout(document.getElementById('touch'));
      close(); toast('Commandes tactiles enregistrées');
    }));
    L.appendChild(bar);
    // position actuelle de chaque élément, en % de l'écran (pour passer du placement de base au placement libre)
    const current = () => {
      const o = {};
      for (const it of L.querySelectorAll('[data-act]')) {
        const r = it.getBoundingClientRect(), p = Scr.pt(r.left + r.width / 2, r.top + r.height / 2);
        o[it.dataset.act] = [+(p.x / Scr.w * 100).toFixed(2), +(p.y / Scr.h * 100).toFixed(2)];
      }
      return o;
    };
    // joystick à gauche du trait, boutons à droite (le jeu sépare l'écran en deux à 45 %)
    const LIM = { stick: [7, 43, 35, 92] }, BTN = [48, 96, 20, 94];
    let drag = null;
    L.addEventListener('pointerdown', e => {
      const it = e.target.closest('[data-act]');
      if (!it || !L.contains(it)) return;
      e.preventDefault();
      if (!layout) { layout = current(); apply(); }
      const p = Scr.pt(e.clientX, e.clientY), c = layout[it.dataset.act];
      drag = { it, id: e.pointerId, ox: c[0] - p.x / Scr.w * 100, oy: c[1] - p.y / Scr.h * 100 };
      it.classList.add('dragging');
      try { L.setPointerCapture(e.pointerId); } catch (_) { }
    });
    L.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const p = Scr.pt(e.clientX, e.clientY), a = drag.it.dataset.act, lim = LIM[a] || BTN;
      const x = Math.min(lim[1], Math.max(lim[0], p.x / Scr.w * 100 + drag.ox));
      const y = Math.min(lim[3], Math.max(lim[2], p.y / Scr.h * 100 + drag.oy));
      layout[a] = [+x.toFixed(2), +y.toFixed(2)];
      apply();
    });
    const up = e => { if (drag && e.pointerId === drag.id) { drag.it.classList.remove('dragging'); drag = null; } };
    L.addEventListener('pointerup', up); L.addEventListener('pointercancel', up);
    document.body.appendChild(L);
    addEventListener('keydown', esc, true);
    apply();
  }
  function showSettings() {
    UT.App.menuBg.mode = 'dim';
    const sc = screen('Paramètres', showMain);
    const st = S().settings;
    const p = el('div', 'panel');
    const slider = (label, key) => {
      const r = el('div', 'setting', `<span>${label}</span>`);
      const i = el('input'); i.type = 'range'; i.min = 0; i.max = 1; i.step = 0.05; i.value = st[key];
      i.addEventListener('input', () => { st[key] = +i.value; UT.Save.save(); UT.Audio.applyVolumes(); });
      r.appendChild(i); p.appendChild(r);
    };
    const toggle = (label, key, after) => {
      const r = el('div', 'setting', `<span>${label}</span>`);
      const t = el('div', 'toggle' + (st[key] ? ' on' : ''));
      on(t, () => { st[key] = !st[key]; t.classList.toggle('on', st[key]); UT.Save.save(); after && after(); });
      r.appendChild(t); p.appendChild(r);
    };
    p.appendChild(el('h4', '', 'Son'));
    slider('Volume général', 'master'); slider('Effets', 'sfx'); slider('Musique', 'music');
    if (UT.Audio.dansManette) toggle('Son dans la manette <small>(si ton casque est branché dessus)</small>', 'sonManette', UT.Audio.choisitSortie);
    p.appendChild(el('h4', '', 'Jeu'));
    toggle('Tremblement de l\'écran', 'shake');
    toggle('La caméra suit ton Toy', 'suivre');
    toggle('Arènes vivantes <small>(vague, gabians, ballons…)</small>', 'arenes');
    toggle('Afficher les PV en chiffres', 'showPct');
    toggle('Sauter avec « haut »', 'tapJump');
    toggle('Afficher les hitbox (debug)', 'hitboxes');
    const tr = el('div', 'setting', '<span>Contrôles tactiles</span>');
    const ts = el('select');
    [['auto', 'Automatique'], ['on', 'Toujours'], ['off', 'Jamais']].forEach(([v, l]) => { const o = el('option', '', l); o.value = v; if (st.touch === v) o.selected = true; ts.appendChild(o); });
    ts.style.width = 'auto';
    ts.addEventListener('change', () => { st.touch = ts.value; UT.Save.save(); });
    tr.appendChild(ts); p.appendChild(tr);
    const tl = el('div', 'setting', '<span>Boutons tactiles <small>(taille, placement, transparence du joystick)</small></span>');
    tl.appendChild(on(el('button', 'btn blue', 'Personnaliser'), touchEditor));
    p.appendChild(tl);
    const nm = el('div', 'setting', '<span>Ton pseudo</span>');
    const ni = el('input'); ni.type = 'text'; ni.maxLength = 14; ni.value = S().name; ni.style.width = 'min(220px, calc(var(--vw) * 40))';
    ni.addEventListener('change', () => {
      if (!UT.Save.validName(ni.value)) { toast('Pseudo : 3 caractères minimum (lettres, chiffres, espace, _ . -)'); ni.value = S().name; return; }
      S().name = UT.Save.cleanName(ni.value); ni.value = S().name; UT.Save.save();
    });
    nm.appendChild(ni); p.appendChild(nm);
    const cp = el('div', 'setting', '<span>Compte</span>');
    cp.appendChild(on(el('button', 'btn blue', UT.Compte.connecte() ? 'Mon compte' : 'Se connecter'), () => UT.Compte.show()));
    p.appendChild(cp);
    const fs = el('div', 'setting', '<span>Plein écran</span>');
    fs.appendChild(on(el('button', 'btn blue', 'Plein écran'), () => UT.App.fullscreen()));
    p.appendChild(fs);
    sc.c.appendChild(p);

    sc.c.appendChild(bindsPanel());
    const danger = el('div', 'panel', '<h4>Sauvegarde</h4>');
    danger.appendChild(on(el('button', 'btn red', 'Effacer ma progression'), () => {
      modal('Tout effacer ?', 'Ton or, tes Toy Coins, tes objets et tes stats seront remis à zéro. Impossible d\'annuler.', [
        { label: 'Annuler', cls: 'ghost' },
        { label: 'Effacer', cls: 'red', fn: () => { UT.Save.reset(); toast('Progression effacée'); showSettings(); } }
      ]);
    }));
    sc.c.appendChild(danger);
  }

  // ---------------- 11. Récompenses ----------------
  function showRewards() {
    UT.App.menuBg.mode = 'dim';
    const sc = screen('Récompenses', showMain);
    const d = S();
    const lv = el('div', 'panel', `<h4>Niveau ${UT.Save.level()}</h4><div class="progress"><b style="width:${UT.Save.levelProgress() * 100}%"></b></div>
      <small>${d.xp % 500} / 500 XP — chaque niveau donne 200 or</small>`);
    sc.c.appendChild(lv);
    // quotidien
    const today = UT.Save.today();
    const claimedToday = d.daily.last === today;
    const yest = new Date(); yest.setDate(yest.getDate() - 1);
    const yKey = yest.getFullYear() + '-' + (yest.getMonth() + 1) + '-' + yest.getDate();
    const streak = claimedToday ? d.daily.streak : (d.daily.last === yKey ? d.daily.streak : 0);
    const dayIdx = claimedToday ? (streak - 1) % 7 : streak % 7;
    const dp = el('div', 'panel', '<h4>Cadeau quotidien</h4>');
    const days = el('div', 'days');
    UT.Catalog.daily.forEach((r, i) => {
      const done = i < dayIdx || (claimedToday && i === dayIdx);
      const isToday = i === dayIdx && !claimedToday;
      const pic = done ? 'coffre-ouvert' : isToday ? 'cadeau' : 'coffre-ferme';
      days.appendChild(el('div', 'day' + (done ? ' done' : '') + (isToday ? ' today' : ''), `Jour ${i + 1}<img class="day-pic" src="assets/ui/${pic}.webp" alt="" draggable="false">${r.gold ? '<span class="ico-gold"></span> ' + r.gold : '<span class="ico-coin"></span> ' + r.coins}`));
    });
    dp.appendChild(days);
    const cb = el('button', 'btn', claimedToday ? 'Déjà récupéré — reviens demain' : 'Récupérer');
    cb.style.marginTop = '10px';
    cb.disabled = claimedToday;
    on(cb, () => {
      if (claimedToday) return;
      const r = UT.Catalog.daily[dayIdx];
      d.daily.last = today; d.daily.streak = streak + 1;
      UT.Save.give(r);
      UT.Audio.play('coin');
      toast('🎁 +' + (r.gold ? r.gold + ' or' : r.coins + ' Toy Coins'));
      showRewards();
    });
    dp.appendChild(cb);
    sc.c.appendChild(dp);
    // missions
    const mp = el('div', 'panel', '<h4>Missions</h4>');
    for (const m of UT.Catalog.missions) {
      const val = Math.min(m.goal, Math.floor(d.stats[m.stat] || 0));
      const done = val >= m.goal, claimed = d.claimed.includes(m.id);
      const row = el('div', 'mission', `<div class="grow"><b>${m.name}</b><div class="progress"><b style="width:${val / m.goal * 100}%"></b></div><small>${val} / ${m.goal}</small></div>
        <div>${m.reward.gold ? '<span class="ico-gold"></span> ' + m.reward.gold : '<span class="ico-coin"></span> ' + m.reward.coins}</div>`);
      const b = el('button', 'btn' + (claimed ? ' ghost' : ''), claimed ? '✔' : 'Récupérer');
      b.disabled = !done || claimed;
      on(b, () => { if (!done || claimed) return; d.claimed.push(m.id); UT.Save.give(m.reward); UT.Audio.play('coin'); showRewards(); });
      row.appendChild(b);
      mp.appendChild(row);
    }
    sc.c.appendChild(mp);
    const st = d.stats;
    sc.c.appendChild(el('div', 'panel', `<h4>Tes stats</h4>Combats : <b>${st.matches}</b> · Victoires : <b>${st.wins}</b> · KO : <b>${st.kos}</b> · Dégâts infligés : <b>${Math.floor(st.damage)}</b> · Tournois gagnés : <b>${st.tournaments}</b>`));
  }

  // ---------------- 12. Amis ----------------
  function showFriends() {
    UT.App.menuBg.mode = 'dim';
    const sc = screen('Amis', showMain);
    sc.c.appendChild(el('div', 'notice', '👥 Ta liste d\'amis est enregistrée sur cet appareil. Pour jouer ensemble : crée un salon et donne-leur le code.'));
    const add = el('div', 'row');
    const inp = el('input'); inp.type = 'text'; inp.placeholder = 'Pseudo de ton ami'; inp.maxLength = 14; inp.style.maxWidth = '260px';
    add.appendChild(inp);
    add.appendChild(on(el('button', 'btn', 'Ajouter'), () => {
      const n = UT.Save.cleanName(inp.value);
      if (!n) return;
      if (S().friends.some(f => f.name.toLowerCase() === n.toLowerCase())) return toast('Déjà dans ta liste');
      S().friends.push({ name: n, status: 'Hors ligne' }); UT.Save.save(); UT.Audio.play('select'); showFriends();
    }));
    sc.c.appendChild(add);
    const list = el('div');
    list.style.marginTop = '12px';
    S().friends.forEach((f, i) => {
      const r = el('div', 'card friend', `<div class="avatar">${esc(String(f.name || '?')[0].toUpperCase())}</div><div style="flex:1"><b>${esc(f.name)}</b></div>`);
      r.style.cursor = 'default';
      r.appendChild(on(el('button', 'btn blue', 'Inviter'), () => { UT.Audio.play('select'); UT.Net.createRoom(); }));
      r.appendChild(on(el('button', 'btn ghost', '✕'), () => { S().friends.splice(i, 1); UT.Save.save(); showFriends(); }));
      list.appendChild(r);
    });
    if (!S().friends.length) list.appendChild(el('p', '', 'Aucun ami pour le moment.'));
    sc.c.appendChild(list);
  }

  // ---------------- Miniature d'une arène (cadrée sur l'aire de combat) ----------------
  function drawStageThumb(cv, k) {
    const st = UT.STAGES[k];
    if (!st) return;
    const x = cv.getContext('2d'), W = cv.width, H = cv.height;
    let cam;
    if (st.view) {
      const v = st.view, z = Math.max(W / (v.r - v.l), H / (v.b - v.t));
      cam = { x: (v.l + v.r) / 2, y: (v.t + v.b) / 2, z };
    } else cam = { x: 0, y: -190, z: W / 1450 };
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    try { st.bg(x, W, H, cam, 120); } catch (e) { }
    x.setTransform(cam.z, 0, 0, cam.z, W / 2 - cam.x * cam.z, H / 2 - cam.y * cam.z);
    for (const p of st.platforms) if (!p.hidden) { try { UT.drawPlatform(x, p, st.style, 120); } catch (e) { } }
    x.setTransform(1, 0, 0, 1, 0, 0);
    const im = st.img;
    if (im && !(im.complete && im.naturalWidth)) im.addEventListener('load', () => drawStageThumb(cv, k), { once: true });
  }

  // ---------------- Choix de l'arène (cartes avec miniatures) ----------------
  // o = { title, current, random (true par défaut), musique (bouton pour la choisir aussi), onPick(stageId, choixBrut), onClose }
  function pickStage(o) {
    const prevNav = Menu.nav, prevBack = Menu.back;
    const ov = el('div', 'stage-pick');
    ov.appendChild(el('div', 'sp-head', `<h2>${o.title || 'Choisis ton arène'}</h2><p>${UT.STAGE_ORDER.length} arènes</p>`));
    titre(ov.querySelector('h2'));
    const grid = el('div', 'sp-grid');
    const keys = (o.random === false ? [] : ['random']).concat(UT.STAGE_ORDER);
    // colonnes selon le nombre d'arènes, pour que tout tienne sur un écran sans défiler
    grid.style.setProperty('--cols', keys.length <= 6 ? 3 : Math.ceil(keys.length / 2));
    const close = () => { ov.remove(); Menu.nav = prevNav; Menu.back = prevBack; };
    ov._close = () => { close(); if (o.onClose) o.onClose(); };
    const cards = keys.map((k, i) => {
      const c = el('button', 'sp-card' + (k === o.current ? ' cur' : ''));
      c.style.animationDelay = (i * 0.04) + 's';
      if (k === 'random') c.appendChild(el('div', 'sp-thumb sp-rand', '<span>?</span>'));
      else { const cv = el('canvas', 'sp-thumb'); cv.width = 384; cv.height = 216; drawStageThumb(cv, k); c.appendChild(cv); }
      c.appendChild(el('div', 'sp-name', k === 'random' ? 'Aléatoire' : UT.STAGES[k].name));
      if (k === o.current) c.appendChild(el('div', 'sp-tag', 'ACTUELLE'));
      on(c, () => {
        UT.Audio.play('select'); close();
        o.onPick(k === 'random' ? pick(UT.STAGE_ORDER) : k, k);
      });
      c.addEventListener('mousemove', () => { if (cur !== i) setF(i); }); // vrai mouvement seulement (pas la souris immobile sous la carte)
      grid.appendChild(c);
      return c;
    });
    ov.appendChild(grid);
    ov.appendChild(on(el('button', 'btn ghost sp-back', '‹ Retour'), () => { UT.Audio.play('back'); ov._close(); }));
    if (o.musique) {
      const mb = musicBtn(() => S().musique, v => { S().musique = v; UT.Save.save(); });
      mb.classList.add('sp-mus');
      mb.addEventListener('mousemove', () => { if (cards[cur] !== mb) setF(cards.indexOf(mb)); });
      ov.appendChild(mb); cards.push(mb); // au clavier et à la manette : la dernière case
    }
    let cur = 0;
    const setF = i => { cur = (i + cards.length) % cards.length; cards.forEach((c, j) => c.classList.toggle('focus', j === cur)); };
    setF(Math.max(0, keys.indexOf(o.current)));
    Menu.nav = code => {
      const cols = Math.max(1, cards.filter(c => c.offsetTop === cards[0].offsetTop).length);
      const mv = { ArrowRight: 1, KeyD: 1, ArrowLeft: -1, KeyA: -1, KeyQ: -1, ArrowDown: cols, KeyS: cols, ArrowUp: -cols, KeyW: -cols, KeyZ: -cols }[code];
      if (mv) { setF(cur + mv); UT.Audio.play('hover'); }
      else if (code === 'Enter' || code === 'Space' || code === 'KeyJ') cards[cur].click();
    };
    Menu.nav.full = true;
    Menu.back = ov._close;
    ui().appendChild(ov);
    return ov;
  }

  // ---------------- Choix de la musique ----------------
  // bouton « musique » (salons, choix de l'arène) : get() donne le morceau, set(id) l'enregistre
  function musicBtn(get, set) {
    const b = el('button', 'mus-btn');
    b.paint = () => { b.innerHTML = `<i>♪</i><span><small>MUSIQUE</small>${UT.Audio.titreDe(get())}</span><em>Changer ›</em>`; };
    b.paint(); b.dataset.key = 'r-mus';
    on(b, () => { if (b.disabled) return; UT.Audio.play('select'); pickMusic({ current: get(), onPick: v => { set(v); b.paint(); } }); });
    return b;
  }
  // toucher un morceau le choisit et le fait écouter ; « Valider » (ou toucher encore le même) ferme
  function pickMusic(o) {
    const prevNav = Menu.nav, prevBack = Menu.back, combat = !!UT.App.match;
    const ov = el('div', 'stage-pick mus-pick'), L = [['random', 'Aléatoire', 'Une musique de combat au hasard']].concat(UT.Audio.CHOIX);
    ov.appendChild(el('div', 'sp-head', '<h2>Choisis ta musique</h2><p>Touche un morceau pour l\'écouter</p>'));
    titre(ov.querySelector('h2'));
    const grid = el('div', 'mus-grid');
    let choix = L.some(m => m[0] === o.current) ? o.current : 'random', cur = 0;
    const close = () => {
      ov.remove(); Menu.nav = prevNav; Menu.back = prevBack;
      if (Menu.ecoute) { Menu.ecoute = false; if (!combat) UT.Audio.music('menu'); }
    };
    const cards = L.map(([id, nom, style], i) => {
      const c = el('button', 'mus-card', `<i>${id === 'random' ? '?' : '♪'}</i><span><b>${nom}</b><small>${style}</small></span>`);
      on(c, () => {
        setF(i);
        if (id === choix && (Menu.ecoute || id === 'random')) { UT.Audio.play('select'); return close(); }
        choix = id; o.onPick(id); paint();
        Menu.ecoute = true; UT.Audio.music(id === 'random' ? (combat ? UT.Audio.tire() : 'menu') : id);
      });
      c.addEventListener('mousemove', () => { if (cur !== i) setF(i); });
      grid.appendChild(c);
      return c;
    });
    const paint = () => cards.forEach((c, i) => c.classList.toggle('cur', L[i][0] === choix));
    const setF = i => { cur = (i + cards.length) % cards.length; cards.forEach((c, j) => c.classList.toggle('focus', j === cur)); if (cards[cur].isConnected) cards[cur].scrollIntoView({ block: 'nearest' }); };
    ov.appendChild(grid);
    ov.appendChild(on(el('button', 'btn sp-ok', 'Valider'), () => { UT.Audio.play('select'); close(); }));
    ov._close = close;
    Menu.nav = code => {
      const cols = Math.max(1, cards.filter(c => c.offsetTop === cards[0].offsetTop).length);
      const mv = { ArrowRight: 1, KeyD: 1, ArrowLeft: -1, KeyA: -1, KeyQ: -1, ArrowDown: cols, KeyS: cols, ArrowUp: -cols, KeyW: -cols, KeyZ: -cols }[code];
      if (mv) { setF(cur + mv); UT.Audio.play('hover'); }
      else if (code === 'Enter' || code === 'Space' || code === 'KeyJ') cards[cur].click();
    };
    Menu.nav.full = true;
    Menu.back = close;
    ui().appendChild(ov);
    paint(); setF(L.findIndex(m => m[0] === choix));
    return ov;
  }

  // rappel des commandes : les vrais réglages du joueur, avec les noms de sa manette (Xbox, PlayStation, Switch) ou de ses touches
  function commandes() {
    const I = UT.Input, A = UT.App, pad = A.joueAvec === 'pad' && I.padCount() > 0;
    if (A.touchOn && !pad && A.inputMode !== 'kb') return 'Joystick à gauche pour <b>bouger</b>, boutons à droite pour <b>sauter</b> et <b>attaquer</b>';
    const m = I.getMap(pad ? 'pad' : 'kb1'), nom = v => esc(pad ? I.padLabel(v) : I.keyLabel(v));
    const L = [['jump', 'sauter'], ['attack', 'attaque'], ['special', 'spécial'], ['mouv', 'Toy Mouv'], ['dodge', 'esquive'], ['guard', 'garde'], ['taunt', 'emote']];
    const bouge = pad ? '<b>Stick gauche</b>' : '<b>' + ['up', 'left', 'down', 'right'].filter(a => m[a].length).map(a => nom(m[a][0])).join(' ') + '</b>';
    return [bouge + ' bouger'].concat(L.filter(([a]) => m[a].length).map(([a, t]) => m[a].map(v => '<b>' + nom(v) + '</b>').join('/') + ' ' + t), '<b>' + (pad ? esc(I.padLabel(9)) : 'Échap') + '</b> pause').join(' · ');
  }

  // ---------------- Pause ----------------
  function showPause(match) {
    const cfg = match.cfg, stg = UT.STAGES[cfg.stage] || match.stage;
    const s = el('div', 'screen pause2');
    s.id = 'pause';
    const panel = el('div', 'pz-panel');
    panel.appendChild(titre(el('div', 'pz-title', 'Pause')));
    const modeTxt = cfg.training ? 'Entraînement' : cfg.mode === 'teams' ? 'Équipes' : 'Chacun pour soi';
    panel.appendChild(el('div', 'pz-sub', cfg.scene ? stg.name : `${stg.name} · ${modeTxt}`));
    const list = el('div', 'pz-list');
    const btns = [];
    const add = (label, ico, fn, cls) => {
      const b = el('button', 'pz-btn' + (cls ? ' ' + cls : ''), `<i>${UT.Brand.icon(ico, 34)}</i><span>${label}</span>`);
      on(b, () => { UT.Audio.play('select'); fn(b); });
      b.addEventListener('mousemove', () => { const i = btns.indexOf(b); if (cur !== i) setF(i); });
      list.appendChild(b); btns.push(b);
      return b;
    };
    const resume = () => UT.App.togglePause();
    add('Reprendre', 'p_play', resume, 'main');
    if (cfg.scene) add('Passer', 'p_arena', () => { UT.App.togglePause(); UT.Scenes.passer(); });
    if (!cfg.net) add('Recommencer', 'p_retry', () => { UT.App.togglePause(); UT.App.restart(); });
    if (cfg.training) { // en combat, l'arène et la musique se choisissent avant de lancer
      add('Changer d\'arène', 'p_arena', () => pickStage({
        title: 'Changer d\'arène', current: cfg.stage, random: false,
        onPick: k => { UT.App.lastCfg.stage = k; UT.App.togglePause(); UT.App.restart(); }
      }));
      add('Changer la musique', 'p_sound', () => pickMusic({ current: S().musique, onPick: v => { S().musique = v; UT.Save.save(); } }));
    }
    // son : réglage directement dans le menu
    const snd = el('div', 'pz-snd hidden');
    const st = S().settings;
    snd.innerHTML = `<label><span>Musique</span><input type="range" min="0" max="1" step="0.05" value="${st.music}"></label>
      <label><span>Effets</span><input type="range" min="0" max="1" step="0.05" value="${st.sfx}"></label>`;
    const [rm, rs] = snd.querySelectorAll('input');
    rm.oninput = () => { st.music = +rm.value; UT.Audio.applyVolumes(); UT.Save.save(); };
    rs.oninput = () => { st.sfx = +rs.value; UT.Audio.applyVolumes(); UT.Save.save(); };
    add('Son', 'p_sound', () => snd.classList.toggle('hidden'));
    list.appendChild(snd);
    const keys = el('div', 'pz-keys hidden');
    add('Commandes', 'p_keys', () => { keys.innerHTML = commandes(); keys.classList.toggle('hidden'); });
    list.appendChild(keys);
    add(cfg.spec ? 'Arrêter de regarder' : cfg.tour ? 'Quitter le tournoi' : cfg.net ? (cfg.net === 'host' ? 'Quitter (ferme le salon)' : 'Quitter le salon') : cfg.scene ? 'Retour à la carte' : 'Quitter le combat', 'p_quit', b => {
      if (!b.classList.contains('confirm')) { b.classList.add('confirm'); b.querySelector('span').textContent = 'Sûr ? Appuie encore'; return; }
      UT.App.quitMatch();
    }, 'quit');
    panel.appendChild(list);
    s.appendChild(panel);

    // côté droit : arène + état des joueurs
    const side = el('div', 'pz-side');
    const card = el('div', 'pz-stage');
    const cv = el('canvas'); cv.width = 480; cv.height = 270; drawStageThumb(cv, cfg.stage);
    card.appendChild(cv); card.appendChild(el('div', 'pz-sn', stg.name));
    side.appendChild(card);
    const pl = el('div', 'pz-players');
    for (const f of match.fighters) {
      const row = el('div', 'pz-p');
      row.style.setProperty('--pc', f.pcolor);
      row.appendChild(UT.Assets.portraitCanvas(f.charId, 40));
      const lives = cfg.training ? '∞' : (f.stocks > 6 ? '● ×' + f.stocks : '●'.repeat(Math.max(0, f.stocks)) || '—');
      row.appendChild(el('div', 'pz-pn', `<b>${esc(f.name)}</b><small>${UT.CHARS[f.charId] ? UT.CHARS[f.charId].name : ''}</small>`));
      row.appendChild(el('div', 'pz-pd', `<b>${UT.hpOf(f)} PV</b><small>${lives}</small>`));
      pl.appendChild(row);
    }
    side.appendChild(pl);
    s.appendChild(side);

    // clavier / manette
    let cur = 0;
    const setF = i => { if (i < 0) return; cur = (i + btns.length) % btns.length; btns.forEach((b, j) => b.classList.toggle('focus', j === cur)); };
    setF(0);
    Menu.nav = code => {
      if (code === 'ArrowDown' || code === 'KeyS') { setF(cur + 1); UT.Audio.play('hover'); }
      else if (code === 'ArrowUp' || code === 'KeyW' || code === 'KeyZ') { setF(cur - 1); UT.Audio.play('hover'); }
      else if (code === 'Enter' || code === 'Space' || code === 'KeyJ') btns[cur].click();
    };
    Menu.nav.full = true;
    Menu.back = null;
    ui().appendChild(s);
  }

  // ---------------- Résultats ----------------
  function showResults(res, cfg, reward) {
    clear();
    UT.App.menuBg.mode = 'none';
    const me = res.ranking.find(f => f.human && f.ctrl && f.ctrl.type === 'p1');
    const won = me && res.winners.includes(me);
    const podium = UT.Catalog.podiums.find(p => p.id === (won ? S().equip.podium : 'classique')) || UT.Catalog.podiums[0];
    const s = el('div', 'screen results');
    s.style.setProperty('--p0', podium.colors[0]);
    s.style.setProperty('--p1', podium.colors[1]);
    let title;
    if (cfg.mode === 'teams') title = 'Équipe ' + (UT.TEAMS[res.winnerTeam] || 'Bleue') + ' gagne !';
    else if (me && cfg.players.filter(p => p.kind === 'human').length === 1) title = won ? 'Victoire !' : 'Défaite…';
    else title = esc(res.winners[0].name) + ' gagne !';
    const top = el('div', 'topbar');
    top.appendChild(titre(el('h1', 'winner-title', title)));
    top.appendChild(el('div', 'spacer'));
    top.appendChild(el('div', 'wallet', walletHTML()));
    s.appendChild(top);
    const wrap = el('div', 'res-wrap');
    const pod = el('div', 'res-podium');
    const cv = el('canvas');
    pod.appendChild(cv);
    wrap.appendChild(pod);
    const podState = { t: 0 };
    const winners = (res.winners.includes(me) ? [me, ...res.winners.filter(f => f !== me)] : res.winners).slice(0, 2);
    UT.App.podiumDraw = () => {
      if (!cv.isConnected) { UT.App.podiumDraw = null; return; }
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) return;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      const ctx = cv.getContext('2d');
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      podState.t++;
      const W = cv.width, H = cv.height;
      // rayons BD, puis le podium équipé avec les vainqueurs (js/cosmetiques.js)
      ctx.save(); ctx.translate(W / 2, H * 0.55); ctx.globalAlpha = 0.4; ctx.fillStyle = podium.colors[1];
      for (let i = 0; i < 24; i += 2) { const a = i / 24 * Math.PI * 2 + podState.t * 0.0015, b = a + Math.PI / 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * W, Math.sin(a) * W); ctx.lineTo(Math.cos(b) * W, Math.sin(b) * W); ctx.fill(); }
      ctx.restore();
      const s = Math.min(H / 328, W / 330);
      ctx.save(); ctx.translate(W / 2, H - (UT.Cosmo.bas(podium.id) + 4) * s); ctx.scale(s, s);
      UT.Cosmo.podium(ctx, { nom: winners.map(f => UT.CHARS[f.charId].name).join(' & ') }, podium.id, podState.t, winners.map(f => UT.Assets.posePic(f.charId, f.skinId, 2))); // sa pose la plus joyeuse
      ctx.restore();
    };
    const side = el('div', 'res-side');
    res.ranking.forEach((f, i) => {
      const r = el('div', 'rank', `<div class="pos">${i + 1}</div>`);
      r.style.borderLeftColor = f.pcolor;
      r.appendChild(UT.Assets.portraitCanvas(f.charId, 46));
      r.appendChild(el('div', 'grow', `<b>${UT.Compte.nom(esc(f.name), f === me, f.or)}</b> <small>${UT.CHARS[f.charId].name}</small><br>
        <small>KO : ${f.stats.kos} · Chutes : ${f.stats.falls} · Dégâts : ${Math.floor(f.stats.dmgDealt)}</small>`));
      side.appendChild(r);
    });
    if (reward) {
      side.appendChild(el('div', 'panel', `<h4>Récompenses</h4><div class="reward">
        <div class="cur"><span class="ico-gold"></span>+${reward.gold}</div>
        ${reward.coins ? `<div class="cur"><span class="ico-coin"></span>+${reward.coins}</div>` : ''}
        <div class="cur">+${reward.xp} XP</div>
        ${reward.levelUp ? `<div class="cur" style="color:var(--gold)">NIVEAU ${UT.Save.level()} ! +${150 * reward.levelUp} or</div>` : ''}
      </div>`));
    }
    const foot = el('div', 'footer');
    if (cfg.kind === 'tournament') {
      foot.appendChild(on(el('button', 'btn huge', 'Continuer'), () => showTournament()));
    } else if (cfg.tour) {
      foot.appendChild(on(el('button', 'btn huge', 'Voir le tableau'), () => cfg.back()));
    } else {
      foot.appendChild(on(el('button', 'btn ghost', 'Menu'), () => cfg.back ? cfg.back() : showMain()));
      foot.appendChild(on(el('button', 'btn huge', 'Rejouer'), () => UT.App.restart()));
    }
    side.appendChild(foot);
    wrap.appendChild(side);
    s.appendChild(wrap);
    ui().appendChild(s);
    Menu.nav = code => { if (code === 'Enter') { const b = foot.querySelector('.btn.huge'); b && b.click(); } };
  }

  UT.Menu = Object.assign(Menu, {
    showMain, showPause, showResults, pickStage, musicBtn, drawStageThumb, trainingPanel, toast, modal, clear, showTournament, tourAdvance, el, on,
    showPlay, showOnline, showOffline, showLobby, showTraining, showLocker, showStarter, showWelcome, showStore, showLegends, showLegend, showSettings,
    showRewards, showFriends, charSelect, buyItem, humanPlayer, botPlayer, uniqueNames, screen, palFor, walletHTML, launch,
    BOT_NAMES, SLOT_TYPES
  });
})();
