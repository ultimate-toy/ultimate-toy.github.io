// ============================================================
//  ULTIMATE TOY - Jeu en ligne (salons avec code, combats en réseau)
//  L'hôte (celui qui crée le salon) fait tourner le combat ; les invités
//  envoient leurs touches et affichent l'état reçu 60 fois par seconde.
//  Le serveur (online-server.js) relaie les messages dans chaque salon.
// ============================================================
(function () {
  // Adresse du serveur en ligne.
  // Le jeu est distribué par GitHub Pages ; les combats en ligne passent par Render (voir EN-LIGNE.md).
  // Sur le PC (node server.js), vide = la même adresse que le jeu.
  const SERVER = /\.github\.io$/.test(location.hostname) ? 'wss://ultimate-toy.onrender.com/ws' : '';

  const ACTS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'special', 'dodge', 'guard', 'taunt', 'mouv'];
  const TAP = 1 << 11;
  const M = () => UT.Menu;
  const S = () => UT.Save.data;
  const el = (t, c, h) => M().el(t, c, h);
  const on = (e, fn) => M().on(e, fn);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------------- Vérification de ce qui arrive du réseau ----------------
  // (un joueur malveillant peut envoyer n'importe quoi : seules des valeurs connues entrent dans le jeu)
  const a = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  const nb = (v, min, max, def) => Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : def;
  const connu = (liste, id) => typeof id === 'string' && UT.Catalog[liste].some(x => x.id === id) ? id : undefined;
  const TEMPS = [0, 120, 180, 300, 480];
  function joueurSain(p) {
    p = p && typeof p === 'object' ? p : {};
    const char = a(UT.CHARS, p.char) ? p.char : 'elsaho';
    return {
      char, skin: UT.Catalog.skins.some(s => s.id === p.skin && s.char === char) ? p.skin : char + '_base',
      name: UT.Save.cleanName(p.name) || 'Joueur', emote: connu('emotes', p.emote), ko: connu('koEffects', p.ko), lvl: Math.round(nb(p.lvl, 1, 999, 1)),
      bot: p.bot === true,
      or: p.or === true // pseudo brillant : c'est le serveur qui le dit, après avoir vérifié le compte
    };
  }
  // la musique de l'hôte voyage avec l'arène (« stade__combat1 ») : le serveur relaie ce texte tel quel, il n'a pas besoin d'être mis à jour
  const court = id => id.replace('-', '');
  const joint = (stage, mus) => { const m = !stage.includes('__') && UT.Audio.CHOIX.find(c => c[0] === mus); return m ? stage + '__' + court(m[0]) : stage; };
  const separe = s => {
    const [stage, k] = String(s || '').split('__'), m = k && UT.Audio.CHOIX.find(c => court(c[0]) === k);
    return { stage, musique: m ? m[0] : 'random' };
  };
  // modes d'un salon : nom et nombre de joueurs
  const MODES = { ffa: ['Chacun pour soi', 4], teams: ['Équipes (2v2)', 4], melee: ['Mêlée générale', 8], tournoi: ['Tournoi', 32] };
  const NIVEAUX = ['Aucun', 'Facile', 'Moyen', 'Difficile', 'Expert', 'Légende'];
  // prime du champion : réduite selon la part de bots au départ du tournoi
  const primeDe = T => { const k = UT.Melee.part(T.bots, T.slots.length); return [Math.round(600 * k), Math.round(100 * k)]; };
  const reglesSaines = c => ({ mode: a(MODES, c.mode) ? c.mode : 'ffa', stocks: Math.round(nb(c.stocks, 1, 5, 3)), time: TEMPS.includes(c.time) ? c.time : 0 });
  function salonSain(m) {
    const c = m.cfg && typeof m.cfg === 'object' ? m.cfg : {}, q = separe(c.stage);
    return {
      code: String(m.code || '').replace(/[^A-Z0-9]/g, '').slice(0, 4), host: m.host | 0, playing: !!m.playing,
      cfg: Object.assign(reglesSaines(c), { exp: !!c.exp, bots: Array.from({ length: 8 }, (_, i) => { const b = Array.isArray(c.bots) && Array.isArray(c.bots[i]) ? c.bots[i] : []; return [Math.round(nb(b[0], 0, 5, 3)), Math.round(nb(b[1], 0, 3, 0))]; }), niv: Math.round(nb(c.niv, 0, 5, 0)), camps: [2, 3, 4].includes(c.camps) ? c.camps : 0, stage: UT.STAGE_ORDER.includes(q.stage) ? q.stage : 'random', musique: q.musique }),
      tour: tourSain(m.tour),
      players: (Array.isArray(m.players) ? m.players : []).slice(0, 32).map(p => Object.assign(joueurSain(p), { id: p && p.id | 0, camp: Math.round(nb(p && p.camp, 0, 3, 0)) }))
    };
  }
  // le tableau d'un tournoi : 8, 16 ou 32 places ; tab[n + 1][k] = la place qui a gagné le duel k du tour n
  function tourSain(T) {
    if (!T || typeof T !== 'object' || !Array.isArray(T.slots) || !Array.isArray(T.tab)) return null;
    const N = T.slots.length, nb = Math.log2(N);
    if (![8, 16, 32].includes(N) || T.tab.length !== nb + 1) return null;
    const place = i => Number.isInteger(i) && i >= 0 && i < N ? i : null;
    return {
      num: T.num | 0, bots: Math.round(nb(T.bots, 0, N, 0)), round: Math.max(0, Math.min(nb - 1, T.round | 0)), fin: place(T.fin), dans: nb0(T.dans), prets: Array.isArray(T.prets) ? T.prets.slice(0, 32) : [],
      cours: Array.from({ length: N / 2 }, (_, k) => !!(Array.isArray(T.cours) && T.cours[k])),
      tab: T.tab.map((L, r) => Array.from({ length: N >> r }, (_, k) => place(Array.isArray(L) ? L[k] : null))),
      slots: T.slots.map(s => Object.assign(joueurSain(s), { id: s && s.id | 0 }))
    };
  }
  const nb0 = v => Math.round(nb(v, 0, 60, 0));
  function combatSain(c) {
    if (!c || typeof c !== 'object' || !Array.isArray(c.players) || c.players.length < 2 || c.players.length > (c.mode === 'melee' || /^grande/.test(c.stage) ? 8 : 4)) return null;
    const q = separe(joint(String(c.stage || ''), c.musique)); // chez l'invité, la config passe ici deux fois : la musique est alors déjà séparée
    return Object.assign(reglesSaines(c), {
      tour: nb0(c.tour), stage: c.mode === 'melee' || q.stage === 'grande' ? 'grande' : UT.STAGE_ORDER.includes(q.stage) ? q.stage : UT.STAGE_ORDER[0], musique: q.musique, experimental: !!c.experimental, kind: 'online', rewardMul: 1.5,
      players: c.players.map((p, i) => Object.assign(joueurSain(p), { netId: p && p.netId | 0, team: c.mode === 'teams' ? Math.round(nb(p && p.team, 0, 3, 0)) : i, tag: 'J' + (i + 1) }))
    });
  }

  // ============================================================
  //  CONNEXION
  // ============================================================
  const Net = {
    ws: null, id: 0, room: null, chat: [], ping: 0,
    role: null,      // 'host' | 'guest' pendant un combat
    queue: [],       // invité : états reçus, joués un par image
    partis: [], vus: 0, recuT: 0,
    inputs: {},      // hôte : touches de chaque invité (id -> masque)
    view: null,      // écran du salon ouvert (pour le redessiner)
    connecting: null,

    url() {
      const o = SERVER || (window.localStorage && localStorage.getItem('ut_server')) || '';
      if (o) return o;
      if (location.protocol === 'file:') return '';
      return (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
    },
    online() { return !!(this.ws && this.ws.readyState === 1 && this.id); },

    // se connecte (un serveur gratuit endormi met jusqu'à ~1 min à se réveiller)
    connect(onWait) {
      if (this.online()) return Promise.resolve();
      if (this.connecting) return this.connecting;
      const url = this.url();
      if (!url) return Promise.reject(new Error('Lance le jeu avec « node server.js » (ou depuis Internet) pour jouer en ligne.'));
      const health = url.replace(/^ws/, 'http').replace(/\/ws$/, '/health');
      const t0 = Date.now();
      this.connecting = new Promise((resolve, reject) => {
        let woke = false;
        const fail = msg => { this.connecting = null; reject(new Error(msg)); };
        const open = () => {
          let ws;
          try { ws = new WebSocket(url); } catch (e) { return fail('Adresse du serveur invalide.'); }
          const to = setTimeout(() => { try { ws.close(); } catch (e) { } }, 10000);
          ws.onmessage = ev => {
            let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
            if (!m || typeof m !== 'object') return;
            if (m.t === 'hi') { clearTimeout(to); this.ws = ws; this.id = m.id; this.connecting = null; this.startPing(); resolve(); if (UT.Compte.brille()) UT.Compte.jeton().then(j => { if (j && this.ws === ws) this.send({ t: 'compte', jeton: j }); }).catch(() => { /* il brillera seulement chez moi */ }); }
            this.recv(m);
          };
          ws.onclose = () => {
            clearTimeout(to);
            if (this.ws === ws) this.lost();
            else if (this.connecting) fail('Impossible de joindre le serveur.');
          };
        };
        // on réveille d'abord le serveur par une simple requête, puis on ouvre la connexion temps réel
        const knock = () => {
          fetch(health, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
            if (j && j.ok) return open();
            throw new Error();
          }).catch(() => {
            if (Date.now() - t0 > 90000) return fail('Le serveur ne répond pas. Réessaie dans un moment.');
            if (!woke) { woke = true; onWait && onWait(); }
            setTimeout(knock, 2500);
          });
        };
        knock();
      });
      return this.connecting;
    },
    send(o) { if (this.ws && this.ws.readyState === 1) this.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); },
    startPing() {
      clearInterval(this._pt);
      this._pt = setInterval(() => { if (this.online()) this.send({ t: 'ping', at: performance.now() }); }, 3000);
      this.send({ t: 'ping', at: performance.now() });
    },
    leave() {
      if (this.room) this.send({ t: 'leave' });
      this.room = null; this.chat = []; this.view = null;
    },
    // connexion coupée
    lost() {
      this.ws = null; this.id = 0; clearInterval(this._pt);
      const had = this.room || this.role;
      this.room = null; this.view = null;
      if (!had) return;
      this.abort('Connexion au serveur perdue.');
    },
    // quitte le combat / le salon en cours et revient au menu en ligne
    abort(msg) {
      const A = UT.App, m = A.match;
      this.role = null; this.queue = [];
      if (m && m.cfg.net) {
        A.match = null; A.resize();
        document.body.classList.remove('ingame');
        A.showTouch(false);
        UT.Audio.music('menu');
      }
      M().toast(msg);
      M().showOnline();
    },

    // ---------------- messages reçus ----------------
    recv(m) {
      switch (m.t) {
        case 's':
          if (this.role !== 'guest') break;
          this.queue.push(m);
          if (this.queue.length > 300) this.queue.splice(0, 150); // onglet caché : on n'empile pas des minutes de combat
          break;
        case 'end': if (this.role === 'guest') this.queue.push({ end: m }); break;
        case 'in': this.inputs[m.id] = m.k | 0; break;
        case 'pong': this.ping = Math.round(performance.now() - m.at); if (this.view) this.view.ping(); break;
        case 'room': {
          const was = this.room;
          this.room = salonSain(m); this.recuT = performance.now();
          this.prime();
          if (this._wantRoom) { const f = this._wantRoom; this._wantRoom = null; f(); }
          else if (this.view) this.view.update(was);
          break;
        }
        case 'chat':
          this.chat.push({ sys: !!m.sys, id: m.id | 0, name: UT.Save.cleanName(m.name), txt: String(m.txt || '').slice(0, 120) }); if (this.chat.length > 60) this.chat.shift();
          if (this.view) this.view.chat();
          break;
        case 'start': {
          const c = combatSain(m.cfg), A = UT.App;
          if (!c || !this.room) break;
          if (A.match && A.match.cfg.net && (A.match.over || A.match.cfg.spec)) A.match = null; // tournoi : la suite n'attend pas
          if (A.match) break;
          if (m.role === 'vue') this.launch(c, 'guest', true);
          else if (c.players.some(p => p.netId === this.id)) this.launch(c, m.role === 'hote' && this.room.host === this.id || m.role === 'host' && c.tour ? 'host' : 'guest');
          break;
        }
        case 'vus': this.vus = m.n | 0; break; // combien de spectateurs regardent mon duel
        case 'forfait': this.retourTour(m.perdu ? 'Connexion trop lente : duel perdu' : m.gagne === true ? 'Ton adversaire est parti : tu passes au tour suivant !' : 'Un joueur est parti : combat terminé'); break;
        case 'gone': this.partis.push(m.id); this.replaceByBot(m.id); break;
        case 'closed':
          this.room = null; this.view = null;
          if (this.role || document.querySelector('.net-room')) this.abort('L\'hôte a fermé le salon.');
          break;
        case 'err':
          if (this._wantRoom) { this._wantRoom = null; if (this._waitBg) { this._waitBg.remove(); this._waitBg = null; } }
          if (this.view && this.room) this.view.update(); // un réglage refusé reprend sa vraie valeur
          M().toast('⚠ ' + esc(m.txt));
          break;
      }
    },

    // ============================================================
    //  COMBAT EN RÉSEAU
    // ============================================================
    // config reçue (ou envoyée) -> combat local : moi = joueur 1, les autres = joueurs distants
    launch(cfg, role, spec) {
      this.role = role; this.queue = []; this.inputs = {}; this.partis = []; this.vus = 0;
      const c = combatSain(cfg);
      c.players = c.players.map(p => {
        const base = { char: p.char, skin: p.skin, name: p.name, team: p.team, tag: p.tag, emote: p.emote, ko: p.ko, or: p.or };
        if (p.bot) return Object.assign(base, { kind: 'bot', level: Math.min(5, p.lvl) });
        return p.netId === this.id ? Object.assign(base, { kind: 'human', ctrlType: 'p1' }) : Object.assign(base, { kind: 'remote', netId: p.netId });
      });
      c.net = role; c.spec = !!spec;
      c.back = () => this.room ? roomScreen() : M().showOnline();
      UT.Audio.play('go');
      if (spec) return UT.App.startMatch(c); // on arrive en plein combat : pas d'écran VS
      M().launch(c);
    },
    // arrêter de regarder : retour au tableau
    finVue() { this.sansDirect = true; this.send({ t: 'voir', k: -1 }); this.retourTour(); },
    retourTour(msg) {
      const A = UT.App, m = A.match;
      this.role = null; this.queue = [];
      if (m && m.cfg.net) { A.match = null; A.resize(); document.body.classList.remove('ingame'); A.showTouch(false); UT.Audio.music('menu'); }
      if (msg) M().toast(msg);
      if (this.room) roomScreen(); else M().showOnline();
    },
    // champion du tournoi : la prime, une seule fois
    prime() {
      const T = this.room.tour;
      if (!T || T.fin === null || T.slots[T.fin].id !== this.id || this._prime === T.num) return;
      this._prime = T.num;
      const [or, pieces] = primeDe(T), d = S(); d.gold += or; d.coins += pieces; d.stats.tournaments++; UT.Save.save();
    },

    // branché par le constructeur du combat
    attach(m) {
      m.projSeq = 0;
      if (m.cfg.net === 'host') this.hostInit(m);
      else {
        m._demi = m.fighters.length > 4;
        m._me = m.fighters.find(f => f.ctrl && f.ctrl.type === 'p1');
        m._waitT = 0;
      }
    },

    // ---------------- Hôte ----------------
    hostInit(m) {
      const rec = m._rec = [];
      setTimeout(() => this.partis.forEach(id => this.replaceByBot(id)), 0); // partis pendant l'écran VS
      let depth = 0;
      const fx = m.fx;
      for (const k of EFFETS) {
        const orig = fx[k].bind(fx);
        fx[k] = (...a) => {
          if (m._recOn && depth === 0) rec.push([k, ser(a, 0)]);
          depth++;
          try { return orig(...a); } finally { depth--; }
        };
      }
      const sh = m.shake.bind(m);
      m.shake = n => { if (m._recOn) rec.push(['@s', n]); sh(n); };
    },
    hostStep(m) {
      m._recOn = true;
      try { m.step(); } finally { m._recOn = false; }
      if (m._endSent) return;
      const n = m._pas = (m._pas || 0) + 1;
      // duel de tournoi contre un bot, sans spectateur : juste un signe de vie de temps en temps
      if (m.cfg.tour && !m.over && !this.vus && !m.fighters.some(f => f.ctrl && f.ctrl.type === 'net')) { m._rec.length = 0; if (n % 120 === 0) this.send({ t: 's' }); return; }
      if (m.fighters.length > 4 && n % 2 && !m.over) return; // mêlée : 30 images par seconde suffisent (deux fois moins de données)
      const snap = { t: 's', f: m.frame, c: m.countdown, tl: m.timeLeft, e: m.ending, fl: m.flash, mc: m.cutT, mf: m.cutF, md: m.cutT > 0 && m.cutD >= 0 ? m.cutD : undefined, ar: UT.Arenes.pack(m), ft: m.finT || undefined, fv: m.finT ? [m.finV, m.finA] : undefined, cz: m.crazyT || undefined, F: m.fighters.map(packF), P: m.projs.map(p => packP(p, m)), N: m.minions.length ? UT.Mouv.packMinions(m) : undefined, E: m._rec.splice(0) };
      this.send(snap);
      if (m.over) {
        m._endSent = true;
        this.send({ t: 'end', places: m.fighters.map(f => f.place), wt: m._winTeam, w: m._winners || [], st: m.fighters.map(f => [f.stats.kos, f.stats.falls, Math.round(f.stats.dmgDealt), Math.round(f.stats.dmgTaken)]) });
      }
    },
    // un invité est parti en plein combat : un bot prend sa place
    replaceByBot(id) {
      const m = UT.App.match;
      if (!m || m.cfg.net !== 'host') return;
      for (const f of m.fighters) {
        if (!f.ctrl || f.ctrl.netId !== id) continue;
        f.ctrl = new UT.BotCtrl(3); if (f.ctrl.bind) f.ctrl.bind(f);
        f.isBot = true;
        M().toast(esc(f.name) + ' a quitté : un bot le remplace');
      }
    },

    // ---------------- Invité ----------------
    guestStep(m) { try { this.guestPas(m); } catch (e) { this.souci(m, e); } },
    // état reçu illisible : on l'ignore ; si ça continue, on quitte proprement le combat
    souci(m, e) {
      if (!m._soucis) console.warn('Combat en ligne : état illisible', e);
      m.fx.list = [];
      if ((m._soucis = (m._soucis || 0) + 1) > 90 && UT.App.match === m) { this.send({ t: 'leave' }); this.room = null; this.abort('Combat interrompu : les données reçues sont illisibles.'); }
    },
    guestPas(m) {
      // mes touches partent chez l'hôte (à chaque changement, et régulièrement pour rester à jour)
      if (m._me && m._me.ctrl) {
        const raw = m._me.ctrl.get();
        let k = 0;
        ACTS.forEach((a, i) => { if (raw[a]) k |= 1 << i; });
        if (m._me.ctrl.usesTapJump && m._me.ctrl.usesTapJump()) k |= TAP;
        if (k !== m._lastK || m.frame % 12 === 0) { this.send({ t: 'in', k }); m._lastK = k; }
      }
      const q = this.queue;
      if (m._demi && m._started && (m._tic = !m._tic) && q.length < 5) { this.extrapolate(m); m._waitT--; return this.guestIdle(m); }
      // petite réserve au départ pour absorber les à-coups du réseau
      if (!m._started) { if (q.length < 2) return this.guestIdle(m); m._started = true; }
      // trop d'avance accumulée : on rattrape (sans rejouer les sons en retard)
      if (q.length > 4) while (q.length > 2) this.apply(m, q.shift(), true);
      if (q.length) this.apply(m, q.shift(), false);
      else this.extrapolate(m);
      this.guestIdle(m);
    },
    guestIdle(m) {
      m.fx.update();
      if (m.shakeAmt > 0) m.shakeAmt *= 0.86;
      if (m.shakeAmt < 0.3) m.shakeAmt = 0;
      for (const f of m.fighters) {
        if (f.out || f.respawnT > 0) continue;
        f.updatePose();
        if (f.trail > 0 || f.state === 'dodge' || f.state === 'airdodge') {
          if (m.frame % 2 === 0) f.trailPts.push({ x: f.x, y: f.y, facing: f.facing, pose: UT.Draw.clonePose(f.pose), spr: UT.Sprites.pick(f), a: 0.5 });
        }
        for (const t of f.trailPts) t.a -= 0.06;
        f.trailPts = f.trailPts.filter(t => t.a > 0);
      }
    },
    extrapolate(m) {
      if (++m._waitT > 8) return; // le réseau traîne : on fige plutôt que d'inventer
      m.frame++;
      for (const f of m.fighters) { f.x += f.vx / 60; f.y += f.vy / 60; }
      for (const p of m.projs) { p.x += p.vx / 60; p.y += p.vy / 60; p.t++; }
      for (const q of m.minions) q.x += q.vx / 60;
    },
    apply(m, s, quiet) {
      if (s.end) return this.finish(m, s.end);
      m._waitT = 0;
      const n = v => Number.isFinite(v) ? v : 0;
      m.frame = n(s.f); m.countdown = n(s.c); m.timeLeft = n(s.tl); m.ending = n(s.e); m.flash = nb(s.fl, 0, 12, 0); m.cutT = n(s.mc); m.cutF = m.fighters[s.mf] ? s.mf : 0; m.cutD = m.fighters[s.md] ? s.md : -1; m.crazyT = n(s.cz);
      UT.Arenes.unpack(m, s.ar);
      m.finT = nb(s.ft, 0, 72, 0); if (Array.isArray(s.fv)) { m.finV = s.fv[0] | 0; m.finA = s.fv[1] | 0; }
      s.F.forEach((a, i) => { if (m.fighters[i]) unpackF(m.fighters[i], a); });
      // projectiles : on garde les mêmes objets d'une image à l'autre (mouvement fluide)
      const old = m._pmap || new Map(), next = new Map();
      m.projs = s.P.slice(0, 80).map(a => {
        let p = old.get(a[0]);
        if (!p) { p = Object.create(UT.Proj.prototype); p.hitCD = new Map(); }
        unpackP(p, a, m);
        next.set(a[0], p);
        return p;
      });
      m._pmap = next;
      UT.Mouv.unpackMinions(m, Array.isArray(s.N) ? s.N.slice(0, 60) : null);
      if (m.fx.list.length > 1500) m.fx.list.splice(0, 700);
      for (const e of s.E.slice(0, 300)) {
        try {
          if (e[0] === '@s') m.shake(nb(e[1], 0, 60, 0));
          else if (e[0] === '@a') { if (!quiet && typeof e[1] === 'string') UT.Audio.play(e[1], nb(+e[2], 0, 10, 0)); }
          else if (EFFETS.includes(e[0])) {
            const A = des(e[1], m, 0);
            if (DOSE[e[0]] && A[3] !== undefined) A[3] = nb(A[3], 0, 4, 1); // quantité d'éclats : jamais de quoi figer le jeu
            if (e[0] === 'add') { if (!A[0] || typeof A[0].type !== 'string') continue; A[0].life = nb(A[0].life, 1, 900, 20); }
            m.fx[e[0]](...A);
          }
        } catch (err) { }
      }
    },
    finish(m, e) {
      if (m.over) return;
      m.fighters.forEach((f, i) => {
        f.place = nb(e.places && e.places[i], 1, 8, m.fighters.length);
        const st = e.st && e.st[i]; if (st) Object.assign(f.stats, { kos: nb(st[0], 0, 20, 0), falls: nb(st[1], 0, 20, 0), dmgDealt: nb(st[2], 0, 5000, 0), dmgTaken: nb(st[3], 0, 5000, 0) });
      });
      const ranking = m.fighters.slice().sort((a, b) => a.place - b.place);
      let winners = (Array.isArray(e.w) ? e.w : []).map(i => m.fighters[i]).filter(Boolean);
      if (!winners.length) winners = [ranking[0]];
      m.over = true;
      this.role = null;
      const moi = m.fighters.find(f => f.human && f.ctrl && f.ctrl.type === 'p1');
      const perdu = moi && !winners.includes(moi);
      UT.Audio.play('victory', perdu ? 1 : 0); if (moi && !perdu) UT.Audio.play('voix');
      if (m.cfg.onEnd) m.cfg.onEnd({ ranking, winners, winnerTeam: [0, 1, 2, 3].includes(e.wt) ? e.wt : null, match: m });
    },

    // contrôleur d'un joueur distant (côté hôte)
    RemoteCtrl: class {
      constructor(id) { this.type = 'net'; this.netId = id; }
      get() { const k = Net.inputs[this.netId] | 0, o = {}; ACTS.forEach((a, i) => { if (k & (1 << i)) o[a] = true; }); return o; }
      usesTapJump() { return !!((Net.inputs[this.netId] | 0) & TAP); }
    }
  };

  // ---------------- Encodage compact de l'état ----------------
  const FK = ['x', 'y', 'vx', 'vy', 'facing', 'state', 'stateT', 'moveT', 'damage', 'stocks', 'out', 'respawnT', 'floatT', 'flashT', 'hitstop', 'invuln', 'intangible',
    'landT', 'airT', 'runT', 'flipT', 'fastFall', 'dodgeType', 'grounded', 'guardMeter', 'combo', 'comboT', 'trail', 'sprId', 'portraitId', 'transfoT', 'emoteT', 'mouvG', 'bugT', 'slowT', 'paraT', 'charmT', 'fimbuT', 'blindT', 'holdR', 'poisonT', 'hasteT', 'statueT', 'rireT', 'toileT', 'golemT', 'petK', 'chapT', 'chapM', 'glisseT', 'pouv', 'gelT', 'froidT', 'danseT', 'forceT', 'parfT', 'poisonC'];
  const BOOL = new Set(['out', 'fastFall', 'grounded']), TEXTE = new Set(['state', 'dodgeType']), TOY = new Set(['sprId', 'portraitId']);
  // effets que l'hôte peut rejouer chez les invités, et ceux dont le 4e réglage est une quantité
  const EFFETS = ['add', 'dust', 'spark', 'burst', 'ring', 'vfx', 'splash', 'text', 'dit', 'shock', 'spikes', 'pillar', 'lightning', 'slash', 'emote', 'ko'], DOSE = { dust: 1, spark: 1, burst: 1 };
  const r1 = v => Math.round(v * 10) / 10;
  function packF(f) {
    const a = FK.map(k => { const v = f[k]; return typeof v === 'number' ? r1(v) : typeof v === 'boolean' ? (v ? 1 : 0) : (v == null ? null : v); });
    a.push(f.move ? f.move.id : null);
    return a;
  }
  const connuToy = id => a(UT.CHARS, id) || a(UT.Sprites.chars, id);
  function unpackF(f, a) {
    FK.forEach((k, i) => {
      const v = a[i];
      if (BOOL.has(k)) f[k] = !!v;
      else if (v === null) f[k] = undefined;
      else if (TEXTE.has(k) ? typeof v === 'string' : TOY.has(k) ? connuToy(v) : typeof v === 'number') f[k] = v;
    });
    const mid = typeof a[FK.length] === 'string' ? a[FK.length] : null;
    if (!mid) f.move = null;
    else if (!f.move || f.move.id !== mid) f.move = (f.moves && (f.coup && f.coup(mid) || f.moves[mid] || Object.values(f.moves).find(x => x && x.id === mid))) || null;
  }
  function packP(p, m) {
    if (!p.nid) p.nid = ++m.projSeq;
    return [p.nid, p.type, r1(p.x), r1(p.y), r1(p.vx), r1(p.vy), p.t, p.r, p.color, p.color2, p.dir, p.vfxId, p.owner ? p.owner.id : -1, p.wave || 0];
  }
  function unpackP(p, a, m) {
    [, p.type, p.x, p.y, p.vx, p.vy, p.t, p.r, p.color, p.color2, p.dir, p.vfxId] = a;
    p.owner = m.fighters[a[12]] || m.fighters[0]; p.wave = a[13]; p.dead = false;
  }
  // arguments des effets : un combattant devient {$f: numéro}, le reste reste tel quel
  function ser(v, d) {
    if (v == null) return v;
    if (typeof v === 'number') return Math.round(v * 100) / 100;
    if (typeof v !== 'object') return typeof v === 'function' ? undefined : v;
    if (v instanceof UT.Fighter) return { $f: v.id };
    if (d > 4 || (typeof Node !== 'undefined' && v instanceof Node) || v instanceof Set || v instanceof Map) return null;
    if (Array.isArray(v)) return v.map(x => ser(x, d + 1));
    const o = {};
    for (const k in v) { if (typeof v[k] !== 'function') o[k] = ser(v[k], d + 1); }
    return o;
  }
  function des(v, m, d) {
    if (v == null || typeof v !== 'object') return v;
    if (d > 6) return null;
    if (v.$f !== undefined) return m.fighters[v.$f];
    if (Array.isArray(v)) return v.slice(0, 200).map(x => des(x, m, d + 1));
    const o = {};
    for (const k in v) if (k !== '__proto__') o[k] = des(v[k], m, d + 1);
    return o;
  }

  // les sons joués par le combat de l'hôte sont rejoués chez les invités
  const play0 = UT.Audio.play;
  UT.Audio.play = function (name, p) {
    const m = UT.App && UT.App.match;
    if (m && m._recOn && name !== 'victory' && name !== 'voix') m._rec.push(['@a', name, p || 0]); // chacun entend sa propre fin
    return play0.call(this, name, p);
  };

  // ============================================================
  //  MENUS EN LIGNE
  // ============================================================
  function profile() {
    const ch = UT.Save.mainToy();
    return { name: S().name, char: ch, skin: UT.Save.skinFor(ch).id, emote: S().equip.emote, ko: S().equip.ko, lvl: UT.Save.level() };
  }
  // connexion avec une fenêtre d'attente, puis action
  function withServer(then) {
    if (Net.online()) return then();
    const bg = M().modal('Connexion…', '<div class="spinner"></div><div class="searching net-wait">Connexion au serveur</div>', [{ label: 'Annuler', cls: 'ghost', fn: () => { bg._x = true; } }]);
    Net.connect(() => { const w = bg.querySelector('.net-wait'); if (w) w.innerHTML = 'Le serveur se réveille…<br><small>Ça peut prendre jusqu\'à 1 minute la première fois.</small>'; })
      .then(() => { if (bg._x) return; bg.remove(); then(); })
      .catch(e => { if (bg._x) return; bg.remove(); M().toast('⚠ ' + esc(e.message)); });
  }
  function waitRoom(msg) {
    const bg = M().modal(msg, '<div class="spinner"></div>', [{ label: 'Annuler', cls: 'ghost', fn: () => { Net._wantRoom = null; Net._waitBg = null; Net.leave(); } }]);
    Net._waitBg = bg; Net.chat = [];
    Net._wantRoom = () => { bg.remove(); Net._waitBg = null; roomScreen(); };
  }
  function createRoom(mode) {
    withServer(() => {
      waitRoom('Création du salon…');
      const ouvre = Net._wantRoom;
      Net._wantRoom = () => { ouvre(); if (mode && Net.room.cfg.mode !== mode) M().toast('⚠ Le serveur en ligne n\'a pas encore ce mode'); };
      Net.send(Object.assign({ t: 'create', mode }, profile()));
    });
  }
  function joinRoom() {
    const bg = M().modal('Rejoindre un salon', '<p class="net-help">Entre le code donné par ton ami :</p><input class="net-code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD">', [
      { label: 'Annuler', cls: 'ghost' },
      { label: 'Rejoindre', cls: 'green', fn: () => go(inp.value) }
    ]);
    const inp = bg.querySelector('.net-code');
    inp.addEventListener('input', () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4); });
    inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { bg.remove(); go(inp.value); } });
    setTimeout(() => inp.focus(), 50);
    function go(code) {
      code = String(code || '').toUpperCase();
      if (code.length !== 4) return M().toast('Le code fait 4 caractères');
      withServer(() => { waitRoom('Connexion au salon #' + code + '…'); Net.send(Object.assign({ t: 'join', code }, profile())); });
    }
  }

  // ---------------- Écran du salon ----------------
  function roomScreen() {
    const R = () => Net.room;
    if (!R()) return M().showOnline();
    if (R().tour) return tourScreen();
    UT.App.menuBg.mode = 'dim';
    const leave = () => { Net.leave(); M().showOnline(); };
    const sc = M().screen('Salon en ligne', leave, 'salon net-room');
    const info = el('div', 'room-info');
    sc.top.insertBefore(info, sc.top.querySelector('.spacer'));
    const main = el('div', 'salon-main'), left = el('div', 'salon-left'), right = el('div', 'salon-right');
    main.appendChild(left); main.appendChild(right); sc.c.appendChild(main);
    const slotsEl = el('div', 'pslots'), picker = el('div', 'picker');
    left.appendChild(slotsEl); left.appendChild(picker);
    const rules = el('div', 'panel rules');
    const stageBtn = el('button', 'stage-btn');
    const musBtn = M().musicBtn(() => R() ? R().cfg.musique : 'random', v => sendCfg({ musique: v })); // l'hôte la choisit, les autres la voient
    const foot = el('div', 'salon-foot');
    right.appendChild(stageBtn); right.appendChild(musBtn); right.appendChild(rules); right.appendChild(foot);

    // discussion (vraie, entre joueurs du salon)
    const chat = el('div', 'panel chat', '<h4>Discussion</h4>');
    const log = el('div', 'log'); chat.appendChild(log);
    const form = el('form'), inp = el('input');
    inp.type = 'text'; inp.maxLength = 80; inp.placeholder = 'Écris un message…';
    form.appendChild(inp); form.appendChild(el('button', 'btn blue', 'Envoyer'));
    const say = t => { t = (t || '').trim(); if (t) { Net.send({ t: 'chat', txt: t }); UT.Audio.play('hover'); } };
    form.addEventListener('submit', e => { e.preventDefault(); say(inp.value); inp.value = ''; inp.blur(); });
    inp.addEventListener('keydown', e => e.stopPropagation());
    chat.appendChild(form);
    const quick = el('div', 'quick');
    for (const q of ['Salut !', 'Bonne chance !', 'Prêt ?', 'GG', '😎']) quick.appendChild(on(el('span', 'chip', q), () => say(q)));
    chat.appendChild(quick);
    right.appendChild(chat);

    const isHost = () => R() && R().host === Net.id;
    const campDe = i => (R().players[i] ? R().players[i].camp : R().cfg.bots[i][1]) % R().cfg.camps;
    const colorOf = i => R().cfg.camps ? (R().players[i] || R().cfg.bots[i][0] ? UT.TEAMCOLORS[campDe(i)] : '#8088b8') : R().cfg.mode === 'teams' ? UT.TEAMCOLORS[i % 2] : UT.PCOLORS[i % 8];
    const places = () => MODES[R().cfg.mode][1], tournoi = () => R().cfg.mode === 'tournoi';

    function renderInfo() {
      info.innerHTML = `<span class="code">#${esc(R().code)}</span><span class="st">${R().playing ? 'EN COMBAT' : 'EN LIGNE'}</span><span class="st net-ping">${Net.ping ? Net.ping + ' ms' : ''}</span>`;
    }
    function renderSlots() {
      slotsEl.innerHTML = '';
      M().clearPreviews && M().clearPreviews();
      slotsEl.style.setProperty('--n', 4);
      slotsEl.className = 'pslots' + (tournoi() ? ' inscrits' : places() > 4 ? ' huit' : '');
      if (tournoi()) return renderInscrits();
      for (let i = 0; i < places(); i++) {
        const p = R().players[i];
        const card = el('div', 'pslot' + (p && p.id === Net.id ? ' me' : '') + (p ? '' : ' empty'));
        card.style.setProperty('--tc', colorOf(i));
        const b0 = R().cfg.bots[i];
        if (!p && places() > 4) { // un bot : l'hôte règle sa difficulté et son camp
          card.classList.add('robot'); card.classList.toggle('empty', !b0[0]);
          const regle = (j, v) => { const L = R().cfg.bots.map(x => x.slice()); L[i][j] = v; UT.Audio.play('select'); sendCfg({ bots: L }); };
          const bouton = (cls, txt, titre, fn) => { const x = el(isHost() ? 'button' : 'div', 'camp ' + cls, txt + (isHost() ? ' ›' : '')); if (isHost()) { x.title = titre; x.dataset.key = cls + '-' + i; on(x, fn); } card.appendChild(x); };
          card.appendChild(el('div', 'bot-nom', b0[0] ? 'Bot' : 'Place libre'));
          bouton('niv', b0[0] ? NIVEAUX[b0[0]] : 'Aucun', 'Difficulté du bot', () => regle(0, (b0[0] + 1) % 6));
          if (R().cfg.camps && b0[0]) bouton('eq', UT.TEAMS[campDe(i)], 'Changer d\'équipe', () => regle(1, (campDe(i) + 1) % R().cfg.camps));
          slotsEl.appendChild(card); continue;
        }
        if (!p) {
          card.appendChild(el('div', 'searching2', `<div class="ring"></div>En attente…<br><small>Code <b>#${esc(R().code)}</b></small>`));
          slotsEl.appendChild(card); continue;
        }
        const tag = (p.id === R().host ? 'HÔTE' : 'J' + (i + 1)) + (p.id === Net.id ? ' · TOI' : '');
        card.appendChild(el('div', 'ps-head', `<span class="tag">${tag}</span>`));
        const stg = el('div', 'stage');
        if (UT.CHARS[p.char]) {
          const cv = el('canvas');
          UT.Previews.add(cv, { char: p.char, skin: p.skin, pal: M().palFor(p.char, p.skin), pose: 1 + (UT.CHAR_ORDER.indexOf(p.char) + i) % 3, zoom: 165, floor: 0.97, facing: i % 2 ? -1 : 1 });
          stg.appendChild(cv);
        }
        card.appendChild(stg);
        card.appendChild(el('div', 'ps-name', `<b>${UT.CHARS[p.char] ? UT.CHARS[p.char].name : '?'}</b><small><i class="lvb">${p.lvl | 0}</i>${UT.Compte.nom(esc(p.name), p.id === Net.id, p.or)}</small>`));
        if (R().cfg.mode === 'teams') card.appendChild(el('div', 'ps-ctl', `<div class="status ready">${i % 2 ? 'Équipe bleue' : 'Équipe rouge'}</div>`));
        if (R().cfg.camps) {
          const b = el(isHost() ? 'button' : 'div', 'camp', UT.TEAMS[p.camp % R().cfg.camps] + (isHost() ? ' ›' : ''));
          if (isHost()) { b.title = 'Changer d\'équipe'; b.dataset.key = 'camp-' + p.id; on(b, () => { UT.Audio.play('select'); Net.send({ t: 'camp', id: p.id, camp: (p.camp + 1) % R().cfg.camps }); }); }
          card.appendChild(b);
        }
        slotsEl.appendChild(card);
      }
    }
    // tournoi : jusqu'à 32 joueurs, donc une liste de portraits au lieu des grandes cartes
    function renderInscrits() {
      R().players.forEach((p, i) => {
        const d = el('div', 'inscrit' + (p.id === Net.id ? ' me' : ''));
        d.style.setProperty('--tc', colorOf(i));
        d.appendChild(UT.Assets.portraitCanvas(p.char, 54));
        d.appendChild(el('div', '', `<b>${UT.Compte.nom(esc(p.name), p.id === Net.id, p.or)}</b><small>${UT.CHARS[p.char].name}${p.id === R().host ? ' · hôte' : ''}</small>`));
        slotsEl.appendChild(d);
      });
      const n = R().players.length, N = n > 16 ? 32 : n > 8 ? 16 : 8;
      slotsEl.appendChild(el('div', 'inscrit vide', `<div><b>${n} inscrit${n > 1 ? 's' : ''} · tableau de ${N}</b><small>${N - n ? (N - n) + ' place' + (N - n > 1 ? 's' : '') + ' pour des bots' : 'Tableau complet'} · 32 joueurs maximum · code <b>#${esc(R().code)}</b></small></div>`));
    }
    function renderPicker() {
      picker.innerHTML = '';
      const me = R().players.find(p => p.id === Net.id);
      for (const id of UT.CHAR_ORDER.concat(UT.Save.owns('legends', 'toyran') ? ['toyran'] : [])) {
        if (!UT.CHARS[id]) continue;
        const own = UT.Save.owns('legends', id);
        const pk = el('div', 'pk' + (me && me.char === id ? ' sel' : '') + (own ? '' : ' lock'));
        pk.title = UT.CHARS[id].name;
        pk.appendChild(UT.Assets.portraitCanvas(id, 62));
        on(pk, () => {
          if (!own) return M().toast('🔒 Débloque ' + UT.CHARS[id].name + ' dans le Toy Store');
          S().lastChar = id; UT.Save.save();
          UT.Audio.play('select');
          Net.send({ t: 'pick', char: id, skin: UT.Save.skinFor(id).id });
        });
        pk.dataset.key = 'pk-' + id;
        picker.appendChild(pk);
      }
    }
    // réglages : l'hôte les change, les autres les voient
    function stepper(key, label, opts, get, set) {
      const w = el('div', 'stp'); w.dataset.nav = '1'; w.dataset.key = key;
      w.appendChild(el('span', 'stp-l', label));
      const a = el('span', 'stp-a', '◀'), v = el('span', 'stp-v'), b = el('span', 'stp-a', '▶');
      w.appendChild(a); w.appendChild(v); w.appendChild(b);
      const idx = () => Math.max(0, opts.findIndex(o => String(o[0]) === String(get())));
      v.textContent = opts[idx()][1];
      w._step = d => { const o = opts[(idx() + d + opts.length) % opts.length]; UT.Audio.play('hover'); set(o[0]); v.textContent = o[1]; };
      a.addEventListener('click', e => { e.stopPropagation(); w._step(-1); });
      b.addEventListener('click', e => { e.stopPropagation(); w._step(1); });
      v.addEventListener('click', () => w._step(1));
      return w;
    }
    const sendCfg = patch => { if (!R()) return; const c = Object.assign({}, R().cfg, patch); c.stage = joint(c.stage, c.musique); Net.send({ t: 'cfg', cfg: c }); };
    // part des gains : plus il y a de bots, moins la partie rapporte
    function gainsSalon() {
      const n = R().players.length;
      if (tournoi()) { const N = n > 16 ? 32 : n > 8 ? 16 : 8; return UT.Melee.part(N - n, N); }
      const b = R().cfg.bots.filter((x, i) => i >= n && x[0]).length; return UT.Melee.part(b, n + b);
    }
    function renderRules() {
      const c = R().cfg;
      const memeNiv = () => { const L = c.bots.slice(R().players.length).map(b => b[0]); return L.every(v => v === L[0]) ? L[0] || 0 : -1; };
      rules.innerHTML = '<h4>Règles</h4>';
      if (places() > 4) rules.appendChild(el('div', 'gains', `Gains <b>${Math.round(gainsSalon() * 100)} %</b><small>plus il y a de bots, moins ça rapporte</small>`));
      if (isHost()) {
        const g = el('div', 'hostopts');
        g.appendChild(stepper('r-mode', 'Mode', Object.keys(MODES).map(k => [k, MODES[k][0]]), () => c.mode, v => sendCfg(Object.assign({ mode: v }, v === 'tournoi' ? { stocks: 2, time: 180 } : c.mode === 'tournoi' ? { stocks: 3, time: 0 } : {}))));
        if (c.mode === 'melee') g.appendChild(stepper('r-camps', 'Camps', [[0, 'Chacun pour soi'], [2, '2 équipes'], [3, '3 équipes'], [4, '4 équipes']], () => c.camps, v => sendCfg({ camps: +v })));
        if (c.mode === 'melee') g.appendChild(stepper('r-bots', 'Bots', (memeNiv() < 0 ? [[-1, 'Au choix']] : []).concat([[0, 'Aucun'], ...[1, 2, 3, 4, 5].map(n => [n, 'Tous : ' + NIVEAUX[n]])]), memeNiv, v => { if (+v >= 0) sendCfg({ bots: c.bots.map(b => [+v, b[1]]) }); }));
        if (c.mode === 'tournoi') g.appendChild(stepper('r-niv', 'Bots', [[0, 'De plus en plus forts'], ...[1, 2, 3, 4, 5].map(n => [n, NIVEAUX[n]])], () => c.niv, v => sendCfg({ niv: +v })));
        g.appendChild(stepper('r-stocks', 'Vies', [1, 2, 3, 4, 5].map(n => [n, n + (n > 1 ? ' vies' : ' vie')]), () => c.stocks, v => sendCfg({ stocks: +v })));
        g.appendChild(stepper('r-time', 'Temps', [[0, 'Illimité'], [120, '2 min'], [180, '3 min'], [300, '5 min'], [480, '8 min']], () => c.time, v => sendCfg({ time: +v })));
        g.appendChild(stepper('r-exp', 'Règles', [[0, 'Normales'], [1, 'Expé 🧪']], () => c.exp ? 1 : 0, v => sendCfg({ exp: +v === 1 })));
        rules.appendChild(g);
      } else {
        const t = { 0: 'Illimité', 120: '2 min', 180: '3 min', 300: '5 min', 480: '8 min' };
        rules.appendChild(el('div', 'net-rules', `<p><span>Mode</span><b>${MODES[c.mode][0]}</b></p>${c.mode === 'melee' ? `<p><span>Camps</span><b>${c.camps ? c.camps + ' équipes' : 'Chacun pour soi'}</b></p>` : ''}<p><span>Vies</span><b>${c.stocks}</b></p><p><span>Temps</span><b>${t[c.time] || 'Illimité'}</b></p><p><span>Règles</span><b>${c.exp ? 'Expé 🧪' : 'Normales'}</b></p><small>Seul l'hôte change les règles.</small>`));
      }
      // arène
      stageBtn.innerHTML = '';
      const k = c.mode === 'melee' ? 'grande' : c.stage;
      if (k === 'random' || !UT.STAGES[k]) stageBtn.appendChild(el('div', 'sp-rand', '<span>?</span>'));
      else { const cv = el('canvas'); cv.width = 240; cv.height = 135; M().drawStageThumb(cv, k); stageBtn.appendChild(cv); }
      stageBtn.appendChild(el('span', 'sbn', '<small>ARÈNE</small>' + (UT.STAGES[k] ? UT.STAGES[k].name : 'Aléatoire')));
      stageBtn.appendChild(el('span', 'sbc', isHost() && k !== 'grande' ? 'Changer ›' : ''));
      stageBtn.disabled = !isHost() || k === 'grande'; musBtn.disabled = !isHost();
      musBtn.paint();
    }
    on(stageBtn, () => {
      if (!isHost() || R().cfg.mode === 'melee') return;
      UT.Audio.play('select');
      M().pickStage({ current: R().cfg.stage, onPick: (k, raw) => { sendCfg({ stage: raw }); roomScreen(); } });
    });
    function renderFoot() {
      foot.innerHTML = '';
      const n = R().players.length;
      if (isHost()) {
        foot.appendChild(el('div', 'grow', `<small>${n < 2 ? 'Partage le code <b>#' + esc(R().code) + '</b> à tes amis' : n + ' joueurs · tu peux lancer !'}</small>`));
        const b = on(el('button', 'btn huge ' + (n < 2 ? 'ghost' : 'go'), tournoi() ? 'Lancer le tournoi' : 'Combattre !'), startGame);
        b.dataset.launch = '1'; b.dataset.key = 'go';
        foot.appendChild(b);
      } else {
        foot.appendChild(el('div', 'grow', '<small>L\'hôte lance le combat quand tout le monde est là.</small>'));
        foot.appendChild(el('div', 'net-waithost', '<div class="ring"></div>En attente de l\'hôte'));
      }
    }
    function renderChat() {
      log.innerHTML = '';
      for (const m of Net.chat) {
        const p = el('p', m.sys ? 'sys' : '');
        if (m.sys) p.textContent = m.txt;
        else {
          const i = R() ? R().players.findIndex(x => x.id === m.id) : -1;
          const b = el('b', '', esc(m.name) + ' : '); b.style.color = i >= 0 ? colorOf(i) : '#fff';
          p.appendChild(b); p.appendChild(document.createTextNode(m.txt));
        }
        log.appendChild(p);
      }
      log.scrollTop = log.scrollHeight;
    }
    function startGame() {
      const r = R();
      if (!isHost()) return;
      if (r.players.length < 2) return M().toast('Il faut au moins 2 joueurs : partage le code #' + esc(r.code));
      const c = r.cfg, teams = c.mode === 'teams';
      if (teams && r.players.length < 2) return M().toast('Il faut 2 équipes');
      const auHasard = () => UT.STAGE_ORDER[Math.floor(Math.random() * UT.STAGE_ORDER.length)], mus = () => c.musique === 'random' ? UT.Audio.tire() : c.musique;
      if (tournoi()) { // le serveur tire le tableau au sort et lance tous les duels
        const L = UT.STAGE_ORDER.slice().sort(() => Math.random() - 0.5);
        return Net.send({ t: 'start', cfg: { bots: UT.Melee.bots(32, r.players), arenes: [0, 1, 2, 3, 4].map(i => joint(UT.STAGES[c.stage] ? c.stage : L[i % L.length], mus())) } });
      }
      const stage = c.mode === 'melee' ? 'grande' : c.stage === 'random' || !UT.STAGES[c.stage] ? auHasard() : c.stage;
      const cfg = {
        mode: c.mode, stocks: c.stocks, time: c.time, stage: joint(stage, mus()), experimental: c.exp, kind: 'online', // au hasard : le même morceau pour tous
        rewardMul: 1.5,
        players: r.players.map((p, i) => ({ netId: p.id, char: p.char, skin: p.skin, name: p.name, emote: p.emote, ko: p.ko, or: p.or, team: teams ? i % 2 : i, tag: 'J' + (i + 1) }))
      };
      if (c.mode === 'melee') cfg.bots = UT.Melee.bots(8, r.players); // leurs noms et leurs Toys
      Net.send({ t: 'start', cfg });
      if (c.mode === 'melee') return; // le serveur renvoie le combat avec les bots et les équipes
      Net.launch(cfg, 'host');
    }

    Net.view = {
      update(was) {
        if (!document.body.contains(sc.s)) { Net.view = null; return; }
        if (R().tour) return tourScreen();
        if (was && was.players.length < R().players.length) UT.Audio.play('coin');
        renderInfo(); renderSlots(); renderPicker(); renderRules(); renderFoot();
      },
      chat() { if (document.body.contains(sc.s)) renderChat(); else Net.view = null; },
      ping() { if (document.body.contains(sc.s)) renderInfo(); else Net.view = null; }
    };
    renderInfo(); renderSlots(); renderPicker(); renderRules(); renderFoot(); renderChat();
    M().nav = code => { if (code === 'Enter' && document.activeElement !== inp && isHost()) startGame(); };
  }

  // ---------------- Tournoi : le tableau, et les combats à regarder en direct ----------------
  const TITRES = ['Finale', 'Demies', 'Quarts', '8es de finale', '16es de finale'];
  function tourScreen() {
    const R = () => Net.room, leave = () => { Net.leave(); M().showOnline(); };
    UT.App.menuBg.mode = 'dim';
    const sc = M().screen('Tournoi', leave, 'net-room net-tour');
    const etat = el('div', 'tour-etat'), br = el('div', 'bracket tour'), foot = el('div', 'footer');
    sc.c.appendChild(etat); sc.c.appendChild(br); sc.c.appendChild(foot);
    const num = R().tour.num;
    if (Net._tour !== num) { Net._tour = num; Net.sansDirect = false; }
    const place = T => T.slots.findIndex(s => s.id === Net.id);
    const enLice = T => { const p = place(T); return p >= 0 && T.fin === null && T.tab[T.round].includes(p) && !(T.tab[T.round + 1].some((g, k) => g !== null && g !== p && (T.tab[T.round][k * 2] === p || T.tab[T.round][k * 2 + 1] === p))); };
    const regarde = k => { Net.sansDirect = false; UT.Audio.play('select'); Net.send({ t: 'voir', k }); };
    // le combat à suivre : d'abord ceux où il y a de vrais joueurs des deux côtés
    const meilleur = T => { let b = -1, n = -1; T.cours.forEach((c, k) => { if (!c) return; const v = [0, 1].filter(i => T.slots[T.tab[T.round][k * 2 + i]].id).length; if (v > n) { n = v; b = k; } }); return b; };
    let auto = 0;
    function peint() {
      const T = R().tour, moi = place(T), haut = br.scrollTop, gauche = br.scrollLeft, der = T.tab.length - 2;
      br.innerHTML = ''; foot.innerHTML = '';
      br.classList.toggle('grand', T.slots.length > 8);
      for (let r = 0; r <= der; r++) {
        const col = el('div', 'bcol', `<b class="bt">${TITRES[der - r]}</b>`), corps = col.appendChild(el('div', 'bc'));
        for (let k = 0; k < T.tab[r].length / 2; k++) {
          const cours = r === T.round && T.cours[k], g = T.tab[r + 1][k], d = el('div', 'bm' + (cours ? ' direct' : ''));
          for (const i of [T.tab[r][k * 2], T.tab[r][k * 2 + 1]]) {
            const s = i === null ? null : T.slots[i];
            d.appendChild(el('div', 'p' + (i !== null && i === moi ? ' me' : '') + (s && g !== null && g !== i ? ' lost' : ''), s ? `<span>${UT.Compte.nom(esc(s.name), i === moi, s.or)}</span><small>${UT.CHARS[s.char].name}</small>` : '<span>?</span>'));
          }
          if (cours) d.appendChild(on(el('button', 'voir', 'Regarder'), () => regarde(k)));
          corps.appendChild(d);
        }
        br.appendChild(col);
      }
      br.scrollTop = haut; br.scrollLeft = gauche;
      const vivant = enLice(T), k = meilleur(T);
      if (T.fin !== null) {
        const s = T.slots[T.fin];
        etat.innerHTML = T.fin === moi ? `<b>Tu es le champion du tournoi !</b> +${primeDe(T)[0]} or et +${primeDe(T)[1]} Toy Coins` : `<b>${esc(s.name)}</b> gagne le tournoi avec ${UT.CHARS[s.char].name} !`;
        if (R().host === Net.id) { const b = on(el('button', 'btn huge go', 'Retour au salon'), () => Net.send({ t: 'salon' })); foot.appendChild(b); }
        else foot.appendChild(el('div', 'grow', '<small>L\'hôte peut relancer un tournoi depuis le salon.</small>'));
        return;
      }
      heure();
      if (vivant && T.dans) {
        const pret = T.prets.includes(Net.id);
        foot.appendChild(on(el('button', 'btn huge ' + (pret ? 'ghost' : 'go'), pret ? 'En attente des autres…' : 'Prêt !'), () => { if (!pret) { UT.Audio.play('select'); Net.send({ t: 'pret' }); } }));
      } else if (k >= 0) foot.appendChild(on(el('button', 'btn huge go', 'Regarder en direct'), () => regarde(k)));
      // éliminé : il suit le tournoi en direct tout seul, sauf s'il a quitté un combat qu'il regardait
      clearTimeout(auto);
      if (!vivant && k >= 0 && !Net.sansDirect) auto = setTimeout(() => { if (document.body.contains(sc.s) && !UT.App.match && R() && R().tour) { const q = meilleur(R().tour); if (q >= 0) Net.send({ t: 'voir', k: q }); } }, 5000);
    }
    function heure() {
      const T = R() && R().tour; if (!T || T.fin !== null) return;
      const s = Math.max(0, Math.ceil(T.dans - (performance.now() - Net.recuT) / 1000)), nom = TITRES[T.tab.length - 2 - T.round], vivant = enLice(T);
      etat.innerHTML = T.dans ? `<b>${nom}</b> dans ${s} s` + (vivant ? '' : ' · tu es éliminé, tu peux regarder la suite')
        : vivant ? `<b>${nom}</b> · les autres combats se terminent` : `<b>${nom}</b> · tu es éliminé : le direct démarre tout seul`;
    }
    const tic = setInterval(() => { if (document.body.contains(sc.s)) heure(); else clearInterval(tic); }, 500);
    Net.view = {
      update() { if (!document.body.contains(sc.s)) { Net.view = null; return; } if (!R().tour) return roomScreen(); if (R().tour.num !== num) return tourScreen(); peint(); },
      chat() { }, ping() { }
    };
    peint();
    M().nav = code => { if (code === 'Enter') { const b = foot.querySelector('.btn.go'); if (b) b.click(); } };
  }

  Net.createRoom = createRoom;
  Net.joinRoom = joinRoom;
  Net.roomScreen = roomScreen;
  UT.Net = Net;
})();
