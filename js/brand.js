// ============================================================
//  ULTIMATE TOY - Identité visuelle dessinée en canvas
//  logo, icônes des menus, icône de l'application (favicon / écran d'accueil)
// ============================================================
(function () {
  const TAU = Math.PI * 2;
  const FONT = '"Lilita One", "Arial Black", Impact, sans-serif';
  const OUT = '#120d1a';
  const dpr = () => Math.min(2, window.devicePixelRatio || 1);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  function shade(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = v => Math.round(a >= 0 ? v + (255 - v) * a : v * (1 + a));
    r = f(r); g = f(g); b = f(b);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }
  function star(cx, cy, n, R, r, rot) {
    let d = '';
    for (let i = 0; i < n * 2; i++) {
      const a = (rot || -Math.PI / 2) + i * Math.PI / n, rr = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1);
    }
    return d + 'Z';
  }
  const circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
  const rect = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;

  // ---------------- Icônes (dessinées en canvas) ----------------
  // Une icône = des groupes dessinés l'un après l'autre (chaque groupe a son propre contour épais).
  // Pièces d'un groupe (repère 64x64) :
  //   { d, c }            forme pleine : contour + ombrage 2 tons (cel-shading) + liseré de lumière
  //   { d, c, l }         trait épais (même style)
  //   { d, c, det:1 }     détail à plat posé dessus (sans contour) ; avec l -> trait de détail
  //   { gl:[x,y,rx,ry,a]} reflet brillant      { sp:[x,y,r] } étincelle
  //   eo:1 (trou au milieu), a: opacité, rot: rotation autour du centre
  const ell = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
  const BOLT = 'M37 2 9 36h18l-4 26 32-39H35z';
  function cog(cx, cy, n, R, r, hole) {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU - Math.PI / 2, w1 = Math.PI / n * 0.42, w2 = Math.PI / n * 0.62;
      const P = (ang, rad) => (cx + Math.cos(ang) * rad).toFixed(2) + ' ' + (cy + Math.sin(ang) * rad).toFixed(2);
      d += (i ? 'L' : 'M') + P(a - w2, r) + 'L' + P(a - w1, R) + 'L' + P(a + w1, R) + 'L' + P(a + w2, r);
      d += 'A' + r + ' ' + r + ' 0 0 1 ' + P(a + TAU / n - w2, r);
    }
    return d + 'Z' + (hole ? circ(cx, cy, hole) : '');
  }
  function facetStar(cx, cy, R, r) {
    // étoile à facettes : chaque branche coupée en une moitié claire et une moitié foncée
    const out = [];
    for (let i = 0; i < 10; i++) {
      const a1 = -Math.PI / 2 + i * Math.PI / 5, a2 = -Math.PI / 2 + (i + 1) * Math.PI / 5;
      const r1 = i % 2 ? r : R, r2 = i % 2 ? R : r;
      const p = (a, rr) => (cx + Math.cos(a) * rr).toFixed(2) + ' ' + (cy + Math.sin(a) * rr).toFixed(2);
      const lit = (i % 10) < 5 ? i % 2 === 0 : i % 2 === 1; // côté gauche/haut éclairé
      out.push({ d: 'M' + cx + ' ' + cy + 'L' + p(a1, r1) + 'L' + p(a2, r2) + 'Z', c: lit ? '#fff09a' : '#f2a21a', det: 1, a: 0.9 });
    }
    return out;
  }
  function sword(rot) {
    return { o: 5.5, rot, parts: [
      { d: 'M27.5 14 L32 2 L36.5 14 L36.5 39 L27.5 39Z', c: '#e2ecff' },
      { d: 'M32 3 L36.5 14 L36.5 39 L32 39Z', c: '#a9bbdf', det: 1 },
      { d: 'M32 6 L32 37', c: '#ffffff', l: 1.3, det: 1, a: 0.8 },
      { d: 'M17 38.5 H47 A3.2 3.2 0 0 1 47 44.9 H17 A3.2 3.2 0 0 1 17 38.5Z', c: '#ffc93a' },
      { d: circ(32, 41.7, 2.6), c: '#ff3d5a', det: 1 },
      { gl: [31, 40.8, 1, 0.7, 0] },
      { d: rect(28.6, 44.9, 6.8, 10), c: '#8a4320' },
      { d: 'M28.6 48 L35.4 46 M28.6 51.5 L35.4 49.5 M28.6 55 L35.4 53', c: '#4a1f08', l: 1.4, det: 1 },
      { d: circ(32, 57.6, 4.3), c: '#ffc93a' },
      { gl: [30.6, 56.2, 1.4, 1, -0.5] }
    ] };
  }
  const ICONS = {
    swords: [
      { o: 4, parts: [{ d: star(32, 31, 8, 26, 18, 0.2), c: '#ff7a1a' }, { d: circ(32, 31, 13), c: '#ffd23f', det: 1, a: 0.85 }] },
      sword(-Math.PI / 4), sword(Math.PI / 4),
      { parts: [{ sp: [52, 9, 5] }, { sp: [11, 12, 3.5] }] }
    ],
    globe: [
      { o: 5, rot: -0.35, parts: [{ d: 'M2 32 A30 9 0 0 1 62 32', c: '#ffd23f', l: 3.6 }] },
      { parts: [
        { d: circ(32, 32, 22), c: '#2f8fff' },
        { d: 'M16 18 C22 17 26 22 23 27 C21 31 15 29 13 35 C12 38 10 36 10 33 C10 27 12 21 16 18Z', c: '#46d97a', det: 1 },
        { d: 'M35 13 C41 12 47 16 50 21 C52 25 49 28 45 27 C41 26 40 31 36 31 C32 31 33 26 35 23 C37 20 33 17 35 13Z', c: '#46d97a', det: 1 },
        { d: 'M28 40 C33 38 39 41 40 46 C41 51 35 53 31 51 C27 49 25 43 28 40Z', c: '#46d97a', det: 1 },
        { d: 'M32 10 A8.5 22 0 0 1 32 54 A8.5 22 0 0 1 32 10 M10.5 32 H53.5 M13 21 H51 M13 43 H51', c: '#bfe6ff', l: 1.3, det: 1, a: 0.55 },
        { gl: [23, 19, 6, 3.2, -0.6] }, { gl: [17, 26, 1.6, 1.2, 0] }
      ] },
      { o: 5, rot: -0.35, parts: [{ d: 'M2 32 A30 9 0 0 0 62 32', c: '#ffd23f', l: 3.6 }, { d: circ(54, 37, 3.4), c: '#ffffff' }] },
      { parts: [{ sp: [57, 12, 4] }] }
    ],
    pad: [
      { parts: [
        { d: 'M16 17 H48 C56 17 61 23 62 31 L63 43 C64 51 56 54 51 48 L45 41 H19 L13 48 C8 54 0 51 1 43 L2 31 C3 23 8 17 16 17Z', c: '#6c5cff' },
        { d: rect(28, 21, 8, 3.2), c: '#38e1ff', det: 1 },
        { gl: [16, 21, 5, 1.6, -0.2] }
      ] },
      { o: 3.2, parts: [
        { d: 'M15.5 22.5h5v4h4v5h-4v4h-5v-4h-4v-5h4z', c: '#3a3170' },
        { d: circ(25, 37, 4.4), c: '#3a3170' }, { d: circ(39, 37, 4.4), c: '#3a3170' },
        { d: circ(25, 37, 2.2), c: '#5a4fa0', det: 1 }, { d: circ(39, 37, 2.2), c: '#5a4fa0', det: 1 },
        { d: circ(47, 22, 3.2), c: '#ffd23f' }, { d: circ(52, 27, 3.2), c: '#ff4d6a' },
        { d: circ(42, 27, 3.2), c: '#38c8ff' }, { d: circ(47, 32, 3.2), c: '#4fe08a' },
        { gl: [46.3, 21.2, 1, 0.7, 0] }, { gl: [51.3, 26.2, 1, 0.7, 0] }, { gl: [41.3, 26.2, 1, 0.7, 0] }, { gl: [46.3, 31.2, 1, 0.7, 0] }
      ] }
    ],
    trophy: [
      { o: 5, parts: [{ d: 'M17 14 H9 V19 C9 25 13 29 19 30 M47 14 H55 V19 C55 25 51 29 45 30', c: '#ffc93a', l: 4.4 }] },
      { parts: [
        { d: 'M28 37 H36 L38.5 46 H25.5Z', c: '#e8a020' },
        { d: rect(18, 45.5, 28, 7), c: '#9a5226' },
        { d: rect(14, 52, 36, 7.5), c: '#6e3416' },
        { d: rect(25, 54.2, 14, 3.2), c: '#ffd23f', det: 1 }
      ] },
      { parts: [
        { d: 'M15 9 A17 3.6 0 0 1 49 9 V20 C49 30 42 38 32 38 C22 38 15 30 15 20Z', c: '#ffd23f' },
        { d: ell(32, 9.2, 14.5, 2.3), c: '#a86408', det: 1 },
        { d: star(32, 22, 5, 7.5, 3.2), c: '#fff6c8', det: 1 },
        { d: star(32, 22, 5, 7.5, 3.2), c: '#d88a10', l: 1, det: 1 },
        { gl: [20.5, 18, 1.6, 6, 0.15] }, { gl: [23.5, 29, 1, 1.8, 0.4] }
      ] },
      { parts: [{ sp: [55, 6, 4.5] }, { sp: [8, 40, 3] }] }
    ],
    target: [
      { parts: [{ d: circ(31.5, 36, 24), c: '#9a1230' }] },
      { parts: [
        { d: circ(29.5, 33, 24), c: '#ff3d5a' },
        { d: circ(29.5, 33, 17.5), c: '#fff4f4', det: 1 },
        { d: circ(29.5, 33, 11), c: '#ff3d5a', det: 1 },
        { d: circ(29.5, 33, 4.8), c: '#fff4f4', det: 1 },
        { d: 'M26 30 l-3 -3 M33 36 l3 2.5 M27 36.5 l-2 3', c: '#7a0f22', l: 1.4, det: 1 },
        { gl: [17, 20, 5, 2.4, -0.7] }
      ] },
      { o: 4, parts: [
        { d: 'M30.5 32 L52 10.5', c: '#a0592a', l: 3.2 },
        { d: 'M51.5 11 L49 3 L55.5 8Z', c: '#38e1ff' }, { d: 'M52.5 12 L61 14.5 L55.5 8Z', c: '#1fa8e0' }
      ] }
    ],
    door: [
      { parts: [
        { d: 'M8 61 V25 C8 11 19 3 32 3 C45 3 56 11 56 25 V61Z', c: '#7a7fb0' },
        { d: 'M15 61 V26 C15 16 22 10 32 10 C42 10 49 16 49 26 V61Z', c: '#fff0b8', det: 1 },
        { d: 'M32 12 C40 12 46 17 47 25 V61 H35Z', c: '#ffffff', det: 1, a: 0.55 },
        { d: 'M8 40 H15 M49 40 H56 M10 18 L16 22 M54 18 L48 22 M32 3 V10 M8 52 H15 M49 52 H56', c: '#4e5284', l: 1.6, det: 1 },
        { gl: [14, 14, 2.2, 4.5, 0.6] }
      ] },
      { o: 4.5, parts: [
        { d: 'M15 24 C16 17 20 12.5 26 10.5 L28 62 L15 61Z', c: '#b0652e' },
        { d: 'M19.5 17 L20.3 61.3 M23.8 13 L24.8 61.7', c: '#7a3e1c', l: 1.4, det: 1 },
        { d: circ(25, 38, 1.9), c: '#ffd23f', det: 1 }
      ] },
      { parts: [{ sp: [41, 30, 4] }, { sp: [37, 46, 2.5] }] }
    ],
    star: [
      { parts: [{ d: star(32, 33, 5, 29, 13), c: '#ffd23f' }, ...facetStar(32, 33, 29, 13), { gl: [22, 22, 2.4, 1.4, -0.6] }] },
      { parts: [{ sp: [55, 8, 5] }, { sp: [9, 54, 3.5] }] }
    ],
    shirt: [
      { parts: [
        { d: 'M22 6 L8 13 L2 27 L13 31 L15 27 V58 H49 V27 L51 31 L62 27 L56 13 L42 6 C40 12 24 12 22 6Z', c: '#38c8ff' },
        { d: 'M22 6 C24 12 40 12 42 6', c: '#1670b8', l: 3, det: 1 },
        { d: 'M4 22.5 L14.5 26.5 M60 22.5 L49.5 26.5', c: '#ffffff', l: 2.4, det: 1 },
        { d: 'M15 52 H49', c: '#1670b8', l: 2, det: 1, a: 0.6 },
        { gl: [12, 17, 1.6, 4, 0.9] }
      ] },
      { o: 3.2, parts: [{ d: 'M27 28 L34 23.5 H38 V49 H31.5 V31.5 L27 33Z', c: '#ffd23f' }] }
    ],
    bag: [
      { o: 5, parts: [{ d: 'M23 25 V17 C23 10 27 6.5 32 6.5 C37 6.5 41 10 41 17 V25', c: '#ffd23f', l: 4 }] },
      { parts: [
        { d: 'M10 21 H54 L50 59 H14Z', c: '#ff4d9a' },
        { d: 'M10 21 H54 L53.3 27 H10.7Z', c: '#ff9ccb', det: 1 },
        { d: circ(23, 25, 1.7) + circ(41, 25, 1.7), c: '#7a0f3a', det: 1 },
        { gl: [15, 33, 1.5, 6, 0.08] }
      ] },
      { o: 3.2, parts: [{ d: star(32, 42, 5, 10, 4.4), c: '#ffd23f' }, { gl: [29.5, 38.5, 1.2, 0.8, -0.5] }] },
      { parts: [{ sp: [56, 12, 4.5] }] }
    ],
    gift: [
      { parts: [
        { d: 'M44 32 L54 27 V53 L44 58Z', c: '#c81e3c' },
        { d: 'M10 32 H44 V58 H10Z', c: '#ff3d5a' },
        { d: 'M24 32 h6 v26 h-6z', c: '#ffd23f', det: 1 },
        { d: 'M47 33 L57 28 V19 L47 24Z', c: '#d8304d' },
        { d: 'M7 24 H47 V33 H7Z', c: '#ff6a7f' },
        { d: 'M7 24 L17 19 H57 L47 24Z', c: '#ffa0ae' },
        { d: 'M24 24 h6 v9 h-6z M24 24 l10 -5 h6 l-10 5z', c: '#ffd23f', det: 1 },
        { gl: [14, 28, 4, 1.2, 0] }
      ] },
      { o: 4, parts: [
        { d: 'M28 19 C19 8 9 13 15 18 C18 20.5 24 20.5 28 19Z', c: '#ffd23f' },
        { d: 'M34 19 C41 6 52 10 46 16 C43 19 38 19.5 34 19Z', c: '#ffd23f' },
        { d: circ(31, 19, 3.6), c: '#ffc21a' }
      ] },
      { parts: [{ sp: [57, 8, 4.5] }, { sp: [6, 44, 3] }] }
    ],
    friends: [
      { parts: [
        { d: circ(44, 19, 8), c: '#b892ff' },
        { d: 'M35.5 18 C36 12 40 10.5 44 10.5 C48 10.5 52 12.5 52.5 18 C50 15.5 47 16 44 14.5 C41 16.5 38 16 35.5 18Z', c: '#5a2fa8', det: 1 },
        { d: 'M31 53 C31 40 37 31 44 31 C51 31 57 40 57 53Z', c: '#8a5cff' }
      ] },
      { parts: [
        { d: circ(22, 22, 10), c: '#5fe6ff' },
        { d: 'M11.5 20 C12 12 17 11 22 11 C27 11 32 13 32.5 20 C29 16 25 17.5 22 15 C19 18 15 17 11.5 20Z', c: '#156aa8', det: 1 },
        { d: 'M4 59 C4 45 11.5 36 22 36 C32.5 36 40 45 40 59Z', c: '#24a8e8' },
        { gl: [17, 16.5, 2.2, 1.3, -0.5] }
      ] },
      { o: 4, parts: [
        { d: circ(52, 51, 8.5), c: '#3fd67a' },
        { d: 'M52 46 V56 M47 51 H57', c: '#ffffff', l: 2.8, det: 1 }
      ] }
    ],
    pc: [
      { parts: [
        { d: 'M24 44 H40 L43 56 H21Z', c: '#8a98b8' },
        { d: 'M14 54 H50 V60 H14Z', c: '#c3cde6' },
        { d: 'M6 7 H58 V46 H6Z', c: '#c3cde6' },
        { d: 'M12 13 H52 V40 H12Z', c: '#24a8e8', det: 1 },
        { d: 'M32 17 V32 M25 26 L32 33 L39 26', c: '#ffffff', l: 4, det: 1 },
        { gl: [17, 17.5, 3, 1.6, -0.5] }
      ] }
    ],
    idee: [
      { parts: [
        { d: 'M24 47 H40 V54 C40 58 36.5 60 32 60 C27.5 60 24 58 24 54Z', c: '#8a98b8' },
        { d: 'M24.5 52 H39.5', c: '#5a6688', l: 2.4, det: 1 },
        { d: 'M32 6 C20.5 6 13 14.5 13 24.5 C13 32 17.5 36 20.5 40 C22 42 23 44.5 23 47 H41 C41 44.5 42 42 43.5 40 C46.5 36 51 32 51 24.5 C51 14.5 43.5 6 32 6Z', c: '#ffd23f' },
        { d: 'M27 46 V35 L22.5 28.5 M37 46 V35 L41.5 28.5', c: '#ff8a1f', l: 2.8, det: 1 },
        { gl: [22, 17, 3.4, 2, -0.8] }
      ] },
      { parts: [{ sp: [56, 9, 4.5] }, { sp: [7, 40, 3] }] }
    ],
    gear: [
      { parts: [
        { d: cog(32, 32, 8, 29, 22, 8.5), c: '#c3cde6', eo: 1 },
        { d: circ(32, 32, 15), c: '#8a98b8', l: 2.6, det: 1 },
        { d: circ(32, 32, 9.6), c: '#5a6688', l: 1.8, det: 1 },
        { gl: [21, 15, 3, 1.6, -0.7] }
      ] },
      { parts: [{ sp: [56, 8, 4.5] }] }
    ],
    bolt: [{ parts: [{ d: BOLT, c: '#ffd23f' }, { d: 'M37 2 L27 36 H9Z', c: '#fff09a', det: 1, a: 0.75 }] }],
    // ---- menu pause ----
    p_play: [
      { parts: [
        { d: 'M19 9 C16 7.5 13 9.5 13 13 V51 C13 54.5 16 56.5 19 55 L53 36 C56 34.2 56 29.8 53 28Z', c: '#4ee06a' },
        { d: 'M19 14 L46 31.5', c: '#d9ffe0', l: 2.2, det: 1, a: 0.7 },
        { gl: [20, 17, 2.6, 1.5, 0.6] }
      ] },
      { parts: [{ sp: [55, 11, 4.5] }] }
    ],
    p_retry: [
      { o: 5, parts: [
        { d: 'M49 36 A18 18 0 1 1 41 16.5', c: '#38c8ff', l: 8 }
      ] },
      { parts: [
        { d: 'M33 5 L52 13 L38 27Z', c: '#38c8ff' },
        { gl: [38, 12, 2, 1.2, 0.4] }
      ] },
      { parts: [{ sp: [10, 12, 3.5] }] }
    ],
    p_arena: [
      { parts: [{ d: circ(47, 17, 9), c: '#ffd23f' }, { gl: [44, 14, 2.2, 1.4, -0.6] }] },
      { parts: [
        { d: 'M3 55 L23 18 L33 34 L41 25 L61 55Z', c: '#4ec9a0' },
        { d: 'M23 18 L29.5 30 L25.5 27.5 L22 31 L17.5 28.5Z', c: '#f3fffb', det: 1 },
        { d: 'M41 25 L46 33 L42.5 31.5 L39.5 33.5 L37.5 30Z', c: '#f3fffb', det: 1 },
        { d: 'M8 52 H56', c: '#1f7a5c', l: 2.2, det: 1, a: 0.6 }
      ] }
    ],
    p_sound: [
      { parts: [
        { d: 'M7 25 C7 23.3 8.3 22 10 22 H19 L32 11 C33.5 9.8 36 10.8 36 13 V51 C36 53.2 33.5 54.2 32 53 L19 42 H10 C8.3 42 7 40.7 7 39Z', c: '#ffd23f' },
        { gl: [13, 27, 2, 1.3, 0] }
      ] },
      { o: 4.5, parts: [
        { d: 'M43 23 C47.5 27.5 47.5 36.5 43 41', c: '#38c8ff', l: 5 },
        { d: 'M50 15 C59 23 59 41 50 49', c: '#38c8ff', l: 5 }
      ] }
    ],
    p_keys: [
      { parts: [
        { d: 'M15 18 H49 C57 18 61.5 27 60.5 39 C59.5 50 51 54 45.5 46.5 L41.5 41 H22.5 L18.5 46.5 C13 54 4.5 50 3.5 39 C2.5 27 7 18 15 18Z', c: '#b892ff' },
        { d: 'M13.5 27.5 h5 v-5 h5 v5 h5 v5 h-5 v5 h-5 v-5 h-5z', c: '#3a1f78', det: 1 },
        { d: circ(44, 27, 3.4), c: '#ff3d5a', det: 1 },
        { d: circ(51, 34, 3.4), c: '#ffd23f', det: 1 },
        { d: circ(37, 34, 3.4), c: '#38c8ff', det: 1 },
        { d: circ(44, 41, 3.4), c: '#4ee06a', det: 1 },
        { gl: [14, 22, 3, 1.4, -0.3] }
      ] }
    ],
    p_quit: [
      { parts: [
        { d: rect(8, 6, 30, 52), c: '#b0652e' },
        { d: rect(13, 11, 20, 42), c: '#7a3e1c', det: 1 },
        { d: circ(28, 33, 2.4), c: '#ffd23f', det: 1 }
      ] },
      { o: 5, parts: [
        { d: 'M30 32 H52', c: '#ff3d5a', l: 7 }
      ] },
      { parts: [
        { d: 'M46 20 L60 32 L46 44Z', c: '#ff3d5a' },
        { gl: [50, 27, 1.6, 1, 0.6] }
      ] }
    ]
  };
  const cache = {};

  // forme pleine avec ombrage 2 tons + liseré de lumière en haut à gauche
  function celFill(x, P, col, eo) {
    const rule = eo ? 'evenodd' : 'nonzero';
    x.save(); x.clip(P, rule);
    x.fillStyle = shade(col, -0.34); x.fill(P, rule);
    const up = new Path2D(); up.addPath(P, new DOMMatrix([1, 0, 0, 1, -2.4, -2.8]));
    const g = x.createLinearGradient(0, 4, 0, 60);
    g.addColorStop(0, shade(col, 0.22)); g.addColorStop(1, shade(col, -0.06));
    x.fillStyle = g; x.fill(up, rule);
    const rim = new Path2D(); rim.addPath(P); rim.addPath(P, new DOMMatrix([1, 0, 0, 1, 1.5, 1.7]));
    x.globalAlpha = 0.9; x.fillStyle = shade(col, 0.55); x.fill(rim, 'evenodd');
    x.restore();
  }
  function celLine(x, P, col, l) {
    x.lineCap = x.lineJoin = 'round';
    x.strokeStyle = shade(col, -0.3); x.lineWidth = l; x.stroke(P);
    x.save(); x.translate(-l * 0.14, -l * 0.18);
    x.strokeStyle = col; x.lineWidth = l * 0.72; x.stroke(P);
    x.translate(-l * 0.1, -l * 0.1);
    x.globalAlpha = 0.85; x.strokeStyle = shade(col, 0.55); x.lineWidth = l * 0.25; x.stroke(P);
    x.restore();
  }
  function sparkleAt(x, cx, cy, r) {
    x.save();
    x.fillStyle = 'rgba(255,255,255,0.35)';
    x.beginPath(); x.arc(cx, cy, r * 0.75, 0, TAU); x.fill();
    x.fillStyle = '#fff';
    x.fill(new Path2D(star(cx, cy, 4, r, r * 0.24, 0)));
    x.restore();
  }

  function drawIcon(key, px) {
    const groups = ICONS[key];
    const c = mk(px, px);
    if (!groups) return c;
    const x = c.getContext('2d');
    const k = px / 64 * 0.84, off = px * 0.08;
    const begin = (g, dy) => {
      x.setTransform(k, 0, 0, k, off, off + (dy || 0));
      if (g.rot) { x.translate(32, 32); x.rotate(g.rot); x.translate(-32, -32); }
    };
    const outline = (g, col, dy) => {
      x.save(); begin(g, dy);
      x.strokeStyle = x.fillStyle = col; x.lineCap = x.lineJoin = 'round';
      const o = g.o || 6;
      for (const p of g.parts) {
        if (p.det || !p.d) continue;
        const P = new Path2D(p.d);
        x.lineWidth = (p.l || 0) + o; x.stroke(P);
        if (!p.l) x.fill(P, p.eo ? 'evenodd' : 'nonzero');
      }
      x.restore();
    };
    // ombre portée de toute l'icône
    for (const g of groups) outline(g, 'rgba(0,0,0,0.42)', px * 0.045);
    for (const g of groups) {
      outline(g, OUT);
      x.save(); begin(g);
      for (const p of g.parts) {
        x.globalAlpha = p.a || 1;
        if (p.gl) {
          const [gx, gy, rx, ry, ga] = p.gl;
          x.fillStyle = 'rgba(255,255,255,0.9)';
          x.beginPath(); x.ellipse(gx, gy, rx, ry, ga, 0, TAU); x.fill();
        } else if (p.sp) {
          sparkleAt(x, p.sp[0], p.sp[1], p.sp[2]);
        } else if (p.det) {
          const P = new Path2D(p.d);
          x.lineCap = x.lineJoin = 'round';
          if (p.l) { x.strokeStyle = p.c; x.lineWidth = p.l; x.stroke(P); } else { x.fillStyle = p.c; x.fill(P, p.eo ? 'evenodd' : 'nonzero'); }
        } else if (p.l) {
          celLine(x, new Path2D(p.d), p.c, p.l);
        } else {
          celFill(x, new Path2D(p.d), p.c, p.eo);
        }
      }
      x.globalAlpha = 1;
      x.restore();
    }
    return c;
  }
  function iconURL(key, size) {
    const px = Math.round((size || 64) * dpr());
    const id = key + '@' + px;
    return cache[id] || (cache[id] = drawIcon(key, px).toDataURL());
  }

  // ---------------- Texte stylé (dégradé + extrusion + contour + reflet) ----------------
  function styledText(ctx, txt, x, y, size, cols, depthCol, depth) {
    ctx.font = 'italic ' + size + 'px ' + FONT;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round';
    if ('letterSpacing' in ctx) ctx.letterSpacing = Math.round(size * 0.03) + 'px';
    // extrusion 3D
    for (let i = depth; i > 0; i -= 1) {
      ctx.fillStyle = i === depth ? OUT : depthCol;
      ctx.strokeStyle = OUT; ctx.lineWidth = size * 0.11;
      if (i === depth) ctx.strokeText(txt, x + i * 0.35, y + i);
      ctx.fillText(txt, x + i * 0.35, y + i);
    }
    ctx.strokeStyle = OUT; ctx.lineWidth = size * 0.11; ctx.strokeText(txt, x, y);
    // lettres : dans un calque pour poser le reflet uniquement dessus
    const w = Math.ceil(ctx.measureText(txt).width + size), h = Math.ceil(size * 1.3);
    const L = mk(w, h), lx = L.getContext('2d');
    lx.font = ctx.font; lx.textAlign = 'center'; lx.textBaseline = 'alphabetic';
    if ('letterSpacing' in lx) lx.letterSpacing = ctx.letterSpacing;
    const g = lx.createLinearGradient(0, h * 0.18, 0, h * 0.95);
    cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c));
    lx.fillStyle = g; lx.fillText(txt, w / 2, h * 0.95);
    lx.globalCompositeOperation = 'source-atop';
    const gl = lx.createLinearGradient(0, h * 0.2, 0, h * 0.6);
    gl.addColorStop(0, 'rgba(255,255,255,0.65)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    lx.fillStyle = gl; lx.fillRect(0, 0, w, h * 0.58);
    lx.fillStyle = 'rgba(255,255,255,0.18)'; lx.fillRect(0, h * 0.58, w, h * 0.035);
    ctx.drawImage(L, x - w / 2, y - h * 0.95);
  }

  function bolt(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s / 64, s / 64); ctx.translate(-32, -32);
    const P = new Path2D(BOLT);
    ctx.lineJoin = 'round'; ctx.strokeStyle = OUT; ctx.lineWidth = 9; ctx.stroke(P);
    const g = ctx.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.5, '#ffd23f'); g.addColorStop(1, '#ff7a1a');
    ctx.fillStyle = g; ctx.fill(P);
    ctx.restore();
  }
  function sparkle(ctx, x, y, r) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff6b0'; ctx.shadowBlur = r;
    ctx.fill(new Path2D(star(0, 0, 4, r, r * 0.22, 0)));
    ctx.restore();
  }

  // logo officiel (image détourée : assets/ui/logo.webp)
  const LOGO = new Image();
  const LOGO_RATIO = 888 / 1740;
  const logos = new Set();
  LOGO.onload = () => { for (const c of logos) c._paint(); logos.clear(); };
  LOGO.src = 'assets/ui/logo.webp';
  function logo(cssW) {
    const d = dpr(), W = cssW, H = Math.round(cssW * LOGO_RATIO);
    const c = mk(W * d, H * d);
    c.className = 'ut-logo';
    c.style.width = W + 'px'; c.style.height = H + 'px';
    c._paint = () => {
      const x = c.getContext('2d');
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
      if (!LOGO.complete || !LOGO.naturalWidth) return;
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
      x.drawImage(LOGO, 0, 0, c.width, c.height);
      if (c._after) c._after(c);
    };
    c._paint();
    if (!LOGO.complete || !LOGO.naturalWidth) logos.add(c);
    return c;
  }

  // ---------------- Icône de l'application ----------------
  function appIcon(px, mask) {
    const c = mk(px, px), x = c.getContext('2d');
    const s = px / 512;
    x.scale(s, s);
    const r = mask ? 0 : 112;
    x.beginPath(); x.roundRect ? x.roundRect(0, 0, 512, 512, r) : x.rect(0, 0, 512, 512); x.save(); x.clip();
    const bg = x.createRadialGradient(256, 210, 30, 256, 256, 380);
    bg.addColorStop(0, '#4a6aff'); bg.addColorStop(0.45, '#2a2f9a'); bg.addColorStop(1, '#0b1030');
    x.fillStyle = bg; x.fillRect(0, 0, 512, 512);
    // rayons
    x.globalAlpha = 0.18; x.fillStyle = '#ffffff';
    for (let i = 0; i < 12; i++) {
      x.beginPath(); x.moveTo(256, 250);
      const a = i / 12 * TAU;
      x.arc(256, 250, 420, a, a + TAU / 28); x.closePath(); x.fill();
    }
    x.globalAlpha = 1;
    // étoile derrière
    const sg = x.createLinearGradient(0, 60, 0, 440); sg.addColorStop(0, '#9a7bff'); sg.addColorStop(1, '#4a2bb8');
    x.fillStyle = sg; x.fill(new Path2D(star(256, 262, 5, 230, 110)));
    x.lineWidth = 10; x.strokeStyle = OUT; x.lineJoin = 'round'; x.stroke(new Path2D(star(256, 262, 5, 230, 110)));
    x.restore();
    x.save(); x.translate(256, 256); x.transform(1, 0, -0.12, 1, 0, 0); x.translate(-256, -256);
    styledText(x, 'UT', 262, 330, 250, ['#ffffff', '#fff3a0', '#ffd23f', '#ff7a1a', '#d8380a'], '#5a1800', 14);
    if (px >= 96) styledText(x, 'TOY', 256, 452, 104, ['#ffffff', '#c8f4ff', '#38e1ff', '#2a5bd6'], '#0b1a5a', 7);
    x.restore();
    bolt(x, 420, 110, 120, 0.35);
    if (px >= 96) sparkle(x, 96, 120, 26);
    if (!mask) { x.lineWidth = 8; x.strokeStyle = 'rgba(255,255,255,0.18)'; x.beginPath(); x.roundRect ? x.roundRect(4, 4, 504, 504, 108) : x.rect(4, 4, 504, 504); x.stroke(); }
    return c;
  }
  function setFavicon() {
    const set = (rel, url, sizes) => {
      let l = document.querySelector(`link[rel="${rel}"]${sizes ? `[sizes="${sizes}"]` : ''}`);
      if (!l) { l = document.createElement('link'); l.rel = rel; if (sizes) l.sizes = sizes; document.head.appendChild(l); }
      l.type = 'image/png'; l.href = url;
    };
    // icône officielle (assets/*.png, faite à partir de Images histoire/Originaux/ui-sources/icone-app.png)
    set('icon', 'assets/favicon-64.png');
    set('apple-touch-icon', 'assets/apple-touch-icon.png');
  }

  // ---------------- Police : on redessine quand Lilita One est chargée ----------------
  let fontReady = false;
  // (le logo est une image : seule l'icône de l'application utilise la police)
  const onFont = () => { fontReady = true; };
  if (document.fonts && document.fonts.load) {
    document.fonts.load('italic 100px "Lilita One"').then(onFont, onFont);
    setTimeout(() => { if (!fontReady) onFont(); }, 4000);
  } else onFont();

  const IC_IMG = { swords: 'ic-combat', globe: 'ic-en-ligne', pad: 'ic-hors-ligne', door: 'ic-salon', trophy: 'ic-tournoi', target: 'ic-entrainement',
    star: 'ic-toys', shirt: 'ic-casier', bag: 'ic-store', gift: 'ic-recompenses', friends: 'ic-amis', gear: 'ic-reglages' };
  UT.Brand = {
    logo, appIcon, iconURL, setFavicon, ICONS,
    // icônes dessinées (assets/ui/ic-*.webp) ; repli sur l'icône canvas si pas d'image
    icon: (key, size) => `<img class="ut-ic" data-ic="${key}" data-sz="${size || 64}" src="${IC_IMG[key] ? 'assets/ui/' + IC_IMG[key] + '.webp' : iconURL(key, size || 64)}" alt="" draggable="false">`
  };
})();
