// ============================================================
//  ULTIMATE TOY - Les mini-jeux de l'histoire
//  tirs (ch. 2) : trois tirs au but contre Manoxlababy        gabiangeant (ch. 4) : le roi des gabians, avec Unity
//  vol (ch. 7) : Branlyx pendu à Parrot                       chanson (ch. 8) : Dadil chante en rythme (joué dans la scène « sully »)
//  bouffe (ch. 8) : Dadil défend ses frites
//  UT.MiniJeux.lance(id, { suite, retour }) : rejouer depuis la carte ; UT.MiniJeux.liste : [id, titre, combat après lequel on peut le refaire]
// ============================================================
(function () {
  const TAU = Math.PI * 2, INK = '#120d1a', CREME = '#f3ecd8', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pret = n => UT.Scenes.pret(n), alea = (a, b) => a + Math.random() * (b - a), pioche = L => L[Math.floor(Math.random() * L.length)];
  const SC = UT.Scenes.liste, POLICE = 'Nunito, "Arial Black", sans-serif', diff = (a, b, c) => ({ calme: a, normal: b, tyran: c }[UT.Story.data().diff] || b);
  let rejoue = false;

  // ---------------- Outils communs ----------------
  // un décor fixe : l'image remplit l'écran ; bas : le bas de la vue
  const K = 1600 / 1536;
  function decor(nom, image, lieu, bas, fond) {
    const sol = { x: -800, y: 0, w: 1600, h: 400, solid: true, hidden: true }, base = UT.STAGES[lieu], mur = x => ({ x, y: -2500, w: 200, h: 2900, solid: true, hidden: true });
    return { id: lieu, name: nom, main: sol, style: base.style, platforms: [sol, mur(-1000), mur(800)], hazards: [], view: { l: -800, r: 800, t: bas - 920, b: bas }, spawns: [[0, 0]], respawn: [0, -300], camSpan: 0, blast: { l: -9000, r: 9000, t: -9000, b: 9000 }, preview: base.preview,
      bg(ctx, W, H, cam) {
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H); const z = cam.z; ctx.setTransform(z, 0, 0, z, W / 2 - cam.x * z, H / 2 - cam.y * z); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = UT.Screen && UT.Screen.mobile ? 'medium' : 'high';
        if (fond) return fond(ctx); const i = pret(image); if (i) ctx.drawImage(i, -800, bas - 1024 * K, 1600, 1024 * K);
      } };
  }
  const FIXE = { x: 0, y: 999, larg: 1600, vite: 1 };
  const ombre = (ctx, x, y, l) => { ctx.fillStyle = 'rgba(10,8,16,.36)'; ctx.beginPath(); ctx.ellipse(x, y, l, l * 0.2, 0, 0, TAU); ctx.fill(); };
  function toy(ctx, id, a, i, x, y, dir, k, o) { const S = UT.Sprites; S.draw(ctx, id, S.get(id, a, i), Object.assign({ x, y, facing: dir, skin: UT.Save.skinFor(id).id, scale: k || 1 }, o)); }
  const tour = (id, a, v) => { const A = UT.Sprites.chars[id].anims[a]; return Math.floor(v) % (A ? A.length : 1); };
  function mot(ctx, t, x, y, px, coul, rot) { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.font = `900 ${px}px ${POLICE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.28; ctx.strokeStyle = INK; ctx.strokeText(t, 0, 0); ctx.fillStyle = coul || '#fff'; ctx.fillText(t, 0, 0); ctx.restore(); }
  function jauge(ctx, x, y, w, k, coul, nom) { ctx.fillStyle = INK; ctx.fillRect(x - w / 2 - 6, y - 6, w + 12, 28); ctx.fillStyle = '#3a3446'; ctx.fillRect(x - w / 2, y, w, 16); ctx.fillStyle = coul; ctx.fillRect(x - w / 2, y, w * clamp(k, 0, 1), 16); if (nom) mot(ctx, nom, x, y - 20, 22); }
  // une réplique pendant le jeu : c.bu = { qui, t, n, fin }
  const dis = (c, qui, t) => { if (c.passe) return; c.bu = { qui, t, n: 0, fin: 80 + t.length * 2.6 }; UT.Audio.play('hover'); };
  const temps = c => { if (c.bu && ++c.bu.n > c.bu.fin) c.bu = null; };
  function bulle(ctx, c, x, y) {
    const b = c.bu; if (!b || c.cine) return; const g = c.g, z = g.cam.z, f = Math.max(22, 14 * (UT.App.dpr || 1) / z), max = f * 13, C = UT.CHARS[b.qui] || UT.PNJ[b.qui]; ctx.save(); ctx.font = `900 ${f}px ${POLICE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const L = ['']; for (const m of b.t.replace(/ ([?!:;»])/g, '\u00a0$1').split(' ')) { const e = L[L.length - 1], q = e ? e + ' ' + m : m; if (e && ctx.measureText(q).width > max) L.push(m); else L[L.length - 1] = q; }
    const lh = f * 1.22, w = Math.max(...L.map(l => ctx.measureText(l).width), ctx.measureText(C.name).width) + f * 1.6, h = L.length * lh + f, vue = g.W / 2 / z - w / 2 - 14, by = Math.max(g.cam.y - g.H / 2 / z + f * 1.2, y - 24 - h), pause = UT.App.touchOn && by < haut(g) + 76 * (UT.App.dpr || 1) / z ? 62 * (UT.App.dpr || 1) / z : 0, bx = clamp(x, g.cam.x - vue + pause, g.cam.x + vue), /* pas sous le bouton pause du téléphone */ k = Math.min(1, b.n / 7);
    ctx.translate(bx, by + h); ctx.scale(k, k); ctx.translate(-bx, -by - h); ctx.fillStyle = INK; ctx.fillRect(bx - w / 2 + 6, by + 6, w, h); ctx.fillStyle = CREME; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.rect(bx - w / 2, by, w, h); ctx.stroke(); ctx.fill();
    const q = clamp(x, bx - w / 2 + 26, bx + w / 2 - 26); ctx.beginPath(); ctx.moveTo(q - 13, by + h - 1); ctx.lineTo(q, by + h + 22); ctx.lineTo(q + 13, by + h - 1); ctx.stroke(); ctx.fill(); ctx.fillRect(q - 11, by + h - 5, 22, 6);
    ctx.fillStyle = INK; L.forEach((l, i) => ctx.fillText(l, bx, by + f * 0.55 + lh * (i + 0.5))); const nw = ctx.measureText(C.name).width + f * 0.8; ctx.fillStyle = C.pal.energy; ctx.beginPath(); ctx.rect(bx - w / 2 + 10, by - f * 0.8, nw, f * 1.25); ctx.stroke(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.strokeText(C.name, bx - w / 2 + 10 + nw / 2, by - f * 0.16); ctx.fillText(C.name, bx - w / 2 + 10 + nw / 2, by - f * 0.16); ctx.restore();
  }
  const haut = g => g.cam.y - g.H / 2 / g.cam.z; // le haut de l'écran, dans le jeu
  // les touches : « d » = vient d'être appuyée
  // les flèches du clavier marchent aussi, en plus des touches du joueur
  const FLECHES = { ArrowLeft: 'left', ArrowDown: 'down', ArrowUp: 'up', ArrowRight: 'right' }, bas = {};
  addEventListener('keydown', e => { if (FLECHES[e.code]) bas[FLECHES[e.code]] = true; }); addEventListener('keyup', e => { if (FLECHES[e.code]) bas[FLECHES[e.code]] = false; }); addEventListener('blur', () => { for (const k in bas) bas[k] = false; });
  const lit = c => { const h = Object.assign({}, c.vrai.get()); for (const k in bas) if (bas[k]) h[k] = true; return h; };
  function touches(c) { const h = lit(c), p = c.pr || {}, d = {}; for (const k of ['up', 'down', 'left', 'right', 'jump', 'attack', 'special', 'dodge']) d[k] = !!h[k] && !p[k]; c.pr = Object.assign({}, h); return { h, d }; }
  // la fin d'un jeu : le record, et un peu d'or la première fois. mieux(a, b) : a est-il meilleur que b ?
  function fini(id, score, or) {
    const D = UT.Story.data(), M = D.mini || (D.mini = {}), neuf = M[id] === undefined; if (neuf && or) UT.Save.data.gold += or; const rec = neuf || score > M[id]; if (rec) M[id] = score; UT.Save.save();
    if (neuf && or) UT.Menu.toast(`Bien joué ! <b>+${or} or</b>`); else if (rec && !neuf) UT.Menu.toast('Ton nouveau record !');
  }
  const cache = c => { c.me.cache = true; c.me.ctrl.get = () => ({}); c.rejoue = rejoue; rejoue = false; c.bu = null; c.pr = {}; };
  const finir = c => c.termine(false);
  function balle(ctx, x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r * 1.14, 0, TAU); ctx.fill(); ctx.fillStyle = '#fbf8ee'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.clip(); ctx.fillStyle = ctx.strokeStyle = INK; ctx.lineWidth = r * 0.12;
    const penta = (u, v, s, a) => { ctx.beginPath(); for (let i = 0; i < 5; i++) ctx.lineTo(u + Math.cos(a + i / 5 * TAU) * s, v + Math.sin(a + i / 5 * TAU) * s); ctx.closePath(); ctx.fill(); }; penta(0, 0, r * 0.36, -1.57);
    for (let i = 0; i < 5; i++) { const a = -1.57 + i / 5 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36); ctx.lineTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78); ctx.stroke(); penta(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98, r * 0.32, a + 3.14); } ctx.restore();
  }

  // ============================================================
  //  LES TIRS AU BUT (chapitre 2) : trois chacun, Elsaho contre Manoxlababy
  // ============================================================
  const BUT = { l: 330, t: -190, y: 62 }, SPOT = [0, 206];
  // les planches de foot : 0 élan, 1 jambe en arrière, 2 frappe, 3 suit le tir, 4 gardien prêt, 5 pas de côté, 6 plongeon haut, 7 plongeon bas, 8 saut, 9 battu, 10 ballon dans les bras, 11 joie
  const FOOT = { yohan: ['foot-manox', 0.56], elsaho: ['foot-elsaho', 0.56, 1] }; // [planche, taille, seulement gardien]
  function foot(ctx, id, n, x, y, dir, k) { const F = FOOT[id], i = F && pret(F[0]); if (!i) return false; const s = F[1] * k; ctx.save(); ctx.translate(x, y); ctx.scale(dir < 0 ? -s : s, s); ctx.drawImage(i, n % 4 * 300, (n / 4 | 0) * 270, 300, 270, -150, -266, 300, 270); ctx.restore(); return true; }
  SC.tirs = {
    id: 'tirs', heros: 'elsaho', depart: 0, fixe: FIXE, musique: 'poursuite', images: ['2a', 'foot-manox', 'foot-elsaho'], decor: () => decor('Urban Soccer', '2a', 'urban', 280),
    debut(c) { cache(c); c.noir(1, 0); c.T = null; this.pose(c, 'tir'); c.joue(this.ouverture(c)); },
    pose(c, phase) { const T = c.T || (c.T = { s: [0, 0], coups: [[], []], n: 0 }); Object.assign(T, { phase, t: 0, ax: 0, ay: -70, kx: 0, kz: 0, kv: 0, plonge: 0, sens: 1, b: null, cible: null, resultat: '', texte: '', gy: 0, k1: undefined, res: 0, prout: phase === 'tir' && T.n > 0 ? Math.floor(alea(60, 130)) : -1, v: alea(0.036, 0.05), ph: alea(0, 6) }); },
    *ouverture(c) {
      yield 12; c.noir(0, 0.6); yield 30; if (c.rejoue) { yield c.dit('yohan', 'La revanche ? Quelle revanche ? J\'ai JAMAIS perdu.'); return; }
      yield c.dit('yohan', 'Deuxième manche : LES TIRS AU BUT ! Trois chacun !');
      yield c.dit('elsaho', 'T\'étais allongé par terre y a dix secondes.');
      yield c.dit('yohan', 'Et maintenant je suis dans les cages. J\'arrête TOUT. Même le bus, je l\'arrête.');
      yield c.dit('yac6', 'Vas-y, mon gars. Moi, je me mets derrière toi. Pour te soutenir.');
      yield c.dit('elsaho', 'Pas DERRIÈRE moi, Yac.');
    },
    marche(c) {
      const T = c.T, g = c.g, { h, d } = touches(c), tel = UT.App.touchOn, bt = UT.Story.touche; temps(c); T.t++; T.vk = T.kx - (T.k1 === undefined ? T.kx : T.k1); T.k1 = T.kx;
      const feu = d.attack || d.special || d.jump;
      if (T.phase === 'tir') { // on vise, le viseur tremble de plus en plus
        T.ax = clamp(T.ax + ((h.right ? 1 : 0) - (h.left ? 1 : 0)) * 8.5, -BUT.l - 20, BUT.l + 20); T.ay = clamp(T.ay + ((h.down ? 1 : 0) - (h.up ? 1 : 0)) * 6.5, BUT.t - 20, 30);
        const w = Math.min(30, 5 + T.t * 0.09) * diff(0.7, 1, 1.35); let sx = Math.sin(T.t * 0.11) * w, sy = Math.sin(T.t * 0.17 + 1) * w * 0.7;
        if (T.t === T.prout) { c.son('fart'); g.shake(12); g.fx.text('PROOOUT !', 420, 60, '#b8d63c'); dis(c, 'yac6', pioche(['C\'était pour t\'encourager.', 'Quoi ?! C\'est les baskets !', 'Le vent, mon gars. Le vent.'])); } const q = T.t - T.prout; if (T.prout > 0 && q > 0 && q < 40) { sx += Math.sin(q * 1.3) * 60 * (1 - q / 40); sy += Math.cos(q * 1.7) * 40 * (1 - q / 40); }
        T.vx = T.ax + sx; T.vy = T.ay + sy; T.kx = Math.sin(T.t * T.v + T.ph) * 165 + Math.sin(T.t * T.v * 2.3) * 40;
        c.consigne(T.n ? '' : `Vise avec les flèches, tire avec <b>${bt('attack')}</b>`.replace('les flèches', tel ? 'le stick' : 'les flèches'));
        if (T.t > 20 && feu || T.t > 420) { T.phase = 'part'; T.t = 0; T.cible = [T.vx, T.vy]; T.k0 = T.kx; c.son('hit', 0.8); g.shake(7); }
      } else if (T.phase === 'part') { // le ballon part, Manox plonge
        const k = T.t / 26, r = diff(8, 6, 4); T.b = [SPOT[0] + (T.cible[0] - SPOT[0]) * k, SPOT[1] - 12 + (T.cible[1] - SPOT[1] + 12) * k - Math.sin(k * Math.PI) * 40, 26 - 9 * k]; if (T.t > r) { const e = T.cible[0] - T.kx; T.sens = Math.sign(e) || 1; T.kx += clamp(e, -diff(6, 8.2, 10), diff(6, 8.2, 10)); T.plonge = Math.min(1, T.plonge + 0.09); }
        if (T.t >= 26) {
          const [x, y] = T.cible, dehors = Math.abs(x) > BUT.l + 6 || y < BUT.t - 6, poteau = !dehors && (Math.abs(x) > BUT.l - 13 || y < BUT.t + 12), arret = !dehors && !poteau && Math.abs(x - T.kx) < (y < -110 ? 50 : 68);
          this.juge(c, 0, !dehors && !poteau && !arret, dehors ? 'À CÔTÉ !' : poteau ? 'LE POTEAU !' : arret ? 'ARRÊTÉ !' : 'BUT !');
        }
      } else if (T.phase === 'elan') { // Manox prend son élan : on bouge dans les cages
        this.gardien(c, h, d); T.super = T.n >= 2; if (T.t === 1) { c.consigne(`Arrête le ballon ! <b>${bt('jump')}</b> les tirs en l'air, <b>${bt('attack')}</b> plonger`); if (T.super) dis(c, 'yohan', 'JE VAIS TE FIMBU !'); }
        if (T.t > 84) { T.phase = 'vole'; T.t = 0; T.cible = [alea(60, 285) * (Math.random() < 0.5 ? -1 : 1), Math.random() < 0.45 ? alea(-172, -128) : alea(-40, 34)]; T.duree = diff(56, 46, 38) - (T.super ? 5 : 0); c.son(T.super ? 'ko' : 'hit', 0.8); g.shake(T.super ? 16 : 8); }
      } else if (T.phase === 'vole') {
        this.gardien(c, h, d); const k = T.t / T.duree; T.b = [SPOT[0] + (T.cible[0] - SPOT[0]) * k, SPOT[1] - 12 + (T.cible[1] - SPOT[1] + 12) * k - Math.sin(k * Math.PI) * 50, 26 - 9 * k];
        if (T.super && T.t % 2 === 0) g.fx.add({ type: 'dot', x: T.b[0], y: T.b[1], vx: alea(-60, 60), vy: alea(-60, 60), life: 24, size: alea(7, 15), color: pioche(['#2f9e4c', '#ffd23f', '#d83a34']), grav: 0, drag: 0.95 });
        if (k >= 1) { const [x, y] = T.cible, p = BUT.y - T.kz, ok = Math.abs(x - T.kx) < (T.plonge > 0 ? 112 : 66) && y > p - 178 && y < p + 14; this.juge(c, 1, !ok, ok ? 'ARRÊTÉ !' : 'BUT DE MANOX !'); }
      } else if (T.phase === 'fin') {
        if (T.res) { T.b[1] = Math.min(BUT.y - 14, T.b[1] + 5); } else if (T.texte !== 'ARRÊTÉ !' ) { T.b[0] += (T.b[0] < T.kx ? -5 : 5); T.b[1] = Math.min(150, T.b[1] + 4); } T.kz = Math.max(0, T.kz - 9);
        if (T.t > 74) this.suivant(c);
      }
    },
    gardien(c, h, d) { // Elsaho dans les cages
      const T = c.T; if (T.plonge > 0) { T.plonge -= 0.036; if (T.plonge > 0.35) T.kx += T.sens * 9; if (T.plonge <= 0) T.plonge = -0.35; } else if (T.plonge < 0) T.plonge = Math.min(0, T.plonge + 0.025);
      else { const v = (h.right ? 1 : 0) - (h.left ? 1 : 0); T.kx += v * 9.5; if (v) T.sens = v; T.court = v; if ((d.attack || d.special || d.dodge) && T.kz < 5) { T.plonge = 1; c.son('dash'); } }
      if (d.jump && T.kz <= 0 && T.plonge === 0) { T.kv = 13.5; T.kz = 0.1; c.son('jump'); } if (T.kz > 0) { T.kz += T.kv; T.kv -= 0.72; if (T.kz <= 0) T.kz = 0; } T.kx = clamp(T.kx, -BUT.l + 10, BUT.l - 10);
    },
    juge(c, q, but, texte) {
      const T = c.T; T.phase = 'fin'; T.t = 0; T.res = but; T.coups[q].push(but ? 1 : 0); if (but) T.s[q]++; T.bien = q ? !but : but; T.texte = texte; c.consigne(''); c.son(but ? 'cheer' : texte === 'LE POTEAU !' ? 'guard' : 'hit'); if (T.bien && !but) c.son('coin'); c.g.shake(10);
      if (!T.bien || Math.random() < 0.75) dis(c, ...pioche(q ? but ? [['yohan', 'JAMAIS PERDU ! T\'as vu ça ?!'], ['yohan', 'Même mon ombre, elle tire mieux que toi !']] : [['yohan', 'Il était pas gonflé, ce ballon !'], ['yohan', 'C\'était un tir d\'ÉCHAUFFEMENT !']] : but ? [['yohan', 'J\'étais pas prêt ! Y a eu du VENT !'], ['yohan', 'Je t\'ai laissé celui-là. Par respect.']] : [['yohan', 'FERMÉ ! C\'est FERMÉ, ici !'], ['yohan', 'Tu tires à l\'heure, mais tu tires MAL !']]));
    },
    suivant(c) {
      c.bu = null; const T = c.T, q = T.coups[0].length > T.coups[1].length; if (q) { const n = T.coups[0].length - T.coups[1].length; this.pose(c, 'elan'); return n; }
      T.n++; const [a, b] = T.s, reste = 3 - T.n; if (T.n >= 3 ? a !== b || T.n >= 6 : Math.abs(a - b) > reste) { c.T.over = true; c.joue(this.bilan(c), () => finir(c)); return 0; }
      if (T.n === 3) c.g.fx.text('MORT SUBITE !', 0, -260, '#ffd23f'); this.pose(c, 'tir'); return 0;
    },
    *bilan(c) {
      const [a, b] = c.T.s; c.bu = null; c.T.phase = 'repos'; c.T.b = null; if (a > b) { fini('tirs', a - b, 30); c.son('cheer'); }
      if (c.rejoue) { yield c.dit('yohan', a > b ? 'Le ballon était rond. Moi, je m\'entraîne avec un CARRÉ.' : 'Tu vois ? Je suis en avance sur TOUT.'); c.noir(1, 0.4); yield 26; return; }
      if (a > b) { yield c.dit('elsaho', `${a} à ${b}. T'as perdu.`); yield c.dit('yohan', 'C\'est le BUT qui a perdu ! Il est trop GRAND ! Moi, j\'ai rien fait !'); yield c.dit('elsaho', 'Manox.'); yield c.dit('yohan', 'Les tirs au but, c\'est la chance. LES POINGS, c\'est le talent.'); }
      else if (a < b) { yield c.dit('yohan', 'T\'AS VU ?! JAMAIS PERDU ! Je l\'ai DIT !'); yield c.dit('elsaho', 'Bravo. Tu me rends ta clé, maintenant ?'); yield c.dit('yohan', 'Quelle clé ? Viens la chercher, si t\'es un homme !'); }
      else { yield c.dit('yac6', 'Égalité, mes gars.'); yield c.dit('yohan', 'Égalité, ça veut dire que J\'AI PAS PERDU !'); yield c.dit('elsaho', '… Ok. On règle ça autrement.'); }
      c.noir(1, 0.4); yield 26;
    },
    peint(ctx, c) {
      const T = c.T; if (!T) return; const t = c.g.frame, L = BUT.l, y0 = BUT.y, y1 = BUT.t, moi = T.phase === 'elan' || T.phase === 'vole' || T.phase === 'fin' && T.coups[1].length === T.coups[0].length;
      ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(243,236,216,.75)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-800, y0 + 4); ctx.lineTo(800, y0 + 4); ctx.moveTo(-470, y0 + 4); ctx.lineTo(-590, 168); ctx.lineTo(590, 168); ctx.lineTo(470, y0 + 4); ctx.stroke(); ctx.fillStyle = 'rgba(243,236,216,.85)'; ctx.beginPath(); ctx.ellipse(SPOT[0], SPOT[1] + 12, 17, 5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(12,14,22,.42)'; ctx.fillRect(-L, y1, L * 2, y0 - y1); const bosse = T.phase === 'fin' && T.res && T.t < 26 ? Math.sin(T.t / 26 * Math.PI) * 26 : 0, N = (u, v) => { const e = bosse * Math.exp(-((u - T.cible[0]) ** 2 + (v - T.cible[1]) ** 2) / 9000); return [u, v - e]; }; // le filet
      ctx.strokeStyle = 'rgba(240,240,235,.42)'; ctx.lineWidth = 2; ctx.beginPath(); for (let u = -L; u <= L; u += 33) for (let v = y1; v <= y0; v += 21) { const p = v === y1 ? ctx.moveTo : ctx.lineTo; p.apply(ctx, bosse ? N(u, v) : [u, v]); } for (let v = y1; v <= y0; v += 28) for (let u = -L; u <= L; u += 33) { const p = u === -L ? ctx.moveTo : ctx.lineTo; p.apply(ctx, bosse ? N(u, v) : [u, v]); } ctx.stroke();
      for (const [w, q] of [[25, INK], [14, '#f6f3ea']]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-L, y0); ctx.lineTo(-L, y1); ctx.lineTo(L, y1); ctx.lineTo(L, y0); ctx.stroke(); }
      if (T.phase === 'vole' && T.t > diff(5, 8, 11)) { const k = T.t / T.duree, r = 62 - 34 * k; ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(T.cible[0], T.cible[1], r, 0, TAU); ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = '#ff5a3c'; ctx.stroke(); }
      const id = moi ? 'elsaho' : 'yohan', haut0 = moi ? T.kz : T.plonge > 0 && T.cible && T.cible[1] < -90 ? 70 * T.plonge : 0, pl = Math.max(0, T.plonge), fini = T.phase === 'fin'; ombre(ctx, T.kx, y0 + 6, 42); // le gardien
      const tenu = fini && T.texte === 'ARRÊTÉ !' && T.t > 9, vk = T.vk || 0;
      let gx = T.kx; if (!moi && T.cible && T.plonge > 0 && Math.abs(T.cible[0] - T.k0) >= 46 && (gx - T.cible[0]) * T.sens > -78) gx = (T.k0 - T.cible[0]) * T.sens > -78 ? T.k0 : T.cible[0] - T.sens * 78; // ses gants arrivent sur le ballon
      let go = 4, gy = 0, gd = Math.abs(vk) > 0.4 ? Math.sign(vk) : T.sens; if (tenu) { go = 10; gy = (T.gy || 0) * Math.max(0, 1 - (T.t - 9) / 9); } else if (fini && T.res && T.t > 18) { go = 9; gd = T.sens; }
      else if (fini && T.t > 26) go = 4; else if (!moi && T.cible && Math.abs(T.cible[0] - T.k0) < 46) { if (T.plonge > 0.1 && T.cible[1] < -60) { go = 8; gy = clamp(y0 - T.cible[1] - 122, 8, 90) * Math.min(1, T.plonge * 1.4); T.gy = gy; } }
      else if (pl) { const loin = moi ? T.kz > 24 : T.cible[1] < -70; go = loin ? 6 : 7; gd = T.sens; gy = moi ? T.kz : loin ? Math.max(24, y0 - T.cible[1] - 92) * Math.sin(Math.min(1, pl * 1.25) * 1.57) : Math.max(4, y0 - T.cible[1] - 36) * Math.sin(Math.min(1, pl * 1.25) * 1.57); if (fini && T.texte !== 'ARRÊTÉ !') gy *= Math.max(0, 1 - T.t / 20); T.gy = gy; }
      else if (moi && T.kz > 0) { go = 8; gy = T.kz; } else if (moi ? T.court : Math.abs(vk) > 1.2) { go = 5; gy = Math.abs(Math.sin(T.t * 0.3)) * 7; }
      if (!foot(ctx, id, go, gx, y0 + 8 - gy, go === 4 || go === 10 ? 1 : gd, 1.1)) { ctx.save(); ctx.translate(T.kx, y0 + 6 - haut0 - (pl ? 30 : 0)); if (pl) ctx.rotate(T.sens * 1.05 * Math.min(1, pl * 1.6)); const an = pl ? ['jump', 1] : moi && T.kz > 0 ? ['jump', 1] : T.court && moi ? ['run', tour(id, 'run', t / 5)] : ['guard', 0]; toy(ctx, id, an[0], an[1], 0, 0, moi ? T.sens : Math.cos(T.t * T.v + T.ph) < 0 ? -1 : 1, 1.1); ctx.restore(); }
      ombre(ctx, 640, 128, 40); toy(ctx, 'yac6', T.t - T.prout > 0 && T.t - T.prout < 50 && T.phase === 'tir' ? 'crouch' : 'idle', 0, 640, 126, -1, 1.15);
      if (tenu) { /* le ballon est dans ses bras */ } else if (T.b) { ombre(ctx, T.b[0], Math.max(y0 + 6, SPOT[1] - (SPOT[1] - y0) * (26 - T.b[2]) / 9), 18); balle(ctx, T.b[0], T.b[1], T.b[2], t * 0.3); } else balle(ctx, SPOT[0], SPOT[1] - 12, 26, 0);
      const ti = moi ? 'yohan' : 'elsaho', e = T.phase === 'elan' ? clamp((T.t - 54) / 30, 0, 1) : T.phase === 'tir' || T.phase === 'repos' ? 0 : 1, sx = -270 + 175 * e; ombre(ctx, sx, 232, 62); // le tireur, au premier plan
      const A = T.phase === 'part' || T.phase === 'vole' ? T.t > 20 ? ['idle', 0] : ti === 'yohan' ? ['heavy', T.t < 5 ? 2 : 3] : ['light', 5] : e > 0 && e < 1 ? ['run', tour(ti, 'run', T.t / 4)] : ['idle', tour(ti, 'idle', t / 11)], joie = fini && T.res && T.t > 8;
      const po = joie ? 11 : T.phase === 'part' || T.phase === 'vole' ? T.t < 8 ? 2 : T.t < 34 || T.phase === 'vole' ? 3 : -1 : e > 0.8 && e < 1 ? 1 : e > 0.6 && e < 1 ? 0 : -1; if (T.phase === 'vole') ctx.globalAlpha = 1 - 0.55 * clamp((T.t - 8) / 8, 0, 1); /* on voit le ballon derrière lui */ if (po < 0 || FOOT[ti][2] || !foot(ctx, ti, po, sx, 232 - (joie ? Math.abs(Math.sin(T.t * 0.16)) * 26 : 0), 1, 1.5)) toy(ctx, ti, A[0], A[1], sx, 230, 1, 1.5); ctx.globalAlpha = 1;
      if (T.phase === 'tir' && !c.cine) { const x = T.vx, y = T.vy; for (const [w, q] of [[12, INK], [5, '#ffd23f']]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, 27, 0, TAU); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(x + a * 17, y + b * 17); ctx.lineTo(x + a * 41, y + b * 41); } ctx.stroke(); } }
    },
    dessine(ctx, c) {
      const T = c.T; if (!T || c.cine) return; const y = haut(c.g) + 46, x = c.g.cam.x; const tireur = T.phase === 'elan' || T.phase === 'vole' || T.phase === 'fin' && T.coups[1].length === T.coups[0].length, yac = c.bu && c.bu.qui === 'yac6'; bulle(ctx, c, yac ? 640 : tireur ? -130 : T.kx, yac ? -50 : tireur ? 10 : -130);
      ctx.fillStyle = INK; ctx.fillRect(x - 270, y - 30, 540, 62); [['Elsaho', -1, 0], ['Manox', 1, 1]].forEach(([n, s, q]) => { mot(ctx, n, x + s * 205, y + 2, 25, q ? '#8fb6ff' : '#ffd23f'); for (let i = 0; i < Math.max(3, T.n + 1); i++) { const v = T.coups[q][i], u = x + s * (128 - Math.min(i, 3) * 28); if (i > 3) continue; ctx.fillStyle = v === undefined ? '#4a4458' : v ? '#46c96b' : '#e0483e'; ctx.beginPath(); ctx.arc(u, y, 10, 0, TAU); ctx.fill(); } }); mot(ctx, `${T.s[0]} - ${T.s[1]}`, x, y + 2, 34);
      if (T.phase === 'fin' && T.t < 66) { const k = Math.min(1, T.t / 7); mot(ctx, T.texte, x, -345, 100 * (1.5 - 0.5 * k), T.bien ? '#ffd23f' : '#ff6a4a', -0.04); }
    }
  };

  // ============================================================
  //  LE VOL SUR PARROT (chapitre 7) : Branlyx, pendu à sa patte
  // ============================================================
  const VOL = 3500, E = 0.62;
  // les nuages, dessinés une seule fois chacun puis réutilisés : [contour, ombre, dessus]
  const TEINTES = { clair: ['#3d8f9c', '#cfeaea', '#fbfdfb'], loin: ['#a9dcea', '#c9ecf3', '#def5f8'], gris: ['#3a3d63', '#6f749d', '#9ba0c2'], orage: [INK, '#3a3a5e', '#5c5d88'] }, NUAGES = {};
  function nuage(ctx, x, y, e, n, teinte) {
    const T = teinte || 'clair', v = ((n % 3) + 3) % 3, k = T + v; let i = NUAGES[k];
    if (!i) { i = NUAGES[k] = document.createElement('canvas'); i.width = 640; i.height = 420; const g = i.getContext('2d'); g.scale(2, 2); g.translate(152, 128); const C = TEINTES[T]; for (const [c, r, dy] of [[C[0], T === 'orage' ? 8 : 5, 0], [C[1], 0, 0], [C[2], -4, -7]]) { g.fillStyle = c; g.beginPath(); for (const [a, b, q] of [[-74, 8, 34], [-36, -16, 44], [14, -26 - v * 6, 50], [58, -6, 40], [92, 12, 26], [8, 14, 44]]) { g.moveTo(a + q + r, b + dy); g.arc(a, b + dy, q + r, 0, TAU); } g.fill(); } }
    ctx.drawImage(i, x - 152 * e, y - 128 * e, 320 * e, 210 * e);
  }
  const mele = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const orage = V => { const n = V.t / VOL; return clamp((n - 0.33) / 0.05, 0, 1) * clamp((0.7 - n) / 0.05, 0, 1); }; // 0 beau temps, 1 en plein orage
  function ciel(ctx, V) {
    const o = orage(V), n = V.t / VOL, G = ctx.createLinearGradient(0, -640, 0, 280); G.addColorStop(0, mele('#2f9fdc', '#30355f', o)); G.addColorStop(0.6, mele('#8fdcf2', '#6a6f9c', o)); G.addColorStop(1, mele('#d9f6f4', '#a3a5c4', o)); ctx.fillStyle = G; ctx.fillRect(-800, -640, 1600, 920);
    if (V.flash > 0) { ctx.fillStyle = `rgba(255,250,220,${V.flash / 14 * 0.5})`; ctx.fillRect(-800, -640, 1600, 920); }
    ctx.globalAlpha = 1 - o; ctx.fillStyle = '#fff0a8'; ctx.beginPath(); ctx.arc(500, -400, 118, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffd84f'; ctx.beginPath(); ctx.arc(500, -400, 90, 0, TAU); ctx.fill();
    const a = clamp((n - 0.72) / 0.07, 0, 1); if (a) { ctx.lineWidth = 26; ['#f2695c', '#ffab4a', '#ffe066', '#6cc97a', '#58b4e8', '#9a7be0'].forEach((c, i) => { ctx.globalAlpha = a * 0.75; ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(-120 - (n - 0.72) * 500, 330, 720 - i * 26, Math.PI, TAU); ctx.stroke(); }); } ctx.globalAlpha = 1;
    for (const [y, v, e, pas, T] of [[-250, 0.5, 0.75, 460, 'loin'], [-520, 1.1, 0.8, 560, 'clair'], [120, 1.7, 0.7, 420, 'loin'], [205, 3.4, 1.05, 200, 'clair'], [268, 6.2, 1.45, 235, 'clair']]) { const u = V.d * v / 6.5, n0 = Math.floor(u / pas); for (let n = n0 - 1; n < n0 + 1600 / pas + 2; n++) { const x = -800 + n * pas - u + ((n * 37 % 60) + 60) % 60, yy = y + ((n * 53 % 41) + 41) % 41 * (y < 100 ? 3 : 1) - 20, k = e * (0.85 + ((n * 29 % 10) + 10) % 10 * 0.035); if (o < 1) nuage(ctx, x, yy, k, n, T); if (o > 0) { ctx.globalAlpha = o; nuage(ctx, x, yy, k, n, 'gris'); ctx.globalAlpha = 1; } } }
  }
  // ---- les obstacles du ciel ---- (planche du joueur : 0 nuage fâché, 1 nuage furieux, 2 et 3 montgolfières, 4 et 5 cerfs-volants, 6 nuage qui souffle, 7 éclair)
  const DUR = { nuee: 1, ballon: 1, foudre: 1, vent: 1 }, AVERTIT = 46, FRAPPE = 90, FINI = 108; // la foudre : le nuage prévient, puis frappe
  function objet(ctx, n, x, y, sx, sy, rot) { const i = pret('ciel-obstacles'); if (!i) return; ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(sx, sy); ctx.drawImage(i, n % 4 * 340, (n >> 2) * 360, 340, 360, -170, -148, 340, 360); ctx.restore(); }
  const OBS = {
    nuee(ctx, o, t) { objet(ctx, 0, o.x, o.y + Math.sin(t * 0.07 + o.y) * 5, 0.88, 0.88); },
    foudre(ctx, o, t) {
      const q = o.ph, pret = q > AVERTIT && q < FRAPPE, frappe = q >= FRAPPE && q < FINI; if (pret && t % 10 < 6) { ctx.fillStyle = 'rgba(255,225,90,.3)'; ctx.fillRect(o.x - 46, o.y + 40, 92, 300 - o.y); }
      if (frappe) { const h = (330 - o.y) / 286; objet(ctx, 7, o.x + 12, o.y + 20 + 143 * h, t % 4 < 2 ? 1.2 : 1.32, h); }
      const k = 1.2 * (pret ? 1 + Math.sin(t * 0.9) * 0.03 : 1); objet(ctx, pret || frappe ? 1 : 0, o.x + (pret ? Math.sin(t * 1.6) * 5 : 0), o.y, k, k);
    },
    ballon(ctx, o) { objet(ctx, 2 + o.n % 2, o.x, o.y, 0.92, 0.92, Math.sin(o.t * 0.03) * 0.05); },
    cerf(ctx, o, t) { objet(ctx, 4 + o.n % 2, o.x, o.y, 0.84, 0.84, Math.sin(t * 0.09 + o.y0 + o.n) * 0.16 + (o.ko ? o.ko * 0.2 : 0)); },
    vent(ctx, o, t) {
      for (let i = 0; i < 5; i++) { const x = o.x - 96 + i * 48, k = ((t * 9 + i * 173) % 900) / 900, y = o.s > 0 ? -640 + k * 920 : 280 - k * 920; for (const [w, c] of [[13, 'rgba(61,143,156,.45)'], [6, 'rgba(255,255,255,.95)']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y - o.s * 120); ctx.lineTo(x, y); ctx.moveTo(x - 17, y - o.s * 19); ctx.lineTo(x, y); ctx.lineTo(x + 17, y - o.s * 19); ctx.stroke(); } }
      objet(ctx, 6, o.x, o.y, 0.95, 0.95, o.s > 0 ? -1.2 : 1.2); // il souffle vers le bas, ou vers le haut
    }
  };
  // là où ça fait mal : [x, y, rayon], Parrot compris
  const zones = o => o.k === 'nuee' ? [[o.x - 40, o.y, 88], [o.x + 45, o.y, 88]] : o.k === 'ballon' ? [[o.x, o.y - 34, 130], [o.x, o.y + 126, 66]] : o.k === 'vent' ? [] : o.k === 'foudre' ? [[o.x, o.y, 118]].concat(o.ph >= FRAPPE && o.ph < FINI ? [1, 2, 3, 4, 5, 6, 7].map(i => [o.x, o.y + i * 95, 74]) : []) : [[o.x, o.y, 88]];
  SC.vol = {
    id: 'vol', heros: 'branlyx', depart: 0, fixe: FIXE, musique: 'poursuite', images: ['parrot-chibi', 'branlyx-vol', 'ciel-obstacles', 'piece'], zones, FRAPPE, AVERTIT,
    decor: () => decor('Dans le ciel de Marseille', '', 'velodrome', 280, ctx => { const c = UT.Scenes.enCours(); if (c && c.V) ciel(ctx, c.V); }),
    debut(c) { cache(c); UT.Soldats.charge(['v']); c.noir(1, 0); this.zero(c, 0); c.joue(this.ouverture(c)); },
    zero(c, t) { const V = c.V || (c.V = { d: 0, chutes: 0, nb: 0 }); Object.assign(V, { t, x: -900, y: -230, vx: 0, vy: 0, vie: 3, inv: 0, cri: 100, onde: 0, L: [], P: [], prog: t + 60, pas: V.pas || 0 }); },
    *ouverture(c) {
      const V = c.V, vole = f => { V.d += 6; V.pas++; V.x += (-380 - V.x) * 0.04; return !f || f(); }, dit = (q, t) => { const f = c.dit(q, t); return f && (() => vole(f)); }; yield 10; if (!c.rejoue) { yield dit('', 'Un quart d\'heure plus tôt. Dans le ciel, entre deux insultes.'); } c.noir(0, 0.6); let i = 0; yield () => { vole(); return ++i > 80; };
      if (c.rejoue) return;
      yield dit('branlyx', 'Fucking parrot. T\'as même pas de ceinture de sécurité.');
      yield dit('parrot', 'PAS DE CEINTURE ! KRAAA !');
      yield dit('branlyx', 'Attends. C\'est quoi, les trucs qui brillent, là-bas ?');
      yield dit('parrot', 'DES GABIANS ! DES FUCKING GABIANS !');
      yield dit('branlyx', '… Ah ouais, celle-là, je te l\'ai pas apprise. Respect.');
    },
    marche(c) {
      const V = c.V, g = c.g, { h, d } = touches(c), bt = UT.Story.touche, une = (k, f) => { if (!c.vu[k]) { c.vu[k] = 1; f(); } }; temps(c); V.t++; V.d += 6.5; V.pas += 1.1; if (V.inv > 0) V.inv--; if (V.flash > 0) V.flash--;
      const ax = (h.right ? 1 : 0) - (h.left ? 1 : 0), ay = (h.down ? 1 : 0) - (h.up || h.jump ? 1 : 0); V.vx += (ax * 9 - V.vx) * 0.13; V.vy += (ay * 9.5 - V.vy) * 0.13; for (const o of V.L) if (o.k === 'vent' && Math.abs(o.x - V.x) < 150) V.vy += o.s * 0.85; V.x = clamp(V.x + V.vx + (V.x < -620 ? 6 : 0), -900, 420); V.y = clamp(V.y + V.vy, haut(g) + 120, 95);
      if ((d.attack || d.special) && V.cri >= 100) { V.cri = 0; V.onde = 1; c.son('roar'); c.son('coin'); g.shake(14); dis(c, 'branlyx', pioche(['FUCKING GABIANS !', 'Dis-leur, Parrot !', 'Va te faire plumer !', 'Eh ! Tu sais à qui tu parles ?!'])); }
      if (V.onde > 0) { V.onde += 26; for (const o of V.L) if (!DUR[o.k] && !o.ko && Math.hypot(o.x - V.x, o.y - V.y) < V.onde && o.x > V.x - 160) { o.ko = 1; V.nb++; c.son('hit', 0.4); g.fx.spark(o.x, o.y, '#ffd23f', 0.6); } if (V.onde > 1300) V.onde = 0; }
      // ce qui arrive
      if (V.t >= V.prog && V.t < VOL - 260) {
        const n = V.t / VOL, v = diff(0.85, 1, 1.15), A = (k, x, y, o) => V.L.push(Object.assign({ k, x, y, y0: y, t: 0, v: 9 * v }, o)), G = () => alea(-440, 60), P = (x, y, m, p) => { for (let i = 0; i < m; i++) V.P.push({ x: x + i * 74, y: y + Math.sin(i * 0.7) * (p || 0) }); }, gros = orage(V) > 0.5, q = V.dern = pioche((n < 0.14 ? [0, 1, 7, 8] : gros ? [2, 3, 3, 6, 6, 4, 5] : [0, 1, 2, 4, 5, 7, 7, 8]).filter(i => i !== V.dern)); let pause = 112;
        if (q === 0) { const y = G(); A('droit', 900, y); A('droit', 1060, y - 120); A('droit', 1060, y + 120); P(980, y > -190 ? y - 230 : y + 230, 5); } else if (q === 1) { for (let i = 0; i < 3; i++) A('cerf', 900 + i * 210, -190, { amp: 210, w: 0.033, ph: i * 1.5, n: i }); P(950, G(), 5, 40); } else if (q === 2) { A('pique', 900, alea(-420, -250)); P(900, G(), 4); }
        else if (q === 3) { const y = alea(-330, -40), e = diff(235, 205, 185); for (let u = y - e, i = 0; u > -720; u -= 138) A('nuee', 960 + i % 2 * 46, u, { n: i++ }); for (let u = y + e, i = 0; u < 250; u += 138) A('nuee', 960 + i % 2 * 46, u, { n: i++ }); P(890, y, 4); pause = 135; } else if (q === 6) { const m = n > 0.5 ? 2 : 1; for (let i = 0; i < m; i++) A('foudre', 960 + i * 520, haut(g) + 212, { v: 6 * v, ph: -i * 34 }); P(960, alea(-120, 40), 6, 30); pause = m > 1 ? 225 : 150; } else if (q === 7) { const y = alea(-330, -60); A('ballon', 980, y, { v: 7 * v, n: V.nbB = (V.nbB || 0) + 1 }); if (n > 0.2) A('ballon', 1640, y > -190 ? y - 210 : y + 210, { v: 7 * v, n: ++V.nbB }); P(900, y > -190 ? -440 : 60, 5); pause = n > 0.2 ? 185 : 150; } else if (q === 8) { const m = Math.random() < 0.5 ? 1 : -1; const hv = q => q > 0 ? haut(g) + 128 : 205; A('vent', 1000, hv(m), { s: m }); A('vent', 1420, hv(-m), { s: -m }); P(900, m > 0 ? -330 : 0, 5); P(1330, m > 0 ? 0 : -330, 5); } else if (q === 4) { A('pique', 900, -400); A('pique', 980, 20, { retard: 46 }); P(1000, -190, 5, 60); } else { for (let i = 0; i < 4; i++) A('droit', 900 + i * 190, i % 2 ? -360 : -60); P(960, -205, 7); }
        V.prog = V.t + pause * (1.2 - 0.35 * n) * diff(1.2, 1, 0.9) + Math.min(40, V.chutes * 12);
      }
      if (V.t > VOL - 230) une('horde' + V.chutes, () => { for (let i = 0; i < 9; i++) V.L.push({ k: 'droit', x: 950 + (i % 3) * 110, y: -470 + i * 72, y0: 0, t: 0, v: 6.5 }); V.cri = 100; dis(c, 'branlyx', 'Y en a TROP ! Parrot, à toi !'); });
      const vise = V.inv <= 0;
      for (const o of V.L) {
        o.t++; if (o.ko) { o.ko++; o.x += 11; o.y += -9 + o.ko * 0.8; continue; }
        if (o.k === 'pique') { if (o.retard > 0) { o.retard--; continue; } if (!o.c) { o.x += (560 - o.x) * 0.09; o.y += (V.y - o.y) * 0.03; if (o.t > 40 && !o.arme) { o.arme = 1; o.ta = 0; c.son('whip'); } if (o.arme && ++o.ta > diff(48, 38, 30)) { const a = Math.atan2(V.y - o.y, V.x - o.x); o.c = [Math.cos(a) * 19, Math.sin(a) * 19]; c.son('dash'); } } else { o.x += o.c[0]; o.y += o.c[1]; } }
        else { o.x -= o.v; if (o.k === 'ballon') o.y = o.y0 + Math.sin(o.t * 0.028) * 38; if (o.k === 'foudre') { o.ph++; if (o.ph === AVERTIT) c.son('whip'); if (o.ph === FRAPPE) { c.son('ko'); g.shake(9); V.flash = 14; } if (o.ph > FINI + 34) o.ph = 0; } if (o.k === 'cerf') o.y = o.y0 + Math.sin(o.t * o.w + (o.ph || 0)) * o.amp; }
        if (vise && V.inv <= 0 && zones(o).some(([x, y, r]) => (x - V.x - 20) ** 2 + (y - V.y) ** 2 < r * r)) { V.vie--; V.inv = 100; V.vx = -13; c.son('hit', 0.9); c.son('ko'); g.shake(20); g.fx.burst(V.x, V.y, '#2b2b36', 1.4); if (!DUR[o.k]) o.ko = 1; if (V.vie <= 0) { V.chutes++; c.consigne(''); return c.joue(this.chute(c)); } dis(c, 'branlyx', o.k === 'foudre' ? pioche(['MES CHEVEUX ! ILS SONT DEBOUT !', 'On a pris la FOUDRE ! Je sens le POULET !']) : o.k === 'ballon' ? 'Une montgolfière ! C\'est GROS, une montgolfière !' : pioche(['AÏE ! Mais VOLE droit !', 'Mes LUNETTES !', 'Fucking parrot, regarde DEVANT !', 'Mon sweat ! Il est NEUF !'])); }
      }
      V.L = V.L.filter(o => o.x > -1000 && o.y < 700 && o.y > -1100 && !(o.ko > 70));
      for (const p of V.P) { p.x -= 9; if (Math.hypot(p.x - V.x - 20, p.y - V.y) < 105) { p.x = -2000; if (V.cri < 100) { V.cri = Math.min(100, V.cri + 9); if (V.cri >= 100) dis(c, 'branlyx', 'Il a repris son souffle !'); } c.son('coin'); } } V.P = V.P.filter(p => p.x > -950);
      if (V.t > VOL * 0.3) une('a', () => dis(c, 'branlyx', 'Franchement ? Pour un pigeon, tu voles bien.')); if (V.t > VOL * 0.35) une('o', () => dis(c, 'branlyx', 'De l\'ORAGE ?! T\'as pas regardé la météo, fucking parrot ?!')); if (V.t > VOL * 0.71) une('b', () => dis(c, 'branlyx', 'Un arc-en-ciel… Dis rien à personne. Mais c\'est beau.')); if (V.t > VOL * 0.83) une('c', () => dis(c, 'branlyx', 'Toi et moi, on devrait faire ça tous les week-ends.'));
      c.consigne(V.t < 330 ? `${UT.App.touchOn ? 'Le stick' : 'Les flèches'} pour voler` : V.cri >= 100 && V.L.some(o => !DUR[o.k] && !o.ko) ? `<b>${bt('attack')}</b> Parrot crie, et ça dégage !` : '');
      if (V.t > VOL + 60 && !V.L.length) { c.consigne(''); c.joue(this.arrive(c), () => finir(c)); }
    },
    *chute(c) {
      const V = c.V; c.bu = null; for (let i = 0; i < 46; i++) { V.y += 3 + i * 0.3; V.d += 5; V.pas += 2; yield 1; } yield c.dit('branlyx', V.chutes > 1 ? 'Ok. C\'est la faute du vent. ENCORE.' : 'REMONTE ! REMONTE, fucking parrot !'); if (V.chutes === 1) yield c.dit('parrot', 'REMONTE ! KRAAA !');
      c.noir(1, 0.3); yield 22; const t = V.t; this.zero(c, t > VOL * 0.66 ? Math.floor(VOL * 0.66) : t > VOL * 0.33 ? Math.floor(VOL * 0.33) : 0); V.x = -420; c.passe = false; c.noir(0, 0.4); yield 12;
    },
    *arrive(c) {
      const V = c.V; c.bu = null; c.son('cheer'); if (!c.passe) fini('vol', Math.max(1, 4 - V.chutes), 30); const vole = f => { V.d += 6; V.pas++; V.inv = 0; V.x += (-200 - V.x) * 0.03; V.y += (-200 - V.y) * 0.04; return f(); }, dit = (q, t) => { const f = c.dit(q, t); return f && (() => vole(f)); };
      yield dit('branlyx', 'Le Vélodrome ! Je le vois ! … Bon. T\'es pas si nul.'); yield dit('parrot', 'PAS SI NUL ! KRAAA !'); if (!c.rejoue) yield dit('branlyx', 'C\'est moi qui te le dis, pas toi qui me le dis. … Fucking parrot, va.');
      c.son('dash'); let i = 0; yield () => { V.d += 8; V.pas += 1.4; V.x += 6 + i * 0.6; V.y -= 3; return ++i > 44; }; c.noir(1, 0.4); yield 26;
    },
    peint(ctx, c) {
      const V = c.V, t = c.g.frame; if (!V) return; ctx.fillStyle = 'rgba(255,255,255,.4)'; for (let n = 0; n < 9; n++) { const x = 950 - (V.d * (2.2 + n % 3 * 0.5) + n * 431) % 1950; ctx.fillRect(x, -560 + n * 83 % 700, 130 + n * 37 % 120, 3); }
      const i = pret('piece'); if (i) for (const p of V.P) { const k = Math.max(0.14, Math.abs(Math.cos(t * 0.06 + p.x * 0.004))); ctx.drawImage(i, p.x - 29 * k, p.y - 29, 58 * k, 58); }
      ctx.lineJoin = ctx.lineCap = 'round'; for (const o of V.L) { if (OBS[o.k]) { OBS[o.k](ctx, o, t); continue; }
        const s = UT.Soldats.figurant(o.k === 'pique' ? 'V' : 'v', { dir: -1, st: o.arme && !o.c ? 'arme' : o.c ? 'frappe' : 'repos', t: o.t, age: o.t, pas: o.t }); UT.Soldats.pose(ctx, s, o.x + (o.arme && !o.c ? Math.sin(o.t * 1.5) * 4 : 0), o.y + 60, { rot: o.ko ? o.ko * 0.2 : 0, sx: 1.05, sy: 1.05 }); if (o.arme && !o.c) mot(ctx, '!', o.x, o.y - 110, 62, '#ff3d5a', 0.08); }
      if (V.onde > 0) for (let n = 0; n < 4; n++) { const q = V.onde - n * 64; if (q < 40) continue; const a = 1 - V.onde / 1300; for (const [w, k] of [[19, `rgba(18,13,26,${a})`], [9, `rgba(255,210,63,${a})`]]) { ctx.strokeStyle = k; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(V.x + 90, V.y - 20, q, -0.85, 0.85); ctx.stroke(); } }
      if (V.inv > 0 && Math.floor(V.inv / 5) % 2 && !c.cine) return; ctx.save(); ctx.translate(V.x, V.y); ctx.rotate(clamp(V.vy * 0.018, -0.2, 0.2)); UT.Scenes.parrot(ctx, 0, 254 * E, 1, V.pas, E, V.onde > 0 && V.onde < 800 ? 4 : V.vie <= 0 || V.inv > 66 ? 5 : undefined, V.onde > 0 && V.onde < 800 ? 3 : V.vie <= 0 || V.inv > 40 ? 0 : [1, 2, 1, 5][Math.floor(V.pas / 13) % 4]); ctx.restore();
    },
    dessine(ctx, c) {
      const V = c.V; if (!V || c.cine) return; const x = c.g.cam.x, y = haut(c.g) + 40; bulle(ctx, c, V.x - 60, V.y - 130); jauge(ctx, x, y, 460, V.t / VOL, '#ff8fb8'); mot(ctx, 'Vélodrome', x + 316, y + 9, 22); jauge(ctx, x + 40, y + 38, 230, V.cri / 100, V.cri >= 100 && c.g.frame % 16 < 8 ? '#fff' : '#ffd23f'); mot(ctx, 'Cri', x - 104, y + 47, 21);
      for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(x + 200 + i * 30, y + 47); ctx.rotate(0.5); ctx.globalAlpha = i < V.vie ? 1 : 0.25; ctx.fillStyle = '#f3ecd8'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 20, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#23303a'; ctx.beginPath(); ctx.ellipse(0, 0, 7, 17, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8fa3b0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(0, 22); ctx.stroke(); ctx.restore(); }
    }
  };

  // ============================================================
  //  LA BATAILLE DE BOUFFE (chapitre 8) : trois allées, Dadil lance tout ce qu'il trouve
  // ============================================================
  const ALLEES = [[92, 0.92], [166, 1.02], [244, 1.12]], MONTRE = { g: [3, 2.3], h: [2, 2.8], r: [1, 5], s: [5, 1.8] };
  // la planche 8-bouffe : [case, case de l'éclaboussure, couleur des miettes, taille]
  const REPAS = { frites: [0, 10, '#ffd257', 74], tomate: [1, 8, '#e0483e', 62], burger: [2, 8, '#d98a35', 70], pain: [3, 10, '#f0c67c', 82], yaourt: [5, 9, '#fbf6e6', 66], puree: [6, 9, '#f3e3a8', 82], bloc: [4, 11, '#7a5230', 78] };
  const plat = (x, n, t) => { const i = pret('8-bouffe'); if (i) x.drawImage(i, n % 4 * 160, (n / 4 | 0) * 160, 160, 160, -t / 2, -t / 2, t, t); };
  const POSTE = () => UT.App.touchOn ? -400 : -560; // où se tient Dadil : pas sous le stick du téléphone
  SC.bouffe = {
    id: 'bouffe', heros: 'dadil', depart: 0, fixe: FIXE, musique: 'boutique', images: ['8b', '8-chariot', '8-table', '8-plateaux', '8-bouffe'], decor: () => decor('Le Crous', '8b', 'canebiere', 280),
    debut(c) { cache(c); UT.Soldats.charge(['g', 'h', 'r', 's']); c.noir(1, 0); this.zero(c, 0); c.joue(this.ouverture(c)); },
    zero(c, essais) { c.B = { t: 0, voie: 1, y: ALLEES[1][0], cd: 0, tient: 0, jette: 0, nb: 0, frites: 5, jauge: 0, E: [], F: [], taches: [], ch: null, vague: -1, file: [], att: 60, essais, ko: 0, tete: 0 }; },
    // trois vagues : [ce qui arrive, dans l'ordre], l'attente entre deux
    vagues: [['g', 'h', 'r', 'g', 'h', 'r', 'g'], ['h', 'r', 'r', 'g', 's', 'h', 'r', 'g', 'G', 'r'], ['s', 'r', 'g', 'H', 'r', 's', 'G', 'h', 'r', 'r', 'H', 'S', 'g', 'r']],
    *ouverture(c) {
      yield 12; c.noir(0, 0.6); yield 34; if (c.rejoue) { yield c.dit('dadil', 'QUI VEUT GOÛTER MES FRITES ?! PERSONNE ! ELLES SONT À MOI !'); return; }
      yield c.dit('copie:toumi', 'SOLDATS. PRENEZ LES FRITES.');
      yield c.dit('dadil', 'QUOI ?! MES FRITES ?! BANANE, PASSE-MOI TOUT CE QUI TRAÎNE !');
      yield c.dit('banane', 'Tu vas quand même pas JETER la nourriture ?');
      yield c.dit('dadil', 'TU DISAIS QUE C\'ÉTAIT DE LA MERDE !');
      yield c.dit('banane', '… Pas faux. Vas-y, jette. Moi, je m\'occupe du chariot.');
    },
    lance(c) { const B = c.B, q = ++B.nb % 7 === 0 ? 'bloc' : pioche(['frites', 'tomate', 'burger', 'pain', 'yaourt', 'puree']); B.F.push({ q, v: B.voie, x: POSTE() + 60, t: 0, dmg: q === 'bloc' ? 2 : 1 }); B.jette = 14; c.son('whiff'); if (B.nb === 7) dis(c, 'banane', 'Le bloc de earth ! ENFIN il sert à quelque chose !'); },
    marche(c) {
      const B = c.B, g = c.g, { h, d } = touches(c), bt = UT.Story.touche; temps(c); B.t++; if (B.cd > 0) B.cd--; if (B.jette > 0) B.jette--;
      const v = h.up ? -1 : h.down ? 1 : 0; if (v && (d.up || d.down || ++B.tient > 13)) { const q = clamp(B.voie + v, 0, 2); if (q !== B.voie) { B.voie = q; c.son('dash'); } B.tient = 0; } if (!v) B.tient = 0; B.y += (ALLEES[B.voie][0] - B.y) * 0.28;
      if ((h.attack || h.jump) && B.cd <= 0) { B.cd = 17; this.lance(c); }
      if (d.special && B.jauge >= 100 && !B.ch) { B.jauge = 0; B.ch = { v: B.voie, x: -760 }; c.son('crisse'); g.shake(12); dis(c, 'banane', pioche(['CHAUD DEVANT !', 'Livraison !', 'Oh le toy, POUSSEZ-VOUS !'])); }
      // les vagues
      if (B.vague < 0 || !B.file.length && !B.E.some(e => !e.ko)) { if (--B.att <= 0) { if (B.vague === 2) { c.consigne(''); return c.joue(this.gagne(c), () => finir(c)); } B.vague++; B.file = this.vagues[B.vague].slice(); B.att = 90; B.prochain = 20; g.fx.text(`VAGUE ${B.vague + 1}`, 0, -190, '#ffd23f'); c.son('drum'); if (B.vague === 1) dis(c, 'dadil', 'ENCORE ?! VOUS AVEZ PAS UNE CANTINE À VOUS ?!'); if (B.vague === 2) dis(c, 'dadil', 'LA DERNIÈRE ! BANDE DE FIONS EN MÉTAL !'); } }
      else if (B.file.length && --B.prochain <= 0) { const k = B.file.shift(), q = k.toLowerCase(); let l; do l = Math.floor(Math.random() * 3); while (l === B.dern && Math.random() < 0.7); B.dern = l; const pv = MONTRE[q][0] + (k !== q ? 2 : 0); B.E.push({ k, q, v: l, x: 900, pv, pv0: pv, t: 0, choc: 0, st: 'marche' }); B.prochain = diff(84, 60, 48) - B.vague * 6 + Math.min(30, B.essais * 10); }
      const allure = diff(0.85, 1, 1.18);
      for (const e of B.E) {
        e.t++; if (e.choc > 0) e.choc--; if (e.ko) { e.ko++; continue; } let vit = MONTRE[e.q][1] * allure;
        if (e.q === 's') { if (e.st === 'marche' && e.x < 420 && !e.fait) { e.st = 'gratte'; e.ts = 0; e.fait = 1; c.son('whip'); } if (e.st === 'gratte') { vit = 0; if (++e.ts > 55) e.st = 'charge'; } if (e.st === 'charge') vit = 7.5 * allure; }
        e.x -= vit; if (e.x < POSTE() - 40) { e.ko = 60; B.frites--; c.son('ko'); g.shake(16); g.fx.text('- 1 BARQUETTE', POSTE() + 40, -60, '#ff6a4a'); if (B.frites <= 0) { c.consigne(''); return c.joue(this.perdu(c)); } dis(c, 'dadil', pioche(['MES FRITES ! ESPÈCE DE FION !', 'REVIENS ICI ! VOLEUR !', 'ELLES ÉTAIENT ENCORE CHAUDES !'])); }
      }
      const mort = (e, n) => { e.pv -= n; e.choc = 10; if (e.pv > 0) return; e.ko = 1; B.ko++; B.jauge = Math.min(100, B.jauge + 12); c.son('ko'); if (B.jauge >= 100 && !B.dit) { B.dit = 1; dis(c, 'banane', 'Le chariot est prêt, Dadil !'); } };
      for (const f of B.F) { f.t++; f.x += 17; const e = B.E.filter(q => !q.ko && q.v === f.v && q.x > f.x - 60 && q.x < f.x + 34)[0]; if (!e) continue; f.fini = 1; if (e.st !== 'charge') e.x += 16; mort(e, f.dmg); c.son('hit', 0.35); B.taches.push({ x: e.x, y: ALLEES[f.v][0] - 62, q: REPAS[f.q][1], t: 0, a: alea(-0.5, 0.5) }); for (let i = 0; i < 9; i++) g.fx.add({ type: 'dot', x: e.x, y: ALLEES[f.v][0] - 62, vx: alea(-80, 340), vy: alea(-340, 60), life: 26, size: alea(4, 10), color: REPAS[f.q][2], grav: 26, drag: 0.98 }); }
      B.F = B.F.filter(f => !f.fini && f.x < 900); for (const q of B.taches) q.t++; B.taches = B.taches.filter(q => q.t < 34); B.E = B.E.filter(e => !(e.ko > 50));
      if (B.ch) { B.ch.x += 15; for (const e of B.E) if (!e.ko && Math.abs(e.v - B.ch.v) < 2 && Math.abs(e.x - B.ch.x) < 110) { mort(e, 9); B.jauge = 0; g.shake(10); } if (B.ch.x > 1000) B.ch = null; }
      c.consigne(B.t < 300 ? `Haut / bas pour changer d'allée, <b>${bt('attack')}</b> pour lancer` : B.jauge >= 100 ? `<b>${bt('special')}</b> Le chariot de Banane !` : '');
    },
    *gagne(c) {
      const B = c.B; c.bu = null; c.son('cheer'); if (!c.passe) fini('bouffe', B.frites, 30); yield c.dit('dadil', B.frites > 3 ? 'LES FRITES SONT SAUVÉES ! LES FRITES SONT SAUVÉES !' : 'IL ME RESTE DES FRITES ! PAS BEAUCOUP ! MAIS IL M\'EN RESTE !');
      if (!c.rejoue) { yield c.dit('banane', 'T\'as jeté un repas pour cent personnes. Pour sauver des frites froides.'); yield c.dit('dadil', 'ELLES SONT TIÈDES !'); yield c.dit('aubin', 'Vous me manquiez. … Attention, y en a d\'autres.'); } c.noir(1, 0.4); yield 26;
    },
    *perdu(c) { const n = c.B.essais + 1; c.bu = null; yield c.dit('dadil', 'MES FRITES… ILS ONT PRIS TOUTES MES FRITES…'); yield c.dit('banane', n > 1 ? 'J\'en ai refait. Encore. Me remercie pas.' : 'Pleure pas, je t\'en ai refait. Allez, on recommence.'); c.noir(1, 0.3); yield 22; this.zero(c, n); c.passe = false; c.noir(0, 0.4); yield 10; },
    peint(ctx, c) {
      const B = c.B, t = c.g.frame; if (!B) return; ctx.lineJoin = 'round'; ctx.fillStyle = 'rgba(255,240,200,.1)'; if (!c.cine) ctx.fillRect(-800, ALLEES[B.voie][0] - 26, 1600, 44);
      const A = [], tb = pret('8-table'); if (tb) A.push([ALLEES[0][0] - 8, () => { ombre(ctx, -690, 90, 120); ctx.drawImage(tb, -820, -40, 262, 127); }]);
      A.push([ALLEES[0][0] - 7, () => { for (let i = 0; i < B.frites; i++) { ctx.save(); ctx.translate(-775 + i * 42, -38 - (i % 2) * 5); plat(ctx, 7, 62); ctx.restore(); } }]);
      const by = B.ch ? ALLEES[B.ch.v][0] : 128, bx = B.ch ? Math.min(-560, B.ch.x - 90) : -690; A.push([by - 1, () => { ombre(ctx, bx, by + 3, 38); toy(ctx, 'banane', B.ch && B.ch.x < -300 ? 'throw' : 'idle', B.ch && B.ch.x < -300 ? 4 : tour('banane', 'idle', t / 12), bx, by, 1, 1); }]);
      A.push([B.y, () => { ombre(ctx, POSTE(), B.y + 3, 42); const an = B.jette > 0 ? ['light', B.jette > 9 ? 1 : 3] : ['idle', tour('dadil', 'idle', t / 11)]; toy(ctx, 'dadil', an[0], an[1], POSTE(), B.y, 1, ALLEES[B.voie][1]); }]);
      for (const e of B.E) { const [y, k] = ALLEES[e.v]; A.push([y, () => { if (e.ko > 40) return; const s = UT.Soldats.figurant(e.k, { dir: -1, st: e.st === 'gratte' ? 'arme' : e.st === 'charge' ? 'frappe' : e.ko ? 'touche' : 'repos', marche: e.st === 'marche', t: e.ts || 0, pas: e.t, age: e.t }), z = e.ko || 0; if (!z) ombre(ctx, e.x, y + 3, 40 * k); UT.Soldats.pose(ctx, s, e.x + (e.choc ? Math.sin(e.choc * 2.4) * 5 : 0) + z * 9, y - Math.sin(Math.min(1, z / 40) * Math.PI) * 170, { sx: k * 1.12, sy: k * 1.12, rot: z * 0.17 }); if (e.st === 'gratte') mot(ctx, '!', e.x, y - 158, 54, '#ff3d5a', 0.08); }]); }
      for (const f of B.F) { const [y, k] = ALLEES[f.v]; A.push([y + 1, () => { ctx.save(); ctx.translate(f.x, y - 66 * k - Math.sin(Math.min(1, f.t / 60) * Math.PI) * 26); ctx.rotate(f.t * 0.24); plat(ctx, REPAS[f.q][0], REPAS[f.q][3] * k); ctx.restore(); }]); }
      if (B.ch) A.push([ALLEES[B.ch.v][0] + 2, () => { const i = pret('8-chariot'); if (i) { ombre(ctx, B.ch.x, ALLEES[B.ch.v][0] + 4, 120); const p = pret('8-plateaux'); if (p) for (const [u, w] of [[-62, 96], [38, 84]]) ctx.drawImage(p, B.ch.x + u - w / 2 + 12, ALLEES[B.ch.v][0] - 78 - w * 0.834, w, w * 0.834); ctx.drawImage(i, B.ch.x - 130, ALLEES[B.ch.v][0] - 142, 262, 145); } }]);
      A.sort((a, b) => a[0] - b[0]).forEach(a => a[1]());
      for (const q of B.taches) { ctx.save(); ctx.globalAlpha = Math.min(1, (34 - q.t) / 16); ctx.translate(q.x, q.y); ctx.rotate(q.a); plat(ctx, q.q, 132 * Math.min(1, 0.45 + q.t * 0.14)); ctx.restore(); }
    },
    dessine(ctx, c) { const B = c.B; if (!B || c.cine) return; const x = c.g.cam.x, y = haut(c.g) + 44, b = c.bu && c.bu.qui === 'banane'; bulle(ctx, c, b ? -600 : POSTE(), b ? -20 : B.y - 170); jauge(ctx, x + 40, y, 260, B.jauge / 100, B.jauge >= 100 && c.g.frame % 16 < 8 ? '#fff' : '#a86cf0'); mot(ctx, 'Chariot', x - 150, y + 9, 22); mot(ctx, `Vague ${Math.max(1, B.vague + 1)} / 3`, x + 250, y + 9, 24, '#ffd23f'); }
  };

  // ============================================================
  //  LE ROI DES GABIANS (chapitre 4) : un vrai combat, avec Unity
  // ============================================================
  const G = 2.7;
  SC.gabiangeant = {
    id: 'gabiangeant', heros: 'mtn', depart: -330, fixe: FIXE, musique: 'boss', images: ['4a-suite', '4-palette'], decor: () => decor('Terrasses du Port', '4a-suite', 'port', 150),
    passerelle: ['4-palette', 0.4986, 0.4986, 0.8, '#8d8a86'], planches: [[-560, -215, 210], [350, -215, 210]],
    debut(c) { c.rejoue = rejoue; rejoue = false; c.bu = null; c.pr = {}; UT.Soldats.charge(['v']); c.me.x = c.me.px = -330; c.me.facing = 1; c.noir(1, 0); this.zero(c, 0); c.joue(this.ouverture(c)); },
    zero(c, essais) { const pv = diff(115, 160, 195); c.R = { x: 1250, y: -620, dir: -1, st: 'loin', t: 0, pv, pv0: pv, vie: diff(7, 5, 4), inv: 0, choc: 0, L: [], suite: 0, essais, tx: 0 }; },
    *ouverture(c) {
      const R = c.R, me = c.me; const e = c.passeur('elsaho', UT.Save.skinFor('elsaho').id, -520, 1), y = c.passeur('tyzus', 'tyzus_base', -640, 1); e.anim = y.anim = ['idle', 0]; c.amis = [e, y]; yield 12; c.noir(0, 0.6); yield 34;
      if (!c.rejoue) { yield c.dit('elsaho', 'Ils courent pas vers nous, les deux copies. Ils FUIENT.'); yield c.dit('mtn', 'Ils fuient quoi ?'); }
      c.son('roar'); c.secoue(18); yield 30; R.st = 'entre'; let i = 0; yield () => { i++; const k = Math.min(1, i / 70), q = k * k * (3 - 2 * k); R.x = 1250 - 800 * q; R.y = -620 + 330 * q; R.t++; return k >= 1; }; c.secoue(14);
      if (!c.rejoue) { yield c.dit('tyzus', 'C\'est un gabian, ÇA ?! C\'est un AVION !'); yield c.dit('mtn', 'Le roi des gabians. Je croyais que c\'était une légende.'); yield c.dit('elsaho', 'Toi, t\'es le King of Pigeons. T\'as un plan ?'); yield c.dit('mtn', 'Oui. Entre rois, on se parle avec les poings. Reculez !'); } else yield c.dit('mtn', 'Encore toi. Y a qu\'UN trône, ici.');
      yield* c.court(e, -960, 30); c.amis = null; c.passeurs.length = 0; R.st = 'vol'; R.t = 0;
    },
    mal(c, dir, dmg) { // Unity est touché
      const R = c.R, me = c.me; if (R.inv > 0) return; const r = UT.Soldats.heurte(c.g, me, dmg || 5, 620, dir); if (!r || r === 'counter') return; R.vie--; R.inv = 80; c.g.shake(14); if (R.vie <= 0) { c.consigne(''); c.joue(this.perdu(c)); }
    },
    marche(c) {
      const R = c.R, g = c.g, me = c.me, rage = R.pv < R.pv0 / 2, vite = diff(0.88, 1, 1.18) * (rage ? 1.15 : 1), une = (k, f) => { if (!c.vu[k]) { c.vu[k] = 1; f(); } }; temps(c); R.t++; if (R.inv > 0) R.inv--; if (R.choc > 0) R.choc--;
      const plane = (x, y, k) => { R.x += (x - R.x) * k; R.y += (y + Math.sin(g.frame * 0.05) * 10 - R.y) * k; };
      if (R.st === 'vol') { const cote = me.x > 0 ? -1 : 1; plane(cote * 430, -300, 0.035); R.dir = Math.sign(me.x - R.x) || R.dir; if (R.t > 78 / vite) { let a; do a = pioche(['pique', 'pique', 'rase', 'plumes']); while (a === R.der && a !== 'pique' || a === 'pique' && R.der === 'pique' && R.nbp > 1); R.nbp = a === R.der ? (R.nbp || 1) + 1 : 1; R.der = a; R.st = a === 'pique' ? 'arme' : a === 'rase' ? 'range' : 'souffle'; R.t = 0; R.cote = R.x < 0 ? -1 : 1; c.son(a === 'rase' ? 'alerte' : 'whip'); } }
      else if (R.st === 'arme') { if (R.t < 34 / vite) { R.tx = clamp(me.x, -690, 690); R.dir = Math.sign(R.tx - R.x) || R.dir; } plane(R.x, -330, 0.05); if (R.t > 52 / vite) { R.st = 'pique'; R.t = 0; R.x0 = R.x; R.y0 = R.y; c.son('dash'); } }
      else if (R.st === 'pique') { const k = Math.min(1, R.t / 15); R.x = R.x0 + (R.tx - R.dir * 60 - R.x0) * k; R.y = R.y0 * (1 - k * k); if (k >= 1) { R.st = 'plante'; R.t = 0; R.y = 0; c.son('ko'); g.shake(26); g.fx.dust(R.tx, 0, 1, 2.4); g.fx.dust(R.tx, 0, -1, 2.4); if (Math.abs(me.x - R.tx) < 128 && me.y > -140) this.mal(c, Math.sign(me.x - R.tx) || 1, 6); une('p1', () => dis(c, 'mtn', 'Son bec est planté ! C\'est maintenant !')); } }
      else if (R.st === 'plante') { if (R.t > diff(150, 118, 96)) { R.st = 'vol'; R.t = 0; c.son('jump'); g.shake(8); if (Math.abs(me.x - R.x) < 170 && me.y > -190) { me.vx = Math.sign(me.x - R.x || 1) * 520; me.vy = -300; me.grounded = false; } } }
      else if (R.st === 'range') { plane(R.cote * 1000, R.t > 30 ? -8 : -300, 0.075); R.dir = -R.cote; if (R.t > 78 / vite) { R.st = 'rase'; R.t = 0; R.x = R.cote * 1000; R.y = -8; c.son('dash'); c.son('roar'); } }
      else if (R.st === 'rase') { R.x -= R.cote * 27 * vite; if (R.t % 3 === 0) g.fx.dust(R.x, 0, R.cote, 1); if (Math.abs(me.x - R.x) < 120 && me.y > -120) this.mal(c, -R.cote, 5); if (Math.abs(R.x) > 1010 && R.t > 10) { R.st = 'vol'; R.t = 0; R.y = -300; } }
      else if (R.st === 'souffle') { plane(R.x * 0.98, -390, 0.05); R.dir = Math.sign(me.x - R.x) || R.dir; if (R.t === 26) { c.son('beam'); const n = rage ? 9 : 7, d = alea(0, 120); for (let i = 0; i < n; i++) R.L.push({ x: i < 2 ? me.x + alea(-40, 40) + i * 170 : -740 + (i * 1480 / n + d) % 1480, t: -i * 7 }); } if (R.t > 135) { R.st = 'vol'; R.t = 20; } }
      for (const o of R.L) { o.t++; if (o.t === 58) { o.fin = 1; c.son('guard'); g.shake(4); g.fx.dust(o.x, 0, 1, 0.8); } if (o.t > 50 && o.t < 62 && Math.abs(me.x - o.x) < 46 && me.y > -150) this.mal(c, Math.sign(me.x - o.x) || 1, 4); } R.L = R.L.filter(o => o.t < 110); if (c.cine) return;
      if (rage) une('rage', () => { dis(c, 'mtn', 'Il est vexé. Bien. Moi aussi, je l\'étais.'); g.shake(20); c.son('roar'); UT.Soldats.ajoute(g, 'v', me.x > 0 ? -500 : 500, { a: -720, b: 720 }).vu = true; });
      // les coups de Unity
      const bas = R.st === 'plante', Z = bas ? [R.x - 150, -260, R.x + 150, 10] : [R.x - 170, R.y - 230, R.x + 170, R.y + 10], touche = (x, y, w, h) => x < Z[2] && x + w > Z[0] && y < Z[3] && y + h > Z[1]; let mal = 0;
      for (const hb of me.activeHits() || []) { const k = 'boss' + R.suite + hb.key; if (!me.hitSet.has(k) && touche(hb.x, hb.y, hb.w, hb.h2)) { me.hitSet.add(k); mal += clamp(hb.h.dmg || 4, 2, 12); } } for (const p of g.projs) if (!p.dead && !p.inerte && p.owner === me && touche(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2)) { p.pop(g, 0.6); mal += 5; }
      if (mal) { R.pv -= mal * (bas ? 1.4 : 0.6); R.choc = 10; c.son('hit', 0.6); g.shake(6); g.fx.spark(clamp(me.x + me.facing * 70, Z[0], Z[2]), clamp(me.centerY, Z[1], Z[3]), '#3fe6d2', 0.8); if (R.pv <= 0) { c.consigne(''); return c.joue(this.gagne(c), () => finir(c)); } }
      c.consigne(R.st === 'range' ? '<i>AU SOL !</i> Saute ou monte sur une palette' : !c.vu.p1 ? 'Quand il pique, <b>bouge</b> : son bec reste planté' : '');
    },
    *perdu(c) { const n = c.R.essais + 1, pv = c.R.pv; c.bu = null; yield c.dit('mtn', n > 1 ? 'Un roi, ça se relève. Autant de fois qu\'il faut.' : 'Un roi, ça tombe. Mais ça se relève.'); c.noir(1, 0.3); yield 22; this.zero(c, n); Object.assign(c.R, { x: 450, y: -300, st: 'vol', pv: Math.min(c.R.pv0, pv + c.R.pv0 * 0.15) }); if (c.g.soldats) c.g.soldats.length = 0; const m = c.me; m.x = m.px = -330; m.y = m.py = 0; m.vx = m.vy = 0; m.damage = 0; c.passe = false; c.noir(0, 0.4); yield 12; },
    *gagne(c) {
      const R = c.R, me = c.me; c.bu = null; R.pv = 0; R.L = []; if (c.g.soldats) c.g.soldats.length = 0; c.son('ko'); c.secoue(24); const x0 = R.x, y0 = R.y; R.st = 'sonne'; R.dir = -1; let i = 0; yield () => { i++; const k = Math.min(1, i / 40); R.x = x0 + (380 - x0) * k; R.y = y0 * (1 - k) - Math.sin(k * Math.PI) * 60; R.t++; return k >= 1; }; c.son('land'); c.secoue(12); yield c.vers(-40); me.facing = 1;
      if (!c.rejoue) { yield c.dit('mtn', 'Il tient encore debout. À peine.'); yield c.dit('mtn', 'Bellingham. À toi l\'honneur.'); } R.b = { x: me.x, y: -150, t: 0 }; yield () => { const b = R.b; b.t++; b.x += (330 - b.x) * 0.045; b.y = -150 - Math.sin(Math.min(1, b.t / 60) * Math.PI) * 120 - Math.min(60, b.t) * 0.8; return b.t > 62; }; c.son('coin'); yield 26;
      c.son('ko'); c.son('cheer'); c.secoue(34); for (let k = 0; k < 60 && !c.passe; k++) c.g.fx.add({ type: 'dot', x: 380 + alea(-110, 110), y: -alea(20, 240), vx: alea(-700, 700), vy: alea(-900, -100), life: 55, size: alea(5, 15), color: pioche(['#2f4a5c', '#c8963e', '#3fe6d2', '#e2ab3c']), grav: 26, drag: 0.98 }); R.st = 'casse'; if (!c.passe) fini('gabiangeant', R.vie, 30); yield 50;
      if (!c.rejoue) { yield c.dit('mtn', 'Un petit coup de bec sur le front. BELLINGHAM BOOST.'); yield c.dit('tyzus', 'Il l\'a TOUCHÉ, c\'est tout. Dehka.'); yield c.dit('elsaho', 'WOW. … Bon. Les deux copies, elles reviennent, du coup.'); } c.noir(1, 0.4); yield 26;
    },
    peint(ctx, c) {
      const R = c.R, g = c.g, t = g.frame; if (!R) return;
      if (R.st === 'arme' || R.st === 'pique') { const k = clamp(R.t / 40, 0, 1); ctx.fillStyle = `rgba(200,40,40,${0.25 + 0.25 * k})`; ctx.beginPath(); ctx.ellipse(R.tx, 6, 130, 17, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ff3d5a'; ctx.lineWidth = 5; ctx.stroke(); }
      if (R.st === 'range' && Math.floor(t / 7) % 2) { ctx.fillStyle = 'rgba(200,40,40,.32)'; ctx.fillRect(-800, -115, 1600, 125); for (let i = 0; i < 6; i++) mot(ctx, R.cote > 0 ? '◀' : '▶', -640 + i * 256, -52, 62, '#ff5a3c'); }
      if (R.st === 'casse' || R.st === 'loin') return; const vole = !['plante', 'sonne'].includes(R.st); ombre(ctx, R.x, 6, vole ? 90 : 130);
      const st = R.st === 'plante' || R.st === 'sonne' ? 'plante' : R.st === 'arme' || R.st === 'souffle' ? 'arme' : R.st === 'pique' || R.st === 'rase' ? 'frappe' : 'repos', s = UT.Soldats.figurant('V', { dir: R.dir, st, t: R.t % 60, age: t, pas: t }), q = R.choc > 0 ? Math.sin(R.choc * 2.4) * R.choc : 0, tr = R.st === 'arme' ? Math.sin(R.t * 1.5) * 5 : 0, rot = R.st === 'plante' ? Math.sin(R.t * 0.2) * 0.05 : R.st === 'sonne' ? Math.sin(t * 0.09) * 0.07 : 0;
      UT.Soldats.pose(ctx, s, R.x + q + tr, R.y + (st === 'plante' ? 6 : 0), { sx: G, sy: G, rot }); if (R.st === 'arme') mot(ctx, '!', R.x, R.y - 330, 96, '#ff3d5a', 0.08);
      if (R.st === 'plante' || R.st === 'sonne') for (let i = 0; i < 4; i++) { const a = t * 0.08 + i / 4 * TAU; mot(ctx, '★', R.x + Math.cos(a) * 95, -262 + Math.sin(a) * 20, 34, '#ffd23f'); }
      if (R.b) { const S = UT.Sprites, f = S.get('mtn', 'bird', 0); if (f) S.draw(ctx, 'mtn', f, { x: R.b.x, y: R.b.y + Math.sin(R.b.t * 0.6) * 6, facing: 1, skin: 'mtn_base', scale: 1.7 }); }
    },
    dessine(ctx, c) {
      const R = c.R, g = c.g; if (!R) return; for (const o of R.L) { if (o.t < 0) continue; const k = clamp(o.t / 50, 0, 1), y = o.fin ? 8 : -900 + Math.max(0, o.t - 34) / 24 * 908; ctx.fillStyle = `rgba(200,40,40,${0.2 + 0.3 * k})`; if (!o.fin) { ctx.beginPath(); ctx.ellipse(o.x, 6, 20 + 26 * k, 8, 0, 0, TAU); ctx.fill(); } if (o.t > 34) { ctx.save(); ctx.globalAlpha = o.t > 92 ? (110 - o.t) / 18 : 1; ctx.translate(o.x, y); ctx.lineJoin = 'round'; ctx.fillStyle = '#4d6c80'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(26, -50, 8, -128); ctx.quadraticCurveTo(-26, -70, 0, 8); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.strokeStyle = '#a9c4d2'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(5, -110); ctx.stroke(); ctx.restore(); } }
      if (c.cine) return; bulle(ctx, c, c.me.x, c.me.y - 160); const x = g.cam.x, y = haut(g) + 52; jauge(ctx, x, y, 520, R.pv / R.pv0, '#e0483e', 'Le roi des gabians'); const n = diff(7, 5, 4); for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(x + (i - (n - 1) / 2) * 32, y + 42); ctx.beginPath(); ctx.moveTo(0, 11); ctx.bezierCurveTo(-22, -5, -11, -17, 0, -6); ctx.bezierCurveTo(11, -17, 22, -5, 0, 11); ctx.closePath(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = i < R.vie ? '#ff5a6e' : '#4a4458'; ctx.fill(); ctx.restore(); }
    }
  };

  // ============================================================
  //  DADIL CHANTE (chapitre 8) : la vraie chanson, en rythme. Une image par-dessus tout, quatre directions
  // ============================================================
  const TEMPS = 15.484 / 32, BOUCLE = { boucle: [0.1, 15.584] }; // 32 temps dans une boucle
  const TOUCHES = ['left', 'down', 'up', 'right'], COUL = ['#ff8a3d', '#2fb5a8', '#e8568f', '#a86cf0']; // 0 gauche, 1 bas, 2 haut, 3 droite
  function partition() { // gauche et droite pour commencer, puis les quatre directions ; le deuxième tour ajoute des contretemps
    const L = [], serre = diff(0.15, 0.4, 0.62); let der = 0; for (let b = 8; b < 64; b++) { const tard = b >= 32; if (!tard && b % 4 === 3 || tard && b % 8 === 7) continue; let v = b < 20 ? pioche([0, 3]) : pioche([0, 1, 2, 3]); if (v === der && Math.random() < 0.6) v = b < 20 ? 3 - v : (v + 1 + Math.floor(Math.random() * 3)) % 4; der = v; L.push({ b, v }); if (b % 2 === 0 && Math.random() < (tard ? serre : serre * 0.3)) L.push({ b: b + 0.5, v: tard && UT.Story.data().diff === 'tyran' ? 3 - v : v }); } return L;
  }
  function* chante(c, seul) {
    if (c.passe) return null; const el = UT.Menu.el, cv = el('canvas'), root = c.root, N = partition(), J = { j: 0, combo: 0, max: 0, bon: 0, t: -1, msg: null, dit: null, vu: 0, coup: [0, 0, 0, 0], N }; c.chanteJ = J; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:3'; root.insertBefore(cv, c.boite);
    const file = [], doigt = e => { if (e.target.closest && e.target.closest('.sc-passer')) return; const r = root.getBoundingClientRect(); file.push(clamp(Math.floor((e.clientX - r.left) / r.width * 4), 0, 3)); }; root.addEventListener('pointerdown', doigt); const ctx = cv.getContext('2d'), tel = UT.App.touchOn || UT.Input.isTouchDevice(), fen = diff(1.3, 1, 0.8);
    UT.Audio.play('voix_chanson', BOUCLE); let base = 0, der = 0, faux = 0, prev = [1, 1, 1, 1]; const fin = 64.6 * TEMPS;
    yield () => {
      faux += 1 / 60; let T = UT.Audio.tempsVoix(); T = T === null ? faux : T - 0.1; if (Math.abs(T - der) > 0.3) base += Math.round((T - der) / TEMPS) * TEMPS; der = T; const t = J.t = T - base, h = lit(c), on = TOUCHES.map(k => !!(h[k] || k === 'up' && h.jump)); for (const v of [0, 1, 2, 3]) if (on[v] && !prev[v]) file.push(v); prev = on;
      const dire = (m, q) => { J.msg = { m, q, n: 0 }; };
      for (const v of file.splice(0)) { J.coup[v] = 9; const n = N.find(o => !o.ok && !o.rate && Math.abs(o.b * TEMPS - t) < 0.17 * fen); if (!n) continue; const e = Math.abs(n.b * TEMPS - t); if (n.v !== v) { n.rate = 1; J.combo = 0; J.j = Math.max(0, J.j - 2.5); dire('RATÉ', '#ff6a4a'); continue; } n.ok = 1; n.t = t; const p = e < 0.075 * fen; J.combo++; J.max = Math.max(J.max, J.combo); J.bon += p ? 1 : 0.7; J.j = Math.min(100, J.j + (p ? 2.7 : 1.9)); dire(p ? 'PARFAIT !' : 'BIEN', p ? '#ffd23f' : '#8ff3ea'); }
      for (const n of N) if (!n.ok && !n.rate && t - n.b * TEMPS > 0.17 * fen) { n.rate = 1; J.combo = 0; J.j = Math.max(0, J.j - 2); dire('RATÉ', '#ff6a4a'); }
      const P = [[22, 'Dadil.'], [45, 'DADIL.'], [68, 'Frère. Stop.'], [90, 'JE DEVIENS FOU !']]; if (J.vu < 4 && J.j >= P[J.vu][0]) { J.dit = { t: P[J.vu][1], n: 0 }; J.vu++; c.tremble(); }
      peinsChant(ctx, cv, root, J, N, t, tel); return t > fin;
    };
    cv.remove(); root.removeEventListener('pointerdown', doigt); const pct = Math.round(J.bon / N.length * 100); if (c.passe && J.t < fin - 1) return null; c.appui = false; fini('chanson', pct, pct >= 60 ? 30 : 0); return pct;
  }
  function fleche(ctx, v, x, y, r) { // une grosse flèche de BD
    ctx.save(); ctx.translate(x, y); ctx.rotate([Math.PI, Math.PI / 2, -Math.PI / 2, 0][v]); ctx.beginPath(); for (const [a, b] of [[1, 0], [0.05, -0.9], [0.05, -0.36], [-0.95, -0.36], [-0.95, 0.36], [0.05, 0.36], [0.05, 0.9]]) ctx.lineTo(a * r, b * r); ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = r * 0.42; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  }
  function peinsChant(ctx, cv, root, J, N, t, tel) {
    const dp = Math.min(2, window.devicePixelRatio || 1), W = root.clientWidth, H = root.clientHeight; if (cv.width !== Math.round(W * dp) || cv.height !== Math.round(H * dp)) { cv.width = Math.round(W * dp); cv.height = Math.round(H * dp); } ctx.setTransform(dp, 0, 0, dp, 0, 0); ctx.clearRect(0, 0, W, H);
    const u = Math.min(W / 1280, H / 620) * (H < 480 ? 1.25 : 1), y = H - (tel ? 176 : 92) * u, x0 = W * 0.2, C = COUL, bat = 1 - (t / TEMPS % 1 + 1) % 1; ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(18,13,26,.84)'; ctx.fillRect(0, y - 56 * u, W, 112 * u); ctx.fillStyle = CREME; ctx.fillRect(0, y - 60 * u, W, 4 * u); ctx.fillRect(0, y + 56 * u, W, 4 * u);
    if (tel) for (const v of [0, 1, 2, 3]) { const q = W / 4, h0 = y + 60 * u; ctx.fillStyle = INK; ctx.fillRect(v * q, h0, q, H - h0); ctx.fillStyle = C[v]; ctx.globalAlpha = J.coup[v] > 0 ? 1 : 0.62; ctx.fillRect(v * q + 5, h0 + 5, q - 10, H - h0 - 10); ctx.globalAlpha = 1; fleche(ctx, v, v * q + q / 2, (h0 + H) / 2, 27 * u); } // les quatre touches du téléphone
    for (const v of [0, 1, 2, 3]) if (J.coup[v] > 0) { J.coup[v]--; ctx.fillStyle = C[v]; ctx.globalAlpha = J.coup[v] / 18; ctx.fillRect(0, y - 56 * u, x0 + 60 * u, 112 * u); ctx.globalAlpha = 1; }
    ctx.lineWidth = 7 * u; ctx.strokeStyle = CREME; ctx.beginPath(); ctx.arc(x0, y, (43 + bat * bat * 7) * u, 0, TAU); ctx.stroke();
    for (const n of N) { const dt = n.b * TEMPS - t; if (n.rate && dt < -0.35 || dt > 3) continue; if (n.ok) { const k = (t - n.t) / 0.25; if (k > 1) continue; ctx.globalAlpha = 1 - k; ctx.lineWidth = 9 * u; ctx.strokeStyle = C[n.v]; ctx.beginPath(); ctx.arc(x0, y, (36 + 46 * k) * u, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; continue; } const x = x0 + dt * 400 * u; if (x < -60 || x > W + 60) continue; ctx.globalAlpha = n.rate ? 0.3 : 1; ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, 39 * u, 0, TAU); ctx.fill(); ctx.fillStyle = C[n.v]; ctx.beginPath(); ctx.arc(x, y, 33 * u, 0, TAU); ctx.fill(); fleche(ctx, n.v, x, y, 19 * u); ctx.globalAlpha = 1; }
    if (J.msg && J.msg.n++ < 26) mot(ctx, J.msg.m, x0, y - 88 * u - J.msg.n * 0.6 * u, 34 * u, J.msg.q); if (J.combo > 4) mot(ctx, J.combo + ' à la suite', W / 2, y - 84 * u, 26 * u, '#ffd23f');
    const w = 420 * u, gx = W / 2, gy = 42 * u; ctx.fillStyle = INK; ctx.fillRect(gx - w / 2 - 6 * u, gy, w + 12 * u, 30 * u); ctx.fillStyle = '#3a3446'; ctx.fillRect(gx - w / 2, gy + 6 * u, w, 18 * u); ctx.fillStyle = J.j > 68 ? '#ff5a3c' : '#ffb340'; ctx.fillRect(gx - w / 2, gy + 6 * u, w * J.j / 100, 18 * u); mot(ctx, 'Les nerfs de Banane', gx, gy - 14 * u, 25 * u);
    if (J.dit && J.dit.n++ < 100) { const k = Math.min(1, J.dit.n / 7), px = 40 * u; ctx.font = `900 ${px}px ${POLICE}`; const l = ctx.measureText(J.dit.t).width + 40 * u; ctx.save(); ctx.translate(W * 0.66, H * 0.36); ctx.scale(k, k); ctx.rotate(-0.03); ctx.fillStyle = INK; ctx.fillRect(-l / 2 + 6, -34 * u + 6, l, 68 * u); ctx.fillStyle = CREME; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(-l / 2, -34 * u, l, 68 * u); ctx.strokeRect(-l / 2, -34 * u, l, 68 * u); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(J.dit.t, 0, 2); ctx.restore(); }
    if (t < 8 * TEMPS - 0.3) { mot(ctx, tel ? 'Touche la bonne flèche quand la note passe dans le cercle' : 'Appuie sur la bonne flèche quand la note passe dans le cercle', W / 2, H * 0.52, 30 * u); const n = Math.ceil(8 - t / TEMPS); if (n < 5) mot(ctx, String(n), W / 2, H * 0.65, 80 * u, '#ffd23f'); }
  }
  SC.chanson = { // seulement pour rejouer depuis la carte
    id: 'chanson', heros: 'banane', depart: 0, fixe: FIXE, images: ['8d6', '8f'], decor: () => decor('L\'école Sully', '8f', 'canebiere', 150),
    debut(c) { cache(c); c.noir(1, 0); c.joue((function* () { c.image('8d6'); yield 10; c.noir(0, 0.4); yield 20; const p = yield* chante(c, true); UT.Audio.play('voix_'); if (p !== null) yield c.dit('banane', p >= 85 ? 'Je l\'ai dans la tête pour DIX ANS, maintenant. Merci.' : p >= 60 ? 'Arrête… Elle est bien, en plus. C\'est ça, le pire.' : 'T\'as même pas le rythme, Dadil.'); c.noir(1, 0.3); yield 20; })(), () => finir(c)); }
  };

  UT.MiniJeux = {
    outils: { decor, FIXE, toy, tour, mot, jauge, dis, temps, bulle, haut, touches, cache, finir, diff, pioche, alea, balle, rejoue: v => { rejoue = v; } }, // pour les mini-jeux rangés dans leur propre fichier (js/tronc.js)
    chante, liste: [['tirs', 'Les tirs au but', 'c2d'], ['gabiangeant', 'Le roi des gabians', 'c4e'], ['vol', 'Le vol sur Parrot', 'c7a'], ['chanson', 'Dadil chante', 'c8c', ' %'], ['bouffe', 'La bataille de bouffe', 'c8e']],
    lance(id, o) { rejoue = true; UT.Scenes.lance(id, o); }
  };
})();
