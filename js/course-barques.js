// ============================================================
//  ULTIMATE TOY - DLC « Les Origines Ancestrales », chapitre 4 : la course sur les barques (à l'essai, seulement sur l'ordinateur de développement)
//  Un pigeon d'Unity a volé le savon. Yac6 le poursuit de barque en barque dans le Vieux-Port ; Unity et Branlyx courent derrière lui, sur l'autre rangée.
//  gauche / droite : courir ; saut : sauter, puis un deuxième saut en l'air (il pète). Une barque coule si on reste dessus. Les bouées font rebondir.
//  À mi-chemin, la Sardine bouche le port : il faut choisir le bon compliment. Si le pigeon est trop loin, on repart du dernier tiers.
//  UT.Barques.lance({ suite, retour })
// ============================================================
(function () {
  'use strict';
  if (!UT.CHARS.senju || !UT.CHARS.hac3ne || !UT.PNJ.choupachup || !UT.PNJ.sardine) return;
  const O = UT.MiniJeux.outils, { mot, jauge, dis, temps, bulle, haut, touches, toy, tour, diff, pioche, alea } = O, TAU = Math.PI * 2, INK = '#120d1a', CREME = '#f3ecd8', pret = n => UT.Scenes.pret(n), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const EAU = 150, LONG = 25000, MID = 12600, PERDU = 2700, FOND = 8, GRAV = 0.82; // EAU : la ligne d'eau ; FOND : la rangée des deux autres coureurs
  const TYPES = { bleue: [330, 78], rouge: [330, 78], verte: [330, 78], bouee: [150, 34], quai: [520, 92] }; // [largeur, hauteur du pont au-dessus de l'eau]
  // ce qu'on dit à la Sardine : une seule bonne réponse par question
  const COMPLIMENTS = [['Franchement, t\'es super fine, pour une sardine.', 'Ton foulard, il te va trop bien.', 'T\'as des yeux, on dirait deux phares.'], ['Tu sens meilleur que moi. Je te jure.', 'T\'es la plus belle du port, et y a des yachts.', 'On m\'avait dit grosse. On m\'a menti.']], VANNES = ['Tu rentres dans quelle boîte, toi ?', 'Ma mère, elle te met dans l\'huile.', 'C\'est toi, l\'odeur ?', 'Y a pas un thon plus gentil ?', 'T\'es un gros poisson ou un petit bateau ?'];
  let R = null, fondImage = null, repris = false;
  const X = p => p - R.d;

  // ---------------- Le décor : Marseille au bout de l'eau, tirée de l'image de la corniche du créateur ----------------
  const E = 1.55, HOR = -150, H0 = 248, H1 = 512, MER = 465; // échelle, horizon, et la bande gardée dans l'image
  function ville() { // des morceaux à l'endroit et en miroir, fondus entre eux : ça défile sans coupure
    if (fondImage) return fondImage; const i = pret('3f'); if (!i) return null; const q = i.naturalWidth / 1536, h = H1 - H0, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 895; c.height = h;
    const pose = (a, b, px, mir, fondu) => { const w = b - a, m = document.createElement('canvas'), y = m.getContext('2d'); m.width = w; m.height = h; if (mir) { y.translate(w, 0); y.scale(-1, 1); } y.drawImage(i, a * q, H0 * q, w * q, h * q, 0, 0, w, h); y.setTransform(1, 0, 0, 1, 0, 0); if (fondu) { const g = y.createLinearGradient(0, 0, fondu, 0); g.addColorStop(0, 'transparent'); g.addColorStop(1, '#000'); y.globalCompositeOperation = 'destination-in'; y.fillStyle = g; y.fillRect(0, 0, w, h); } x.drawImage(m, px, 0); };
    pose(645, 1085, 0); pose(1000, 1085, 440, true); pose(645, 850, 485, false, 40); pose(645, 850, 690, true); // 645-1085, le fort en miroir, puis les maisons deux fois
    x.globalCompositeOperation = 'destination-in'; for (const [a, b] of [[0, 60], [h, h - 34]]) { const g = x.createLinearGradient(0, a, 0, b); g.addColorStop(0, 'transparent'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 895, h); } return (fondImage = c);
  }
  function voilier(ctx, x, y, k, n) { // les bateaux au mouillage
    const i = pret('dlc-voilier'); if (!i) return; ctx.save(); ctx.translate(x, y + Math.sin(R.t * 0.03 + n) * 3); ctx.scale(n & 1 ? -k : k, k); ctx.rotate(Math.sin(R.t * 0.022 + n * 2) * 0.02); ctx.drawImage(i, -128, -236, 256, 255); ctx.restore();
  }
  function port(ctx) {
    const i = pret('3f'), v = ville(); if (!i || !v || !R) return; const q = i.naturalWidth / 1536;
    ctx.drawImage(i, 12 * q, 150 * q, 2, 315 * q, -800, -660, 1600, 660 + HOR); ctx.drawImage(i, 12 * q, MER * q, 2, 130 * q, -800, HOR, 1600, 290 - HOR);
    const w = 895 * E, s = ((R.d * 0.05 + 180) % w + w) % w; for (let x = -800 - s; x < 800; x += w) ctx.drawImage(v, x, HOR - (MER - H0) * E, w + 1, (H1 - H0) * E);
    const u = R.d * 0.22; for (let n = Math.floor((u - 1000) / 470); n * 470 - u < 1000; n++) voilier(ctx, n * 470 - u + n * 131 % 120, HOR + 52 + (n * 77 % 3 + 3) % 3 * 12, 0.62 + ((n * 53 % 4) + 4) % 4 * 0.07, ((n % 4) + 4) % 4);
    vagues(ctx, -90, FOND + 30, 0.55);
  }
  function vagues(ctx, a, b, v) { ctx.lineCap = 'round'; for (let y = a, n = 0; y < b; y += 17, n++) for (let j = 0; j < 4; j++) { const x = 900 - ((R.d * (v + n * 0.02) + R.t * 0.7 + n * 353 + j * 463) % 1850 + 1850) % 1850, w = 46 + (n * 31 + j * 47) % 74; ctx.strokeStyle = (n + j) % 3 ? 'rgba(214,250,240,.55)' : 'rgba(10,92,110,.4)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 7, x + w, y); ctx.stroke(); } }

  // ---------------- Les barques ----------------
  const roule = o => Math.sin(R.t * 0.045 + o.p * 0.013) * (5 + R.houle * 22), pont = o => TYPES[o.q][1] - o.c * 120 + (o.q === 'quai' ? 0 : roule(o)); // hauteur des pieds au-dessus de l'eau
  function trace() {
    const B = R.B = [{ p: 0, q: 'quai', c: 0, s: 0 }]; let d = 260, col = 0;
    const ajoute = (trou, q) => { const w = TYPES[q][0]; d += trou; const o = { p: d + w / 2, q, c: 0, s: 0 }; B.push(o); d += w; return o; };
    const vers = fin => { while (d < fin - 900) { const n = d / LONG, r = Math.random(), trou = () => alea(105, 165) + 90 * n * diff(0.5, 1, 1.25), b = () => ['bleue', 'rouge', 'verte'][++col % 3]; if (n > 0.1 && r < 0.24) { ajoute(trou(), 'bouee'); ajoute(alea(190, 250), b()); } else ajoute(trou(), b()); } ajoute(clamp(fin - 260 - d, 110, 420), 'quai').p = Math.max(fin, d - 260); d = B[B.length - 1].p + 260; };
    vers(MID); vers(LONG * 0.8); vers(LONG); const fin = B[B.length - 1]; fin.fin = 1; // le quai d'arrivée
    const chou = B[B.length - 2]; chou.chou = 1; if (chou.q === 'bouee') chou.q = 'bleue';
  }
  function zero(c, p) {
    R = Object.assign({ chutes: 0, plouf: 0 }, R && { chutes: R.chutes, plouf: R.plouf }, { d: p + 300, t: 0, P: { x: p, h: 0, vx: 0, vh: 0, sol: null, sauts: 0, dir: 1, mal: 0, eau: 0, inv: 0 }, houle: 0, houleT: 0, trompe: 0, fi: [], S: null, passe: p > MID, autres: [{ id: 'mtn', x: p - 150, v: 0 }, { id: 'branlyx', x: p - 330, v: 0 }], pig: { x: p + 620, y: -210, t: 0 } });
    trace(); const b = R.B.filter(o => o.q === 'quai').reduce((a, o) => Math.abs(o.p - p) < Math.abs(a.p - p) ? o : a); R.P.x = b.p; R.P.h = pont(b); R.P.sol = b; R.d = b.p + 300; R.pig.x = b.p + 700; R.autres.forEach((a, i) => { a.x = b.p - 150 - i * 180; }); if (c) c.bar = R;
  }
  function barque(ctx, o) {
    const x = X(o.p); if (x < -1150 || x > 1150) return; const y = EAU - pont(o), w = TYPES[o.q][0], coule = o.c > 0.55;
    if (o.q === 'quai') { const i = pret('h-ponton'); if (i) ctx.drawImage(i, x - w / 2 - 30, y - 34, w + 60, 230); return; }
    if (o.c >= 1) return; const i = pret(o.q === 'bouee' ? 'dlc-bouee' : coule && o.q === 'bleue' ? 'dlc-barque-coule' : 'dlc-barque-' + o.q); if (!i) return; const e = (w + 16) / i.naturalWidth, h = i.naturalHeight * e; o.h = h;
    ctx.save(); ctx.translate(x, y); if (o.q === 'bouee') { ctx.scale(1, 0.55 * (o.rebond ? 1 - 0.35 * Math.sin(o.rebond * 0.3) : 1)); ctx.drawImage(i, -w / 2 - 8, -24, w + 16, h); } else { ctx.rotate(Math.sin(R.t * 0.04 + o.p) * 0.02 + o.c * 0.16); ctx.drawImage(i, -w / 2 - 8, -h * 0.4, w + 16, h); if (o.chou) chou(ctx); } ctx.restore();
  }
  function avant(ctx, o) { // le bord de devant passe par-dessus les pieds, et l'eau par-dessus la coque
    const x = X(o.p); if (x < -1150 || x > 1150 || o.c >= 1) return; const w = TYPES[o.q][0], y = EAU - pont(o);
    if (/bleue|rouge|verte/.test(o.q) && !(o.c > 0.55 && o.q === 'bleue')) { const i = pret('dlc-barque-' + o.q); if (i) { const e = (w + 16) / i.naturalWidth, k = 0.42; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(R.t * 0.04 + o.p) * 0.02 + o.c * 0.16); ctx.drawImage(i, 0, i.naturalHeight * k, i.naturalWidth, i.naturalHeight * (1 - k), -w / 2 - 8, -i.naturalHeight * e * 0.4 + i.naturalHeight * e * k, w + 16, i.naturalHeight * e * (1 - k)); ctx.restore(); } }
    ctx.fillStyle = 'rgba(36,168,166,.72)'; ctx.beginPath(); ctx.ellipse(x, EAU + 34, w * 0.6, 22, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(236,252,250,.85)'; for (let i = 0; i < 6; i++) { const u = i / 5 - 0.5; ctx.beginPath(); ctx.ellipse(x + u * w * 0.98, EAU + 16 + Math.sin(R.t * 0.12 + i * 2) * 3, w * 0.085, 6, 0, 0, TAU); ctx.fill(); }
    if (o.s > 24 && o.c > 0 && R.t % 6 === 0 && Math.abs(x) < 800) UT.Scenes.enCours().g.fx.add({ type: 'dot', x: x + alea(-w / 2, w / 2), y: EAU, vx: 0, vy: -90, life: 20, size: alea(5, 11), color: '#e4fbf8', grav: 2, drag: 0.96 });
  }
  function chou(ctx) { const P = UT.PNJ.choupachup, i = pret(P.pic); if (!i) return; const [a, b, w, h] = P.poses.leche, k = 138 / h; ctx.drawImage(i, a, b, w, h, -w * k / 2 - 20, -132, w * k, 138); }
  function savonFond(ctx) { // les deux autres coureurs, sur leur rangée de barques
    const PAS = 400; for (let n = Math.floor((R.d - 1000) / PAS); n * PAS - R.d < 1000; n++) { const x = n * PAS - R.d, i = pret('dlc-barque-' + ['rouge', 'verte', 'bleue'][((n % 3) + 3) % 3]), y = FOND + Math.sin(R.t * 0.04 + n) * 4; if (i) ctx.drawImage(i, x - 125, y - 48, 250, 118); ctx.fillStyle = 'rgba(40,172,170,.8)'; ctx.beginPath(); ctx.ellipse(x, FOND + 62, 145, 17, 0, 0, TAU); ctx.fill(); }
    for (const a of R.autres) { const u = ((a.x + PAS / 2) % PAS + PAS) % PAS - PAS / 2, vol = Math.abs(u) > 96, k = vol ? (Math.abs(u) - 96) / (PAS / 2 - 96) : 0, h = vol ? 92 * Math.sin(k * 1.57) : 0, x = X(a.x); if (x < -950 || x > 950) continue; toy(ctx, a.id, vol ? 'jump' : a.v > 1 ? 'run' : 'idle', vol ? (u > 0 ? 1 : 2) : tour(a.id, a.v > 1 ? 'run' : 'idle', R.t / (a.v > 1 ? 4 : 11)), x, FOND - 2 - h, 1, 0.84); }
  }
  function pigeon(ctx) {
    const g = R.pig, x = X(g.x), y = g.y + Math.sin(R.t * 0.07) * 22, i = pret(g.ko ? 'dlc-pigeon-sonne' : R.t % 14 < 7 ? 'dlc-pigeon-vol1' : 'dlc-pigeon-vol2'); if (!i) return;
    if (x > 770) { const a = 720; ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(a + 54, y); ctx.lineTo(a + 20, y - 26); ctx.lineTo(a + 20, y + 26); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.drawImage(i, a - 86, y - 48, 96, 96 * i.naturalHeight / i.naturalWidth); return; }
    const w = 168, h = w * i.naturalHeight / i.naturalWidth; ctx.save(); ctx.translate(x, g.ko ? g.y : y); ctx.rotate(g.ko ? 0 : Math.sin(R.t * 0.05) * 0.12); ctx.drawImage(i, -w / 2, -h / 2, w, h); ctx.restore();
  }

  // ---------------- La Sardine ----------------
  function question() { const L = [pioche(COMPLIMENTS[R.S.n])], V = VANNES.slice(); while (L.length < 3) L.push(V.splice(Math.floor(Math.random() * V.length), 1)[0]); const bon = L[0]; L.sort(() => Math.random() - 0.5); Object.assign(R.S, { L, bon: L.indexOf(bon), sel: 0, t: 0, max: Math.round(420 * diff(1.35, 1, 0.75)) }); }
  const BOITE = i => [-60, -330 + i * 84, 560, 70]; // la place des trois réponses : centre, haut, largeur, hauteur
  function repond(c, i) {
    const S = R.S, ok = i === S.bon; if (ok) { c.son('coin'); S.pose = 'flattee'; dis(c, 'sardine', S.n ? 'Bon. Je vais voir plus loin si j\'y suis.' : '… Tu trouves ?'); if (++S.n >= 2) { S.part = 1; S.L = null; } else { S.L = null; S.pause = 70; } }
    else { c.son('guard'); c.g.shake(18); S.pose = 'parle'; S.L = null; S.pause = 80; R.houleT = 260; R.pig.x += 260; R.vexe = (R.vexe || 0) + 1; dis(c, 'sardine', i < 0 ? 'Il dit RIEN ! Malpoli !' : pioche(['PARDON ?!', 'Répète un peu, pour voir ?', 'Ah d\'accord. AH D\'ACCORD.'])); }
  }
  const doigt = e => { const c = UT.Scenes.enCours(), S = R && R.S; if (!S || !S.L || !c || c.def.id !== 'barques' || c.cine || c.g.paused || e.target.closest && e.target.closest('button')) return; const r = document.getElementById('game').getBoundingClientRect(), g = c.g, z = g.cam.z, x = ((e.clientX - r.left) / r.width * g.W - g.W / 2) / z + g.cam.x, y = ((e.clientY - r.top) / r.height * g.H - g.H / 2) / z + g.cam.y; for (let i = 0; i < 3; i++) { const [a, b, w, h] = BOITE(i); if (Math.abs(x - a) < w / 2 && y > b && y < b + h) S.clic = i; } };

  UT.Scenes.liste.barques = {
    id: 'barques', heros: 'yac6', depart: 0, fixe: O.FIXE, musique: 'poursuite', images: ['dlc-voilier', '3f', 'h-ponton', 'dlc-barque-bleue', 'dlc-barque-rouge', 'dlc-barque-verte', 'dlc-barque-coule', 'dlc-bouee', 'dlc-savon', 'dlc-pigeon-vol1', 'dlc-pigeon-vol2', 'dlc-pigeon-sonne', 'dlc-sardine', 'dlc-choupachup', 'dlc-flatulo'],
    decor: () => O.decor('Le Vieux-Port', '', 'port', 280, port),
    debut(c) { O.cache(c); R = null; zero(c, 0); c.noir(1, 0); c.joue(this.ouverture(c)); },
    *ouverture(c) {
      const dit = (q, t) => { const f = c.dit(q, t); return f && (() => { R.t++; R.pig.x += (R.P.x + 560 - R.pig.x) * 0.03; return f(); }); }; yield 10; c.noir(0, 0.6); let i = 0; yield () => { R.t++; return ++i > 40; }; if (c.rejoue) return;
      yield dit('mtn', 'Mes pigeons, ils volent à l\'envers ! Y en a un qui est parti avec ton savon ! Tu leur as fait quoi ?'); yield dit('yac6', 'Moi ? Rien. Elsaho est passé, tout à l\'heure.'); yield dit('branlyx', 'Moi j\'aime bien. Ça pique. Refais-le ?'); yield dit('hac3ne', 'Lui, il est atteint. COURS, le savon s\'en va !');
    },
    plouf(c) { const P = R.P, g = c.g; P.eau = 52; P.sol = null; P.vx = P.vh = 0; R.plouf++; c.son('splash'); g.shake(10); for (let i = 0; i < 22; i++) g.fx.add({ type: 'dot', x: X(P.x) + alea(-40, 40), y: EAU, vx: alea(-260, 260), vy: -alea(200, 720), life: 36, size: alea(6, 15), color: pioche(['#e4fbf8', '#8fe0dc']), grav: 30, drag: 0.98 }); dis(c, ...pioche([['yac6', 'Elle est FROIDE !'], ['yac6', 'J\'ai bu le port, mon gars.'], ['mtn', 'Un roi ne tombe pas, lui.'], ['branlyx', 'Y a des bulles derrière toi, Yac.'], ['hac3ne', 'Ton pet, il t\'a pas fait flotter ?']])); },
    marche(c) {
      const g = c.g, { h, d } = touches(c), P = R.P, tel = UT.App.touchOn, une = (k, f) => { if (!c.vu[k]) { c.vu[k] = 1; f(); } }; temps(c); R.t++; if (R.houleT > 0) R.houleT--; R.houle += ((R.houleT > 0 ? 1 : 0) - R.houle) * 0.05; if (P.inv > 0) P.inv--; if (P.mal > 0) P.mal--; if (R.trompe > 0) R.trompe--;
      for (const o of R.B) { if (o.rebond) { if (++o.rebond > 10) o.rebond = 0; } if (o.q !== 'quai' && o.q !== 'bouee' && !o.chou) { if (P.sol === o) o.s++; if (o.s > 34 * diff(1.5, 1, 0.75)) o.c = Math.min(1, o.c + 1 / (78 * diff(1.35, 1, 0.8)) * (P.sol === o || o.c > 0.5 ? 1 : 0.25)); } }
      // Yac6
      if (P.eau > 0) { if (--P.eau === 0) { const b = R.B.find(o => o.p > P.x - 60 && o.c < 0.3) || R.B[R.B.length - 1]; b.c = b.s = 0; P.x = b.p - (b.q === 'bouee' ? 0 : 60); P.h = 260; P.vh = 0; P.vx = 0; P.sauts = 1; P.inv = 50; } }
      else {
        const bloque = R.S && !R.S.fini, v = bloque ? 0 : (h.right ? 1 : 0) - (h.left ? 1 : 0), max = P.mal > 0 ? 3.5 : 9.6; P.vx += (v * max - P.vx) * (P.sol ? 0.2 : 0.1); if (v) P.dir = v; P.x = Math.max(P.x + P.vx, R.B[0].p - 230);
        if (!R.passe) P.x = Math.min(P.x, MID + 120); P.x = Math.min(P.x, LONG + 200);
        if ((d.jump || d.up) && !bloque) P.elan = 7; else if (P.elan > 0) P.elan--; if (P.sol) P.coyote = 6; else if (P.coyote > 0) P.coyote--;
        if (P.elan > 0 && (P.coyote > 0 || P.sauts < 1)) { const air = !(P.coyote > 0); P.vh = (air ? 14.5 : 16.4) * (R.trompe > 0 ? 1.14 : 1); P.elan = P.coyote = 0; P.sol = null; if (air) { P.sauts = 1; } c.son(R.trompe > 0 ? 'klaxon' : air ? 'fart' : 'jump', air ? 0.5 : 1); if (air) for (let i = 0; i < 7; i++) g.fx.add({ type: 'dot', x: X(P.x) - 14, y: EAU - P.h - 30, vx: alea(-220, 60), vy: alea(60, 260), life: 24, size: alea(8, 18), color: pioche(['#8fe03a', '#b8d63c']), grav: -2, drag: 0.94 }); }
        const avantH = P.h; if (P.sol) { P.h = pont(P.sol); if (Math.abs(P.x - P.sol.p) > TYPES[P.sol.q][0] / 2 + 8 || P.sol.c >= 1) { P.sol = null; P.vh = 0; } }
        else { if (!(h.jump || h.up) && P.vh > 7) P.vh = 7; P.vh = Math.max(-19, P.vh - GRAV); P.h += P.vh; if (P.vh <= 0) for (const o of R.B) if (o.c < 0.9 && Math.abs(P.x - o.p) < TYPES[o.q][0] / 2 + 12) { const y = pont(o); if (avantH >= y - 14 && P.h <= y) { P.h = y; P.sauts = 0; if (o.q === 'bouee') { P.vh = 20.5; o.rebond = 1; c.son('jump'); c.son('land'); } else { P.sol = o; P.vh = 0; c.son('land', 0.7); } break; } } if (P.h < -50) this.plouf(c); }
      }
      R.d += (P.x + 300 - R.d) * 0.12;
      // le pigeon : il garde son avance, mais il s'éloigne dès qu'on traîne
      const G = R.pig, trou = G.x - P.x; if (!(R.S && !R.S.fini)) G.x += trou < 430 ? 10.4 : trou < 900 ? 8.1 * diff(0.93, 1, 1.05) : 7 * diff(0.9, 1, 1.08); G.y += ((-205 - 60 * Math.sin(R.t * 0.013)) - G.y) * 0.03;
      for (const [i, a] of R.autres.entries()) { const but = P.x - 120 - i * 210 + Math.sin(R.t * 0.008 + i * 2) * 330, x = a.x; a.x += clamp((but - a.x) * 0.03, 0, 11); a.v = a.x - x; }
      // il laisse tomber des choses : une ombre prévient
      if (P.x > 4200 && !R.S && trou < 1100 && R.t % Math.round(150 * diff(1.3, 1, 0.8)) === 0) { R.fi.push({ x: P.x + P.vx * 44 + 60, t: 0 }); une('fiente', () => dis(c, 'hac3ne', 'Il est gris. Ce qui tombe, c\'est blanc. ESQUIVE !')); }
      for (const f of R.fi) { f.t++; const y = -240 + f.t * f.t * 0.17; f.y = y; if (!f.ko && P.eau <= 0 && P.inv <= 0 && Math.abs(f.x - P.x) < 42 && y > EAU - P.h - 130 && y < EAU - P.h) { f.ko = 1; P.mal = 46; P.inv = 70; c.son('hit', 0.6); g.shake(7); g.fx.burst(X(P.x), EAU - P.h - 110, '#fbf8ee', 1); dis(c, 'yac6', pioche(['Mon TEE-SHIRT !', 'C\'est pas de la glace, ça.', 'Lui aussi il a mangé mexicain ?!'])); } } R.fi = R.fi.filter(f => !f.ko && f.y < EAU + 40);
      // Docteur Flatulo, sur le quai
      if (!R.ceinture && P.x > LONG * 0.8 - 190 && P.x < LONG * 0.8 + 260 && P.sol && P.sol.q === 'quai') { R.ceinture = 1; R.trompe = 520; c.son('coin'); dis(c, 'flatulo', 'Ceinture anti-pet ! Garantie à vie !'); une('vie', () => { R.apresFlat = R.t + 130; }); } if (R.apresFlat && R.t > R.apresFlat) { R.apresFlat = 0; dis(c, 'hac3ne', 'La vie de QUI ?'); }
      // la Sardine
      if (!R.passe && !R.S && P.x > MID - 60 && P.sol && P.sol.q === 'quai') { R.S = { n: 0, pause: 90, pose: 'corps', x: MID + 560, intro: 0 }; G.x = Math.max(G.x, MID + 1100); c.bu = null; dis(c, 'sardine', 'Non. Je bouge pas.'); }
      const S = R.S; if (S && !S.fini) {
        if (S.part) { S.part++; S.x += S.part * 0.35; if (S.part === 40) { R.houleT = 200; c.son('splash'); g.shake(16); } if (S.part > 46) { S.fini = 1; R.passe = true; G.x = Math.max(P.x + 700, Math.min(G.x, P.x + 1500)); } }
        else if (S.pause > 0) { if (--S.pause === 0) { if (S.intro < 2) { S.intro++; S.pause = 110; if (S.intro === 1) dis(c, 'hac3ne', 'C\'est la sardine qui a bouché le port !'); else { S.pose = 'parle'; dis(c, 'sardine', 'J\'ai fait ça UNE fois. UNE !'); } } else { S.pose = 'corps'; c.bu = null; question(); } } }
        else if (S.L) { S.t++; if (d.up || d.left) S.sel = (S.sel + 2) % 3; if (d.down || d.right) S.sel = (S.sel + 1) % 3; if (S.clic !== undefined) { S.sel = S.clic; S.clic = undefined; repond(c, S.sel); } else if (S.t > 14 && (d.attack || d.special || d.jump)) repond(c, S.sel); else if (S.t > S.max) repond(c, -1); }
      }
      if (P.sol && P.sol.chou) une('chou', () => dis(c, 'yac6', 'COMMENT T\'ES ARRIVÉ AVANT MOI ?!'));
      if (P.sol && P.sol.c > 0.25) une('coule', () => dis(c, 'yac6', 'Ça COULE ! Ça COULE !')); if (P.x > LONG * 0.3) une('roi', () => dis(c, 'mtn', 'Le roi reprend SON pigeon ! Poussez-vous !')); if (P.x > LONG * 0.66) une('bran', () => dis(c, 'branlyx', 'Yac ! Repasse devant, ça me pousse !'));
      const loin = trou > PERDU * 0.66; c.consigne(S && S.L ? tel ? '' : `Dis-lui un truc gentil ! <b>Haut / bas</b> pour choisir, <b>${UT.Story.touche('attack')}</b> pour parler` : S && !S.fini ? '' : loin ? '<i>LE SAVON S\'EN VA !</i>' : P.x < 3200 ? `<b>${UT.Story.touche('jump')}</b> sauter, encore une fois en l'air · ne reste pas sur les barques` : '');
      if (trou > PERDU) { c.consigne(''); return c.joue(this.perdu(c)); } if (P.x > LONG - 120 && P.sol && P.sol.fin) { c.consigne(''); c.joue(this.arrive(c), () => O.finir(c)); }
    },
    *perdu(c) {
      c.bu = null; R.chutes++; for (let i = 0; i < 40; i++) { R.t++; R.pig.x += 22; R.pig.y -= 6; yield 1; } yield c.dit(...(R.chutes === 1 ? ['hac3ne', 'Il est parti. Avec MON savon.'] : ['mtn', 'Même à l\'envers, il vole mieux que toi.'])); c.noir(1, 0.3); yield 22;
      const x = R.P.x; zero(c, x > LONG * 0.8 - 300 ? LONG * 0.8 : x > MID - 300 ? MID : 0); if (x > MID + 130) R.passe = true; c.passe = false; c.noir(0, 0.4); yield 12;
    },
    *arrive(c) { // le pigeon ne regarde pas devant lui
      c.bu = null; R.houleT = 0; const P = R.P, G = R.pig, B = R.B.find(o => o.chou), va = f => () => { R.t++; R.houle *= 0.95; if (R.savon) R.d += (P.x - 190 - R.d) * 0.05; for (const a of R.autres) { const b = Math.round(a.x / 400) * 400, v = clamp(b - a.x, -8, 8); a.x += v; a.v = Math.abs(v); } if (P.sol) P.h = pont(P.sol); P.vx *= 0.8; return f(); }, dit = (q, t) => { const f = c.dit(q, t); return f && va(f); }; P.dir = 1; G.x = P.x + 760; let i = 0;
      const v0 = G.y; yield va(() => { G.x -= 16; G.y = v0 + Math.min(1, i / 30) * (EAU - 260 - v0); return ++i > 36; }); c.son('ko'); c.g.shake(18); c.g.fx.burst(X(G.x), G.y, '#9aa0ac', 1.4); G.ko = 1; const ax = G.x, ay = G.y, sol = EAU - TYPES.quai[1] - 62; i = 0; yield va(() => { i++; G.x = ax + i * 1.6; G.y = Math.min(sol, ay - i * 5 + i * i * 0.5); return G.y >= sol && i > 20; }); c.son('land'); c.son('coin'); R.savon = 1; yield va(() => ++i > 60);
      yield dit('yac6', 'Il s\'est assommé tout seul.'); yield dit('mtn', 'C\'est un pigeon ROYAL. Il choisit quand il s\'arrête.'); yield dit('yac6', 'J\'ai ton savon, Hac3ne ! … Et toi, derrière ! COMMENT T\'ES ARRIVÉ AVANT MOI ?!'); yield dit('choupachup', '… J\'ai marché.'); P.dir = -1; yield dit('yac6', 'On est sur l\'EAU !');
      c.son('splash'); i = 0; yield va(() => { B.c = Math.min(0.5, B.c + 0.008); return ++i > 70; }); yield dit('choupachup', '…'); yield dit('hac3ne', 'Il coule. Il bouge pas. Il me fascine.'); c.noir(1, 0.4); yield 26;
    },
    peint(ctx, c) {
      if (!R) return; const P = R.P, t = R.t; ctx.lineJoin = 'round'; savonFond(ctx); vagues(ctx, FOND + 70, EAU + 20, 0.9);
      const S = R.S; if (S && X(S.x) < 1200 && X(S.x) > -1200) { const p = UT.PNJ.sardine, i = pret(p.pic), [a, b, w, h] = S.pose === 'corps' ? p.corps : p.poses[S.pose], k = 470 / h; if (i) ctx.drawImage(i, a, b, w, h, X(S.x) - w * k / 2, EAU - 380 + Math.sin(t * 0.05) * 7 + (S.part ? S.part * 1.2 : 0), w * k, 470); ctx.fillStyle = 'rgba(36,168,166,.85)'; ctx.beginPath(); ctx.ellipse(X(S.x), EAU + 86, 270, 40, 0, 0, TAU); ctx.fill(); }
      for (const o of R.B) barque(ctx, o);
      const fl = X(LONG * 0.8 + 150), pf = UT.PNJ.flatulo, fi = pf && pret(pf.pic), hx = X(R.B[0].p - 170), q0 = EAU - TYPES.quai[1]; if (fi && Math.abs(fl) < 950) { const [a, b, w, h] = pf.corps, k = 138 / h; ctx.save(); ctx.translate(fl, q0); ctx.scale(-1, 1); ctx.drawImage(fi, a, b, w, h, -w * k / 2, -138, w * k, 138); ctx.restore(); }
      if (hx > -950) toy(ctx, 'hac3ne', 'idle', tour('hac3ne', 'idle', t / 11), hx, q0, 1, 1); else if (c.cine && R.savon) toy(ctx, 'hac3ne', 'idle', tour('hac3ne', 'idle', t / 11), X(LONG + 205), q0, -1, 1);
      if (P.eau > 0) { const k = Math.sin(t * 0.4) * 5; ctx.fillStyle = 'rgba(236,252,250,.9)'; for (let i = -2; i < 3; i++) { ctx.beginPath(); ctx.arc(X(P.x) + i * 24, EAU + 14 + (i & 1 ? k : -k), 13, 0, TAU); ctx.fill(); } }
      else if (!(P.inv > 0 && !c.cine && Math.floor(P.inv / 5) % 2)) { const cours = Math.abs(P.vx) > 1.5 && P.sol && !c.cine, A = !P.sol ? ['jump', P.vh > 0 ? 1 : 2] : P.mal > 20 ? ['hurt', 0] : cours ? ['run', tour('yac6', 'run', t / 4)] : ['idle', tour('yac6', 'idle', t / 11)]; toy(ctx, 'yac6', A[0], A[1], X(P.x), EAU - P.h + 4, P.dir, 1); if (R.trompe > 0) { ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(X(P.x) - 20, EAU - P.h - 48, 40, 9); ctx.fill(); ctx.stroke(); } }
      for (const o of R.B) if (o.q !== 'quai') avant(ctx, o); pigeon(ctx);
      if (R.savon) { const i = pret('dlc-savon'); if (i) { ctx.drawImage(i, X(P.x) - 24, EAU - P.h - 196 + Math.sin(t * 0.08) * 4, 48, 46); } }
      for (const f of R.fi) { const x = X(f.x), k = Math.min(1, f.t / 44); ctx.strokeStyle = 'rgba(255,90,60,.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, EAU - 74, 44 - 18 * k, 11 - 4 * k, 0, 0, TAU); ctx.stroke(); ctx.fillStyle = '#fbf8ee'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, f.y - 30); ctx.quadraticCurveTo(x + 17, f.y, x, f.y + 11); ctx.quadraticCurveTo(x - 17, f.y, x, f.y - 30); ctx.fill(); ctx.stroke(); }
      vagues(ctx, EAU + 70, 285, 1.15);
    },
    dessine(ctx, c) {
      if (!R || c.cine) return; const x = c.g.cam.x, y = haut(c.g) + 40, P = R.P, S = R.S, q = c.bu && c.bu.qui, trou = R.pig.x - P.x; if (S && S.L && UT.App.touchOn) mot(ctx, 'Touche la phrase gentille !', -60, y + 20, 32); else { jauge(ctx, x, y, 460, P.x / LONG, '#58c4d8'); mot(ctx, 'Le quai', x + 300, y + 9, 22); const k = clamp(1 - (trou - 400) / (PERDU - 400), 0, 1); jauge(ctx, x + 40, y + 38, 230, k, k < 0.35 && R.t % 16 < 8 ? '#ff5a3c' : '#ffd23f'); mot(ctx, 'Savon', x - 122, y + 47, 21); }
      if (S && S.L) { const f = 23; ctx.save(); ctx.font = `900 ${f}px Nunito, "Arial Black", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; S.L.forEach((l, i) => { const [a, b, w, h] = BOITE(i), on = i === S.sel; ctx.fillStyle = INK; ctx.fillRect(a - w / 2 + 6, b + 6, w, h); ctx.fillStyle = on ? '#ffd23f' : CREME; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(a - w / 2, b, w, h); ctx.strokeRect(a - w / 2, b, w, h); ctx.fillStyle = INK; ctx.fillText(l, a, b + h / 2, w - 24); }); const [a, b, w] = BOITE(3); ctx.fillStyle = INK; ctx.fillRect(a - w / 2, b - 4, w, 14); ctx.fillStyle = '#ff5a3c'; ctx.fillRect(a - w / 2 + 3, b - 1, (w - 6) * (1 - S.t / S.max), 8); ctx.restore(); }
      else if (q) { const a = R.autres.find(o => o.id === q); bulle(ctx, c, q === 'sardine' ? X(S.x) - 120 : q === 'flatulo' ? X(LONG * 0.8 + 150) : a ? clamp(X(a.x), -640, 640) : q === 'hac3ne' ? -640 : X(P.x), q === 'sardine' ? -250 : a ? FOND - 130 : q === 'yac6' ? EAU - P.h - 140 : -30); }
    }
  };
  UT.Barques = {
    lance(o, dejaVu) { const fin = f => v => { removeEventListener('pointerdown', doigt); f(v); }; O.rejoue(!!dejaVu); addEventListener('pointerdown', doigt); UT.Scenes.lance('barques', { suite: fin(o.suite), retour: fin(o.retour) }); },
    etat: () => R, pont, TYPES
  };
})();
