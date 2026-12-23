// plans de la version TikTok (1080x1920) : mêmes combats du jeu, caméra et décors pensés pour la hauteur
(() => {
  const K = window.KAM, { W, H, c, J } = K, { I, toile, net, fond, teinte, cadre, vignette, noir, blanc, grains, vitesse, clamp, doux, sort, claque, cles, im } = K.HO, TAU = Math.PI * 2, ENCRE = '#0a0818', OR = '#ffd23f';
  const S = K.SV = {};
  K.SERRE = 1; // choisit des moments où l'action reste groupée

  // ---------- nom du Toy Mouv : même style que le jeu, en hauteur (dans cette page seulement) ----------
  const jeu = UT.Mouv._cutJeu || (UT.Mouv._cutJeu = UT.Mouv.drawCut), lig = {};
  // coupe le nom en 1, 2 ou 3 lignes : la coupe qui donne les plus grandes lettres
  const lignes = D => { if (lig[D.name]) return lig[D.name]; const M = D.name.split(' '), LT = UT.Lettres, H = [0, 0.1, 0.088, 0.07]; let best = null; const essai = C => { const L = C.map(q => LT.mesure(q.join(' '))), h = Math.min(1920 * H[L.length], 907 / Math.max(...L.map(q => q.w)) * 100); if (!best || h > best.h * 1.04) best = { L, h }; }; essai([M]); for (let i = 1; i < M.length; i++) { essai([M.slice(0, i), M.slice(i)]); for (let j = i + 1; j < M.length; j++) essai([M.slice(0, i), M.slice(i, j), M.slice(j)]); } return lig[D.name] = best.L; };
  UT.Mouv.drawCut = function (ctx, g, W, H2) {
    if (!(g.cutT > 0)) return; const f = g.fighters[g.cutF], D = f && UT.Mouv.DEF[f.charId]; if (!D) return;
    const t = 66 - g.cutT, e = 1 - Math.pow(1 - clamp(t / 9, 0, 1), 3), out = clamp(g.cutT / 6, 0, 1), bh = H2 * 0.5 * out, cy = H2 * 0.45, sk = H2 * 0.03, x1 = W * e;
    ctx.save(); ctx.fillStyle = 'rgba(10,8,24,' + (0.6 * out).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H2);
    const band = (g2, col) => { ctx.beginPath(); ctx.moveTo(-10, cy - bh / 2 + sk - g2); ctx.lineTo(x1 + 10, cy - bh / 2 - sk - g2); ctx.lineTo(x1 + 10, cy + bh / 2 - sk + g2); ctx.lineTo(-10, cy + bh / 2 + sk + g2); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
    band(22, ENCRE); band(12, OR); band(0, D.col[3]); ctx.save(); ctx.clip(); ctx.fillStyle = D.col[4]; const st = W / 5;
    for (let i = -3; i < 9; i++) { const x = i * st + (t * 9) % st; ctx.beginPath(); ctx.moveTo(x + 300, 0); ctx.lineTo(x + 300 + st * 0.42, 0); ctx.lineTo(x + st * 0.42 - 100, H2); ctx.lineTo(x - 100, H2); ctx.closePath(); ctx.fill(); }
    const pic = UT.Assets.toyPic(f.charId, f.skinId); if (pic) { const pw = W * 0.92, ph = pw * pic.height / pic.width; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(pic, W * 0.5 - pw / 2 - (1 - e) * W * 0.6 + t * 0.6, cy - H2 * (0.235 + (lignes(D).length - 1) * 0.012), pw, ph); }
    ctx.restore();
    if (!D._let) { const q = toile(64, 64); jeu.call(UT.Mouv, q.getContext('2d'), g, 64, 64); } // le jeu prépare les couleurs de l'attaque
    const LT = UT.Lettres, LIG = lignes(D), nl = LIG.length, n = LIG.reduce((m, q) => m + q.S.length, 0), T0 = 7, GAP = 1.6, HIT = T0 + n * GAP + 5; ctx.globalAlpha = out;
    const h = Math.min(H2 * [0, 0.1, 0.088, 0.07][nl], W * 0.84 / Math.max(...LIG.map(q => q.w)) * 100), u = h / 100, fs = h / 0.74, pas = h * 1.2, slam = clamp(1 - (t - HIT) / 12, 0, 1) * (t >= HIT ? 1 : 0), jit = slam * 16;
    ctx.translate(W * 0.5 + Math.sin(t * 2.3) * jit, cy + H2 * 0.188 - (nl - 1) * pas * 0.3 + Math.cos(t * 2.9) * jit); ctx.rotate(-Math.atan2(sk * 2, W));
    const ex = t >= HIT && UT.Mouv.fx(f.charId, D.cutFx || 2); if (ex) UT.Sprites.drawVfx(ctx, ex, 0, 0, W * 0.95 * (1 - 0.45 * slam * slam), { alpha: 0.85 });
    const L = []; let rang = 0; LIG.forEach((T, li) => { for (const q of T.S) { const m = rang++, k = clamp((t - T0 - m * GAP) / 6, 0, 1); if (k > 0) L.push({ c: q.c, im: LT.lettre(q.c, D._let[m % D._let.length], 260), x: (q.x + q.g.w / 2 - T.w / 2) * u, z: (1 + (1 - k) * (1 - k) * 1.8) * (1 + 0.12 * slam), y: (li - (nl - 1) / 2) * pas + (t > HIT ? Math.sin(t * 0.25 - m * 0.6) * h * 0.04 : 0), w: q.g.w * u }); } });
    const each = quoi => { for (const l of L) { ctx.save(); ctx.translate(l.x, l.y); ctx.scale(l.z * u, l.z * u); ctx.drawImage(l.im[quoi], l.im.x, l.im.y, l.im.L, l.im.H); ctx.restore(); } }; ctx.imageSmoothingQuality = 'high';
    each('dos'); if (D.deco && t >= HIT) { ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; D.deco(ctx, L, t, fs); ctx.restore(); } each('face');
    const TM = LT.mesure('TOY MOUV'), kz = 0.78; for (const quoi of ['dos', 'face']) for (const q of TM.S) { const im = LT.lettre(q.c, 'or', 160); ctx.save(); ctx.translate((q.x + q.g.w / 2 - TM.w / 2) * kz, -(nl - 1) / 2 * pas - h * 0.5 - 78); ctx.scale(kz, kz); ctx.drawImage(im[quoi], im.x, im.y, im.L, im.H); ctx.restore(); }
    ctx.restore();
  };

  // ---------- combats ----------
  S.montage = async noms => {
    for (const [n, o0, fen, ko] of K.MONTAGE) {
      if (noms && !noms.includes(n)) continue; const o = Object.assign({}, o0, { essais: 40, cam: { vise: 1, marge: ko ? 600 : 470, vif: 0.2, haut: 60, max: 2.4 } });
      if (n === 'm08') o.joueurs = o.joueurs.map(j => j.id === 'toumi' ? Object.assign({}, j, { id: 'nasta' }) : j);
      const b = K.meilleur(o, 1100, fen, ko); if (!b) { K.log[n] = 'rien'; continue; } await K.filme(n, Object.assign(o, b, { duree: fen + 36 })); K.log[n].b = b;
    }
  };
  const place = (...X) => m => { m.fighters.forEach((f, i) => { f.x = X[i]; f.y = 0; f.state = 'idle'; f.grounded = true; f.facing = i ? (X[i] > X[0] ? -1 : 1) : (X[1] > X[0] ? 1 : -1); }); };
  S.mouvs = async noms => {
    for (const [n, J2, lieu, X, d, sur, marge, haut, vitesse] of [
      ['t_elsaho', ['elsaho', 'nasta', 'yac6'], 'jade', [-190, 120, 215], 200, [0, 1, 2], 170], ['t_mtn', ['mtn', 'branlyx', 'tkn', 'banane'], 'port', [-230, 20, 120, 220], 250, [0, 1, 2, 3], 330, 150, i => i < 92 || i > 148 ? 1 : 1.6],
      ['t_tyzus', ['tyzus', 'elsaho', 'dadil', 'yohan'], 'pomme', [0, -190, 180, 270], 230, [0, 1, 2], 190], ['t_nasta', ['nasta', 'dadil', 'bena'], 'velodrome', [-190, 130, 220], 190, [0, 1, 2], 170],
      ['t_yac6', ['yac6', 'elsaho', 'yohan'], 'stade', [0, -150, 160], 200, [0, 1, 2], 200], ['t_toyran', ['toyran', 'elsaho', 'nasta', 'bena'], 'garde', [0, -190, 180, 280], 220, [0, 1, 2], 200]]) {
      if (noms && !noms.includes(n)) continue;
      await K.filme(n, { joueurs: J(...J2), lieu, graine: 3, avant: 14, duree: d, vitesse, cam: { sur, marge, max: 2.3, haut: haut || 60 }, prepare: place(...X), pilote(m, t) { const a = m.fighters[0]; if (t === 18) a.mouvG = 100; a.k = { mouv: t === 20 }; } });
    }
  };
  S.autres = async noms => {
    const ok = n => !noms || noms.includes(n), cam = (sur, marge) => ({ sur, marge, max: 2.4, haut: 60, vif: 0.12 });
    if (ok('g_fioun')) await K.filme('g_fioun', { joueurs: J('dadil', 'elsaho'), lieu: 'canebiere', graine: 2, avant: 14, duree: 140, cam: Object.assign(cam([0, 1], 270), { haut: 110 }), prepare: place(-90, 110), pilote: (m, t) => { for (const f of m.fighters) f.k = {}; const a = m.fighters[0]; if (t === 18) { a.emote = UT.Catalog.emotes.find(e => e.id === 'fioun'); a.k = { taunt: true }; } } });
    if (ok('b03')) await K.filme('b03', { joueurs: J('toyran', 'ngako', 'branlyx', 'tkn'), lieu: 'garde', graine: 4, avant: 10, duree: 80, cam: cam([0, 1, 2], 210), prepare: place(0, -170, 170, 250), pilote: (m, t) => { const [a, b, d, e] = m.fighters; a.k = t === 14 ? { down: true, special: true } : {}; b.k = { right: t > 6 && t < 20 }; d.k = e.k = { left: t > 6 && t < 22 }; } });
    if (ok('b04')) await K.filme('b04', { joueurs: J('toyran', 'elsaho', 'nasta', 'yac6'), lieu: 'garde', graine: 4, avant: 10, duree: 112, cam: cam([0], 460), prepare: place(0, -150, 155, 240), pilote: (m, t) => { if (t === 12) m.fighters[0].damage = 85; } });
  };

  // ---------- ouverture ----------
  S.s_ville = async () => {
    const v = teinte(await I('10A.webp'), 'saturate(0.8) brightness(0.72) contrast(1.1)'), o = await I('assets/ui/toyran-ombre.webp');
    await K.plan('s_ville', 130, i => {
      net(); const e = [30, 36].reduce((m, t) => i >= t ? Math.max(m, Math.exp(-(i - t) / 7)) : m, 0); cadre(v, 1.03 + i * 0.0009, 0.555, 0.42); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(120,190,210,${0.45 * e})`; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
      const m = 0.28 + 0.72 * sort(i / 34), t = 1420 * (0.95 + i * 0.0006), y = H - t * 0.92 * m; c.drawImage(o, W / 2 - t / 2 - t * 0.015, y, t, t); if (i < 30) { c.fillStyle = '#140d22'; c.fillRect(W / 2 - t * 0.2, y + t * 0.4, t * 0.38, t * 0.1); }
      grains(i, 30, '#9fe8ff', 0.8); vignette(0.6);
    }, null);
  };
  S.s_toys = async () => {
    await cles(); const L = ['nasta', 'dadil', 'mtn', 'elsaho'], P = []; for (const id of L) { let q; for (let k = 0; k < 100 && !(q = UT.Assets.toyPic(id, id + '_base')); k++) await K.attends(60); P.push(teinte(q, 'grayscale(0.88) sepia(0.12) brightness(0.62) contrast(1.15)')); }
    const cle = teinte(im.cle, 'brightness(0.8)'), so = teinte(await I('assets/histoire/socle.webp'), 'grayscale(.7) brightness(.6)');
    await K.plan('s_toys', 110, i => {
      fond('#05060d'); const d = (L.length - 1) * 760 * doux(i / 100);
      P.forEach((p, k) => { const x = W / 2 + k * 760 - d; if (x < -700 || x > W + 700) return; const h = 1180, w = h * p.width / p.height, y = 1560, prox = Math.exp(-((x - W / 2) ** 2) / 260000); const g = c.createLinearGradient(x, 0, x, 1620); g.addColorStop(0, `rgba(150,190,235,${0.05 + 0.24 * prox})`); g.addColorStop(1, 'rgba(150,190,235,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 130, 0); c.lineTo(x + 130, 0); c.lineTo(x + 480, 1620); c.lineTo(x - 480, 1620); c.fill();
        c.drawImage(so, x - 370, y - 95, 740, 300); c.save(); c.translate(x - w * 0.27, y - h * 0.44); c.scale(-1, 1); c.drawImage(cle, -520, -140, 520, 520 * cle.height / cle.width * 0.8); c.restore(); c.drawImage(p, x - w / 2, y - h, w, h); });
      net(); grains(i, 34, '#b8d4ff', 0.35); vignette(0.75); noir(0.8 - i / 8);
    }, null);
  };
  S.s_reveil = async () => { const g = await I('0D.png'); await K.plan('s_reveil', 120, i => { net(); const t = doux(i / 80); c.filter = `brightness(${(0.5 + 0.58 * t).toFixed(3)}) saturate(${(0.55 + 0.6 * t).toFixed(3)})`; cadre(g, 1.32 - 0.26 * t, 0.475, 0.56 - 0.14 * t); net(); grains(i, 46, '#ffe7a8', 1); vignette(0.6 - 0.3 * t); noir(0.8 - i / 10); }, null); };
  // ---------- les 13 Toys ----------
  S.roster = async noms => {
    const L = UT.CHAR_ORDER.filter(q => q !== 'toyran');
    for (let n = 0; n < L.length; n++) {
      const id = L[n], nm = 'r' + String(n + 1).padStart(2, '0') + '_' + id; if (noms && !noms.includes(nm)) continue; const D = UT.Mouv.DEF[id].col, dr = n % 2 ? -1 : 1; let p; for (let k = 0; k < 100 && !(p = UT.Assets.toyPic(id, id + '_base')); k++) await K.attends(60); const nom = UT.CHARS[id].name.toUpperCase();
      await K.plan(nm, 40, i => {
        fond(D[3]); const e = sort(i / 7); c.fillStyle = D[4]; for (let k = -4; k < 9; k++) { const x = k * 240 + (i * 5 * dr) % 240; c.beginPath(); c.moveTo(x + 420, 0); c.lineTo(x + 530, 0); c.lineTo(x + 50, H); c.lineTo(x - 60, H); c.fill(); }
        c.fillStyle = 'rgba(10,8,24,.2)'; for (let y = 0; y < 18; y++) for (let x = 0; x < 26; x++) { c.beginPath(); c.arc(x * 44 + (y % 2) * 22, H - y * 40, Math.max(0, 16 - y * 0.95), 0, TAU); c.fill(); }
        c.save(); c.translate(W / 2, 1330); c.rotate(-0.06 * dr); c.fillStyle = ENCRE; c.fillRect(-W, -140, W * 2, 280); c.fillStyle = D[2] || OR; c.fillRect(-W, -150, W * 2, 12); c.fillRect(-W, 138, W * 2, 12); c.restore();
        const h = 1700 * (1.12 - 0.1 * e + i * 0.0014), w = h * p.width / p.height; c.drawImage(p, W / 2 + dr * ((1 - e) * 620 - i * 0.9) - w / 2, 170, w, h);
        if (i > 3) { const q = claque((i - 3) / 7); c.save(); c.translate(W / 2 + dr * i * 0.6, 1345); c.rotate(-0.06 * dr); const z = 1.9 - 0.9 * q, h2 = Math.min(190, 880 / LOGO.mesure(nom).w * 100); c.scale(z, z); c.globalAlpha = clamp((i - 3) / 3, 0, 1); LOGO.mot(c, nom, 0, 0, h2, 'multi', 0); LOGO.mot(c, nom, 0, 0, h2, 'multi', 1); c.restore(); }
        net(); blanc(0.8 - i / 5);
      }, null);
    }
  };
  // ---------- histoire, Toyran, logo ----------
  S.histoire = async () => {
    const L = [['h3', '5D1.webp', 0.775, 1], ['h5', '7D1.webp', 0.52], ['h9', '4D1.webp', 0.47], ['h_carte', 'C6.webp', 0.5]];
    for (let n = 0; n < L.length; n++) { const [nom, f, fx, vit] = L[n], g = await I(f), s = n % 2 ? 1 : -1; await K.plan(nom, 80, i => { net(); const e = sort(i / 10); cadre(g, 1.28 - 0.2 * e + i * 0.0011, fx + s * (0.02 - i * 0.0006), 0.5); if (vit) vitesse(i, 18, '#fff', 0.5); vignette(0.35); blanc(0.75 - i / 6); }, null); }
  };
  S.s_toyran = async () => {
    const g = await I('10D1.webp'), n = teinte(g, 'brightness(0.09) saturate(.6)');
    await K.plan('s_toyran', 220, i => {
      net(); const F = 100, z = i < F ? 1.62 - i * 0.0012 : 1.34 - 0.3 * sort((i - F) / 16) + (i - F) * 0.0007, fy = i < F ? 0.4 : 0.46; cadre(n, z, 0.5, fy); const e = [30, 62, F].reduce((m, t) => i >= t ? Math.max(m, Math.exp(-(i - t) / (t === F ? 14 : 5))) : m, 0);
      c.globalAlpha = i < F ? 0.55 * e : 1; cadre(g, z, 0.5, fy); c.globalAlpha = 1; if (i >= F) blanc(0.95 - (i - F) / 9); net(); grains(i, 40, i < F ? '#9fe8ff' : '#ffd98a', 1.6); vignette(0.5); noir(1 - i / 12);
    }, null);
  };
  S.e_logo = async () => {
    const l = await I('assets/ui/logo.webp'), v = teinte(await I('10A.webp'), 'saturate(.8) brightness(.36) blur(6px)'), Y = 600;
    await K.plan('e_logo', 270, i => {
      net(); cadre(v, 1.06 + i * 0.0005, 0.555, 0.45); vignette(0.75); const q = clamp(i / 9, 0, 1), w = 1000 * (2.7 - 1.7 * q * q) * (1 + i * 0.00022), h = w * l.naturalHeight / l.naturalWidth, j = i >= 9 ? Math.exp(-(i - 9) / 8) * 26 : 0;
      if (i >= 9) { const r = K.graine(3), k = i - 9; for (let a = 0; a < 90; a++) { const an = r() * TAU, sp = 6 + r() * 20, s = 4 + r() * 10, x = W / 2 + Math.cos(an) * sp * 0.75 * k * Math.exp(-k * 0.012), y = Y + Math.sin(an) * sp * k * Math.exp(-k * 0.012) + k * k * 0.018, al = clamp(1.25 - k / (40 + r() * 70), 0, 1); if (!al) continue; c.globalAlpha = al; c.fillStyle = ['#ffb21f', '#38d6ff', '#8a3cff', '#fff'][a % 4]; c.save(); c.translate(x, y); c.rotate(k * 0.12 + a); c.fillRect(-s, -s / 2, s * 2, s); c.restore(); } c.globalAlpha = 1; }
      c.globalAlpha = clamp(i / 4, 0, 1); c.drawImage(l, W / 2 - w / 2 + (Math.random() - 0.5) * j, Y - h / 2 + (Math.random() - 0.5) * j, w, h); c.globalAlpha = 1; if (i >= 9) blanc(1 - (i - 9) / 14);
    }, null);
  };
  // ---------- titres et phrases ----------
  S.titres = async () => {
    const O = 'or', C = 'cyan', E = {}, B = { eclats: E, larg: 800 };
    for (const [n, L, o] of [['mot_figee', [['MARSEILLE', O, 210], ['EST FIGÉE', C, 160]], B], ['mot_aussi', [['TOUS LES TOYS', O, 210], ['AUSSI', C, 165]], B], ['mot_sauf', [['SAUF UN', O, 240]], B], ['titre_sortie', [['SORT CE', O, 210], ['WEEK-END', C, 190]], { larg: 850 }], ['mot_ou', [['PC • MOBILE • MANETTE', C, 80], ['SEUL, À DEUX OU EN LIGNE', C, 80]], { larg: 880, ecart: 0.42 }],
      ['titre_13toys', [['13 TOYS', O, 250]], B], ['titre_arenes', [['10 ARÈNES', C, 240]], B], ['titre_pitie', [['ZÉRO', O, 220], ['PITIÉ', C, 170]], B], ['titre_tousla', [['ILS SONT', O, 200], ['TOUS LÀ', C, 170]], B], ['titre_histoire', [['MODE', O, 210], ['HISTOIRE', C, 170]], B], ['titre_toyran', [['TOYRAN', 'violet', 240]], B]]) await K.png(n, LOGO.bloc(1080, 620, L, o));
  };
  S.textes = async L => { for (let i = 0; i < L.length; i++) { const q = toile(1080, 300), x = q.getContext('2d'), [t, px, col] = L[i]; x.font = `900 ${px}px "Segoe UI Black","Segoe UI"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const R = t.split('\n'); R.forEach((l, k) => { const y = 150 + (k - (R.length - 1) / 2) * px * 1.15; x.strokeStyle = '#08081a'; x.lineWidth = px * 0.17; x.strokeText(l, 540, y); x.fillStyle = col; x.fillText(l, 540, y); }); await K.png('texte' + i, q); } };
})();
