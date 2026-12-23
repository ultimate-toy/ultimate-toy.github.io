// ============================================================
//  ULTIMATE TOY - Lettrage du logo
//  alphabet taillé dans le style du logo (facettes, reflets, contour nuit), une couleur par lettre.
//  UT.Lettres.titre(element)  : remplace le texte d'un titre de menu par ce lettrage (le texte reste lisible par le code et les lecteurs d'écran)
//  UT.Lettres.lettre(c, pal)  : une lettre prête à dessiner (utilisé par les noms des Toy Mouv)
//  Une lettre inconnue de l'alphabet ? le titre garde simplement sa police normale.
// ============================================================
(function () {
  const NUIT = '#04002a';
  // chaque lettre : [largeur, anneaux (contour puis trous), penchant du bord gauche haut/bas, départs des reflets secondaires]
  const O = [[18, 0, 64, 0, 82, 18, 82, 82, 64, 100, 18, 100, 0, 82, 0, 18], [37, 27, 46, 27, 52, 33, 52, 67, 46, 73, 37, 73, 31, 67, 31, 33]];
  const G = {
    A: [90, [[29, 0, 62, 0, 90, 100, 58, 100, 54, 81, 35, 81, 31, 100, 0, 100], [45, 27, 50, 58, 40, 58]], 27, 0],
    B: [78, [[0, 0, 62, 0, 76, 14, 76, 38, 66, 49, 78, 61, 78, 86, 64, 100, 0, 100], [30, 24, 44, 24, 48, 28, 48, 35, 44, 39, 30, 39], [30, 60, 45, 60, 49, 64, 49, 72, 45, 76, 30, 76]]],
    C: [74, [[17, 0, 77, 0, 70, 27, 37, 27, 31, 33, 31, 67, 37, 73, 74, 73, 68, 100, 17, 100, 0, 83, 0, 17]]],
    D: [80, [[0, 0, 60, 0, 80, 20, 80, 80, 60, 100, 0, 100], [31, 26, 43, 26, 49, 32, 49, 68, 43, 74, 31, 74]]],
    E: [70, [[0, 0, 74, 0, 67, 25, 31, 25, 31, 38, 63, 38, 57, 61, 31, 61, 31, 75, 71, 75, 65, 100, 0, 100]]],
    F: [68, [[0, 0, 74, 0, 67, 26, 31, 26, 31, 41, 62, 41, 56, 65, 31, 65, 31, 100, 0, 100]]],
    G: [78, [[17, 0, 78, 0, 71, 27, 37, 27, 31, 33, 31, 67, 37, 73, 48, 73, 48, 63, 38, 63, 43, 42, 78, 42, 78, 100, 17, 100, 0, 83, 0, 17]]],
    H: [82, [[0, 0, 31, 0, 31, 37, 51, 37, 51, 0, 82, 0, 82, 100, 51, 100, 51, 63, 31, 63, 31, 100, 0, 100]], 0, 0, [51]],
    I: [31, [[0, 0, 31, 0, 31, 100, 0, 100]]],
    J: [64, [[33, 0, 64, 0, 64, 82, 46, 100, 0, 100, 6, 73, 27, 73, 33, 67]], 33, 33],
    K: [84, [[0, 0, 31, 0, 31, 33, 49, 0, 85, 0, 57, 47, 87, 100, 51, 100, 31, 63, 31, 100, 0, 100]], 0, 0, [50]],
    L: [66, [[0, 0, 31, 0, 31, 73, 71, 73, 64, 100, 0, 100]]],
    M: [106, [[0, 0, 33, 0, 53, 43, 73, 0, 106, 0, 106, 100, 76, 100, 76, 53, 61, 85, 45, 85, 30, 53, 30, 100, 0, 100]], 0, 0, [74]],
    N: [86, [[0, 0, 31, 0, 56, 50, 56, 0, 86, 0, 86, 100, 57, 100, 30, 47, 30, 100, 0, 100]], 0, 0, [56]],
    O: [82, O], 0: [82, O],
    P: [78, [[0, 0, 62, 0, 78, 16, 78, 50, 62, 67, 31, 67, 31, 100, 0, 100], [31, 25, 43, 25, 48, 30, 48, 38, 43, 43, 31, 43]]],
    Q: [84, [[18, 0, 64, 0, 82, 18, 82, 78, 92, 100, 18, 100, 0, 82, 0, 18], O[1]]],
    R: [80, [[0, 0, 62, 0, 78, 16, 78, 48, 67, 60, 83, 100, 50, 100, 38, 67, 31, 67, 31, 100, 0, 100], [31, 25, 43, 25, 48, 30, 48, 38, 43, 43, 31, 43]]],
    S: [76, [[17, 0, 77, 0, 70, 25, 37, 25, 31, 30, 31, 34, 36, 38, 62, 38, 76, 52, 76, 83, 59, 100, -4, 100, 3, 75, 40, 75, 46, 70, 46, 66, 41, 62, 14, 62, 0, 48, 0, 17]]],
    T: [80, [[-2, 0, 84, 0, 75, 28, 56, 28, 56, 100, 25, 100, 25, 28, -9, 28]]],
    U: [82, [[0, 0, 31, 0, 31, 67, 37, 73, 45, 73, 51, 67, 51, 0, 82, 0, 82, 82, 64, 100, 18, 100, 0, 82]], 0, 0, [51]],
    V: [88, [[-2, 0, 32, 0, 45, 60, 57, 0, 91, 0, 61, 100, 28, 100]], -2, 28, [57]],
    W: [122, [[-2, 0, 30, 0, 37, 55, 50, 16, 73, 16, 86, 55, 93, 0, 125, 0, 107, 100, 78, 100, 61.5, 53, 45, 100, 16, 100]], -2, 16, [93]],
    X: [88, [[-2, 0, 34, 0, 44, 25, 55, 0, 91, 0, 63, 49, 91, 100, 55, 100, 44, 73, 33, 100, -3, 100, 25, 49]], -2, 46, [55]],
    Y: [86, [[-4, 0, 32, 0, 44, 33, 58, 0, 93, 0, 60, 60, 60, 100, 29, 100, 29, 60]], -4, 46, [58]],
    Z: [78, [[1, 0, 78, 0, 78, 25, 41, 73, 79, 73, 72, 100, 0, 100, 0, 75, 37, 27, -6, 27]]],
    1: [48, [[15, 0, 48, 0, 48, 100, 17, 100, 17, 33, -2, 38, 2, 14]], 8, 8],
    2: [76, [[0, 0, 60, 0, 76, 16, 76, 42, 40, 74, 78, 74, 71, 100, 0, 100, 0, 72, 45, 36, 45, 30, 40, 26, -6, 26]]],
    3: [78, [[4, 0, 62, 0, 76, 14, 76, 38, 66, 49, 78, 61, 78, 83, 61, 100, -4, 100, 3, 75, 43, 75, 48, 70, 48, 65, 44, 61, 18, 61, 18, 38, 42, 38, 46, 34, 46, 29, 42, 25, -3, 25]]],
    4: [82, [[30, 0, 66, 0, 66, 56, 82, 56, 82, 80, 66, 80, 66, 100, 37, 100, 37, 80, 0, 80, 0, 56], [37, 30, 37, 56, 24, 56]], 28, 0],
    5: [76, [[0, 0, 76, 0, 69, 25, 30, 25, 30, 37, 60, 37, 76, 53, 76, 83, 59, 100, -4, 100, 3, 75, 41, 75, 46, 70, 46, 66, 41, 61, 0, 61]]],
    6: [76, [[18, 0, 74, 0, 67, 26, 37, 26, 31, 32, 31, 38, 60, 38, 76, 54, 76, 83, 59, 100, 17, 100, 0, 83, 0, 18], [31, 60, 42, 60, 47, 65, 47, 72, 42, 77, 35, 77, 31, 73]]],
    7: [74, [[-2, 0, 76, 0, 76, 26, 46, 100, 12, 100, 40, 28, -9, 28]]],
    8: [78, [[16, 0, 62, 0, 76, 14, 76, 38, 67, 49, 78, 61, 78, 84, 62, 100, 16, 100, 0, 84, 0, 61, 11, 49, 2, 38, 2, 14], [32, 24, 46, 24, 46, 39, 32, 39], [31, 60, 47, 60, 47, 76, 31, 76]]],
    9: [76, [[17, 0, 59, 0, 76, 17, 76, 82, 58, 100, 2, 100, 9, 74, 39, 74, 45, 68, 45, 62, 16, 62, 0, 46, 0, 17], [34, 23, 41, 23, 45, 27, 45, 40, 34, 40, 29, 35, 29, 28]]],
    '-': [40, [[2, 38, 46, 38, 39, 62, -5, 62]]], '.': [27, [[0, 73, 27, 73, 27, 100, 0, 100]]], ',': [28, [[2, 74, 30, 74, 14, 120, -7, 120]]], '’': [26, [[2, 0, 31, 0, 16, 40, -4, 40]]],
    '•': [34, [[17, 30, 37, 50, 17, 70, -3, 50]]], '!': [31, [[-1, 0, 34, 0, 27, 64, 5, 64], [2, 74, 29, 74, 29, 100, 2, 100]]], '…': [98, [[0, 73, 27, 73, 27, 100, 0, 100], [36, 73, 63, 73, 63, 100, 36, 100], [72, 73, 99, 73, 99, 100, 72, 100]]],
    ':': [27, [[4, 22, 31, 22, 31, 48, 4, 48], [0, 73, 27, 73, 27, 100, 0, 100]]], '?': [70, [[0, 0, 56, 0, 72, 16, 72, 40, 46, 62, 46, 68, 17, 68, 17, 50, 42, 34, 42, 29, 38, 25, -5, 25], [17, 75, 46, 75, 46, 100, 17, 100]]], '+': [62, [[18, 24, 44, 24, 44, 39, 62, 39, 62, 63, 44, 63, 44, 80, 18, 80, 18, 63, 0, 63, 0, 39, 18, 39]]],
    '/': [52, [[34, -4, 64, -4, 18, 104, -12, 104]]], '_': [60, [[0, 82, 62, 82, 57, 102, -4, 102]]],
    '«': [70, [[20, 28, 40, 28, 24, 52, 40, 76, 20, 76, 0, 52], [54, 28, 74, 28, 58, 52, 74, 76, 54, 76, 34, 52]]], '»': [70, [[0, 28, 20, 28, 40, 52, 20, 76, 0, 76, 16, 52], [34, 28, 54, 28, 74, 52, 54, 76, 34, 76, 50, 52]]],
  };
  const AIGU = [36, -10, 50, -33, 82, -33, 60, -10], GRAVE = [10, -33, 41, -33, 58, -10, 34, -10], CIRC = [16, -10, 34, -33, 56, -33, 74, -10, 54, -10, 45, -20, 36, -10];
  const decale = (r, d) => r.map((v, i) => i % 2 ? v : v + d), CEDILLE = [30, 104, 52, 104, 42, 128, 16, 128, 22, 116, 30, 116], TREMA = [8, -32, 32, -32, 32, -10, 8, -10], TREMA2 = [48, -32, 72, -32, 72, -10, 48, -10];
  const ACC = { 'Ç': ['C', CEDILLE], 'Ô': ['O', CIRC], 'Î': ['I', decale(CIRC, -28)], 'Û': ['U', CIRC], 'Ù': ['U', GRAVE], 'Â': ['A', CIRC], 'Ë': ['E', TREMA, TREMA2], 'Ï': ['I', decale(TREMA, -22), decale(TREMA2, -26)],  'É': ['E', AIGU], 'È': ['E', GRAVE], 'Ê': ['E', CIRC], 'À': ['A', GRAVE] };
  const KERN = { TO: -9, YO: -9, OY: -7, TA: -15, AT: -13, YA: -17, AY: -14, AV: -15, VA: -15, LT: -16, LY: -18, LV: -14, RT: -5, RY: -6, TY: 4, FA: -8, PA: -10, LO: -3, 'LÀ': -2, RA: 2, KE: 2 };
  const ANNEAU = r => { const p = []; for (let i = 0; i < r.length; i += 2) p.push([r[i], r[i + 1]]); return p; };
  const aire = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
  const dedans = (pt, p) => { let z = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > pt[1]) !== (p[j][1] > pt[1]) && pt[0] < (p[j][0] - p[i][0]) * (pt[1] - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) z = !z; return z; };
  const cache = {};
  // biseaux : chaque bord est rentré vers l'intérieur ; clair en haut et à gauche, foncé en bas et à droite
  const glyphe = ch => {
    if (cache[ch]) return cache[ch]; const a = ACC[ch], d = G[a ? a[0] : ch]; if (!d) return null; const R = d[1].concat(a ? a.slice(1) : []).map(ANNEAU), B = [];
    R.forEach((p, k) => {
      const trou = R.some((q, j) => j !== k && dedans(p[0], q)), s = (aire(p) > 0 ? 1 : -1) * (trou ? -1 : 1), n = p.length;
      const E = p.map((u, i) => { const v = p[(i + 1) % n], dx = v[0] - u[0], dy = v[1] - u[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * s, ny = dx / l * s; const clair = ny > 0.35 || (nx > 0.6 && ny > -0.35), e = clair ? 4.2 : ny < -0.5 ? 7.5 : 6; return { u, v, nx, ny, clair, e, c: (u[0] * nx + u[1] * ny) + e }; });
      const Q = E.map((b, i) => { const a = E[(i - 1 + n) % n], dt = a.nx * b.ny - b.nx * a.ny; return Math.abs(dt) < 1e-6 ? [b.u[0] + b.nx * b.e, b.u[1] + b.ny * b.e] : [(a.c * b.ny - b.c * a.ny) / dt, (a.nx * b.c - b.nx * a.c) / dt]; });
      E.forEach((b, i) => B.push([b.clair, [b.u, b.v, Q[(i + 1) % n], Q[i]]]));
    });
    return cache[ch] = { w: d[0], R, B, g0: d[2] || 0, g1: d[3] || 0, g2: d[4] || [] };
  };
  const PAL = {
    or: { base: '#fccb00', bas: '#fbb400', ombre: '#fb6400', clair: '#fbe05a', clair2: '#fcae00', fonce: '#fb6a00', fonce2: '#f53800', reflet: '#fffbe6' },
    cyan: { base: '#00f4ff', bas: '#00e2ff', ombre: '#00a6ff', clair: '#8ffaff', clair2: '#22dcff', fonce: '#00c4fa', fonce2: '#0086ee', reflet: '#d6feff' },
    violet: { base: '#c07bff', bas: '#b05cff', ombre: '#8a2dff', clair: '#e0bbff', clair2: '#b56bff', fonce: '#9440ff', fonce2: '#6a14e0', reflet: '#f8efff' }
  };
  const TOUR = ['or', 'cyan', 'violet'];
  // ---- palettes faites à partir d'une couleur (Toy Mouv) ----
  const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hexa = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mele = (a, b, k) => { const x = rvb(a), y = rvb(b); return hexa(x.map((v, i) => v + (y[i] - v) * k)); };
  const fonce = (h, k) => { const c = rvb(h), m = Math.max(...c); return hexa(c.map(v => v * (1 - k) - (m - v) * k * 0.35)); }; // plus sombre mais toujours vif
  const palette = (base, ombre) => { const o = ombre || fonce(base, 0.24); return { base, bas: mele(base, o, 0.22), ombre: o, clair: mele(base, '#ffffff', 0.5), clair2: mele(o, base, 0.55), fonce: mele(base, o, 0.75), fonce2: fonce(o, 0.24), reflet: mele(base, '#ffffff', 0.9) }; };

  const chemin = (x, A) => { x.beginPath(); for (const p of A) { p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); } };
  const ECART = 9, ESPACE = 34, PENTE = 0.24, TRAIT = 31;
  const propre = t => t.replace(/\s+/g, ' ').trim().toUpperCase().replace(/['‘]/g, '’').replace(/\.\.\./g, '…');
  // place chaque lettre ; null si une lettre n'existe pas dans l'alphabet
  function mesure(t) {
    let l = 0, n = 0; const S = [];
    for (let i = 0; i < t.length; i++) {
      if (t[i] === ' ') { l += /[!?:»]/.test(t[i + 1] || '') ? ESPACE * 0.5 : ESPACE; continue; }
      const g = glyphe(t[i]); if (!g) return null;
      if (i && t[i - 1] !== ' ') l += KERN[t[i - 1] + t[i]] || 0;
      S.push({ c: t[i], g, x: l, n: n++ }); l += g.w + ECART;
    }
    return n ? { S, w: l - ECART } : null;
  }
  const contour = (c, g) => { c.strokeStyle = c.fillStyle = NUIT; c.lineJoin = 'miter'; c.miterLimit = 2.6; c.lineWidth = TRAIT; chemin(c, g.R); c.stroke(); c.save(); c.translate(0, 7); c.stroke(); c.restore(); };
  function face(c, g, P) {
    const w = g.w; c.save(); chemin(c, g.R); c.clip('evenodd');
    const gr = c.createLinearGradient(0, 0, 0, 70); gr.addColorStop(0, P.base); gr.addColorStop(0.55, P.base); gr.addColorStop(1, P.bas); c.fillStyle = gr; c.fillRect(-20, -40, w + 60, 200);
    const coupe = [[-30, 80], [w * 0.42, 60], [w * 0.5, 63], [w + 30, 40]], bas = [...coupe, [w + 30, 150], [-30, 150]], haut = [...coupe, [w + 30, -50], [-30, -50]];
    c.fillStyle = P.ombre; chemin(c, [bas]); c.fill();
    for (const [zone, a, b] of [[haut, P.clair, P.fonce], [bas, P.clair2, P.fonce2]]) { c.save(); chemin(c, [zone]); c.clip(); for (const [cl, q] of g.B) { c.fillStyle = cl ? a : b; chemin(c, [q]); c.fill(); } c.restore(); }
    // reflet blanc en haut à gauche
    c.fillStyle = P.reflet; const lx = y => g.g0 + (g.g1 - g.g0) * y / 100, m = Math.min(w, 86);
    chemin(c, [[[lx(6) + 7, 7], [lx(6) + m * 0.56, 7], [lx(20) + 21, 19], [lx(48) + 6.5, 50], [lx(16) + 6.5, 17]]]); c.fill();
    for (const s of g.g2) { const v = g.g1 > 20 ? -0.42 : 0; chemin(c, [[[s + 7 + v * 7, 7], [s + 26 + v * 7, 7], [s + 15 + v * 18, 17], [s + 7 + v * 34, 34]]]); c.fill(); }
    c.restore();
  }
  const toile = (w, h) => { const q = document.createElement('canvas'); q.width = Math.max(1, Math.ceil(w)); q.height = Math.max(1, Math.ceil(h)); return q; };

  // ---- une lettre seule : contour et face séparés, pour que les contours restent derrière les voisines ----
  // boîte de la lettre (repère : hauteur des lettres = 100) : x de -45 à w+50, y de -60 à 140, centre au milieu de la lettre
  const lettres = new Map();
  function lettre(ch, pal, px) {
    const g = glyphe(ch); if (!g) return null; const P = PAL[pal] || pal, cle = ch + '|' + (PAL[pal] ? pal : P.base + P.ombre) + '|' + px; let q = lettres.get(cle); if (q) return q;
    if (lettres.size > 90) lettres.clear();
    const k = px / 100, fait = fn => { const cv = toile((g.w + 95) * k, 200 * k), c = cv.getContext('2d'); c.scale(k, k); c.translate(45, 60); c.transform(1, 0, -PENTE, 1, 50 * PENTE, 0); fn(c); return cv; };
    q = { dos: fait(c => contour(c, g)), face: fait(c => face(c, g, P)), w: g.w, x: -45 - g.w / 2, y: -110, L: g.w + 95, H: 200 }; lettres.set(cle, q); return q;
  }

  // ---- un titre de menu ----
  const HAUT = 42, BAS = 26, COTE = 30; // marges autour des lettres (accents en haut)
  function dessine(texte, tour) {
    const M = mesure(propre(texte)); if (!M) return null; const k = 0.62 * Math.min(2, Math.max(1.25, window.devicePixelRatio || 1)), cv = toile((M.w + COTE * 2) * k, (100 + HAUT + BAS) * k), c = cv.getContext('2d'), T = tour || TOUR;
    c.scale(k, k); c.translate(COTE, HAUT); c.transform(1, 0, -PENTE, 1, 50 * PENTE, 0); c.fillStyle = NUIT; c.fillRect(2, 4, M.w - 6, 96);
    for (const s of M.S) { c.save(); c.translate(s.x, 0); contour(c, s.g); c.restore(); }
    for (const s of M.S) { c.save(); c.translate(s.x, 0); const P = T[s.n % T.length]; face(c, s.g, PAL[P] || P); c.restore(); }
    return cv;
  }
  function titre(h) {
    const t = h.textContent, cv = dessine(t); if (!cv) return h;
    cv.className = 'lt-cv'; cv.setAttribute('aria-hidden', 'true'); cv.style.setProperty('--r', (cv.width / cv.height).toFixed(3));
    const s = document.createElement('span'); s.className = 'lt-txt'; s.textContent = t;
    h.textContent = ''; h.classList.add('lt'); h.append(cv, s); return h;
  }
  UT.Lettres = { titre, dessine, lettre, mesure: t => mesure(propre(t)), palette, mele, PAL, TOUR };
})();
