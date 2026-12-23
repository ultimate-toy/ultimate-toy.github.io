// lettrage « logo » : alphabet taillé dans le style du logo Toy Ultimate (facettes, reflets, contour nuit, éclats)
(() => {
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
    '«': [70, [[20, 28, 40, 28, 24, 52, 40, 76, 20, 76, 0, 52], [54, 28, 74, 28, 58, 52, 74, 76, 54, 76, 34, 52]]], '»': [70, [[0, 28, 20, 28, 40, 52, 20, 76, 0, 76, 16, 52], [34, 28, 54, 28, 74, 52, 54, 76, 34, 76, 50, 52]]],
  };
  const AIGU = [36, -10, 50, -33, 82, -33, 60, -10], GRAVE = [10, -33, 41, -33, 58, -10, 34, -10], CIRC = [16, -10, 34, -33, 56, -33, 74, -10, 54, -10, 45, -20, 36, -10];
  const ACC = { 'É': ['E', AIGU], 'È': ['E', GRAVE], 'Ê': ['E', CIRC], 'À': ['A', GRAVE] };
  const KERN = { TO: -9, YO: -9, OY: -7, TA: -15, AT: -13, YA: -17, AY: -14, AV: -15, VA: -15, LT: -16, LY: -18, LV: -14, RT: -5, RY: -6, TY: 4, FA: -8, PA: -10, LO: -3, 'LÀ': -2, RA: 2, KE: 2 };
  const ANNEAU = r => { const p = []; for (let i = 0; i < r.length; i += 2) p.push([r[i], r[i + 1]]); return p; };
  const aire = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
  const dedans = (pt, p) => { let z = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > pt[1]) !== (p[j][1] > pt[1]) && pt[0] < (p[j][0] - p[i][0]) * (pt[1] - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) z = !z; return z; };
  const cache = {};
  // biseaux : chaque bord est rentré vers l'intérieur ; clair en haut et à gauche, foncé en bas et à droite
  const glyphe = ch => {
    if (cache[ch]) return cache[ch]; const a = ACC[ch], d = G[a ? a[0] : ch]; if (!d) return null; const R = d[1].concat(a ? [a[1]] : []).map(ANNEAU), B = [];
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
    violet: { base: '#b05cff', bas: '#9a3cff', ombre: '#6a18e6', clair: '#d6a4ff', clair2: '#a04cff', fonce: '#7c26f0', fonce2: '#4a0cc0', reflet: '#f6eaff' },
  };
  PAL.violet2 = { base: '#c07bff', bas: '#b05cff', ombre: '#8a2dff', clair: '#e0bbff', clair2: '#b56bff', fonce: '#9440ff', fonce2: '#6a14e0', reflet: '#f8efff' };
  const TOUR = ['or', 'cyan', 'violet2']; // palette « multi » : une couleur par lettre, comme les titres du jeu
  const chemin = (x, R) => { x.beginPath(); for (const p of R) { p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); } };
  const GAP = 9, ESP = 34;
  const mesure = t => { let l = 0; const L = []; for (let i = 0; i < t.length; i++) { if (t[i] === ' ') { l += ESP; continue; } const g = glyphe(t[i]); if (!g) throw new Error('lettre absente : ' + t[i]); if (i && t[i - 1] !== ' ') l += KERN[t[i - 1] + t[i]] || 0; L.push({ g, x: l }); l += g.w + GAP; } return { L, w: l - GAP }; };
  const PENTE = 0.24;
  // écrit un mot centré en (x, y) ; h = hauteur des lettres ; phase « contour » puis « lettres » pour que les contours restent derrière
  const mot = (c, t, x, y, h, pal, phase, o = {}) => {
    const M = mesure(t), k = h / 100, T = pal === 'multi' ? TOUR : [pal]; let P, rang = o.rang || 0; c.save(); c.translate(x, y); c.scale(k, k); c.transform(1, 0, -PENTE, 1, 0, 0); c.translate(-M.w / 2, -50); c.lineJoin = 'miter'; c.miterLimit = 2.6; if (phase === 0) { c.fillStyle = NUIT; c.fillRect(2, 4, M.w - 6, 96); }
    for (const { g, x: gx } of M.L) { P = PAL[T[rang++ % T.length]];
      c.save(); c.translate(gx, 0);
      if (phase === 0) { c.strokeStyle = c.fillStyle = NUIT; c.lineWidth = o.trait || 31; chemin(c, g.R); c.stroke(); c.translate(0, 7); c.stroke(); }
      else {
        const w = g.w; chemin(c, g.R); c.save(); c.clip('evenodd'); const gr = c.createLinearGradient(0, 0, 0, 70); gr.addColorStop(0, P.base); gr.addColorStop(0.55, P.base); gr.addColorStop(1, P.bas); c.fillStyle = gr; c.fillRect(-20, -40, w + 60, 180);
        const bas = [[-30, 80], [w * 0.42, 60], [w * 0.5, 63], [w + 30, 40], [w + 30, 130], [-30, 130]], haut = [[-30, 80], [w * 0.42, 60], [w * 0.5, 63], [w + 30, 40], [w + 30, -50], [-30, -50]];
        c.fillStyle = P.ombre; chemin(c, [bas]); c.fill();
        for (const [zone, a, b] of [[haut, P.clair, P.fonce], [bas, P.clair2, P.fonce2]]) { c.save(); chemin(c, [zone]); c.clip(); for (const [cl, q] of g.B) { c.fillStyle = cl ? a : b; chemin(c, [q]); c.fill(); } c.restore(); }
        c.fillStyle = P.reflet; const lx = yy => g.g0 + (g.g1 - g.g0) * yy / 100, m = Math.min(w, 86);
        chemin(c, [[[lx(6) + 7, 7], [lx(6) + m * 0.56, 7], [lx(20) + 21, 19], [lx(48) + 6.5, 50], [lx(16) + 6.5, 17]]]); c.fill();
        for (const s of g.g2) { const v = g.g1 > 20 ? -0.42 : 0; chemin(c, [[[s + 7 + v * 7, 7], [s + 26 + v * 7, 7], [s + 15 + v * 18, 17], [s + 7 + v * 34, 34]]]); c.fill(); }
        c.restore();
      }
      c.restore();
    }
    c.restore(); return M.w * k;
  };
  // éclats du logo : pointes violettes, éclair cyan, traînée orange, étoile
  const forme = (c, p, col, phase, tr) => { chemin(c, [p]); if (phase === 0) { c.strokeStyle = c.fillStyle = NUIT; c.lineJoin = 'miter'; c.miterLimit = 6; c.lineWidth = tr; c.stroke(); c.fill(); } else { c.fillStyle = col; c.fill(); } };
  const eclats = (c, b, s, phase, quoi) => {
    const P = (X, Y, L) => L.map(([x, y]) => [X + x * s, Y + y * s]), tr = 26 * s, F = (p, col) => forme(c, p, col, phase, tr), dessus = (p, col) => phase && forme(c, p, col, 1), w = b.x1 - b.x0, cx = b.x0 + w * (quoi.pointe || 0.47), ye = quoi.eclair || (b.un ? 62 : 118);
    if (quoi.haut !== 0) { F(P(cx, b.y0, [[-62, 30], [22, -98], [92, 30]]), '#8a24ff'); dessus(P(cx, b.y0, [[-62, 30], [22, -98], [40, -64], [-18, 30]]), '#bb5cff'); }
    F(P(b.x0, b.y0, [[60, 20], [-88, 52], [20, 150], [70, 150]]), '#7a1ef0'); dessus(P(b.x0, b.y0, [[60, 20], [-88, 52], [-62, 74], [60, 60]]), '#bb5cff');
    F(P(b.x1, (b.y0 + b.y1) / 2, [[-60, -50], [104, -22], [-30, 78], [-70, 78]]), '#6d1ae8'); dessus(P(b.x1, (b.y0 + b.y1) / 2, [[-60, -50], [104, -22], [66, 4], [-60, -10]]), '#bb5cff');
    F(P(b.x0 - 34 * s, b.y1 - ye * s, [[96, -30], [-6, 22], [-46, 92], [24, 64], [-18, 148], [92, 40], [42, 46]]), '#00f0ff'); dessus(P(b.x0 - 34 * s, b.y1 - ye * s, [[96, -30], [-6, 22], [-46, 92], [6, 40], [60, 10]]), '#a6fcff');
    const S = P(b.x0 + w * 0.34, b.y1 + 34 * s, [[0, 34], [150, -4], [w / s * 0.32, -6], [w / s * 0.27, 14], [w / s * 0.62, -8], [w / s * 0.76, -52], [w / s * 0.71, 6], [w / s * 0.24, 44], [w / s * 0.27, 22]]); F(S, '#fb5a00'); dessus(P(b.x0 + w * 0.34, b.y1 + 34 * s, [[0, 34], [150, -4], [w / s * 0.32, -6], [w / s * 0.27, 8]]), '#fcae00');
  };
  const etoile = (c, b, s, phase, ex = 40) => {
    const P = (X, Y, L) => L.map(([x, y]) => [X + x * s, Y + y * s]), F = (p, col) => forme(c, p, col, phase, 22 * s), dessus = (p, col) => phase && forme(c, p, col, 1);
    { const e = [[0, -62], [13, -13], [66, 0], [13, 13], [-14, 66], [-13, 13], [-62, 0], [-13, -13]].map(([x, y]) => [x - y * 0.16, y]); F(P(b.x1 + ex * s, b.y0 - 26 * s, e), '#fcc21a'); dessus(P(b.x1 + ex * s, b.y0 - 26 * s, e.map(([x, y]) => [x * 0.62, y * 0.62])), '#fff8d8'); }
  };
  // un bloc complet : L = [[texte, palette, hauteur max], …] centré dans une image LxH
  const bloc = (W, H, L, o = {}) => {
    const q = document.createElement('canvas'); q.width = W; q.height = H; const c = q.getContext('2d'); c.imageSmoothingQuality = 'high'; let larg = o.larg || W * 0.76; const R = L.map(([t, p, h]) => { const w = mesure(t).w / 100; const k = Math.min(h, larg / w); return { t, p, h: k, w: w * k, acc: /[ÉÈÊÀ]/.test(t) }; });
    const ecart = o.ecart == null ? 0.13 : o.ecart, s = o.s || 1; { const mh = R.reduce((a, r, i) => a + r.h * (1 + (r.acc ? 0.27 : 0)) + (i ? r.h * ecart : 0), 0), libre = H - (o.eclats ? 232 * s : 60), z = Math.min(1, libre / mh); for (const r of R) { r.h *= z; r.w *= z; } } let y = 0; R.forEach((r, i) => { if (i) y += Math.min(R[i - 1].h, r.h) * ecart + (r.acc ? r.h * 0.26 : 0); r.y = y + r.h / 2; y += r.h; }); const y0 = -y / 2 + (R[0].acc ? R[0].h * 0.12 : 0) + (o.dy || 0); R.forEach(r => r.y += y0); const m = Math.max(...R.map(r => r.w));
    c.translate(W / 2 + (o.dx || 0), H / 2); c.rotate(o.angle == null ? -0.05 : o.angle); const b = { x0: -m / 2, x1: m / 2, y0: R[0].y - R[0].h / 2, y1: R[R.length - 1].y + R[R.length - 1].h / 2, un: R.length < 2 };
    if (o.eclats) { eclats(c, b, s, 0, o.eclats); eclats(c, b, s, 1, o.eclats); }
    if (R.length > 1) { const m2 = Math.min(...R.map(r => r.w)); c.fillStyle = NUIT; c.fillRect(-m2 / 2 + 12, R[0].y, m2 - 24, R[1].y - R[0].y); }
    for (const r of R) mot(c, r.t, 0, r.y, r.h, r.p, 0, o);
    let rang = 0; for (const r of R) { mot(c, r.t, 0, r.y, r.h, o.uni ? r.p : 'multi', 1, { ...o, rang }); rang += r.t.replace(/ /g, '').length; } if (o.eclats && o.eclats.etoile !== 0) { etoile(c, b, s, 0, o.eclats.ex); etoile(c, b, s, 1, o.eclats.ex); } return q;
  };
  window.LOGO = { mot, bloc, mesure, PAL, eclats };
})();
