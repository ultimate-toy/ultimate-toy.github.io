/* Cosmétiques : emotes animées, podiums et effets KO.
   Dessinés ici en style BD, ou avec les images de assets/cosmetiques (table IMAGES), et servent partout :
   en combat, sur l'écran de victoire, dans la boutique et au casier.
   Les Toys ne sont jamais redessinés : les emotes font bouger leurs vrais sprites. */
(function () {
  const TAU = Math.PI * 2, INK = '#120d1a', FONT = '"Lilita One", "Arial Black", sans-serif';
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }; // hasard toujours pareil
  const out = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  const back = k => { k = clamp(k, 0, 1) - 1; return 1 + 2.9 * k * k * k + 1.9 * k * k; }; // arrive en dépassant un peu
  const pop = (t, d) => t < 11 ? Math.max(0.01, back(t / 11)) : t > d - 8 ? Math.max(0.01, (d - t) / 8) : 1;

  // ---------------- Outils de dessin ----------------
  let c = null;
  const cache = {};
  const P = d => cache[d] || (cache[d] = new Path2D(d));
  function F(d, fill, lw) { // forme pleine entourée d'encre
    const p = P(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (lw !== 0) { c.lineWidth = lw || 4; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(p); }
  }
  function trait(d, col, lw) { const p = P(d); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = lw + 6; c.stroke(p); c.strokeStyle = col; c.lineWidth = lw; c.stroke(p); }
  function encre(fill, lw) { c.fillStyle = fill; c.fill(); if (lw !== 0) { c.lineWidth = lw || 4; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); } }
  function rond(x, y, r, fill, lw) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); encre(fill, lw); }
  function ovale(x, y, a, b, fill, lw) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, a), Math.max(0.1, b), 0, 0, TAU); encre(fill, lw); }
  function boite(x, y, w, h, fill, lw) { c.beginPath(); c.rect(x, y, w, h); encre(fill, lw); }
  function etoile(x, y, r, n, dedans, rot, fill, lw, jeu) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i / (n * 2) * TAU, q = (i % 2 ? r * dedans : r) * (jeu ? 1 - jeu * rnd(i + n) : 1);
      c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    c.closePath(); encre(fill, lw);
  }
  function mot(txt, x, y, size, rot, fill, s, ombre) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.font = 'italic 400 ' + size + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = size * 0.3; c.strokeStyle = INK;
    c.strokeText(txt, size * 0.05, size * 0.09); c.strokeText(txt, 0, 0);
    if (ombre) { c.fillStyle = ombre; c.fillText(txt, size * 0.045, size * 0.07); }
    c.fillStyle = fill; c.fillText(txt, 0, 0);
    c.restore();
  }
  // groupe de boules : l'encre d'abord, la couleur ensuite, pour un seul contour
  function nuages(L, lw) {
    c.fillStyle = INK;
    for (const b of L) { c.beginPath(); c.arc(b[0], b[1], b[2] + (lw || 4), 0, TAU); c.fill(); }
    for (const b of L) { c.fillStyle = b[4] || b[3]; c.beginPath(); c.arc(b[0], b[1], b[2], 0, TAU); c.fill(); }
    for (const b of L) if (b[4]) { c.fillStyle = b[3]; c.beginPath(); c.arc(b[0] - b[2] * 0.14, b[1] - b[2] * 0.16, b[2] * 0.8, 0, TAU); c.fill(); }
  }
  function flamme(x, y, h, w, pen, c1, c2, c3) {
    const f = (k, col, lw) => {
      const H = h * k, L = w * k;
      c.beginPath(); c.moveTo(x - L * 0.5, y);
      c.bezierCurveTo(x - L * 0.9, y - H * 0.42, x - L * 0.1 + pen * 0.3, y - H * 0.5, x + pen, y - H);
      c.bezierCurveTo(x + L * 0.25 + pen * 0.4, y - H * 0.62, x + L * 0.95, y - H * 0.42, x + L * 0.5, y);
      c.quadraticCurveTo(x, y + H * 0.14, x - L * 0.5, y); c.closePath(); encre(col, lw);
    };
    f(1, c1, 4); f(0.66, c2, 0); if (c3) f(0.34, c3, 0);
  }
  function note(x, y, s, col, deux) {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (deux) F('M-12 12a8 6 0 1 1-4-5V-20L16-26V4a8 6 0 1 1-6-5V-14L-10-10V10z', col, 4);
    else F('M4 10a9 7 0 1 1-6-6V-24Q8-20 12-8Q6-12 4-12z', col, 4);
    c.restore();
  }
  // ---------------- Images fournies (assets/cosmetiques, détourées) ----------------
  // pour chacune : la place de chaque dessin [x, y, largeur, hauteur]. Tant qu'une image charge (ou si elle manque), l'ancien dessin reste.
  const CASES = [[0, 0, 624, 416], [624, 0, 624, 416], [0, 416, 624, 416], [624, 416, 624, 416]]; // effets KO : 4 images de 624 x 416
  const IMAGES = {
    'podium-classique': [[46, 516, 933, 463]],
    'podium-or': [[25, 331, 964, 693]],
    'podium-port': [[80, 441, 857, 422]],
    'podium-cosmos': [[178, 405, 668, 512]],
    'podium-neon': [[71, 409, 882, 463]],
    'podium-boite': [[248, 309, 528, 570]],
    'ko-classique': CASES, 'ko-pieces': CASES, 'ko-eclair': CASES, 'ko-violet': CASES, 'ko-sardine': CASES, 'ko-confettis': CASES, 'ko-tampon': CASES, 'ko-trounoir': CASES,
    'emote-plage': [[153, 69, 346, 330], [679, 174, 436, 218], [194, 483, 316, 281], [720, 572, 345, 187]],
    'emote-disco': [[209, 0, 267, 364], [695, 181, 416, 158], [177, 459, 334, 328], [821, 457, 173, 332]],
    'emote-breakdance': [[105, 77, 417, 320], [660, 165, 521, 205], [120, 475, 368, 282], [709, 462, 403, 309]],
    'emote-virage': [[164, 46, 367, 377], [739, 46, 364, 377], [102, 540, 481, 208], [723, 460, 362, 328]],
    'emote-dog': [[2, 2, 254, 239], [2, 252, 520, 362], [542, 2, 620, 400]], // les chiens de Branlyx (ses planches fx)
    'emote-feu': [[87, 200, 472, 162], [679, 63, 482, 299], [233, 443, 179, 330], [717, 484, 427, 285]]
  };
  const DECOR = { facile: 'emote-plage', danse: 'emote-disco', toupie: 'emote-breakdance', fumi: 'emote-virage', feu: 'emote-feu', dog: 'emote-dog' };
  const pret = {};
  function image(nom) {
    if (!IMAGES[nom]) return null;
    let im = pret[nom];
    if (!im) { im = pret[nom] = new Image(); im.onerror = () => { im.rate = true; }; im.src = 'assets/cosmetiques/' + nom + '.webp'; }
    return im.complete && im.naturalWidth ? im : null;
  }
  // dessine le morceau i, son point (ax, ay) posé en (0, 0) ; ax, ay de 0 à 1 dans le morceau
  function bout(im, nom, i, ax, ay, sx, sy) { const [x, y, w, h] = IMAGES[nom][i]; sy = sy || sx; c.imageSmoothingQuality = 'high'; c.drawImage(im, x, y, w, h, -w * ax * sx, -h * ay * sy, w * sx, h * sy); }
  // pose un morceau à un endroit : (ax, ay) = son point d'appui ; sx négatif = retourné
  function pose(im, nom, i, x, y, ax, ay, sx, sy, rot) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sx < 0) { c.scale(-1, 1); sx = -sx; } bout(im, nom, i, ax, ay, Math.max(0.005, sx), Math.max(0.005, sy || sx)); c.restore(); }
  // une image d'effet, visible de a à b, avec un fondu à l'entrée (fi) et à la sortie (fo)
  function vue(im, nom, i, t, a, b, g, ax, ay, fi, fo) { if (t < a || t >= b) return; c.save(); c.globalAlpha = (fi ? clamp((t - a + 1) / fi, 0, 1) : 1) * (fo ? clamp((b - t) / fo, 0, 1) : 1); bout(im, nom, i, ax, ay, Math.max(0.01, g)); c.restore(); }
  // image en cours de chargement : les menus attendent un instant au lieu de montrer l'ancien dessin
  const attend = nom => !!IMAGES[nom] && !image(nom) && !pret[nom].rate;
  // chargées un peu après le démarrage, pour être prêtes au premier KO
  window.addEventListener('load', () => setTimeout(() => Object.keys(IMAGES).forEach(image), 4000));

  // petites pièces de jouets (effets KO « En pièces » et « Trou noir »)
  const PIECES = [
    () => { for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * TAU / 8); boite(-8, -40, 16, 18, '#ffc62e', 4); c.restore(); } rond(0, 0, 28, '#ffc62e', 4); c.fillStyle = '#e08a1e'; c.beginPath(); c.arc(0, 0, 26, 0.2, 2.6); c.fill(); rond(0, 0, 11, '#7a4a12', 4); },
    () => trait('M-34-10L-24 14L-14-14L-4 14L6-14L16 14L26-14L36 8', '#c9d3e6', 6),
    () => { F('M-26-26H26V26H-26z', '#ff4d5e', 5); F('M-26 12H26V26H-26z', '#b9243c', 0); F('M-26-26H26V26H-26z', null, 5); c.font = '400 38px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('T', 0, 2); },
    () => { F('M-8-14H8L4 34L0 42L-4 34z', '#b8c4da', 4); F('M-20-28H20V-14H-20z', '#dfe7f4', 4); F('M-12-21H12', null, 4); },
    () => { c.beginPath(); c.arc(-16, -26, 18, 0, TAU); c.moveTo(34, -26); c.arc(16, -26, 18, 0, TAU); encre('#ffc62e', 5); rond(-16, -26, 7, '#7a4a12', 4); rond(16, -26, 7, '#7a4a12', 4); F('M-6-12H6V36H-6z', '#ffc62e', 5); F('M6 18H22V34H6z', '#e08a1e', 4); },
    () => { F('M-24-24H24V24H-24z', '#2fc5e0', 5); F('M-24 10H24V24H-24z', '#167f9c', 0); F('M-24-24H24V24H-24z', null, 5); etoile(0, -2, 15, 5, 0.45, -Math.PI / 2, '#fff', 0); }
  ];
  function piece(i, x, y, s, r) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); PIECES[i % PIECES.length](); c.restore(); }

  // ============================================================
  //  EMOTES : une chorégraphie (pas), un décor derrière (fond) et devant
  //  pas(t) renvoie l'image du Toy et son mouvement ; x, y en unités du jeu (un Toy fait 135 de haut)
  // ============================================================
  const B = 26; // un temps de musique (138 battements par minute)
  const E = {
    salut: {
      dur: 84, cle: 34,
      pas(t) {
        const s = t < 44, p = (t % 22) / 22, h = s ? Math.sin(p * Math.PI) : 0, q = s ? Math.max(0, 1 - p * 5) : 0;
        return { a: 'taunt', i: s ? 1 : 1 + Math.min(4, Math.floor((t - 44) / 9)), dy: -h * 30, rot: s ? Math.sin(t * 0.28) * 7 * h : 0, sx: 1 + q * 0.12, sy: 1 - q * 0.14 };
      },
      devant(t, d) {
        const s = pop(t, 84), r = Math.sin(t * 0.3) * 0.05;
        c.save(); c.translate(-d * 66, -206); c.scale(s * 0.86, s * 0.86);
        etoile(0, 0, 78, 11, 0.7, r, '#ff3f5f', 5, 0.18); etoile(0, 0, 60, 11, 0.72, r, '#ffd23f', 0, 0.18);
        c.restore();
        mot('WESH !', -d * 66, -206, 33, -0.12, '#fff', s, '#ffb0bd');
      },
      son(t) { if (t === 1 || t === 23) UT.Audio.play('jump'); }
    },
    facile: { // sieste à la plage
      dur: 150, cle: 60,
      pas(t) {
        if (t < 10) return { a: 'jump', i: 3, dy: -Math.sin(t / 10 * Math.PI) * 26 };
        const b = Math.sin(t * 0.07);
        return { a: 'ko', i: 5, dy: 1, sx: 1 - b * 0.012, sy: 1 + b * 0.045 };
      },
      fond(t, d) {
        const s = pop(t, 150), im = image('emote-plage');
        if (im) {
          c.save(); c.scale(s * d, s);
          pose(im, 'emote-plage', 0, -58, 8, 0.6, 0.93, 0.56); pose(im, 'emote-plage', 1, 4, -2, 0.5, 0.5, 0.47, 0.17); pose(im, 'emote-plage', 2, 104, 6, 0.5, 1, 0.24);
          c.restore(); return;
        }
        c.save(); c.scale(s, s);
        F('M-96 3L96 3L108 12L-108 12z', '#ff5a6b', 4);
        for (let i = -2; i < 3; i++) F(`M${i * 38 - 9} 3h18l${i * 2} 9h-20z`, '#fff', 0);
        F('M-96 3L96 3L108 12L-108 12z', null, 4);
        c.translate(-d * 62, 4); c.rotate(-d * 0.12);
        trait('M0 0V-128', '#e8c79a', 5);
        F('M-84-116Q-70-172 0-178Q70-172 84-116Q70-128 56-116Q42-128 28-116Q14-128 0-116Q-14-128-28-116Q-42-128-56-116Q-70-128-84-116z', '#ffd23f', 5);
        F('M-28-116Q-42-128-56-116Q-50-164 0-178Q-26-150-28-116zM28-116Q14-128 0-116Q0-150 0-178Q28-150 28-116zM84-116Q70-128 56-116Q50-164 0-178Q66-172 84-116z', '#ff7a2f', 0);
        F('M-84-116Q-70-172 0-178Q70-172 84-116Q70-128 56-116Q42-128 28-116Q14-128 0-116Q-14-128-28-116Q-42-128-56-116Q-70-128-84-116z', null, 5);
        rond(0, -180, 5, '#fff', 4);
        c.restore();
      },
      devant(t, d) {
        const im = image('emote-plage');
        if (im) { const s = pop(t, 150), b = Math.sin(t * 0.09) * 0.03; c.save(); c.translate(-d * 102, 9); c.scale(s * d * (1 - b), s * (1 + b)); bout(im, 'emote-plage', 3, 0.5, 1, 0.17); c.restore(); } // le crabe dort aussi
        for (let i = 0; i < 3; i++) {
          const k = ((t - 18 - i * 26) % 78) / 78;
          if (t < 18 + i * 26 || k < 0) continue;
          const s = Math.min(1, k * 5) * (k > 0.8 ? (1 - k) * 5 : 1) * pop(t, 150);
          mot(i % 2 ? 'z' : 'Z', d * (34 + k * 52 + Math.sin(k * 9) * 8), -44 - k * 92, 26 + k * 20, 0.2 * d, '#bfe9ff', s);
        }
      },
      son(t) { if (t === 1) UT.Audio.play('land'); if (t % 60 === 40) UT.Audio.play('whiff'); }
    },
    gg: { // deux énormes lettres tombent du ciel
      dur: 108, cle: 46,
      pas(t) {
        if (t < 14) return { a: 'crouch', i: 1, sy: 0.95 };
        const u = t - 14, h = u < 30 ? Math.sin(u / 30 * Math.PI) : 0;
        return h ? { a: 'jump', i: u < 12 ? 1 : 3, dy: -h * 46 } : { a: 'taunt', i: 1 + Math.floor(u / 12) % 6, dy: -Math.abs(Math.sin(u * 0.16)) * 6 };
      },
      fond(t) {
        [[-74, 0, '#ff3f5f', '#b01c3a'], [74, 5, '#2fb8ff', '#1668b0']].forEach(([x, dt, a, b], i) => {
          const k = clamp((t - dt) / 14, 0, 1), y = k < 1 ? -620 * (1 - k * k) : 0, u = t - dt - 14;
          const q = u >= 0 ? Math.exp(-u / 7) * Math.cos(u * 0.55) * 0.3 : -0.12, f = t > 98 ? (108 - t) / 10 : 1;
          c.save(); c.translate(x, 2 + y); c.rotate((i ? 1 : -1) * 0.07); c.scale((1 + q) * f, (1 - q) * f);
          for (let e = 12; e >= 0; e -= 4) { c.save(); c.translate(e * 0.7, -e * 0.4); F('M52-116Q34-136 0-134Q-54-130-54-66Q-54 0 4 0Q40 0 54-16V-74H4V-48H22V-32Q14-27 4-28Q-20-30-20-66Q-20-104 6-106Q22-107 32-94z', e ? b : a, e ? 6 : 5); c.restore(); }
          c.restore();
          if (u >= 0 && u < 24) nuages([-1, 1].flatMap(q => [0, 1, 2].map(j => [x + q * (44 + out(u / 20) * (18 + j * 15)), 2 - j * 5, (13 - j * 2.5) * (1 - u / 24), '#fff', '#c9c0d8'])).filter(b => b[2] > 1), 3.5);
        });
      },
      son(t) { if (t === 14 || t === 19) { UT.Audio.play('hit', 0.35); } if (t === 46) UT.Audio.play('coin'); }
    },
    rire: { // il rigole tellement qu'il finit par terre
      dur: 140, cle: 80,
      pas(t) {
        if (t < 46) { const v = Math.abs(Math.sin(t * 0.42)); return { a: 'taunt', i: 5, dy: -v * 7, rot: -v * 6, sy: 1 - v * 0.05, sx: 1 + v * 0.03 }; }
        if (t < 56) return { a: 'ko', i: t < 51 ? 2 : 3, dy: -Math.sin((t - 46) / 10 * Math.PI) * 18 };
        const u = t - 56;
        return { a: 'ko', i: 5, dx: Math.sin(u * 0.11) * 14, dy: -Math.abs(Math.sin(u * 0.45)) * 7, rot: Math.sin(u * 0.45) * 8 };
      },
      devant(t, d) {
        for (let i = 0; i < 9; i++) {
          const u = t - 6 - i * 13; if (u < 0 || u > 44) continue;
          const k = u / 44, a = -Math.PI / 2 + (i % 2 ? 1 : -1) * (0.35 + rnd(i) * 0.75), r = 70 + out(k) * 80;
          mot('HA', Math.cos(a) * r, -60 + Math.sin(a) * r * 0.95, 30 + rnd(i + 9) * 20, (rnd(i + 3) - 0.5) * 0.7, ['#ffd23f', '#ff6b8a', '#fff', '#5fe3ff'][i % 4], Math.min(1, u / 6) * (k > 0.75 ? (1 - k) * 4 : 1));
        }
        for (let i = 0; i < 8; i++) { // larmes de rire
          const u = (t * 1.2 + i * 9) % 36, s = i % 2 ? 1 : -1, y0 = t < 50 ? -98 : -36;
          c.save(); c.translate(s * (20 + u * 1.7) + d * (t < 50 ? 8 : -30), y0 - u * 1.3 + u * u * 0.075); c.rotate(s * 0.9);
          F('M0-8Q7 1 5 5A5.500 5.500 0 0 1-5 5Q-7 1 0-8z', '#7fdcff', 3); c.restore();
        }
      },
      son(t) { if (t === 4 || t === 62) UT.Audio.play('laugh'); if (t === 54) UT.Audio.play('land'); }
    },
    feu: { // le sol brûle : il court sur place
      dur: 120, cle: 40,
      pas(t) { const h = Math.abs(Math.sin(t * 0.36)); return { a: 'run', i: Math.floor(t / 2.2) % 8, dy: -h * 16, rot: Math.sin(t * 0.18) * 7, flip: Math.floor(t / 30) % 2 ? -1 : 1 }; },
      fond(t, d) {
        const s = pop(t, 120), im = image('emote-feu');
        if (im) { // le grand feu derrière, le seau et l'extincteur sur les côtés
          const f = Math.floor(t / 7) % 2 ? -1 : 1; c.save(); c.scale(s, s);
          pose(im, 'emote-feu', 1, 0, 8, 0.5, 1, 0.46 * f, 0.44 + Math.sin(t * 0.4) * 0.03);
          c.scale(d, 1); pose(im, 'emote-feu', 2, -110, 10, 0.55, 1, 0.21); c.restore(); return;
        }
        for (let i = 0; i < 6; i++) flamme(-82 + i * 33, 6, (78 + rnd(i) * 44 + Math.sin(t * 0.33 + i * 2) * 16) * s, 40 * s, Math.sin(t * 0.25 + i) * 13, '#e8352c', '#ff8a1f', '#ffd23f');
      },
      devant(t, d) {
        const s = pop(t, 120), im = image('emote-feu');
        if (im) { const f = Math.floor(t / 5) % 2 ? 1 : -1; pose(im, 'emote-feu', 0, 0, 13, 0.5, 1, 0.42 * f * s, (0.29 + Math.sin(t * 0.5) * 0.03) * s); pose(im, 'emote-feu', 3, d * 104, 16, 0.4, 1, -0.17 * d * s, 0.17 * s); }
        else for (let i = 0; i < 5; i++) flamme(-68 + i * 34, 10, (32 + rnd(i + 7) * 18 + Math.sin(t * 0.4 + i * 1.7) * 9) * s, 32 * s, Math.sin(t * 0.3 + i * 2) * 7, '#ff5a1f', '#ffc62e');
        const L = [];
        for (let i = 0; i < 5; i++) { const k = ((t + i * 24) % 60) / 60; if (t > k * 60) L.push([Math.sin(i * 2 + k * 4) * 30, -140 - k * 74, 13 * (1 - k * k) * s, '#cfc8dc', '#9a91ad']); }
        nuages(L.filter(b => b[2] > 1), 3.500);
        mot('CHAUD !', 0, -206, 30, Math.sin(t * 0.5) * 0.06, '#ffd23f', s, '#ff7a2f');
      },
      son(t) { if (t % 8 === 1) UT.Audio.play('land'); if (t === 2) UT.Audio.play('proj'); }
    },
    danse: { // boule disco et dalles lumineuses
      dur: B * 8, cle: 60,
      pas(t) {
        const b = Math.floor(t / B) % 8, p = (t % B) / B, q = Math.max(0, 1 - p * 4), s = b % 2 ? 1 : -1, e = out(p * 2.2);
        const o = { a: 'taunt', i: [1, 1, 4, 4, 0, 0, 5, 2][b], dx: s * (-15 + 30 * e), dy: -Math.sin(p * Math.PI) * 13, rot: s * 6 * Math.sin(p * Math.PI), sx: 1 + q * 0.1, sy: 1 - q * 0.13, flip: s };
        if (b === 4) Object.assign(o, { a: 'jump', i: 1, dx: 15 * (1 - p), dy: -Math.sin(p * Math.PI) * 52, rot: 0, sx: Math.cos(p * TAU * 1.5), flip: 1 });
        if (b === 5) Object.assign(o, { a: 'crouch', i: 1, dx: 0, dy: 0, rot: 0 });
        return o;
      },
      fond(t, d) {
        const s = pop(t, B * 8), b = Math.floor(t / B), C = ['#ff3f8f', '#2fc5e0', '#ffd23f', '#7b4fe0', '#46d07a'], im = image('emote-disco');
        if (im) {
          pose(im, 'emote-disco', 1, 0, 3, 0.5, 0.5, (b % 2 ? -0.56 : 0.56) * s, 0.22); // la piste change de couleurs à chaque temps
          c.save(); c.translate(0, -238 - (1 - s) * 120); c.globalAlpha = 0.3;
          for (let i = 0; i < 4; i++) { const a = Math.PI / 2 + Math.sin(t * 0.035 + i * 1.7) * 0.75; c.fillStyle = C[(i + b) % 5]; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - 0.12) * 250, Math.sin(a - 0.12) * 250); c.lineTo(Math.cos(a + 0.12) * 250, Math.sin(a + 0.12) * 250); c.fill(); }
          c.globalAlpha = 1; trait('M0-140V-58', '#8d93a3', 2); pose(im, 'emote-disco', 0, 0, 0, 0.5, 0.635, 0.27, 0.27, Math.sin(t * 0.05) * 0.05); c.restore();
          const p = 1 + 0.1 * Math.max(0, 1 - (t % B) / 9); // l'enceinte bat la mesure
          c.save(); c.scale(d, 1); pose(im, 'emote-disco', 2, -106, 10, 0.5, 1, 0.21 * s * p); pose(im, 'emote-disco', 3, 112, 12, 0.5, 1, 0.27 * s, 0.27 * s, Math.sin(t * 0.09) * 0.05); c.restore();
          return;
        }
        c.save(); c.scale(s, 1);
        for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) {
          const y0 = 1 + r * 9, y1 = y0 + 9, k0 = 0.86 + r * 0.1, k1 = k0 + 0.1, x0 = -105 + i * 42;
          const on = (i * 2 + r + b) % 5; c.beginPath(); c.moveTo(x0 * k0, y0); c.lineTo((x0 + 42) * k0, y0); c.lineTo((x0 + 42) * k1, y1); c.lineTo(x0 * k1, y1); c.closePath(); encre(C[on], 3);
        }
        c.restore();
        // faisceaux en aplat, puis la boule
        c.save(); c.translate(0, -232 - (1 - s) * 120); c.globalAlpha = 0.3;
        for (let i = 0; i < 4; i++) { const a = Math.PI / 2 + Math.sin(t * 0.035 + i * 1.7) * 0.75; c.fillStyle = C[(i + b) % 5]; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - 0.12) * 250, Math.sin(a - 0.12) * 250); c.lineTo(Math.cos(a + 0.12) * 250, Math.sin(a + 0.12) * 250); c.fill(); }
        c.globalAlpha = 1; trait('M0-140V-30', '#c9d3e6', 2); rond(0, 0, 32, '#c9d3ea', 5);
        c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.clip();
        for (let y = -3; y < 4; y++) for (let x = -4; x < 5; x++) { const m = (x * 3 + y * 5 + Math.floor(t / 7) + 80) % 7; if (m < 3) { c.fillStyle = ['#fff', '#8fa3cf', C[(x + y + b + 20) % 5]][m]; c.fillRect(x * 10 - 5 + ((t * 0.35) % 10), y * 10 - 5, 9, 9); } }
        c.restore();
      },
      devant(t) {
        for (let i = 0; i < 6; i++) { const u = t - i * 32; if (u < 0 || u > 60) continue; const k = u / 60, s = i % 2 ? 1 : -1; note(s * (62 + Math.sin(k * 7) * 12), -58 - k * 105, Math.min(1, u / 8) * (k > 0.8 ? (1 - k) * 5 : 1), ['#ff3f8f', '#ffd23f', '#5fe3ff'][i % 3], i % 3 === 1); }
      },
      son(t) { if (t % B === 1) UT.Audio.play('drum', Math.floor(t / B) % 2 === 0); if (t % B === 14) UT.Audio.play('hover'); }
    },
    prout: { // la signature de Yac6
      dur: 118, cle: 46,
      pas(t) {
        if (t < 22) return { a: 'crouch', i: 1, sy: 1 - Math.min(1, t / 20) * 0.1, dx: Math.sin(t * 2.4) * (t / 12) };
        if (t < 36) return { a: 'jump', i: 1, dy: -Math.sin((t - 22) / 14 * Math.PI) * 42, dx: (t - 22) * 1.6 };
        const u = t - 36; // l'air de rien, en regardant ailleurs
        return { a: 'taunt', i: 1 + Math.min(4, Math.floor(u / 14)), dx: 22, flip: Math.floor(u / 26) % 2 ? -1 : 1 };
      },
      fond(t, d) {
        if (t < 20) return;
        const L = [], u = t - 20, s = t > 104 ? (118 - t) / 14 : 1;
        for (let i = 0; i < 10; i++) { const k = clamp((u - i * 2) / 40, 0, 1); if (k > 0) L.push([-d * (18 + out(k) * (34 + rnd(i) * 70)), -34 - out(k) * rnd(i + 20) * 92 - u * 0.18 + 12, (12 + rnd(i + 40) * 17) * Math.min(1, k * 4) * s, '#b6d94c', '#7da32a']); }
        nuages(L, 4);
        c.lineCap = 'round';
        for (let i = 0; i < 3; i++) { const x = -d * (46 + i * 28), y = -112 - (u * 0.7 + i * 14) % 40; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 10, y - 10, x - 10, y - 18, x, y - 28); c.strokeStyle = INK; c.lineWidth = 9 * s; c.stroke(); c.strokeStyle = '#b6d94c'; c.lineWidth = 4 * s; c.stroke(); }
      },
      devant(t, d) {
        if (t >= 22 && t < 64) mot('PROUT !', -d * 62, -150, 40, -d * 0.12, '#d8f56b', pop(t - 22, 42), '#8fb52f');
        if (t >= 62) mot("C'EST PAS MOI", d * 6, -186, 25, 0.03, '#fff', pop(t - 62, 56));
      },
      son(t) { if (t === 20) UT.Audio.play('fart'); if (t === 70) UT.Audio.play('whistle'); }
    },
    match: { // « Et toi, t'as fait quoi dans le match ? », avec la feuille de match
      dur: 176, cle: 128,
      pas(t) {
        const b = t < 34 ? 0 : t < 62 ? 1 : t < 96 ? 2 : 3, u = t - [6, 34, 62, 96][b], h = u > 0 && u < 14 ? Math.sin(u / 14 * Math.PI) : 0, q = u >= 14 && u < 22 ? 1 - (u - 14) / 8 : 0;
        const o = { a: 'taunt', i: [1, 4, 1, 5][b], dx: Math.min(1, t / 60) * 10 - 14, dy: -h * 12, rot: b < 3 ? 7 * h + 3 : Math.sin(t * 0.4) * 3, sx: 1 + q * 0.09, sy: 1 - q * 0.11 };
        if (b === 3 && u > 14) o.dy = -Math.abs(Math.sin(u * 0.4)) * 5; // il se marre
        return o;
      },
      devant(t, d) {
        const s = pop(t, 176), n = t < 34 ? 0 : t < 62 ? 1 : 2, L = [[62, 25], [104, 38], [119, 48]][n], y = -154 - L[1], j = Math.max(0, 1 - (t - [0, 34, 62][n]) / 9) * 0.1;
        c.save(); c.translate(0, -146); c.scale(s * (1 + j), s * (1 + j)); c.translate(0, 146);
        const w = L[0], h = L[1], b = y + h; // la bulle grandit à chaque bout de phrase
        c.beginPath(); c.moveTo(-w + 14, y - h); c.lineTo(w - 6, y - h - 4); c.lineTo(w, b - 8); c.lineTo(d * 30 + 14, b); c.lineTo(d * 14, b + 20); c.lineTo(d * 30 - 14, b); c.lineTo(-w, b - 3); c.closePath(); encre('#fff', 5);
        c.font = '400 25px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
        const mots = ["ET TOI,", "T'AS FAIT QUOI", 'DANS LE MATCH ?'], T = [6, 34, 62], haut = [30, 29, 30];
        for (let i = 0; i <= n; i++) { const k = back((t - T[i]) / 8); if (t < T[i]) continue; c.save(); c.translate(0, y + (i - n / 2) * haut[i]); c.scale(k, k); c.fillStyle = i === 2 ? '#e8243c' : INK; c.fillText(mots[i], 0, 0); c.restore(); }
        c.restore();
        if (t >= 92) { // la feuille de match s'écrase devant l'autre
          const u = t - 92, k = u < 7 ? 1 + (1 - u / 7) * 1.6 : 1 + Math.exp(-(u - 7) / 4) * 0.12;
          c.save(); c.translate(d * 88, -46); c.rotate(d * 0.1); c.scale(k * s, k * s);
          F('M-38-50H38V50H-38z', '#fff4e0', 5); F('M-38-50H38V-28H-38z', '#2f7fd0', 4);
          c.font = '400 14px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('TON MATCH', 0, -38); c.fillStyle = INK; c.font = '400 13px ' + FONT;
          [['BUTS', '0'], ['PASSES', '0'], ['NOTE', '1/10']].forEach(([a, v], i) => { if (u < 10 + i * 9) return; c.textAlign = 'left'; c.fillStyle = INK; c.fillText(a, -31, -13 + i * 22); c.textAlign = 'right'; c.fillStyle = '#e8243c'; c.fillText(v, 31, -13 + i * 22); });
          c.restore();
        }
      },
      son(t) { if (t === 6 || t === 34 || t === 62) UT.Audio.play('drum', t === 62); if (t === 98) UT.Audio.play('hit', 0.3); if (t === 104) UT.Audio.play('whistle'); if (t === 126) UT.Audio.play('laugh'); }
    },
    fioun: { // « Sale fioun ! » crié en face, puis il se retourne et remue
      dur: 134, cle: 48,
      pas(t) {
        if (t < 8) return { a: 'crouch', i: 1, sy: 0.94 };
        if (t < 64) { const u = t < 28 ? t - 8 : t - 28, h = u < 13 ? Math.sin(u / 13 * Math.PI) : 0, q = u >= 13 && u < 20 ? 1 - (u - 13) / 7 : 0; return { a: 'taunt', i: t < 28 ? 1 : 4, dx: Math.min(16, t - 8), dy: -h * (t < 28 ? 12 : 26), rot: 8 * h + 4, sx: 1 + q * 0.1, sy: 1 - q * 0.12 }; }
        if (t < 108) { const u = t - 64, w = Math.sin(u * 0.62); return { a: 'crouch', i: 1, dx: 16 + w * 9, dy: -Math.abs(w) * 4, rot: w * 7, flip: -1 }; }
        return { a: 'taunt', i: 5, dx: 16 - (t - 108) * 0.5, dy: -Math.abs(Math.sin((t - 108) * 0.4)) * 7 };
      },
      devant(t, d) {
        const s = pop(t, 134), k2 = t < 28 ? 0 : back((t - 28) / 9), j = t >= 28 ? Math.exp(-(t - 28) / 7) * Math.sin(t * 2.6) * 7 : 0;
        c.save(); c.translate(j, -212); c.scale(s, s);
        if (k2) { c.save(); c.scale(1.45 * k2, 0.72 * k2); const a = Math.floor(t / 5) * 0.2; etoile(0, 6, 92, 14, 0.74, a, '#e8243c', 5, 0.16); etoile(0, 6, 72, 14, 0.76, a, '#ffd23f', 0, 0.16); c.restore(); }
        if (t >= 8) mot('SALE', 0, k2 ? -20 : 4, 33, -0.05, '#fff', back((t - 8) / 8));
        if (k2) mot('FIOUN !', 0, 19, 45, -0.05 + Math.sin(t * 0.25) * 0.03, '#fff', k2, '#ff5a1f');
        c.restore();
        if (t >= 66 && t < 108) { // petits traits de chaque côté, au rythme
          const w = Math.sin((t - 64) * 0.62), x = d * 18; c.lineCap = 'round';
          for (const q of [-1, 1]) { if (w * q < 0.1) continue; for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(x + q * 30, -36, 24 + i * 13, q > 0 ? -0.6 : Math.PI - 0.6, q > 0 ? 0.6 : Math.PI + 0.6); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); } }
        }
      },
      son(t) { if (t === 9) UT.Audio.play('drum', false); if (t === 29) { UT.Audio.play('drum', true); UT.Audio.play('hit', 0.3); } if (t > 64 && t < 108 && t % 10 === 0) UT.Audio.play('whiff'); if (t === 108) UT.Audio.play('laugh'); }
    },
    dog: { // « Oh le dog ! » : le chiot de Branlyx arrive, puis le grand chien doré, puis toute la meute
      dur: 158, cle: 66,
      pas(t) {
        if (t < 12) return { a: 'jump', i: 1, dx: -Math.min(14, t * 1.2), dy: -Math.sin(t / 12 * Math.PI) * 24 };
        if (t < 46) return { a: 'taunt', i: 1, dx: -14, dy: -Math.abs(Math.sin((t - 12) * 0.2)) * 7, rot: 3 };
        if (t < 60) return { a: 'jump', i: 3, dx: -14 + (t - 46), dy: -Math.sin((t - 46) / 14 * Math.PI) * 48 };
        const b = Math.floor((t - 60) / 16) % 3; return { a: 'taunt', i: [4, 5, 2][b], dy: -Math.abs(Math.sin((t - 60) * 0.2)) * 12, rot: Math.sin(t * 0.2) * 4 };
      },
      fond(t, d) {
        const im = image('emote-dog'); if (!im) return;
        c.save(); c.scale(d, 1);
        if (t >= 104) { const k = (t - 104) / 54; pose(im, 'emote-dog', 1, -190 + k * 380, 10 - Math.abs(Math.sin(t * 0.33)) * 9, 0.5, 1, 0.3 * Math.min(1, k * 7, (1 - k) * 7)); }
        if (t >= 46 && t < 110) { const k = back((t - 46) / 12) * clamp((110 - t) / 8, 0, 1), v = 1 + Math.exp(-(t - 48) / 9) * 0.12 * Math.cos(t * 0.8); pose(im, 'emote-dog', 2, 8, -84 + Math.sin(t * 0.3) * 4, 0.54, 0.5, 0.46 * k * v); }
        c.restore();
      },
      devant(t, d) {
        const im = image('emote-dog');
        if (im && t >= 8 && t < 104) { // le chiot saute dans l'image et s'assoit
          const u = t - 8, y = u < 14 ? -Math.sin(u / 14 * Math.PI) * 46 : -Math.max(0, Math.sin(u * 0.36)) * 5, x = 130 - 48 * out(u / 14), q = clamp((104 - t) / 7, 0, 1);
          pose(im, 'emote-dog', 0, d * x, 6 + y, 0.5, 1, -0.3 * d * q, 0.3 * q);
        }
        if (t >= 10 && t < 48) { const n = Math.min(4, 1 + Math.floor((t - 10) / 7)); mot('O' + 'O'.repeat(n - 1) + 'H', d * -8, -184, 28 + n * 4, Math.sin(t * 0.9) * 0.03, '#fff', pop(t - 10, 40), '#5fe3ff'); }
        if (t >= 48) mot('LE DOG !', 0, -206, 46, Math.sin(t * 0.22) * 0.05, '#ffd23f', pop(t - 48, 110), '#ff8a1f');
      },
      son(t) { if (t === 1) UT.Audio.play('jump'); if (t === 20 || t === 30) UT.Audio.play('bark'); if (t === 48) { UT.Audio.play('bark', 1); UT.Audio.play('drum', true); } if (t === 108 || t === 118 || t === 129) UT.Audio.play('bark'); if (t === 112) UT.Audio.play('gallop'); }
    },
    toupie: { // breakdance sur un carton
      dur: 150, cle: 66,
      pas(t) {
        if (t < 20) return { a: 'dash', i: 1 + Math.floor(t / 7) % 3, dy: -Math.sin(t / 20 * Math.PI) * 24, rot: t * 4 };
        if (t < 128) { const u = t - 20, v = 0.12 + 0.3 * Math.min(1, u / 40) - 0.2 * clamp((u - 84) / 24, 0, 1); return { a: 'jump', i: 3, rot: 180 + Math.sin(u * 0.13) * 9, dy: -2, sx: Math.cos(u * v) }; }
        return { a: 'taunt', i: 2, dy: -Math.max(0, 1 - (t - 128) / 9) * 20, sy: 1 };
      },
      fond(t, d) {
        const s = pop(t, 150), im = image('emote-breakdance');
        if (im) {
          const p = 1 + 0.1 * Math.max(0, 1 - (t % B) / 9), n = 'emote-breakdance';
          c.save(); c.scale(s * d, s); pose(im, n, 1, 0, 6, 0.5, 0.5, 0.42, 0.2); pose(im, n, 0, -104, 6, 0.5, 1, 0.2 * p); pose(im, n, 2, 104, 12, 0.5, 1, 0.16); c.restore();
          if (t > 26 && t < 130) { const v = Math.min(1, (t - 26) / 14, (130 - t) / 8); pose(im, n, 3, Math.sin(t * 0.3) * 4, 4, 0.47, 1, (Math.floor(t / 4) % 2 ? -0.4 : 0.4) * v, 0.46 * v); } // la tornade derrière lui
          return;
        }
        c.save(); c.scale(s, s);
        F('M-92 2H92L108 13H-108z', '#d59a5b', 4); F('M-104 10H104L108 13H-108z', '#a56c35', 0); F('M-6 2L-8 13M-92 2H92L108 13H-108z', null, 3);
        c.save(); c.translate(-d * 98, 0); // le gros poste
        F('M-34-48H34V2H-34z', '#ff4d5e', 5); F('M-34-10H34V2H-34z', '#b9243c', 0); F('M-34-48H34V2H-34zM-20-48V-60H20V-48', null, 5);
        const b = 1 + 0.16 * Math.max(0, 1 - (t % B) / 9);
        for (const x of [-18, 18]) { rond(x, -20, 13 * b, '#2b2340', 4); rond(x, -20, 5 * b, '#ffd23f', 0); }
        F('M-8-43H8V-35H-8z', '#8ff0ff', 3); c.restore(); c.restore();
      },
      devant(t, d) {
        if (t > 30 && t < 126) { // traits de vitesse
          c.lineCap = 'round';
          for (let i = 0; i < 4; i++) { const a = t * 0.45 + i * 1.6; c.beginPath(); c.ellipse(0, -30 - i * 26, 48 + i * 5, 11, 0, a, a + 1.3); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); }
        }
        for (let i = 0; i < 4; i++) { const u = t - 10 - i * 30; if (u < 0 || u > 50) continue; const k = u / 50; note(-d * (96 + Math.sin(k * 6) * 14), -76 - k * 80, Math.min(1, u / 7) * (k > 0.8 ? (1 - k) * 5 : 1), i % 2 ? '#5fe3ff' : '#ffd23f', i % 2); }
      },
      son(t) { if (t % B === 1) UT.Audio.play('drum', Math.floor(t / B) % 2 === 0); if (t > 20 && t < 126 && t % 13 === 0) UT.Audio.play('whiff'); }
    },
    moonwalk: { // il glisse à reculons sous un projecteur
      dur: 168, cle: 44,
      pas(t) {
        const L = 72, r = t < L ? 0 : 1, u = r ? t - L : t;
        if (t >= L * 2) { const v = t - L * 2; return { a: 'taunt', i: 4, dx: 0, dy: -Math.max(0, 1 - v / 8) * 14, rot: -5 }; }
        const k = u / L, e = k * k * (3 - 2 * k), dx = r ? -44 + 44 * e : -44 * e;
        return { a: 'walk', i: 7 - Math.floor(u / 6) % 8, dx, rot: r ? -3 : 5, flip: r ? -1 : 1 };
      },
      fond(t, d) {
        const s = pop(t, 168), x = d * (this.pas(t).dx || 0);
        c.save(); c.translate(x, 0);
        c.globalAlpha = 0.34; c.fillStyle = '#fff3b0'; c.beginPath(); c.moveTo(-20, -330); c.lineTo(20, -330); c.lineTo(82 * s, 6); c.lineTo(-82 * s, 6); c.fill();
        c.globalAlpha = 1; ovale(0, 7, 86 * s, 11 * s, '#ffe680', 4); ovale(0, 6, 62 * s, 6 * s, '#fff7d0', 0); c.restore();
      },
      devant(t, d) {
        const x = d * (this.pas(t).dx || 0);
        for (let i = 0; i < 5; i++) { const u = (t + i * 17) % 34, k = u / 34; if (t < 6 || t > 158) continue; etoile(x + (rnd(i + Math.floor((t + i * 17) / 34) * 7) - 0.5) * 150, -10 - rnd(i * 3 + 1) * 150, 14 * Math.sin(k * Math.PI), 4, 0.32, 0, i % 2 ? '#fff' : '#ffd23f', 3); }
        if (t > 144) mot('HOU !', d * 46, -164, 36, d * 0.1, '#fff', pop(t - 144, 24), '#ffd23f');
      },
      son(t) { if (t % B === 1) UT.Audio.play('drum', Math.floor(t / B) % 2 === 0); if (t === 146) UT.Audio.play('whistle'); }
    },
    fumi: { // ambiance de virage
      dur: 160, cle: 74,
      pas(t) { const p = (t % 20) / 20, q = Math.max(0, 1 - p * 5); return { a: p < 0.12 ? 'crouch' : 'taunt', i: p < 0.12 ? 1 : [1, 4, 5, 2][Math.floor(t / 40) % 4], dy: -Math.sin(p * Math.PI) * 30, rot: Math.sin(t * 0.16) * 6, sx: 1 + q * 0.1, sy: 1 - q * 0.12 }; },
      fond(t) {
        const im = image('emote-virage');
        if (im) { // un fumigène de chaque côté, la fumée grossit
          const g = (0.2 + out(t / 60) * 0.25) * pop(t, 160), q = Math.sin(t * 0.13) * 0.012;
          pose(im, 'emote-virage', 0, -126, 8, 0.045, 1, g + q, g - q, -0.1); pose(im, 'emote-virage', 1, 126, 8, 0.045, 1, -(g - q), g + q, 0.1); return;
        }
        const L = [], f = t > 146 ? (160 - t) / 14 : 1;
        for (const s of [-1, 1]) for (let i = 0; i < 15; i++) {
          const u = t - 6 - i * 8 + (s > 0 ? 3 : 0); if (u < 0) continue;
          const k = clamp(u / 90, 0, 1);
          L.push([s * (84 - out(k) * 50 * (0.3 + rnd(i))) + Math.sin(u * 0.06 + i) * 10, -46 - out(k) * (120 + rnd(i + 5) * 60), (9 + out(k) * 26) * f, s < 0 ? '#4db8f0' : '#ffffff', s < 0 ? '#1f7fc4' : '#c3d3e8']);
        }
        nuages(L, 4);
      },
      devant(t, d) {
        const s = pop(t, 160), im = image('emote-virage');
        if (im) { // l'écharpe au-dessus de la tête, le tambour qui saute à chaque coup
          const p = Math.max(0, 1 - (t % 20) / 8), y = -206 + Math.sin(t * 0.31) * 5;
          pose(im, 'emote-virage', 3, d * 74, 16, 0.5, 1, 0.19 * s * (1 + p * 0.08), 0.19 * s * (1 - p * 0.08));
          pose(im, 'emote-virage', 2, 0, y, 0.5, 0.29, 0.47 * s, 0.47 * s, Math.sin(t * 0.2) * 0.05);
          mot('ALLEZ LES TOYS', 0, y, 22, Math.sin(t * 0.2) * 0.05, '#fff', s); return;
        }
        for (const q of [-1, 1]) {
          c.save(); c.translate(q * 84, 4); c.rotate(q * 0.12); c.scale(s, s);
          F('M-7-40H7V0H-7z', '#ff4d5e', 4); F('M1-40H7V0H1z', '#b9243c', 0); F('M-7-40H7V0H-7zM-7-26H7', null, 4);
          etoile(0, -46, 19 + Math.sin(t * 1.1) * 5, 8, 0.45, t * 0.4, '#ffd23f', 4); etoile(0, -46, 9, 6, 0.5, -t * 0.3, '#fff', 0); c.restore();
        }
        const y = -204 + Math.sin(t * 0.31) * 5, w = Math.sin(t * 0.2) * 5; // l'écharpe
        c.save(); c.translate(0, y); c.scale(s, s);
        F(`M-98 ${(-16 + w).toFixed(0)}Q0 ${(-16 - w).toFixed(0)} 98 ${(-16 + w).toFixed(0)}V${(16 + w).toFixed(0)}Q0 ${(16 - w).toFixed(0)}-98 ${(16 + w).toFixed(0)}z`, '#2f9fe8', 5);
        for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#fff' : '#ffd23f'; c.fillRect(q * 98 - (q > 0 ? 9 + 0 : 0) , -14 + w + i * 7, 9, 6); }
        c.font = '400 23px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('ALLEZ LES TOYS', 0, 1 - w * 0.4); c.restore();
      },
      son(t) { if (t === 2) UT.Audio.play('cheer'); if (t % 20 === 1) UT.Audio.play('drum', true); }
    }
  };

  // ============================================================
  //  PODIUMS : fond (derrière le Toy) puis devant. (0, 0) = ses pieds, il fait 150 de haut
  // ============================================================
  function cube(x, y, s, l, a, b) { boite(x, y, s, s, a, 4); c.fillStyle = b; c.fillRect(x + 2, y + s * 0.72, s - 4, s * 0.28 - 2); c.lineWidth = 3; c.strokeStyle = '#fff'; c.strokeRect(x + 6, y + 6, s - 12, s - 12); c.font = '400 ' + s * 0.6 + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(l, x + s / 2, y + s * 0.54); }
  const PO = {
    classique: { // coffre à jouets
      image: 'podium-classique', pied: [0.5, 0.135], ech: 0.3, bas: 124, // pied : où le Toy pose les pieds ; bas : hauteur sous ses pieds
      fond(t) {
        cube(-164, 18, 44, 'T', '#ff4d5e', '#b9243c'); cube(-154, -22, 40, 'O', '#2fb8ff', '#1668b0');
        c.save(); c.translate(148, 38); c.rotate(Math.sin(t * 0.03) * 0.25); rond(0, 0, 25, '#fff', 4);
        for (let i = 0; i < 3; i++) { c.fillStyle = ['#ff4d5e', '#ffd23f', '#2fb8ff'][i]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 23, i * TAU / 3, i * TAU / 3 + TAU / 6); c.fill(); } rond(0, 0, 5, '#fff', 3); c.restore();
        F('M-118 6L-102-14H102L118 6z', '#efb873', 5); F('M-52 6L-46-14M10 6L9-14M66 6L58-14', null, 2.500);
        F('M-118 6H118V64H-118z', '#cf8a48', 5); F('M-118 44H118V64H-118z', '#a86530', 0); F('M-118 26H118M-118 45H118', null, 2.500); F('M-118 6H118V64H-118z', null, 5);
        for (const x of [-118, 96]) F(`M${x} 6h22v58h-22z`, '#ffc62e', 4);
        for (const x of [-107, 107]) for (const y of [16, 54]) rond(x, y, 3.500, '#a86a10', 2);
        F('M-30 12H30V48L0 60L-30 48z', '#ff4d5e', 4); etoile(0, 33, 17, 5, 0.46, -Math.PI / 2, '#ffd23f', 3.500);
      }
    },
    or: { // salle du trône
      image: 'podium-or', pied: [0.505, 0.69], ech: 0.36, bas: 72,
      fond(t) {
        F('M-74 4V-150Q-74-186-46-178Q-24-216 0-216Q24-216 46-178Q74-186 74-150V4z', '#ffc62e', 5);
        F('M46-178Q74-186 74-150V4H52V-150z', '#d98a1c', 0); F('M-74 4V-150Q-74-186-46-178Q-24-216 0-216Q24-216 46-178Q74-186 74-150V4z', null, 5);
        F('M-54 4V-142Q-54-164-36-160Q-18-190 0-190Q18-190 36-160Q54-164 54-142V4z', '#d92846', 4); F('M22 4V-172Q30-166 36-160Q54-164 54-142V4z', '#a1183a', 0);
        for (const [x, y] of [[-34, -132], [34, -132], [0, -158], [-34, -92], [34, -92], [-34, -52], [34, -52]]) rond(x, y, 4, '#ffc62e', 2.500);
        for (const s of [-1, 1]) { rond(s * 74, -168, 11, '#ff4d5e', 4); F(`M${s * 60} 4V-62h${s * 32}v66z`, '#ffc62e', 5); rond(s * 78, -66, 15, '#ffe07a', 4); }
        c.save(); c.translate(0, -209 + Math.sin(t * 0.05) * 2); F('M-32 0L-38-30L-17-15L0-40L17-15L38-30L32 0z', '#ffd84a', 5); F('M-32 0L-33-7H33L32 0z', '#d98a1c', 3); rond(0, -42, 5, '#ff4d5e', 3); rond(-39, -32, 4, '#2fb8ff', 3); rond(39, -32, 4, '#2fb8ff', 3); c.restore();
        for (const [w, y, h] of [[96, -6, 22], [116, 16, 24], [136, 40, 26]]) { boite(-w, y, w * 2, h, '#ffc62e', 5); c.fillStyle = '#d98a1c'; c.fillRect(-w + 2, y + h * 0.55, w * 2 - 4, h * 0.45 - 2); }
        F('M-40-6H40L58 66H-58z', '#d92846', 4); F('M-33-6L-48 66M33-6L48 66', null, 0); c.strokeStyle = '#ffd84a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-33, -4); c.lineTo(-49, 64); c.moveTo(33, -4); c.lineTo(49, 64); c.stroke(); F('M-44 14H44M-51 39H51', null, 3);
        for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const r = i < 4 ? 0 : i < 6 ? 1 : 2, n = i - [0, 4, 6][r]; ovale(s * (118 + n * 15 + r * 8), 62 - r * 11, 11, 7, '#ffd84a', 3.500); }
        for (let i = 0; i < 4; i++) { const k = ((t + i * 31) % 90) / 90; if (k < 0.3) etoile([-128, 134, -60, 64][i], [44, 38, -178, -120][i], 13 * Math.sin(k / 0.3 * Math.PI), 4, 0.28, 0, '#fff', 2.500); }
      }
    },
    neon: { // salle d'arcade
      image: 'podium-neon', pied: [0.5, 0.8], ech: 0.345, bas: 62,
      sous(t) { // les dalles s'allument à tour de rôle
        const Y = [708, 730, 757, 790, 828], b = Math.floor(t / 24), gx = (k, y) => { const q = (y - 708) / 120, a = 320 - q * 148, z = 703 + q * 149; return (a + (z - a) * k / 6 - 512) * 0.345; }, gy = y => (y - 779.4) * 0.345;
        c.fillStyle = 'rgba(255,255,255,0.5)';
        for (let l = 0; l < 4; l++) for (let k = 0; k < 6; k++) if ((k * 2 + l * 3 + b) % 5 === 0) { c.beginPath(); c.moveTo(gx(k, Y[l]), gy(Y[l])); c.lineTo(gx(k + 1, Y[l]), gy(Y[l])); c.lineTo(gx(k + 1, Y[l + 1]), gy(Y[l + 1])); c.lineTo(gx(k, Y[l + 1]), gy(Y[l + 1])); c.fill(); }
      },
      fond(t) {
        const b = Math.floor(t / 24), C = ['#ff2bd6', '#2fe0ff', '#ffe14d', '#7b4fff'];
        [[-1, '#ff3f8f', '#a81c66'], [1, '#2fb8ff', '#1668b0']].forEach(([s, a, e], q) => {
          c.save(); c.translate(s * 118, 20);
          F('M-36 0V-150L-28-176H28L36-150V0z', a, 5); F('M16 0V-176H28L36-150V0z', e, 0); F('M-36 0V-150L-28-176H28L36-150V0z', null, 5);
          boite(-29, -172, 58, 22, '#ffe14d', 4); c.font = '400 14px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText(q ? 'COMBO' : 'TOY', 0, -160);
          boite(-27, -140, 54, 46, '#160b2e', 4);
          const m = ['00100100', '00111100', '01011010', '11111111', '10111101', '10100101', (b + q) % 2 ? '01000010' : '00100100'];
          c.fillStyle = C[(b + q) % 4]; m.forEach((l, y) => { for (let x = 0; x < 8; x++) if (l[x] === '1') c.fillRect(-20 + x * 5, -135 + y * 5 + ((b + q) % 2) * 2, 5, 5); });
          F('M-38-84H38L32-66H-32z', '#2b2340', 4); trait('M-14-78V-92', '#c9d3e6', 3); rond(-14, -95, 6, '#ff4d5e', 3); rond(8, -76, 4, '#ffe14d', 2.500); rond(20, -76, 4, '#46d07a', 2.500);
          F('M-9-40H9V-22H-9z', '#160b2e', 3); c.restore();
        });
        for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const y0 = -14 + r * 12, k0 = 0.88 + r * 0.06, k1 = k0 + 0.06, x0 = -120 + i * 40; c.beginPath(); c.moveTo(x0 * k0, y0); c.lineTo((x0 + 40) * k0, y0); c.lineTo((x0 + 40) * k1, y0 + 12); c.lineTo(x0 * k1, y0 + 12); c.closePath(); encre((i + r * 2 + b) % 3 ? '#3a1f66' : C[(i + b) % 4], 3); }
        F('M-120 10H120L112 64H-112z', '#2b1550', 5); F('M-115 46H115L112 64H-112z', '#190a33', 0); F('M-120 10H120L112 64H-112z', null, 5);
        for (let i = 0; i < 12; i++) rond(-104 + i * 19, 20, 4.500, (i + b) % 2 ? '#ffe14d' : '#ff2bd6', 2.500);
        mot('WINNER', 0, 45, 27, 0, b % 2 ? '#fff' : '#ffe14d', 1, '#ff2bd6');
      }
    },
    cosmos: { // petite planète
      image: 'podium-cosmos', pied: [0.503, 0.219], ech: 0.38, bas: 156, duo: 40,
      sol(x) { return 152 - Math.sqrt(Math.max(0, 152 * 152 - x * x)); },
      fusee(t, dv) {
        const a = t * 0.018; if ((Math.sin(a) > 0) !== dv) return;
        const x = Math.cos(a) * 150, y = -96 + Math.sin(a) * 36, s = 0.8 + Math.sin(a) * 0.22;
        c.save(); c.translate(x, y); c.rotate(Math.atan2(Math.cos(a) * 36, -Math.sin(a) * 150)); c.scale(s, s);
        flamme(0, 0, 0.1, 0.1, 0, '#ff8a1f', '#ffd23f'); c.save(); c.translate(-24, 0); c.rotate(-Math.PI / 2); flamme(0, 0, 30 + Math.sin(t * 0.8) * 8, 17, 0, '#ff5a1f', '#ffd23f'); c.restore();
        F('M-16-12L-30-24L-26-8zM-16 12L-30 24L-26 8z', '#ff4d5e', 4); F('M-26-12H10Q32-8 40 0Q32 8 10 12H-26z', '#fff', 4); F('M-26 3H34Q26 9 10 12H-26z', '#c3cfe6', 0); F('M18-11Q32-8 40 0Q32 8 18 11z', '#ff4d5e', 4); rond(2, 0, 6, '#2fc5e0', 3.500); c.restore();
      },
      fond(t) {
        for (let i = 0; i < 14; i++) { const s = 0.6 + 0.4 * Math.sin(t * 0.06 + i * 2); etoile(-190 + rnd(i) * 380, -205 + rnd(i + 30) * 200, (6 + rnd(i + 60) * 9) * s, 4, 0.3, 0, i % 3 ? '#fff' : '#ffd23f', 0); }
        c.save(); c.translate(-128, -150); rond(0, 0, 23, '#ffb347', 4); c.fillStyle = '#e07a2a'; c.beginPath(); c.arc(0, 0, 21, 0.3, 2.5); c.fill(); c.restore();
        this.fusee(t, false);
        c.save(); c.translate(0, 70); c.rotate(-0.1); c.beginPath(); c.ellipse(0, 0, 196, 30, 0, Math.PI, TAU); c.strokeStyle = INK; c.lineWidth = 22; c.stroke(); c.strokeStyle = '#ffb3e6'; c.lineWidth = 13; c.stroke(); c.restore();
        rond(0, 150, 152, '#8a5cf0', 5);
        c.save(); c.beginPath(); c.arc(0, 150, 149, 0, TAU); c.clip(); c.fillStyle = '#6538c4'; c.beginPath(); c.arc(-34, 118, 168, 0, TAU); c.rect(-300, -50, 600, 500); c.fill('evenodd');
        for (const [x, y, r] of [[-74, 38, 18], [50, 26, 12], [96, 56, 16], [-20, 60, 10]]) { ovale(x, y, r, r * 0.6, '#5a2fb4', 3.500); c.fillStyle = '#7a4ae0'; c.beginPath(); c.ellipse(x + 1, y + r * 0.18, r * 0.72, r * 0.34, 0, 0, TAU); c.fill(); } c.restore();
        c.save(); c.translate(84, 22); c.rotate(0.55); trait('M0 0V-54', '#e6ecf7', 3); const w = Math.sin(t * 0.12) * 4; F(`M2-54L38 ${(-48 + w).toFixed(0)}L2-30z`, '#ff4d5e', 4); c.restore();
      },
      devant(t) {
        c.save(); c.translate(0, 70); c.rotate(-0.1); c.beginPath(); c.ellipse(0, 0, 196, 30, 0, 0, Math.PI); c.strokeStyle = INK; c.lineWidth = 22; c.stroke(); c.strokeStyle = '#ffd0f0'; c.lineWidth = 13; c.stroke(); c.strokeStyle = '#f08fd0'; c.lineWidth = 4; c.stroke(); c.restore();
        this.fusee(t, true);
      }
    },
    port: { // un pointu du Vieux-Port
      image: 'podium-port', pied: [0.49, 0.472], ech: 0.345, bas: 84,
      bouge(t) { return { y: Math.sin(t * 0.045) * 5, r: Math.sin(t * 0.034) * 0.025 }; },
      vague(t, y, a, b, v) { c.beginPath(); c.moveTo(-420, 160); for (let x = -420; x <= 420; x += 14) c.lineTo(x, y - Math.abs(Math.sin((x + t * v) * 0.042)) * 11); c.lineTo(420, 160); c.closePath(); encre(a, 5); c.beginPath(); c.moveTo(-420, 160); for (let x = -420; x <= 420; x += 14) c.lineTo(x, y + 11 - Math.abs(Math.sin((x + t * v) * 0.042)) * 8); c.lineTo(420, 160); c.fillStyle = b; c.fill(); },
      fond(t) {
        rond(112, -140, 34, '#ffd23f', 5);
        for (let i = 0; i < 2; i++) { const x = ((t * 0.35 + i * 210) % 460) - 230, y = -168 + i * 36, w = Math.sin(t * 0.14 + i) * 9; c.beginPath(); c.moveTo(x - 22, y - w); c.quadraticCurveTo(x - 9, y - 8, x, y); c.quadraticCurveTo(x + 9, y - 8, x + 22, y - w); c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = 'round'; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); }
        this.vague(t, 30, '#2f8fd0', '#1f6fae', 0.5);
        const m = this.bouge(t); c.save(); c.translate(0, m.y); c.rotate(m.r);
        trait('M-88-10V-206', '#c98545', 7); F('M-82-200L-22-46Q-56-34-82-46z', '#fff4dc', 5); F('M-82-84L-38-88L-22-46Q-56-34-82-46z', '#ff7a4d', 0); F('M-82-200L-22-46Q-56-34-82-46z', null, 5);
        const w = Math.sin(t * 0.13) * 4; F(`M-88-206L-122 ${(-198 + w).toFixed(0)}L-88-186z`, '#2f9fe8', 4);
        F('M-146-30Q0-10 150-42L130-14H-130z', '#8a5227', 5); c.restore();
      },
      devant(t) {
        const m = this.bouge(t); c.save(); c.translate(0, m.y); c.rotate(m.r);
        F('M-152-30Q0-2 158-46Q146 40 100 72H-104Q-142 44-152-30z', '#f7f1e2', 5); F('M-148-8Q0 20 153-22Q146 6 138 24Q0 50-138 22Q-145 8-148-8z', '#2f7fd0', 0); F('M-138 22Q0 50 138 24Q124 58 100 72H-104Q-128 56-138 22z', '#d9cfb8', 0);
        F('M-152-30Q0-2 158-46Q146 40 100 72H-104Q-142 44-152-30zM-148-8Q0 20 153-22M-138 22Q0 50 138 24', null, 4);
        trait('M-152-30Q0-2 158-46', '#ff7a4d', 7);
        c.font = 'italic 400 21px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('LE TOY-MARSEILLE', 0, 23);
        c.save(); c.translate(-112, 14); rond(0, 0, 19, '#ff4d5e', 4); for (let i = 0; i < 4; i++) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 17, i * TAU / 4, i * TAU / 4 + 0.7); c.fill(); } rond(0, 0, 8, '#2f7fd0', 4); c.restore();
        c.restore(); this.vague(t + 40, 56, '#4db8f0', '#2f9fe0', -0.7);
      }
    },
    boite: { // le Toy dans sa boîte de collection
      image: 'podium-boite', pied: [0.503, 0.835], ech: 0.52, bas: 58,
      dessus(t, o) {
        c.save(); c.beginPath(); c.rect(-108, -156, 216, 166); c.clip(); c.fillStyle = 'rgba(255,255,255,0.2)'; // reflets du plastique
        c.beginPath(); c.moveTo(-108, -60); c.lineTo(-24, -156); c.lineTo(12, -156); c.lineTo(-108, -16); c.fill(); c.beginPath(); c.moveTo(-108, -2); c.lineTo(24, -156); c.lineTo(34, -156); c.lineTo(-108, 10); c.fill(); c.restore();
        const n = (o && o.nom || 'TOY').toUpperCase(); mot(n, -36, 34, Math.min(23, 270 / n.length), 0, '#fff', 1);
      },
      fond(t) {
        F('M-34-206Q-34-232 0-232Q34-232 34-206L120-206V62H-120V-206z', '#ff4d5e', 5); F('M96-206H120V62H96z', '#b9243c', 0); F('M-34-206Q-34-232 0-232Q34-232 34-206L120-206V62H-120V-206z', null, 5); ovale(0, -217, 15, 6, '#2a1140', 4);
        c.save(); c.beginPath(); c.rect(-100, -164, 200, 170); c.clip(); c.fillStyle = '#2fb8ff'; c.fillRect(-100, -164, 200, 170);
        for (let i = 0; i < 16; i += 2) { const a = i / 16 * TAU + t * 0.003, b = a + TAU / 16; c.fillStyle = '#7fdcff'; c.beginPath(); c.moveTo(0, -78); c.lineTo(Math.cos(a) * 240, -78 + Math.sin(a) * 240); c.lineTo(Math.cos(b) * 240, -78 + Math.sin(b) * 240); c.fill(); }
        etoile(0, -78, 92, 14, 0.78, 0.1, '#ffd23f', 5); F('M-110-8H110V8H-110z', '#1668b0', 4); c.restore();
      },
      devant(t, o) {
        c.save(); c.beginPath(); c.rect(-100, -164, 200, 170); c.clip(); c.globalAlpha = 0.2; c.fillStyle = '#fff'; // reflets du plastique, en aplat
        c.beginPath(); c.moveTo(-100, -70); c.lineTo(-20, -164); c.lineTo(16, -164); c.lineTo(-100, -26); c.fill(); c.beginPath(); c.moveTo(-100, -12); c.lineTo(28, -164); c.lineTo(38, -164); c.lineTo(-100, 1); c.fill(); c.restore();
        F('M-100-164H100V6H-100z', null, 5);
        mot('ULTIMATE TOY', 0, -184, 26, 0, '#ffd23f', 1, '#ff8a1f');
        F('M-110 14H72V54H-110z', '#fff', 4); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK;
        const n = (o && o.nom || 'TOY').toUpperCase(); c.font = '400 ' + Math.min(25, 260 / n.length) + 'px ' + FONT; c.fillText(n, -19, 29); c.fillStyle = '#b9243c'; c.font = '400 11px ' + FONT; c.fillText('ÉDITION COLLECTOR', -19, 46);
        c.fillStyle = INK; for (let i = 0; i < 9; i++) c.fillRect(80 + i * 3.500, 18, rnd(i) > 0.5 ? 2.300 : 1.200, 32);
        c.save(); c.translate(92, -146); c.rotate(0.18 + Math.sin(t * 0.05) * 0.05); etoile(0, 0, 36, 12, 0.8, 0, '#46d07a', 4); c.font = '400 14px ' + FONT; c.fillStyle = '#fff'; c.lineWidth = 4; c.strokeStyle = INK; c.strokeText('NEUF', 0, -6); c.fillText('NEUF', 0, -6); c.font = '400 11px ' + FONT; c.strokeText('0 rayure', 0, 9); c.fillText('0 rayure', 0, 9); c.restore();
      }
    }
  };

  // ============================================================
  //  EFFETS KO : (0, 0) = le bord où l'adversaire sort, (ux, uy) = direction vers l'arène
  // ============================================================
  const DK = 74;
  const KO = {
    classique: {
      mot: 'BOUM !', col: '#ffd23f', omb: '#ff5a1f',
      d(t, ux, uy, an) {
        if (t < 24) { c.save(); c.rotate(an); c.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { const a = (i - 3.5) * 0.24, l = 1000 * out(t / 9), w = 26 * (1 - t / 24); c.save(); c.rotate(a); c.beginPath(); c.moveTo(240, -w); c.lineTo(l, 0); c.lineTo(240, w); c.fill(); c.restore(); } c.restore(); }
        const im = image('ko-classique');
        if (im) { // éclat, explosion, fumée, fin : chaque image grossit et laisse la place à la suivante
          c.translate(ux * 110, uy * 110);
          const v = (i, a, b, g) => vue(im, 'ko-classique', i, t, a, b, g, 0.5, 0.516, i ? 4 : 0, i === 3 ? 12 : 4);
          v(3, 50, DK, 1.95 + (t - 50) * 0.012); v(2, 29, 55, 1.8 + out((t - 29) / 26) * 0.25); v(1, 6, 34, 1.15 + back((t - 6) / 10) * 0.75 + t * 0.003); v(0, 0, 11, 2.6 * out(t / 7));
          return;
        }
        const L = [], g = back(t / 13) * (t > 34 ? Math.max(0, 1 - (t - 34) / 16) : 1), j = Math.floor(t / 4) * 0.35;
        for (let i = 0; i < 16; i++) { const u = t - 12 - i * 0.6; if (u < 0) continue; const k = u / 58, a = an + (rnd(i) - 0.5) * 2.7, r = 90 + out(k * 1.5) * (110 + rnd(i + 8) * 210); L.push([Math.cos(a) * r, Math.sin(a) * r - k * 60, (56 + rnd(i + 4) * 50) * Math.min(1, u / 7) * Math.max(0, 1 - k * k), i % 4 ? '#efe6f5' : '#ffb347', i % 4 ? '#b6a8c6' : '#e8632c']); }
        nuages(L.filter(b => b[2] > 2), 7);
        if (g > 0.02) { etoile(0, 0, 380 * g, 13, 0.62, j, '#e8352c', 9, 0.22); etoile(0, 0, 290 * g, 12, 0.62, -j, '#ff8a1f', 0, 0.2); etoile(0, 0, 200 * g, 11, 0.62, j, '#ffd23f', 0, 0.2); etoile(0, 0, 105 * g, 9, 0.6, -j, '#fff', 0, 0.15); }
      }
    },
    eclair: {
      mot: 'KRAK !', col: '#fff', omb: '#5fd0ff',
      d(t, ux, uy, an) {
        const im = image('ko-eclair');
        if (im) { // le nuage arrive, la foudre tombe, gros éclat, puis la fumée
          const n = 'ko-eclair', s = 1.65, y = 150, f = Math.floor(t / 4) % 2;
          c.translate(ux * 210, uy * 190);
          c.save(); c.translate(0, y); vue(im, n, 3, t, 46, DK, 1.75 + (t - 46) * 0.008, 0.49, 0.84, 5, 12); vue(im, n, 2, t, 18, 50, 1.2 + back((t - 18) / 9) * 0.8, 0.5, 0.74, 2, 8);
          if (t >= 11 && t < 32 && t % 9 !== 7) { c.scale(f ? -1 : 1, 1); vue(im, n, 1, t, 11, 32, s, 0.486, 0.933, 0, 5); } c.restore();
          c.save(); c.translate(f * 5, y - s * 372); vue(im, n, 0, t, 0, 44, 1.45 * back(t / 9), 0.5, 0.42, 3, 9); c.restore();
          return;
        }
        const L = []; for (let i = 0; i < 9; i++) L.push([(rnd(i) - 0.5) * 260, (rnd(i + 5) - 0.5) * 260, (60 + rnd(i + 2) * 40) * Math.min(1, t / 6) * Math.max(0, 1 - Math.max(0, t - 44) / 22), '#6f7fae', '#46527e']);
        c.save(); c.rotate(an);
        for (let b = 0; b < 3; b++) { // trois gros éclairs de BD, l'un après l'autre
          const u = t - b * 6; if (u < 0 || u > 44 || (u > 14 && u % 10 < 3)) continue;
          const g = out(u / 5), k = [1, 0.7, 0.74][b], m = u > 34 ? 1 - (u - 34) / 10 : 1;
          c.save(); c.rotate([0.04, -0.5, 0.52][b]); c.scale(k * g, k * m * (Math.floor(u / 5) % 2 ? -1 : 1));
          F('M0-96L450-128L372-34L800-78L706 6L1120 34L560 132L640 48L240 104L318 6L0 62z', '#2fb8ff', 12);
          F('M0-52L370-88L300-6L690-44L612 28L960 36L600 92L690 26L300 66L376-18L0 26z', '#e6fbff', 0); c.restore();
        }
        c.restore(); nuages(L.filter(b => b[2] > 2), 8);
      }
    },
    violet: {
      mot: 'HA HA HA', col: '#f3d6ff', omb: '#c07bff', petit: 1, my: -290,
      d(t, ux, uy) {
        const im = image('ko-violet');
        if (im) { // une flamme, puis le crâne qui rigole : il ouvre et ferme la bouche
          const n = 'ko-violet', q = 60 + out(t / 24) * 170, k = Math.floor((t - 13) / 6) % 2;
          c.translate(ux * q, uy * q + Math.sin(t * 0.5) * 6);
          vue(im, n, 0, t, 0, 9, 1.4 + t * 0.12, 0.5, 0.66, 0, 3);
          if (t >= 7 && t < 62) { c.rotate(Math.sin(t * 0.52) * 0.06); if (t < 13 || k) vue(im, n, 1, t, 7, 62, 2.1 * back((t - 6) / 9), 0.5, 0.589, 3, 5); else vue(im, n, 2, t, 13, 62, 1.85, 0.513, 0.502, 0, 5); }
          vue(im, n, 3, t, 57, DK, 1.9 + (t - 57) * 0.035, 0.49, 0.502, 4, 10);
          return;
        }
        const g = Math.max(0.01, back(t / 16) * (t > 58 ? 1 - (t - 58) / 16 : 1)), av = 40 + out(t / 22) * 190;
        c.save(); c.translate(ux * av, uy * av + 60); c.scale(g, g);
        const V = ['#5b17a8', '#8f34ee', '#c98bff'];
        for (let i = 0; i < 7; i++) flamme(-165 + i * 55, 120, 330 + Math.sin(i / 6 * Math.PI) * 190 + Math.sin(t * 0.33 + i * 2.1) * 42, 128, Math.sin(t * 0.24 + i) * 34, V[0], V[1]);
        F('M-150 130Q-215 20-120-70Q0-150 120-70Q215 20 150 130Q0 200-150 130z', V[1], 0); flamme(0, 150, 400 + Math.sin(t * 0.3) * 24, 240, Math.sin(t * 0.2) * 20, V[1], V[2]);
        const m = Math.abs(Math.sin(t * 0.36)) * 34; // la mâchoire claque
        c.save(); c.translate(0, m); F('M-62 66H62L52 122Q0 142-52 122z', '#e9dff5', 8); F('M-36 68V96M-12 68V100M12 68V100M36 68V96', null, 5); c.restore();
        F('M-112-10Q-116-120 0-122Q116-120 112-10Q110 34 74 44V74H-74V44Q-110 34-112-10z', '#fff', 9); F('M60-104Q116-84 112-10Q110 34 74 44V74H40V40Q86 0 60-104z', '#d5c6ea', 0); F('M-112-10Q-116-120 0-122Q116-120 112-10Q110 34 74 44V74H-74V44Q-110 34-112-10zM-40 46V74M-13 48V74M13 48V74M40 46V74', null, 7);
        F('M-84-28L-22-10Q-20 26-52 26Q-86 22-84-28zM84-28L22-10Q20 26 52 26Q86 22 84-28zM0 20L-11 40H11z', INK, 0); rond(-50, 4, 10, '#ff5ae0', 0); rond(50, 4, 10, '#ff5ae0', 0); c.restore();
        for (let i = 0; i < 9; i++) { const u = t - i * 3; if (u < 4 || u > 52) continue; const a = rnd(i) * TAU, r = 230 + out(u / 40) * 260, k = 1 - u / 52; flamme(ux * av + Math.cos(a) * r, uy * av + Math.sin(a) * r - u * 2, 86 * k, 48 * k, 0, V[1], V[2]); }
      }
    },
    confettis: {
      mot: 'PAF !', col: '#fff', omb: '#ffd23f',
      d(t, ux, uy, an) {
        const C = ['#ff4d6d', '#ffd23f', '#2fc5e0', '#46d07a', '#a56bff'];
        for (let i = 0; i < 46; i++) { const u = t - 7 - rnd(i) * 5; if (u < 0) continue; const a = an + (rnd(i + 3) - 0.5) * 1.9, r = out(u / 34) * (240 + rnd(i + 11) * 760), k = u / 66, s = 13 + rnd(i + 20) * 14; if (k > 1) continue; c.save(); c.translate(Math.cos(a) * r + Math.sin(u * 0.2 + i) * 16, Math.sin(a) * r + u * u * 0.075); c.rotate(u * 0.13 * (i % 2 ? 1 : -1) + i); c.scale(1, Math.cos(u * 0.25 + i) * 0.8 + 0.001); const f = k > 0.8 ? (1 - k) * 5 : 1; if (i % 5 === 0) etoile(0, 0, s * 1.3 * f, 5, 0.46, 0, C[i % 5], 5); else if (i % 5 === 1) rond(0, 0, s * 0.7 * f, C[i % 5], 5); else boite(-s * f, -s * 0.5 * f, s * 2 * f, s * f, C[i % 5], 5); c.restore(); }
        const im = image('ko-confettis');
        if (im) { // la boîte tremble, s'ouvre, et le gant part vers l'arène
          const n = 'ko-confettis';
          c.translate(ux * 160, uy * 160 + 190); if (ux < -0.2) c.scale(-1, 1);
          vue(im, n, 3, t, 40, DK, 1.95, 0.47, 0.906, 4, 12); vue(im, n, 2, t, 14, 44, 1.95 * (1 + Math.exp(-(t - 14) / 4) * 0.16), 0.489, 0.906, 0, 5); vue(im, n, 1, t, 8, 15, 1.95, 0.47, 0.909, 0, 2);
          c.rotate(Math.sin(t * 1.9) * 0.07); vue(im, n, 0, t, 0, 9, 1.95 * back(t / 6), 0.487, 0.909, 0, 0);
          return;
        }
        const e = t < 12 ? out(t / 12) * 1.12 : t < 50 ? 1 + Math.exp(-(t - 12) / 8) * 0.12 * Math.cos((t - 12) * 0.8) : Math.max(0, 1 - (t - 50) / 16), s = pop(t, DK), L = 520 * e;
        c.save(); c.rotate(an); c.scale(Math.cos(an) < -0.01 ? 1 : 1, Math.cos(an) < -0.01 ? -1 : 1); c.scale(s, s);
        c.beginPath(); c.moveTo(50, 0); for (let i = 1; i < 16; i++) c.lineTo(50 + L * i / 16, (i % 2 ? -1 : 1) * 44); c.lineTo(50 + L, 0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 26; c.stroke(); c.strokeStyle = '#c9d3e6'; c.lineWidth = 12; c.stroke();
        c.save(); c.translate(50 + L, 0); F('M-30-44H14V44H-30z', '#fff', 9); F('M10-66Q60-106 124-82Q180-60 176 0Q174 66 116 76Q50 84 10 60z', '#ff4d5e', 9); F('M10 22Q90 50 176 6Q172 66 116 76Q50 84 10 60z', '#b9243c', 0); F('M10-66Q60-106 124-82Q180-60 176 0Q174 66 116 76Q50 84 10 60zM30-20Q40-104 104-60Q120-34 84-24z', null, 9); c.restore();
        F('M-90-92H56V92H-90z', '#2fb8ff', 9); F('M-90 40H56V92H-90z', '#1668b0', 0); F('M-90-92H56V92H-90z', null, 9); etoile(-17, 0, 48, 5, 0.46, 0, '#ffd23f', 7); F('M56-92L104-176L122-164L74-84z', '#ff8a1f', 9); c.restore();
      }
    },
    trounoir: {
      mot: 'SLURP !', my: -250, col: '#e2c9ff', omb: '#9b5bff',
      d(t, ux, uy) {
        const x = ux * 190, y = uy * 190, f = t > 56 ? Math.max(0, 1 - (t - 56) / 6) : 1, s = Math.max(0.01, back(t / 14) * f * (1 + Math.max(0, t - 50) * 0.03));
        c.save(); c.translate(x, y);
        for (let i = 0; i < 18; i++) { const u = t - 2 - i * 2.1, k = u / 30; if (k < 0 || k > 1) continue; const a = rnd(i) * TAU + k * k * 5, r = (1 - k * k) * (480 + rnd(i + 5) * 260); piece(i, Math.cos(a) * r, Math.sin(a) * r, 1.5 * (1 - k * 0.75) * Math.min(1, u / 5), a * 2); }
        const im = image('ko-trounoir');
        if (im) { // il s'ouvre, avale tout en tournant, se referme, et il reste une étincelle
          const n = 'ko-trounoir', z = t > 50 ? Math.max(0, 1 - (t - 50) / 11) : 1;
          vue(im, n, 0, t, 0, 12, 1 + 1.6 * back(t / 9), 0.5, 0.505, 0, 4);
          vue(im, n, 3, t, 58, DK, 2 + out((t - 58) / 8) * 2.6, 0.5, 0.5, 2, 9);
          c.rotate(t * 0.11); vue(im, n, 1, t, 7, 30, 1 + back((t - 7) / 10) * 1.05, 0.5, 0.505, 3, 6); vue(im, n, 2, t, 23, 62, 2.1 * z, 0.5, 0.505, 6, 0);
          c.restore(); return;
        }
        c.save(); c.scale(s, s); const R = -t * 0.13;
        for (const [q, r, col, lw] of [[0, 300, '#4a1a96', 9], [0.55, 240, '#8a3df0', 0], [1.05, 190, '#d39bff', 0]]) { c.beginPath(); for (let i = 0; i < 5; i++) { const a = R + q + i * TAU / 5; c.moveTo(Math.cos(a) * 90, Math.sin(a) * 90); c.quadraticCurveTo(Math.cos(a + 0.35) * r, Math.sin(a + 0.35) * r, Math.cos(a + 1.05) * r, Math.sin(a + 1.05) * r); c.quadraticCurveTo(Math.cos(a + 1) * r * 0.62, Math.sin(a + 1) * r * 0.62, Math.cos(a + 1.1) * 90, Math.sin(a + 1.1) * 90); c.closePath(); } encre(col, lw); }
        rond(0, 0, 138, '#d39bff', 9); rond(0, 0, 118, '#08040f', 6); c.restore();
        if (t > 58) { const k = (t - 58) / 16; etoile(0, 0, 330 * out(k * 1.6) * (1 - k * k), 8, 0.3, t * 0.06, '#fff', 8); }
        c.restore();
      }
    },
    pieces: {
      mot: 'CASSÉ !', col: '#fff', omb: '#ffb347',
      d(t, ux, uy, an) {
        const im = image('ko-pieces');
        if (im) { // l'éclat, puis les pièces qui volent et retombent
          const n = 'ko-pieces', f = Math.max(0, t - 24);
          c.translate(ux * 150, uy * 150 + f * f * 0.05);
          vue(im, n, 3, t, 48, DK, 2.35 + (t - 48) * 0.012, 0.49, 0.51, 5, 12); vue(im, n, 2, t, 26, 52, 2.1 + (t - 26) * 0.012, 0.5, 0.497, 5, 5); vue(im, n, 1, t, 6, 30, 1 + back((t - 6) / 11) * 1.05, 0.5, 0.51, 2, 5); vue(im, n, 0, t, 0, 12, 2.4 * out(t / 6), 0.503, 0.516, 0, 5);
          return;
        }
        const g = back(t / 9) * Math.max(0, 1 - Math.max(0, t - 12) / 14); if (g > 0.02) { etoile(0, 0, 330 * g, 12, 0.55, 0.2, '#ff8a1f', 9, 0.2); etoile(0, 0, 210 * g, 11, 0.55, 0.4, '#fff', 0, 0.2); }
        for (let i = 0; i < 26; i++) { const a = an + (rnd(i) - 0.5) * 1.8, r = 60 + out(t / 38) * (180 + rnd(i + 6) * 780), k = t / DK; piece(i, Math.cos(a) * r, Math.sin(a) * r - out(t / 30) * 80 + t * t * 0.1, (1.1 + rnd(i + 12) * 1.1) * Math.min(1, t / 5) * (k > 0.8 ? Math.max(0, (1 - k) * 5) : 1), t * 0.11 * (i % 2 ? 1 : -1) * (0.5 + rnd(i + 3)) + i); }
      }
    },
    sardine: { // celle qui a bouché le port de Marseille
      mot: 'PLOUF !', my: 200, col: '#fff', omb: '#7fdcff',
      d(t, ux, uy, an) {
        const im = image('ko-sardine');
        if (im) { // elle sort de l'eau, saute par-dessus l'arène, et les petites suivent
          const n = 'ko-sardine', s = ux < -0.2 ? -1 : 1, p = clamp((t - 18) / 46, 0, 1);
          c.translate(ux * 230, uy * 200 + 190); c.scale(s, 1);
          vue(im, n, 3, t, 21, DK, 1.75 + out((t - 21) / 8) * 0.25, 0.5, 0.8, 3, 12); vue(im, n, 0, t, 0, 13, 1.9 * back(t / 8), 0.5, 0.8, 0, 4); vue(im, n, 1, t, 9, 23, 1.95, 0.48, 0.8, 3, 3);
          if (t >= 19) { c.save(); c.translate(p * 620, -170 - 1500 * p * (1 - p) + p * 260); c.rotate(Math.atan2(-1500 * (1 - 2 * p) + 260, 620) + 0.3); vue(im, n, 2, t, 19, DK, 1.75, 0.5, 0.5, 3, 8); c.restore(); }
          return;
        }
        const f = Math.max(0, 1 - Math.max(0, t - 36) / 26), L = [];
        for (let i = 0; i < 22; i++) { const a = an + (rnd(i) - 0.5) * 2.4, r = out(t / 26) * (120 + rnd(i + 6) * 520), s = (22 + rnd(i + 2) * 40) * f * Math.min(1, t / 4); if (s > 3) L.push([Math.cos(a) * r, Math.sin(a) * r - out(t / 20) * 130 + t * t * 0.14, s, i % 3 ? '#4db8f0' : '#e6f8ff', i % 3 ? '#1f7fc4' : '#9fd6f2']); }
        for (let i = 0; i < 8; i++) L.push([(rnd(i) - 0.5) * 380, (rnd(i + 4) - 0.5) * 380, 95 * Math.min(1, t / 6) * f, '#4db8f0', '#1f7fc4']);
        const p = clamp((t - 3) / 58, 0, 1), sx = ux > 0.2 ? 1 : ux < -0.2 ? -1 : 1, x1 = ux * 620 + sx * 160, y1 = uy * 620 - 430, x2 = ux * 180 + sx * 640, y2 = uy * 120 + 330;
        const px = 2 * p * (1 - p) * x1 + p * p * x2, py = 2 * p * (1 - p) * y1 + p * p * y2, vx = 2 * (1 - p) * x1 + 2 * p * (x2 - x1), vy = 2 * (1 - p) * y1 + 2 * p * (y2 - y1);
        c.save(); c.translate(px, py); c.rotate(Math.atan2(vy, vx)); c.scale(1.35 * pop(t, DK), 1.35 * pop(t, DK) * (vx < 0 ? -1 : 1)); const q = Math.sin(t * 0.5) * 0.25;
        c.save(); c.translate(-176, 0); c.scale(1, 1 + q); F('M10 0L-84-70Q-56 0-84 70z', '#2f6fa8', 7); c.restore();
        F('M-20-56Q20-104 66-92L52-54z', '#2f6fa8', 7); F('M-196 0Q-110-74 40-64Q160-52 202 2Q160 58 40 62Q-110 70-196 0z', '#dfeaf4', 8); F('M-196 0Q-110-74 40-64Q160-52 202 2Q60-14-196 0z', '#3f86c0', 0); F('M-196 0Q-110-74 40-64Q160-52 202 2Q160 58 40 62Q-110 70-196 0z', null, 8);
        for (let i = 0; i < 5; i++) rond(-110 + i * 38, -14 + Math.abs(i - 2) * 2, 7, '#1f4f80', 0); F('M96-52Q72 0 96 52', null, 6); F('M20 22Q-6 58 32 60Q50 44 46 24z', '#8fb4d4', 6);
        rond(142, -16, 17, '#fff', 6); rond(147, -14, 7, INK, 0); F('M200 6Q176 24 152 22', null, 6); c.restore();
        nuages(L.filter(b => b[2] > 3), 7);
      }
    },
    tampon: {
      get mot() { return image('ko-tampon') ? 'ÉLIMINÉ !' : ''; }, mx: 330, my: 205, col: '#fff', omb: '#e8243c', petit: 1,
      d(t, ux, uy) {
        const im = image('ko-tampon');
        if (im) { // il tombe, il s'écrase, il remonte : la marque reste
          const n = 'ko-tampon', q = 1 + Math.exp(-Math.max(0, t - 8) / 4) * 0.12;
          c.translate(ux * 330, uy * 300);
          vue(im, n, 3, t, 33, DK, 2.05, 0.5, 0.776, 4, 12); vue(im, n, 2, t, 21, 38, 2.05, 0.5, 0.776, 3, 5); vue(im, n, 1, t, 8, 24, 2.05 * q, 0.497, 0.733, 0, 4);
          if (t < 9) { c.translate(0, 110 - (1 - t / 8) * 950); vue(im, n, 0, t, 0, 9, 2.05, 0.49, 0.776, 0, 0); }
          return;
        }
        c.save(); c.translate(ux * 400, uy * 330); c.rotate(-0.17);
        const h = t - 9, f = t > DK - 12 ? (DK - t) / 12 : 1;
        if (h >= 0) {
          const q = 1 + Math.exp(-h / 4) * 0.18; c.save(); c.scale(q, q); c.globalAlpha = clamp(f, 0, 1);
          for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + rnd(i), r = out(h / 7) * (60 + rnd(i + 4) * 90); ovale(Math.cos(a) * (290 + r), Math.sin(a) * (105 + r * 0.8), 9 + rnd(i) * 16, 8 + rnd(i + 1) * 11, '#e8243c', 6); }
          c.beginPath(); c.rect(-300, -92, 600, 184); encre('#fff4e0', 10); c.strokeStyle = '#e8243c'; c.lineWidth = 13; c.strokeRect(-280, -73, 560, 146); c.lineWidth = 4; c.strokeRect(-264, -57, 528, 114);
          c.font = '400 112px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#e8243c'; c.fillText('ÉLIMINÉ', 0, 8);
          c.fillStyle = '#fff4e0'; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(-250 + rnd(i) * 500, -50 + rnd(i + 40) * 100, 2 + rnd(i + 9) * 4, 0, TAU); c.fill(); } c.restore();
        }
        if (t < 34) { // le tampon s'abat puis remonte
          const k = t < 9 ? 1 - t / 9 : out((t - 15) / 18), z = 1 + k * 0.5; c.save(); c.translate(0, -k * 900); c.scale(z, z); c.globalAlpha = 1;
          F('M-36-250Q-62-330 0-336Q62-330 36-250L48-130H-48z', '#c98545', 10); F('M10-334Q62-330 36-250L48-130H16z', '#9a5c2a', 0); F('M-36-250Q-62-330 0-336Q62-330 36-250L48-130H-48z', null, 10);
          F('M-310-130H310V-60H-310z', '#8a4c20', 10); F('M-300-60H300V-26H-300z', '#e8243c', 10); c.restore();
        }
        c.restore();
      }
    }
  };

  // ============================================================
  //  Utilisation
  // ============================================================
  const emo = id => E[id] || E.salut, pod = id => PO[id] || PO.classique, kof = id => KO[id] || KO.classique;
  function pas(id, t) { const o = emo(id).pas(t); if (o.sx !== undefined && Math.abs(o.sx) < 0.08) o.sx = 0.08; return o; }
  function avec(ctx, fn) { const old = c; c = ctx; ctx.save(); try { fn(); } finally { ctx.restore(); c = old; } }

  // petites scènes animées des menus
  const NOM = id => UT.CHARS[id].name;
  function toyEmote(ctx, o, id, t) {
    const m = pas(id, t), S = UT.Sprites;
    avec(ctx, () => emo(id).fond && emo(id).fond(t, 1));
    S.draw(ctx, o.char, S.get(o.char, m.a, m.i), { x: m.dx || 0, y: m.dy || 0, facing: m.flip || 1, rot: m.rot, sqx: m.sx, sqy: m.sy, skin: o.skin });
    avec(ctx, () => emo(id).devant && emo(id).devant(t, 1));
  }
  const basPodium = id => { const p = pod(id); return p.image && image(p.image) ? p.bas : 66; };
  function toyPodium(ctx, o, id, t, pics) {
    const p = pod(id), b = p.bouge ? p.bouge(t) : { y: 0, r: 0 }, im = p.image && image(p.image), ec = im && p.duo || 56;
    avec(ctx, () => {
      if (!im) return p.fond(t, o);
      c.translate(0, b.y); c.rotate(b.r); bout(im, p.image, 0, p.pied[0], p.pied[1], p.ech);
      if (p.sous) p.sous(t);
      c.fillStyle = 'rgba(18,13,26,0.32)'; // ombre sous chaque Toy
      pics.forEach((pc, i) => { if (!pc) return; c.beginPath(); c.ellipse(pics.length > 1 ? (i ? ec : -ec) : 0, 1, p.duo ? 38 : 46, 7, 0, 0, TAU); c.fill(); });
    });
    pics.forEach((pc, i) => {
      if (!pc) return;
      const x = pics.length > 1 ? (i ? ec : -ec) : 0;
      ctx.save(); ctx.translate(0, b.y); ctx.rotate(b.r); ctx.translate(x, (p.sol && !im ? p.sol(x) : 0) + (pics.length > 1 ? 4 : 0));
      const q = Math.sin(t * 0.05 + i) * 0.008; ctx.scale(1 - q, 1 + q);
      UT.Assets.drawToyPic(ctx, pc, 0, 1, pics.length > 1 ? 136 : 150, i ? -1 : 1, pics.length > 1 ? 118 : id === 'boite' ? 196 : 210); ctx.restore();
    });
    avec(ctx, () => { const f = im ? p.dessus : p.devant; if (f) f.call(p, t, o); });
  }
  function dessineKO(ctx, id, t, dx, dy) {
    const n = Math.hypot(dx, dy) || 1, ux = -dx / n, uy = -dy / n, k = kof(id);
    avec(ctx, () => {
      c.save(); k.d(t, ux, uy, Math.atan2(uy, ux)); c.restore(); // le mot reste droit, même quand le dessin est retourné
      if (k.mot && t > 6) { const s = k.petit ? 92 : 138, cote = Math.abs(ux) > 0.4, plus = image('ko-' + id) && !k.mx ? 90 : 0; mot(k.mot, ux * (k.mx || 410 + plus) - (cote ? 0 : 330) + Math.sin(t * 1.7) * Math.max(0, 14 - t) * 0.8, cote ? uy * 330 + (k.my || -150) : uy * (330 + plus) - 60, s, -0.11, k.col, pop(t - 6, DK - 8), k.omb); }
    });
  }

  UT.Cosmo = {
    DK, dur: id => emo(id).dur, pas,
    // en combat : décor derrière / devant le Toy qui fait son emote
    fond(ctx, f) { const e = emo(f.emote.id); if (e.fond) avec(ctx, () => { c.translate(f.x, f.y); e.fond(f.stateT, f.facing); }); },
    devant(ctx, f) { const e = emo(f.emote.id); if (e.devant) avec(ctx, () => { c.translate(f.x, f.y); e.devant(f.stateT, f.facing); }); },
    son(id, t) { const e = emo(id); if (e.son) e.son(t); },
    ko: dessineKO, podium: toyPodium, bas: basPodium,

    // aperçu d'un cosmétique dans un canvas. o : { cos: 'emotes'|'podiums'|'koEffects', id, char, skin, grand, pose }
    apercu(o) {
      const cv = o.cv, w = cv.clientWidth;
      if (w && !o.grand && !o.cale) { const b = cv.closest('button'), l = b && b.querySelector('.sh-b'); if (l && l.offsetHeight) { cv.style.height = Math.max(30, b.clientHeight - l.offsetHeight) + 'px'; o.cale = true; } } // au-dessus de la bande de texte
      const h = cv.clientHeight;
      if (!w || !h) return;
      // vignettes : une image sur deux ; sur téléphone, seule celle qu'on regarde bouge
      o.n = (o.n || 0) + 1;
      const S = UT.Sprites, dpr = Math.min(o.grand ? 2 : 1.5, window.devicePixelRatio || 1), W = Math.round(w * dpr), H = Math.round(h * dpr);
      if (!o.grand) {
        const b = o.tuile || (o.tuile = cv.closest('button')), actif = b && (b.classList.contains('sel') || b.classList.contains('focus') || b.matches(':hover'));
        if (o.fait && (o.n & 1)) return;
        if (o.fait && !actif && UT.Screen && UT.Screen.mobile) return;
        const r = cv.getBoundingClientRect(); if (o.fait && (r.bottom < 0 || r.top > innerHeight)) return;
        if (UT.Screen && UT.Screen.mobile && !actif) o.t = undefined;
      }
      const toy = (o.cos === 'podiums') ? this.pic(o) : null;
      if (o.cos !== 'podiums' && !(S.ready && S.chars[o.char])) return;
      if (attend(o.cos === 'emotes' ? DECOR[o.id] : (o.cos === 'podiums' ? 'podium-' : 'ko-') + o.id)) return;
      o.debut = o.debut || performance.now();
      const t = Math.floor((performance.now() - o.debut) * 0.06), fixe = !o.grand && UT.Screen && UT.Screen.mobile && !(o.tuile && (o.tuile.classList.contains('sel') || o.tuile.classList.contains('focus')));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const ctx = cv.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.globalAlpha = 1;
      if (o.cos === 'emotes') {
        const e = emo(o.id), T = e.dur + (o.grand ? 26 : 0), q = fixe ? e.cle : (t + (o.grand ? 0 : e.cle)) % T, s = Math.min(H / (o.grand ? 300 : 272), W / 262);
        ctx.setTransform(s, 0, 0, s, W / 2, H - (o.grand ? 44 : 24) * s);
        if (q < e.dur) {
          toyEmote(ctx, o, o.id, q);
          if (o.grand && t < e.dur && q !== o.q) { for (let i = Math.max(q - 3, o.q === undefined ? 0 : o.q + 1); i <= q; i++) e.son && e.son(i); }
        } else { const ic = S.idleCycle(o.char, t); S.drawBlend(ctx, o.char, S.get(o.char, 'idle', ic.a), S.get(o.char, 'idle', ic.b), ic.k, { x: 0, y: 0, facing: 1, skin: o.skin }); }
        o.q = q; o.fait = true;
      } else if (o.cos === 'podiums') {
        const s = Math.min(H / (o.grand ? 328 : 326), W / (o.grand ? 300 : 330));
        ctx.setTransform(s, 0, 0, s, W / 2, H - basPodium(o.id) * s);
        toyPodium(ctx, { nom: NOM(o.char) }, o.id, t, [toy]);
        o.fait = !!toy;
      } else if (o.grand) { // il frappe, l'autre s'envole et sort de l'écran
        const T = 34 + DK + 34, q = t % T, s = W / 760, L = W / s, y = (H / s) * 0.86, autre = o.char === 'elsaho' ? 'nasta' : 'elsaho', cy = y * 0.52, me = q < 9 ? ['heavy', Math.min(2, q / 3 | 0)] : q < 26 ? ['heavy', 2] : ['taunt', 1 + Math.floor((q - 26) / 12) % 6];
        ctx.setTransform(s, 0, 0, s, 0, 0);
        const g = 1.25;
        S.draw(ctx, o.char, S.get(o.char, me[0], me[1]), { x: 92, y, facing: 1, scale: g, skin: o.skin });
        if (q < 34) { const k = clamp((q - 5) / 27, 0, 1); S.draw(ctx, autre, S.get(autre, q < 5 ? 'idle' : 'ko', q < 5 ? 0 : 2), { x: 200 + k * (L - 180), y: y - k * (y - cy - 60), facing: -1, rot: k * 500, scale: g, skin: autre + '_base' }); }
        else if (q < 34 + DK) { ctx.save(); ctx.translate(L - 8, cy); ctx.scale(0.72, 0.72); dessineKO(ctx, o.id, q - 34, 1, 0); ctx.restore(); if (q === 34 && t < T && o.q !== q) UT.Audio.play('ko'); }
        o.q = q; o.fait = true;
      } else {
        const q = fixe ? 24 : 6 + (t + 18) % (DK + 14), s = Math.min(W / 880, H / 700);
        ctx.setTransform(s, 0, 0, s, W / 2 - 385 * s, H * 0.56);
        if (q < DK) dessineKO(ctx, o.id, q, -1, 0);
        o.fait = true;
      }
    },
    // illustration du Toy sur son podium (elle se prépare en fond : on garde la précédente en attendant)
    pic(o) {
      const n = o.pose === 'auto' ? Math.floor((performance.now() - (o.t0 || (o.t0 = performance.now()))) / 6000) % 4 : o.pose || 0;
      const skin = o.skin || UT.Save.skinFor(o.char).id;
      return (o.vu = (o.grand ? UT.Assets.posePic(o.char, skin, n) : UT.Assets.toyPic(o.char, skin, true)) || o.vu);
    }
  };
})();
