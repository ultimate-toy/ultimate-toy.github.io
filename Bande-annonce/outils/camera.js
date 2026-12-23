// outils de tournage, chargés dans la page du jeu (rien n'est écrit dans le jeu)
(() => {
  const SRV = window.KAM_SRV || 'http://127.0.0.1:8099/', PRE = n => (window.KAM_PRE || '') + n.replace(/^v2_/, ''), [W, H] = window.KAM_FMT || [1920, 1080], FPS = 60;
  const K = window.KAM = { W, H, errs: window.errs || (window.errs = []), log: {} };
  const attends = K.attends = ms => new Promise(r => setTimeout(r, ms));
  const vrai = K.vraiRandom || (K.vraiRandom = Math.random);
  const graine = K.graine = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const cv = K.cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = K.c = cv.getContext('2d', { alpha: false });
  const blob = (q = 0.94) => new Promise(r => cv.toBlob(r, 'image/jpeg', q));

  // ---------- son : une copie du moteur du jeu, qui écrit dans un fichier au lieu des enceintes ----------
  let codeAudio = null, brut = null;
  async function son(liste, sec) {
    if (!codeAudio) codeAudio = (await (await fetch('js/audio.js')).text()).replace('UT.Audio =', 'faux.Audio =');
    const off = new OfflineAudioContext(2, Math.ceil(sec * 48000), 48000); let T = 0;
    const ctx = { get currentTime() { return T; }, sampleRate: 48000, state: 'running', destination: off.destination, decodeAudioData: (b, o, k) => off.decodeAudioData(b, o, k) };
    for (const m of ['createGain', 'createOscillator', 'createBufferSource', 'createBuffer', 'createBiquadFilter']) ctx[m] = (...a) => off[m](...a);
    const faux = { Save: { data: { settings: { master: 1, sfx: 0.9, music: 0 } } }, Input: null };
    new Function('faux', 'UT', 'window', 'document', codeAudio)(faux, faux, { AudioContext: function () { return ctx; } }, { addEventListener() { } });
    faux.Audio.init(); await attends(brut ? 350 : 1500); brut = true;
    for (const [t, n, p] of liste) { T = Math.max(0, t); if (T < sec) faux.Audio.play(n, p); }
    return wav(await off.startRendering());
  }
  const wav = K.wav = b => {
    const n = b.length, o = new DataView(new ArrayBuffer(44 + n * 4)), L = b.getChannelData(0), R = b.getChannelData(b.numberOfChannels > 1 ? 1 : 0), s = (p, t) => [...t].forEach((x, i) => o.setUint8(p + i, x.charCodeAt(0)));
    s(0, 'RIFF'); o.setUint32(4, 36 + n * 4, true); s(8, 'WAVEfmt '); o.setUint32(16, 16, true); o.setUint16(20, 1, true); o.setUint16(22, 2, true); o.setUint32(24, b.sampleRate, true); o.setUint32(28, b.sampleRate * 4, true); o.setUint16(32, 4, true); o.setUint16(34, 16, true); s(36, 'data'); o.setUint32(40, n * 4, true);
    for (let i = 0; i < n; i++) { o.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); o.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i])) * 32767, true); }
    return o.buffer;
  };
  // ---------- écrit un plan : dessine(i) peint l'image i ; sons = [[seconde, nom, p]] ----------
  K.plan = async (nom, n, dessine, sons = []) => {
    nom = PRE(nom);
    let file = Promise.resolve();
    for (let i = 0; i < n; i++) {
      await dessine(i); const b = await blob(); await file;
      file = fetch(SRV + 'image/' + nom, { method: 'POST', body: b });
    }
    await file;
    const w = sons ? await son(sons, n / FPS) : new ArrayBuffer(0);
    return (await fetch(SRV + 'fin/' + nom, { method: 'POST', body: w })).json();
  };
  K.png = async (nom, can) => { nom = PRE(nom); const b = await new Promise(r => can.toBlob(r, 'image/png')); await fetch(SRV + 'png/' + nom, { method: 'POST', body: b }); };

  // ---------- un combat du jeu, rejouable à l'identique (graine), filmé avec une vraie caméra ----------
  const HP = UT.HD_PRET || 0;
  async function pret(m) { // décor HD et images des attaques chargés
    UT.wantStageHD && UT.wantStageHD(m.stage.id); for (const f of m.fighters) { UT.Mouv.load(f.charId, f.skinId); UT.Assets.toyPic(f.charId, f.skinId); }
    for (let i = 0; i < 80; i++) { await attends(50); const im = m.stage.img; if (im && im.complete && im.naturalWidth > 1700 && i > 8) break; }
  }
  // o : joueurs, lieu, graine, avant (images jouées sans filmer), duree, pilote(m,t), prepare(m), cam {z, marge, sur}, sons
  function monte(o) {
    const sim = graine(o.graine || 1); Math.random = sim;
    let m; try {
      m = new UT.Match(Object.assign({ mode: o.equipes ? 'teams' : 'ffa', stocks: 9, time: 0, stage: o.lieu, players: o.joueurs.map((j, i) => ({ kind: j.pilote || o.pilote ? 'dummy' : 'bot', char: j.id, skin: j.skin || j.id + '_base', name: UT.CHARS[j.id].name, level: j.niveau || 5, team: j.equipe || 0, emote: j.emote, ko: j.ko || ['classique', 'eclair', 'pieces', 'confettis'][i % 4] })) }, o.cfg || {}));
      m.cfg.scene = !o.barres; m.countdown = 0; m.shakeAmt = 0;
      for (const f of m.fighters) { f.locked = false; if (o.pilote || o.joueurs[f.id].pilote) { f.k = {}; f.ctrl = { type: 'none', get() { return f.k; } }; } }
      if (o.prepare) o.prepare(m);
    } finally { Math.random = vrai; }
    m._sim = sim; m._ev = []; const hf = m.hitFighter;
    m.hitFighter = function (a, v, h, ...r) { const d = v.damage, res = hf.call(this, a, v, h, ...r); if (res === 'hit') m._ev.push({ t: m.frame, a: a ? a.id : -1, v: v.id, p: Math.hypot(v.vx, v.vy), d: v.damage - d, x: a && Math.abs(a.x - v.x) < 500 ? (a.x + v.x) / 2 : v.x, y: v.y }); return res; };
    const ko = m.ko; m.ko = function (f, ...r) { m._ev.push({ t: m.frame, v: f.id, ko: true, p: 2600, x: f.x, y: f.y }); return ko.call(this, f, ...r); };
    return m;
  }
  const pas = (m, o) => { Math.random = m._sim; try { if (o.pilote) o.pilote(m, m.frame); for (const f of m.fighters) { if (f.damage > 120 && !o.mortel) f.damage = 70; if (!o.pilote) f.mouvG = 0; } m.step(); } finally { Math.random = vrai; } };
  K.monte = monte; K.pas = pas;
  // cherche le meilleur moment : le plus de gros coups dans une fenêtre
  K.cherche = (o, total, fen) => {
    const res = [];
    for (const g of o.graines || [1, 2, 3, 4, 5, 6]) {
      const pl = UT.Audio.play; UT.Audio.play = () => { }; let m; try { m = monte(Object.assign({}, o, { graine: g })); for (let i = 0; i < total; i++) pas(m, o); } finally { UT.Audio.play = pl; }
      for (let a = 60; a + fen < total; a += 6) { const E = m._ev.filter(e => e.t >= a + 6 && e.t < a + fen - 12); let s = 0; for (const e of E) s += e.ko ? 5 : Math.min(3, e.p / 700) + (e.t < a + 30 ? 0.6 : 0); s += new Set(E.map(e => e.a)).size * 0.8; res.push({ g, a, s: +s.toFixed(2), n: E.length, ko: E.filter(e => e.ko).length }); }
    }
    return res.sort((x, y) => y.s - x.s).slice(0, 5);
  };
  // caméra de bande-annonce : colle à l'action, coup de zoom à chaque gros impact
  function camera(m, o, ev) {
    const C = Object.assign({ min: 1500, max: 2.3, marge: 520, haut: 60 }, o.cam || {}), cam = { x: 0, y: -200, z: 1, k: 0 }; let init = false;
    m.updateCamera = function () {
      const t = this.frame, V = this.stage.view; let L;
      const actif = f => !f.out && !(f.respawnT > 0) && Math.abs(f.x) < 1500;
      if (C.avec !== undefined) { const e = ev.find(q => q.t >= t - 14 && q.t < t + 60 && (q.a === C.avec || q.v === C.avec)), A = this.fighters.filter(f => f.id !== C.avec && actif(f)), T = this.fighters[C.avec]; const o = e ? this.fighters[e.a === C.avec ? e.v : e.a] : A.sort((p, q) => Math.abs(p.x - T.x) - Math.abs(q.x - T.x))[0]; L = [T, o].filter(f => f && actif(f)); }
      else if (C.sur) L = C.sur.map(i => this.fighters[i]).filter(actif);
      else { const e = ev.find(q => q.t >= t - 10 && q.t < t + 50 && (q.a >= 0 || q.ko)); if (e) L = [e.a, e.v].map(i => this.fighters[i]).filter(f => f && actif(f)); }
      if (!L || !L.length) { const A = this.fighters.filter(actif); let b = null, bd = 1e9; for (const p of A) for (const q of A) if (p !== q) { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < bd) { bd = d; b = [p, q]; } } L = b || A; }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const f of L) { x0 = Math.min(x0, f.x); x1 = Math.max(x1, f.x); y0 = Math.min(y0, f.y - 140); y1 = Math.max(y1, f.y); }
      if (C.fixe) { x0 = C.fixe[0]; x1 = C.fixe[1]; y1 = C.fixe[2] || 0; y0 = y1 - 140; }
      if (C.vise) { let sx = 0, sy = 0, sw = 0, pr = null; for (const e of ev) { if (e.y < -520) continue; if (!pr || Math.abs(e.t - t - 6) < Math.abs(pr.t - t - 6)) pr = e; if (e.t < t - 16 || e.t > t + 26) continue; const w = Math.min(3, e.p / 600 + 0.2) * (1 - Math.abs(e.t - t - 5) / 34); sx += e.x * w; sy += e.y * w; sw += w; } if (sw < 0.05 && pr) { sx = pr.x; sy = pr.y; sw = 1; } if (sw) { x0 = x1 = sx / sw; y1 = sy / sw; y0 = y1 - 130; } }
      let z = Math.min(W / (x1 - x0 + C.marge), H / (y1 - y0 + C.marge * 0.62), C.max); z = Math.max(z, W / (V.r - V.l), H / (V.b - V.t), W / C.min);
      let x = (x0 + x1) / 2 + (C.dx || 0), y = (y0 + y1) / 2 - C.haut * (1.6 / z);
      const s = init ? (C.vif || 0.1) : 1; init = true; cam.x += (x - cam.x) * s; cam.y += (y - cam.y) * s; cam.z += (z - cam.z) * s * 0.8;
      for (const e of ev) if (e.t === t && e.p > 900) cam.k = Math.min(0.2, e.p / 11000); cam.k *= 0.88;
      z = cam.z * (1 + cam.k + (C.pousse || 0) * (t - (m._t0 || 0))); const hw = W / 2 / z, hh = H / 2 / z;
      this.cam.z = z; this.cam.x = Math.max(V.l + hw, Math.min(V.r - hw, cam.x)); this.cam.y = Math.max(V.t + hh, Math.min(V.b - hh, cam.y));
    };
  }
  K.filme = async (nom, o) => {
    const pl = UT.Audio.play; let m = monte(o);
    await pret(m);
    UT.Audio.play = () => { }; let ev;
    try { const q = monte(o); for (let i = 0; i < o.avant + o.duree + 60; i++) pas(q, o); ev = q._ev; m = monte(o); camera(m, o, ev); m.W = W; m.H = H; for (let i = 0; i < o.avant; i++) { if (i === o.avant - 1) m._t0 = m.frame; pas(m, o); } } finally { UT.Audio.play = pl; }
    const L = [], dt = o.vitesse || 1; let reste = 0;
    const r = await K.plan(nom, o.duree, i => {
      UT.Audio.play = (n, p) => { L.push([i / FPS, n, p]); };
      try { reste += typeof dt === 'function' ? dt(i) : dt; while (reste >= 1) { pas(m, o); reste--; } Math.random = graine(i + 7); m.render(c, W, H, 1); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; if (o.apres) o.apres(c, i, m); }
      finally { UT.Audio.play = pl; Math.random = vrai; }
    }, L);
    K.log[nom] = { ev: ev.filter(e => e.t >= o.avant && e.t < o.avant + o.duree).map(e => [(e.t - o.avant) / 60 | 0, +((e.t - o.avant) / 60).toFixed(2), Math.round(e.p), e.ko ? 'KO' : ''].slice(1)), r };
    return K.log[nom];
  };
  K.image = src => new Promise((r, k) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => k(new Error(src)); i.src = src; });
})();
