// ============================================================
//  ULTIMATE TOY - DLC « Les Origines Ancestrales », chapitre 3 : la course de caddies (à l'essai, seulement sur l'ordinateur de développement)
//  Yac6 pousse, Dadil et Branlyx sont dans le caddie. Il faut toute la liste avant la fermeture du magasin.
//  haut / bas : tourner ; droite / gauche : plus vite, moins vite ; attaque : Branlyx jette un truc inutile devant (ça casse les palettes) ; spécial ou saut : le pet turbo
//  Dadil remplit le caddie de bazar : plus il est lourd, moins il tourne. Branlyx jette des courses dehors : il faut les rattraper.
//  UT.Caddies.lance({ suite, retour })
// ============================================================
(function () {
  'use strict';
  if (!UT.CHARS.senju || !UT.CHARS.hac3ne || !UT.PNJ.choupachup || !UT.PNJ.toddbob) return;
  const O = UT.MiniJeux.outils, { mot, jauge, dis, temps, bulle, haut, touches, toy, tour, diff, pioche, alea } = O, TAU = Math.PI * 2, INK = '#120d1a', pret = n => UT.Scenes.pret(n), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const LISTE = ['lait', 'pain', 'oeufs', 'conserve', 'pasteque', 'bouteille', 'lait', 'conserve', 'pain', 'oeufs', 'bouteille', 'pasteque'], BAZAR = ['chips', 'perceuse', 'armure', 'plancha', 'chips'], LANES = [0.1, 0.5, 0.9], DUREE = 4500, ICI = -270; // ICI : la place du caddie, par rapport à la caméra
  const TAILLE = { palette: 150, panneau: 112, caddie: 138, toddbob: 158, choupachup: 148 }, ART = { lait: 74, pain: 62, oeufs: 70, conserve: 64, pasteque: 70, bouteille: 84, chips: 78, perceuse: 76, armure: 104, plancha: 74, kayak: 92 }; // hauteurs à l'écran
  let R = null;
  const S = z => 0.76 + 0.4 * z, Y = z => 26 + z * 218, X = (p, z) => (p - R.d) * S(z); // le sol en perspective : z = 0 au fond, 1 devant
  const manque = () => R.L.filter(a => !a.ok), reste = n => R.L.find(a => !a.ok && a.n === n);

  // ---------------- Le décor ----------------
  function rayons(ctx) {
    const i = pret('dlc-rayons'); if (!i || !R) return; const W = 1600, H = W * i.naturalHeight / i.naturalWidth, y = 24 - H * 655 / 832, d = R.d * S(0);
    for (let n = Math.floor((d - 800) / W); n * W - d < 800; n++) { ctx.save(); ctx.translate(n * W - d, 0); if (n & 1) { ctx.translate(W, 0); ctx.scale(-1, 1); } ctx.drawImage(i, -1, y, W + 2, H); ctx.restore(); }
    ctx.fillStyle = '#eee9dc'; ctx.fillRect(-800, 24, 1600, 270); ctx.strokeStyle = '#cfc8b6'; ctx.lineWidth = 2.5; ctx.beginPath(); for (const z of [0.14, 0.34, 0.6, 0.92]) { ctx.moveTo(-800, Y(z)); ctx.lineTo(800, Y(z)); } const a = Math.floor((R.d - 1100) / 190); for (let n = a; n * 190 - R.d < 1100; n++) { ctx.moveTo(X(n * 190, 0), Y(0)); ctx.lineTo(X(n * 190, 1.22), Y(1.22)); } ctx.stroke(); ctx.fillStyle = 'rgba(40,34,52,.16)'; ctx.fillRect(-800, 24, 1600, 12);
  }
  const ombre = (ctx, x, y, l) => { ctx.fillStyle = 'rgba(30,24,40,.24)'; ctx.beginPath(); ctx.ellipse(x, y, l, l * 0.2, 0, 0, TAU); ctx.fill(); };
  function img(ctx, n, x, y, h, rot, mir) { const i = pret(n); if (!i) return 0; const w = h * i.naturalWidth / i.naturalHeight; ctx.save(); ctx.translate(x, y - h / 2); if (rot) ctx.rotate(rot); if (mir) ctx.scale(-1, 1); ctx.drawImage(i, -w / 2, -h / 2, w, h); ctx.restore(); return w; }
  function pnj(ctx, id, pose, x, y, h) { const P = UT.PNJ[id], i = pret(P.pic); if (!i) return; const [a, b, w, k] = pose === 'corps' ? P.corps : P.poses[pose], s = h / k; ctx.drawImage(i, a, b, w, k, x - w * s / 2, y - h, w * s, h); }
  function obstacle(ctx, o) { const x = X(o.p, o.z), y = Y(o.z), s = S(o.z), h = TAILLE[o.q] * s; if (Math.abs(x) > 1000) return; if (o.q === 'panneau') { ctx.fillStyle = 'rgba(120,190,225,.6)'; ctx.beginPath(); ctx.ellipse(x + 10, y + 2, 128 * s, 24 * s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(x - 44 * s, y - 3, 26 * s, 5 * s, 0, 0, TAU); ctx.fill(); } else ombre(ctx, x, y, 78 * s); if (o.q === 'toddbob') pnj(ctx, 'toddbob', 'magasin', x, y + Math.abs(Math.sin(R.t * 0.13)) * -5, h); else if (o.q === 'choupachup') pnj(ctx, 'choupachup', o.vu ? 'leche' : 'corps', x, y, h); else img(ctx, o.q === 'caddie' ? 'dlc-course-caddie-neuf' : 'dlc-course-' + o.q, x, y + 4, h, 0, o.q === 'caddie'); }
  function article(ctx, a) {
    const s = S(a.z), x = X(a.p, a.z), y = Y(a.z), h = ART[a.n] * s, bon = a.n !== 'kayak' && !BAZAR.includes(a.n); if (x > 1000) return; let k = 0, px = x, py = y;
    if (a.vol) { k = Math.min(1, a.t / a.vol); const u = X(a.dep, a.dz), v = Y(a.dz) - 120; px = u + (x - u) * k; py = v + (y - v) * k - Math.sin(k * Math.PI) * 190; } else { py -= 10 + Math.sin(R.t * 0.1 + a.p) * 6; k = 1; }
    ombre(ctx, x, y, 42 * s * (0.5 + 0.5 * k)); if (bon) { ctx.strokeStyle = a.jete ? '#ff5a3c' : '#2fb04a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, y, (56 + Math.sin(R.t * 0.15) * 5) * s, 14 * s, 0, 0, TAU); ctx.stroke(); } img(ctx, 'dlc-course-' + a.n, px, py, h, k < 1 ? a.t * 0.16 : 0);
  }
  function equipe(ctx) { // le caddie, ceux qui sont dedans, et Yac6 qui pousse
    const s = S(R.z), x = X(R.p, R.z) + (R.inv > 60 ? Math.sin(R.t * 1.4) * 7 : 0), y = Y(R.z), cours = R.v > 2, saute = cours ? Math.abs(Math.sin(R.t * 0.3)) * 2.5 : 0; if (R.inv > 0 && R.inv <= 60 && Math.floor(R.inv / 5) % 2) return;
    ombre(ctx, x - 30 * s, y + 2, 150 * s); toy(ctx, 'yac6', R.choc > 0 ? 'hurt' : cours ? 'run' : 'idle', R.choc > 0 ? 0 : tour('yac6', cours ? 'run' : 'idle', R.t / (cours ? Math.max(2.2, 5 - R.v * 0.2) : 11)), x - 114 * s, y + 3, 1, s);
    ctx.save(); ctx.translate(x, y); ctx.rotate(clamp(R.vz * 3.5, -0.1, 0.1) + (R.glisse > 0 ? Math.sin(R.t * 0.35) * 0.13 : 0)); ctx.translate(0, -saute); ctx.scale(s, s);
    toy(ctx, 'dadil', R.geste > 0 ? 'light' : 'idle', R.geste > 0 ? 1 : tour('dadil', 'idle', R.t / 11), 44, -92, 1, 0.86); toy(ctx, 'branlyx', R.jet > 0 ? 'light' : 'idle', R.jet > 0 ? 1 : tour('branlyx', 'idle', R.t / 12), -26, -92, 1, 0.86);
    const D = R.B.concat(R.L.filter(a => a.ok).map(a => a.n)).slice(-6); D.forEach((n, j) => img(ctx, 'dlc-course-' + n, -46 + j * 23, -66 - (j & 1) * 7, n === 'armure' ? 62 : 44, (j % 3 - 1) * 0.25)); if (R.kayak) img(ctx, 'dlc-course-kayak', 62, -76, 84, -0.35);
    img(ctx, 'dlc-course-caddie-neuf', 4, 8, 172); ctx.restore();
  }

  // ---------------- La partie ----------------
  function zero(c, garde) {
    R = { t: 0, d: 0, p: ICI, z: 0.5, vz: 0, v: 0, L: LISTE.map((n, i) => ({ n, ok: !!(garde && garde[i]) })), B: [], kayak: 0, gaz: 0.35, plein: 0, turbo: 0, inv: 0, glisse: 0, choc: 0, geste: 0, jet: 0, roue: 1, obs: [], art: [], tir: [], fx: [], next: 1500, der: -1, reste: Math.round(DUREE * diff(1.25, 1, 0.88)), chutes: R ? R.chutes : 0, coups: R ? R.coups : 0, tDadil: 420, tBran: 560 }; R.max = R.reste; if (c) c.bar = R;
  }
  function rang() { // une rangée devant : toujours au moins un passage
    const p = R.next + 800, n = Math.min(1, R.t / 2600), L = LANES.slice().sort(() => Math.random() - 0.5), M = manque(); let libre = 1;
    if (!R.chou && R.t > 850) { R.chou = 1; R.obs.push({ q: 'choupachup', p, z: 0.5 }); R.next += 900; return; }
    if (!R.todd && R.t > 1500) { R.todd = 1; R.obs.push({ q: 'toddbob', p, z: -0.05, vz: 0.0062 }); R.next += 1000; return; }
    const q = () => { const r = Math.random(); return r < 0.5 ? 'palette' : r < 0.78 ? 'panneau' : 'caddie'; }; if (R.t > 60) { const o = q(); R.obs.push({ q: o, p: p + (o === 'caddie' ? 420 : 0), z: L[0], vp: o === 'caddie' ? -4.2 : 0 }); if (Math.random() < 0.25 + 0.4 * n * diff(0.5, 1, 1.3)) { R.obs.push({ q: pioche(['palette', 'panneau']), p: p + alea(-40, 40), z: L[1] }); libre = 2; } }
    const r = Math.random(); if (M.length && (r < 0.44 || R.vide > 1)) { R.art.push({ n: pioche(M).n, p: p + alea(-30, 120), z: L[libre], t: 0 }); R.vide = 0; } else { R.vide = (R.vide || 0) + 1; if (r < 0.66) R.art.push({ n: pioche(BAZAR), p, z: L[libre], t: 0 }); } R.next += alea(760, 930) * diff(1.15, 1, 0.9);
  }
  const eclat = (c, p, z, coul) => c.g.fx.burst(X(p, z), Y(z) - 60, coul, 1.2);
  const lourd = () => R.B.length + (R.kayak ? 1 : 0);
  function dehors(o, c) { // un article tombe du caddie : il retourne sur la liste
    const A = R.L.filter(a => a.ok), oe = A.find(a => a.n === 'oeufs'), a = oe || (A.length ? pioche(A) : null); if (!a) return; a.ok = false; R.fx.push({ n: a.n, x: X(R.p, R.z), y: Y(R.z) - 120, vx: -alea(3, 6), vy: -alea(9, 12), t: 0 }); if (a.n === 'oeufs') { eclat(c, R.p, R.z, '#ffd23f'); dis(c, 'dadil', 'MES ŒUFS !'); } else dis(c, 'dadil', pioche(['POUSSE DROIT, espèce de fion !', 'Mes COURSES !', 'T\'as le permis, toi ?!']));
  }
  function choc(c, o) {
    if (o.q === 'panneau') { o.ko = 1; R.glisse = 62; R.inv = 30; R.sens = Math.random() < 0.5 ? -1 : 1; c.son('splash'); if (!c.vu.glisse) { c.vu.glisse = 1; dis(c, 'branlyx', 'C\'était écrit que ça glisse.'); } return; }
    R.coups++; R.inv = 100; R.choc = 26; R.v = 1.5; R.roue *= -1; c.son('hit'); c.son('klaxon'); c.g.shake(16); if (o.q === 'choupachup') { o.passe = 1; dis(c, 'yac6', 'BOUGE, toi ! T\'es au MILIEU !'); dehors(o, c); return; } if (o.q === 'toddbob') { o.passe = 1; dehors(o, c); dis(c, 'yac6', 'Pardon messieurs ! C\'est le caddie !'); return; } o.ko = 1; eclat(c, o.p, o.z, o.q === 'palette' ? '#c9975a' : '#b8bcc8'); dehors(o, c);
  }

  UT.Scenes.liste.caddies = {
    id: 'caddies', heros: 'yac6', depart: 0, fixe: O.FIXE, musique: 'poursuite', images: ['dlc-rayons', 'dlc-choupachup', 'todd-bob', 'dlc-course-kayak', 'dlc-course-caddie-neuf', 'dlc-course-palette', 'dlc-course-panneau'].concat([...new Set(LISTE.concat(BAZAR))].map(n => 'dlc-course-' + n)),
    decor: () => O.decor('Les rayons', '', 'port', 280, rayons),
    debut(c) { O.cache(c); R = null; zero(c); c.noir(1, 0); c.joue(this.ouverture(c)); },
    *ouverture(c) {
      const dit = (q, t) => { const f = c.dit(q, t); return f && (() => { R.t++; return f(); }); }; yield 10; c.noir(0, 0.6); yield 40; if (!c.rejoue) { yield dit('dadil', 'Ma mère, elle m\'a fait une liste. On prend TOUTE la liste.'); yield dit('yac6', 'On est venus pour UN sac de charbon, mon gars !'); yield dit('branlyx', 'Pousse, Yac. Je suis trop bien, là-dedans.'); yield dit('dadil', 'Ça ferme dans une minute ! POUSSE, espèce de fion !'); } R.t = 0;
    },
    marche(c) {
      const g = c.g, { h, d } = touches(c), une = (k, f) => { if (!c.vu[k]) { c.vu[k] = 1; f(); } }; temps(c); R.t++; R.reste--; for (const k of ['inv', 'glisse', 'choc', 'geste', 'jet', 'turbo']) if (R[k] > 0) R[k]--;
      // rouler : un caddie lourd tourne mal, et une roue tire toujours d'un côté
      const but = R.turbo > 0 ? 19 : R.choc > 0 ? 1.5 : h.left ? 6.2 : h.right ? 12 : 9.4; R.v += (but - R.v) * (R.turbo > 0 ? 0.12 : 0.045); R.d += R.v; R.p = R.d + ICI;
      const max = 0.0265 - 0.0032 * lourd(), dir = R.glisse > 0 ? R.sens * Math.sin(R.glisse * 0.2) * 1.3 : (h.down ? 1 : 0) - (h.up ? 1 : 0); R.vz += (dir * max - R.vz) * (R.glisse > 0 ? 0.08 : 0.17 - 0.016 * lourd()); R.z = clamp(R.z + R.vz + (dir || R.choc ? 0 : R.roue * 0.0009), 0.02, 1); if (R.t % 700 === 0) { R.roue *= -1; une('roue', () => dis(c, 'yac6', 'Il a une roue qui tire, ce caddie !')); }
      // le pet turbo : il monte tout seul, et si on attend trop, il part tout seul
      if (R.turbo <= 0) { R.gaz = Math.min(1, R.gaz + 1 / 800); if (R.gaz >= 1) R.plein++; } const seul = R.plein > 330; if (R.gaz >= 1 && (d.special || d.jump || seul)) { R.gaz = 0; R.plein = 0; R.turbo = 95; c.son('fart', 1.2); g.shake(10); dis(c, ...(seul ? ['yac6', 'Il est parti TOUT SEUL !'] : pioche([['yac6', 'ACCROCHEZ-VOUS !'], ['dadil', 'EN PLEIN LIDL ?! T\'as pas honte ?!'], ['branlyx', 'Encore ! Encore !']]))); }
      if (R.turbo > 0 && R.t % 3 === 0) g.fx.add({ type: 'dot', x: X(R.p - 190, R.z), y: Y(R.z) - alea(30, 80), vx: -alea(150, 420), vy: alea(-90, 40), life: 30, size: alea(14, 30), color: pioche(['#8fe03a', '#b8d63c', '#6fbf3a']), grav: -2, drag: 0.94 });
      // Branlyx jette du bazar devant
      if (d.attack && R.jet <= 0) { if (R.B.length) { R.jet = 16; R.tir.push({ n: R.B.pop(), p: R.p + 110, z: R.z, t: 0 }); c.son('whip'); une('jet', () => dis(c, 'dadil', 'C\'était en PROMO, ça !')); } else if (R.kayak) une('kay', () => dis(c, 'dadil', 'PAS LE KAYAK !')); }
      for (const o of R.tir) { o.t++; o.p += R.v + 17; const u = R.obs.find(q => !q.ko && !q.passe && q.q !== 'choupachup' && q.q !== 'toddbob' && Math.abs(q.z - o.z) < 0.2 && Math.abs(q.p - o.p) < 90); if (u) { u.ko = o.ko = 1; c.son('hit', 0.7); g.shake(6); eclat(c, u.p, u.z, u.q === 'palette' ? '#c9975a' : '#ffd23f'); } } R.tir = R.tir.filter(o => !o.ko && o.t < 70);
      // les rangées
      while (R.d + 800 > R.next) rang(); for (const o of R.obs) { o.p += o.vp || 0; if (o.vz && o.p - R.p < 1050) o.z = Math.min(1.12, o.z + o.vz); const u = o.p - R.p; if (o.q === 'choupachup' && u < 700) o.vu = 1; if (o.q === 'choupachup' && u < -130 && !o.dit) { o.dit = 1; if (!o.passe) dis(c, 'yac6', 'Encore LUI ?!'); } if (!o.ko && !o.passe && Math.abs(u) < (o.q === 'panneau' ? 90 : 118) && Math.abs(o.z - R.z) < (o.q === 'toddbob' ? 0.2 : 0.17)) { if (R.turbo > 0 && !['choupachup', 'toddbob'].includes(o.q)) { o.ko = 1; c.son('hit', 0.6); g.shake(8); eclat(c, o.p, o.z, '#c9975a'); } else if (R.inv <= 0) choc(c, o); } } R.obs = R.obs.filter(o => !o.ko && o.p > R.d - 1300);
      for (const a of R.art) { a.t++; if (a.vol && a.t < a.vol) continue; a.vol = 0; if (Math.abs(a.p - R.p) < 112 && Math.abs(a.z - R.z) < 0.2) { const m = reste(a.n); if (m) { m.ok = true; a.pris = 1; c.son('coin'); eclat(c, a.p, a.z, '#7be08a'); } else if (!LISTE.includes(a.n) && R.B.length < 4) { a.pris = 1; R.B.push(a.n); c.son('land'); if (a.n === 'chips') R.gaz = Math.min(1, R.gaz + 0.15); } } } R.art = R.art.filter(a => !a.pris && a.p > R.d - 1300);
      const eu = R.L.filter(a => a.ok).length;
      // Dadil remplit, Branlyx vide
      if (--R.tDadil <= 0 && R.choc <= 0) { R.tDadil = Math.round(alea(430, 560) * diff(1.3, 1, 0.8)); if (!R.kayak && eu >= 5) { R.kayak = 1; R.geste = 26; c.son('land'); dis(c, 'dadil', 'UN KAYAK ! En promo ! On le PREND !'); } else if (R.B.length < 4) { const n = pioche(BAZAR); R.B.push(n); R.geste = 26; c.son('hover'); dis(c, 'dadil', n === 'chips' ? 'Et des chips, hop !' : n === 'armure' ? 'Une ARMURE, le sang ! Douze euros !' : n === 'perceuse' ? 'Une perceuse ! Ça sert toujours !' : 'La plancha, je la PRENDS !'); une('poids', () => { R.aide = R.t + 190; }); } }
      if (R.aide && R.t > R.aide) { R.aide = 0; dis(c, 'yac6', 'Il pèse une TONNE ! Branlyx, jette-moi ça !'); }
      if (--R.tBran <= 0 && R.choc <= 0 && eu >= 2 && manque().length) { R.tBran = Math.round(alea(520, 700) * diff(1.35, 1, 0.8)); const a = pioche(R.L.filter(q => q.ok)); a.ok = false; R.jet = 20; R.art.push({ n: a.n, p: R.p + 95 * 9.6 + 430, z: pioche(LANES), t: 0, vol: 95, dep: R.p, dz: R.z, jete: 1 }); c.son('whip'); dis(c, 'branlyx', pioche(['Ça, on n\'en a pas besoin.', 'Oups. C\'est tombé. Loin.', 'Va chercher !'])); une('rat', () => { R.aide2 = R.t + 100; }); }
      if (R.aide2 && R.t > R.aide2) { R.aide2 = 0; dis(c, 'dadil', 'RATTRAPE ! C\'est à MA MÈRE !'); }
      for (const f of R.fx) { f.t++; f.x += f.vx - R.v * 0.5; f.y += f.vy; f.vy += 0.8; } R.fx = R.fx.filter(f => f.t < 50);
      const B = UT.Story.touche; if (R.reste < 900) une('ferme', () => dis(c, 'dadil', 'Ils éteignent les LUMIÈRES ! VITE !'));
      c.consigne(R.t < 330 ? `<b>Haut / bas</b> pour tourner. Attrape les articles <b>cerclés de vert</b>` : R.gaz >= 1 ? `<b>${B('special')}</b> LE PET TURBO ! Vite, il va partir tout seul` : R.B.length > 1 && !R.jete ? `<b>${B('attack')}</b> jeter le bazar devant : plus léger, et ça casse les palettes` : ''); if (d.attack) R.jete = 1;
      if (!manque().length) { c.consigne(''); return c.joue(this.arrive(c), () => O.finir(c)); } if (R.reste <= 0) { c.consigne(''); c.joue(this.perdu(c)); }
    },
    *roule(c, n) { for (let i = 0; i < n; i++) { R.t++; R.v *= 0.95; R.d += R.v; R.p = R.d + ICI; R.turbo = R.inv = R.glisse = R.choc = 0; for (const o of R.obs) if (o.vp) o.p += o.vp; yield 1; } R.v = 0; },
    *perdu(c) { c.bu = null; R.chutes++; yield* this.roule(c, 40); c.noir(0.6, 0.3); yield 30; yield c.dit(...(R.chutes === 1 ? ['dadil', 'Ils ont éteint. ILS ONT ÉTEINT, LE SANG !'] : ['branlyx', 'On dort ici ? Moi je dis oui.'])); c.noir(1, 0.3); yield 22; let n = 0; const G = R.L.map(a => a.ok && ++n <= 4); zero(c, G); c.passe = false; c.noir(0, 0.4); yield 12; },
    *arrive(c) {
      c.bu = null; R.obs = R.obs.filter(o => o.p < R.p - 100 || o.p > R.p + 700); R.kayak = 1; c.son('cheer'); yield* this.roule(c, 70); const dit = (q, t) => { const f = c.dit(q, t); return f && (() => { R.t++; return f(); }); };
      yield dit('dadil', 'On a TOUT ! Toute la liste ! Et un kayak !'); yield dit('yac6', 'Et le charbon ?'); yield dit('dadil', '… Quel charbon ?'); yield dit('yac6', 'LE CHARBON, MON GARS ! On est venus POUR ÇA !'); yield dit('branlyx', 'Ah, le sac noir ? Je l\'ai jeté.'); c.noir(1, 0.4); yield 26;
    },
    peint(ctx, c) {
      if (!R) return; ctx.lineJoin = 'round'; const D = R.obs.map(o => [o.z, () => obstacle(ctx, o)]).concat(R.art.map(a => [a.vol ? 2 : a.z - 0.01, () => article(ctx, a)]), [[R.z, () => equipe(ctx)]], R.tir.map(o => [o.z + 0.01, () => { const s = S(o.z); ombre(ctx, X(o.p, o.z), Y(o.z), 40 * s); img(ctx, 'dlc-course-' + o.n, X(o.p, o.z), Y(o.z) - 46, ART[o.n] * s, o.t * 0.3); }])); D.sort((a, b) => a[0] - b[0]); for (const q of D) q[1]();
      for (const f of R.fx) img(ctx, 'dlc-course-' + f.n, f.x, f.y, 70, f.t * 0.2);
      if (R.reste < 900 && R.reste > 0 && !c.cine) { ctx.fillStyle = `rgba(14,10,34,${0.34 * (1 - R.reste / 900) + (R.t % 90 < 5 ? 0.16 : 0)})`; ctx.fillRect(-900, -900, 1800, 1300); }
    },
    dessine(ctx, c) {
      if (!R || c.cine) return; const x = c.g.cam.x, y = haut(c.g) + 46, k = R.reste / R.max, q = c.bu && c.bu.qui, L = R.L.length, P = 56, s = S(R.z); ctx.fillStyle = INK; ctx.fillRect(x - L * P / 2 - 8, y - 32, L * P + 16, 66); ctx.fillStyle = '#f3ecd8'; ctx.fillRect(x - L * P / 2 - 3, y - 27, L * P + 6, 56);
      R.L.forEach((a, i) => { const u = x - L * P / 2 + P * (i + 0.5); ctx.globalAlpha = a.ok ? 1 : 0.34; img(ctx, 'dlc-course-' + a.n, u, y + 23, 44); ctx.globalAlpha = 1; if (a.ok) { ctx.lineCap = 'round'; for (const [w, f] of [[11, INK], [6, '#2fb04a']]) { ctx.strokeStyle = f; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(u + 2, y + 13); ctx.lineTo(u + 9, y + 21); ctx.lineTo(u + 22, y + 3); ctx.stroke(); } } });
      jauge(ctx, x - 478, y + 2, 210, k, k < 0.2 && R.t % 16 < 8 ? '#ff5a3c' : '#58c4d8'); mot(ctx, 'Fermeture', x - 478, y - 18, 22); jauge(ctx, x + 478, y + 2, 210, R.gaz, R.gaz >= 1 && R.t % 12 < 6 ? '#ffd23f' : '#8fe03a'); mot(ctx, 'Pet turbo', x + 478, y - 18, 22);
      if (q) { const u = X(R.p, R.z), v = Y(R.z); bulle(ctx, c, q === 'yac6' ? u - 114 * s : q === 'dadil' ? u + 42 * s : u - 26 * s, v - (q === 'yac6' ? 142 : 226) * s); }
    }
  };
  UT.Caddies = { lance(o, dejaVu) { O.rejoue(!!dejaVu); UT.Scenes.lance('caddies', o); }, etat: () => R };
})();
