// plans dessinés : ouverture, cartes des Toys, mode Histoire, logo, titres
(() => {
  const K = window.KAM, { W, H, c } = K, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
  const doux = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, sort = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3), claque = t => { t = clamp(t, 0, 1); const q = 1.9; return 1 + (q + 1) * Math.pow(t - 1, 3) + q * Math.pow(t - 1, 2); };
  const DIR = 'Images%20histoire/', im = {}; const I = async n => im[n] || (im[n] = await K.image(n.includes('/') ? n : DIR + n));
  const toile = (w, h) => { const q = document.createElement('canvas'); q.width = w; q.height = h; return q; };
  const net = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; };
  const fond = col => { net(); c.fillStyle = col; c.fillRect(0, 0, W, H); };
  const teinte = (img, filtre) => { const q = toile(img.width || img.naturalWidth, img.height || img.naturalHeight), x = q.getContext('2d'); x.filter = filtre; x.drawImage(img, 0, 0); return q; };
  // image plein écran, z = zoom, (fx, fy) = point visé
  const cadre = (g, z, fx = 0.5, fy = 0.5) => { const w = g.width || g.naturalWidth, h = g.height || g.naturalHeight, s = Math.max(W / w, H / h) * z; const x = clamp(W / 2 - fx * w * s, W - w * s, 0), y = clamp(H / 2 - fy * h * s, H - h * s, 0); c.drawImage(g, x, y, w * s, h * s); };
  const vignette = (a = 0.7) => { const g = (H > W ? c.createRadialGradient(W / 2, H / 2, W * 0.5, W / 2, H / 2, H * 0.62) : c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62)); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(3,4,10,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  const bandes = (h = 132) => { net(); c.fillStyle = '#000'; c.fillRect(0, 0, W, h); c.fillRect(0, H - h, W, h); };
  const noir = a => { if (a <= 0) return; net(); c.fillStyle = `rgba(0,0,0,${clamp(a, 0, 1)})`; c.fillRect(0, 0, W, H); };
  const blanc = a => { if (a <= 0) return; net(); c.fillStyle = `rgba(255,255,255,${clamp(a, 0, 1)})`; c.fillRect(0, 0, W, H); };
  const grains = (i, n, col, v = 1, seed = 5) => { const r = K.graine(seed); for (let k = 0; k < n; k++) { const x = (r() * W + i * v * (0.3 + r()) * 0.9) % W, y = ((r() * H - i * v * (0.2 + r() * 0.8)) % H + H) % H, s = 1 + r() * 3.4; c.globalAlpha = (0.15 + 0.4 * r()) * (0.6 + 0.4 * Math.sin(i * 0.05 * v + k)); c.fillStyle = col; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); } c.globalAlpha = 1; };
  const vitesse = (i, n, col, a) => { const r = K.graine(40 + (i >> 1)); c.globalAlpha = a; c.fillStyle = col; for (let k = 0; k < n; k++) { const y = r() * H, x = r() * W * 1.2 - 200, l = 200 + r() * 700; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y + 2 + r() * 4); c.lineTo(x, y + 4 + r() * 5); c.fill(); } c.globalAlpha = 1; };
  // découpe une case d'une planche à fond magenta
  const coupe = async (n, x, y, w, h) => {
    const g = await I(n), q = toile(w, h), t = q.getContext('2d', { willReadFrequently: true }); t.drawImage(g, x, y, w, h, 0, 0, w, h); const d = t.getImageData(0, 0, w, h), p = d.data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let i = 0; i < p.length; i += 4) { const m = Math.min(p[i], p[i + 2]) - p[i + 1], a = clamp(1 - (m - 30) / 150, 0, 1); if (m > 30) { const k = Math.min(p[i], p[i + 2]) - p[i + 1]; p[i] -= k * 0.9; p[i + 2] -= k * 0.9; } p[i + 3] = a < 0.12 ? 0 : a * 255; if (a > 0.5) { const X = i / 4 % w, Y = (i / 4 / w) | 0; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; } }
    t.putImageData(d, 0, 0); const o = toile(x1 - x0 + 3, y1 - y0 + 3); o.getContext('2d').drawImage(q, -x0 + 1, -y0 + 1); return o;
  };
  const cles = async () => { if (im.cle) return; const g = await I('C5.png'), w = g.naturalWidth / 3, h = g.naturalHeight / 2; im.cle = await coupe('C5.png', 0, 0, w, h); im.tranche = await coupe('C5.png', w, 0, w, h); };
  K.HO = { I, toile, net, fond, teinte, cadre, vignette, noir, blanc, grains, vitesse, clamp, doux, sort, claque, cles, im };
  const S = K.SC = {};
  const ENCRE = '#0a0818';

  // ---------- 1. la clé, dans le noir ----------
  S.s_cle = async () => {
    await cles(); const T = [36, 80, 124, 168];
    await K.plan('s_cle', 252, i => {
      fond('#000'); let a = 0, lum = 0.1; for (const t of T) { a += Math.PI / 2 * claque((i - t) / 14); if (i >= t) lum = Math.max(lum, 0.1 + 0.95 * Math.exp(-(i - t) / 26)); }
      const s = Math.abs(Math.cos(a)), z = (1.02 + i * 0.0009) * 980 / im.cle.width, sec = T.some(t => i >= t && i < t + 6) ? 1 : 0;
      const g = c.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 820); g.addColorStop(0, `rgba(120,78,18,${0.5 * lum})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.save(); c.translate(W / 2 + sec * (i % 2 ? 5 : -5), H / 2); c.filter = `brightness(${(0.12 + lum).toFixed(3)}) contrast(1.1)`;
      if (s > 0.16) { c.scale(z, z * s); c.drawImage(im.cle, -im.cle.width / 2, -im.cle.height / 2); } else { const w = im.cle.width / im.tranche.width; c.scale(z * w, z * w); c.drawImage(im.tranche, -im.tranche.width / 2, -im.tranche.height / 2); }
      c.restore(); net(); grains(i, 30, '#ffd98a', 0.5); vignette(0.85); bandes(); noir(1 - i / 30); noir((i - 212) / 20);
    }, null);
  };
  // ---------- 2. Marseille, et l'ombre ----------
  S.s_ville = async () => {
    const v = teinte(await I('10A.webp'), 'saturate(0.75) brightness(0.62) contrast(1.1)'), o = await I('assets/ui/toyran-ombre.webp');
    await K.plan('s_ville', 300, i => {
      net(); const e = [150, 158, 236].reduce((m, t) => i >= t ? Math.max(m, Math.exp(-(i - t) / 7)) : m, 0);
      cadre(v, 1.06 + i * 0.0006, 0.5, 0.42); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(120,190,210,${0.45 * e})`; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
      const m = doux((i - 90) / 130), t = 1180 * (0.94 + i * 0.0003); c.drawImage(o, W / 2 - t / 2, H - t * 0.86 * m + (1 - m) * 60, t, t);
      if (i < 150) { c.fillStyle = '#140d22'; const y = H - t * 0.86 * m + (1 - m) * 60; c.fillRect(W / 2 - t * 0.17, y + t * 0.4, t * 0.36, t * 0.1); } // yeux éteints
      grains(i, 26, '#9fe8ff', 0.7); vignette(0.75); bandes(); noir(1 - i / 34); noir((i - 268) / 26);
    }, null);
  };
  // ---------- 3. la ville figée : même la poussière ne bouge plus ----------
  S.s_figes = async () => {
    const f = 'saturate(0.42) brightness(0.6) contrast(1.08)', v = teinte(await I('8A.webp'), f + ' blur(1.5px)'), P = [];
    const g = await I('C4.webp'), w = g.naturalWidth / 4, h = g.naturalHeight / 2;
    for (const [x, y] of [[2, 0], [0, 0], [3, 0], [1, 1], [0, 1], [1, 0], [3, 1]]) P.push(teinte(await coupe('C4.webp', x * w, y * h, w, h), 'saturate(0.55) brightness(0.74)'));
    await K.plan('s_figes', 300, i => {
      net(); const d = i * 1.5; cadre(v, 1.22, 0.42 + i * 0.0003, 0.62);
      P.forEach((p, k) => { const pr = k % 2 ? 0.72 : 1.12, H2 = k % 2 ? 470 : 690, x = 260 + k * 430 - d * pr * 1.3, s = H2 / p.height, y = k % 2 ? 850 : 1010; if (k % 2 === 0) return; c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(x, y - 8, p.width * s * 0.42, 20, 0, 0, TAU); c.fill(); c.drawImage(p, x - p.width * s / 2, y - H2, p.width * s, H2); });
      P.forEach((p, k) => { if (k % 2) return; const H2 = 690, x = 260 + k * 430 - d * 1.46, s = H2 / p.height, y = 1010; c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(x, y - 8, p.width * s * 0.42, 26, 0, 0, TAU); c.fill(); c.drawImage(p, x - p.width * s / 2, y - H2, p.width * s, H2); });
      grains(0, 70, '#ffe7b0', 0, 9); vignette(0.72); bandes(); noir(1 - i / 26); noir((i - 268) / 26);
    }, null);
  };
  // ---------- 4. les Toys, sur leur socle ----------
  S.s_toys = async () => {
    await cles(); const L = ['nasta', 'yac6', 'mtn', 'tyzus', 'dadil', 'banane', 'ngako', 'elsaho'], P = [], G = [];
    for (const id of L) { let q; for (let k = 0; k < 100 && !(q = UT.Assets.toyPic(id, id + '_base')); k++) await K.attends(60); P.push(teinte(q, 'grayscale(0.88) sepia(0.12) brightness(0.55) contrast(1.15)')); }
    const cle = teinte(im.cle, 'brightness(0.75)'), so = teinte(await I('assets/histoire/socle.webp'), 'grayscale(.7) brightness(.6)');
    await K.plan('s_toys', 330, i => {
      fond('#05060d'); const t = doux(i / 262), d = (L.length - 1) * 560 * t, z = 1 + 0.16 * doux((i - 230) / 100);
      c.translate(W / 2, H * 0.56); c.scale(z, z); c.translate(-W / 2, -H * 0.56);
      P.forEach((p, k) => {
        const x = W / 2 + k * 560 - d; if (x < -500 || x > W + 500) return; const h = 690, w = h * p.width / p.height, y = 912, prox = Math.exp(-((x - W / 2) ** 2) / 260000);
        const g = c.createLinearGradient(x, 0, x, 950); g.addColorStop(0, `rgba(150,190,235,${0.02 + 0.2 * prox})`); g.addColorStop(1, 'rgba(150,190,235,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 90, 0); c.lineTo(x + 90, 0); c.lineTo(x + 330, 950); c.lineTo(x - 330, 950); c.fill();
        c.drawImage(so, x - 230, y - 62, 460, 190); c.save(); c.translate(x - w * 0.27, y - h * 0.44); c.scale(-1, 1); c.drawImage(cle, -330, -90, 330, 330 * cle.height / cle.width * 0.8); c.restore(); // la clé : dans le dos
        c.drawImage(p, x - w / 2, y - h, w, h); c.globalAlpha = 0.62 * (1 - prox); c.globalAlpha = 1;
      });
      net(); grains(i, 34, '#b8d4ff', 0.35); vignette(0.88); bandes(); noir(1 - i / 24); noir((i - 306) / 6);
    }, null);
  };
  // ---------- 5. le réveil d'Elsaho ----------
  S.s_reveil = async () => {
    const g = await I('0D.png');
    await K.plan('s_reveil', 260, i => { net(); const t = doux(i / 230); c.filter = `brightness(${(0.45 + 0.62 * t).toFixed(3)}) saturate(${(0.5 + 0.6 * t).toFixed(3)})`; cadre(g, 1.75 - 0.42 * t, 0.55 - 0.05 * t, 0.62 - 0.2 * t); net(); grains(i, 46, '#ffe7a8', 1); vignette(0.72 - 0.3 * t); bandes(); noir(1 - i / 20); }, null);
  };
  // ---------- 6. les 13 Toys, façon « ils sont tous là » ----------
  S.roster = async () => {
    const L = UT.CHAR_ORDER.filter(q => q !== 'toyran');
    for (let n = 0; n < L.length; n++) {
      const id = L[n], D = UT.Mouv.DEF[id].col, dr = n % 2 ? -1 : 1; let p; for (let k = 0; k < 100 && !(p = UT.Assets.toyPic(id, id + '_base')); k++) await K.attends(60);
      const nom = UT.CHARS[id].name.toUpperCase(), sous = UT.CHARS[id].title;
      await K.plan('v2_r' + String(n + 1).padStart(2, '0') + '_' + id, 58, i => {
        fond(D[3]); const e = sort(i / 7);
        c.fillStyle = D[4]; for (let k = -3; k < 14; k++) { const x = k * 240 + (i * 5 * dr) % 240; c.beginPath(); c.moveTo(x + 260, 0); c.lineTo(x + 370, 0); c.lineTo(x + 50, H); c.lineTo(x - 60, H); c.fill(); }
        // trame de BD
        c.fillStyle = 'rgba(10,8,24,.2)'; for (let y = 0; y < 13; y++) for (let x = 0; x < 46; x++) { c.beginPath(); c.arc(x * 44 + (y % 2) * 22, H - y * 40, Math.max(0, 15 - y * 1.25), 0, TAU); c.fill(); }
        c.save(); c.translate(W / 2, H / 2); c.rotate(-0.05 * dr); c.fillStyle = ENCRE; c.fillRect(-W, 208, W * 2, 236); c.fillStyle = D[2] || '#ffd23f'; c.fillRect(-W, 200, W * 2, 10); c.fillRect(-W, 442, W * 2, 10); c.restore();
        const h = 1560 * (1.12 - 0.1 * e + i * 0.0011), w = h * p.width / p.height, x = W / 2 + dr * (300 + (1 - e) * 700 - i * 0.9), y = 40 - h * 0.02;
        c.save(); c.translate(x, 0); if (dr < 0) c.scale(1, 1); c.globalAlpha = 0.9; c.fillStyle = ENCRE; c.globalAlpha = 1;
        c.drawImage(p, -w / 2, y, w, h); c.restore();
        // nom
        const q = claque((i - 3) / 7); if (i > 3) {
          c.save(); c.translate(W / 2 - dr * 330 + dr * i * 0.8, H / 2 + 318); c.rotate(-0.05 * dr); const z = 1.9 - 0.9 * q, h2 = Math.min(165, 1150 / LOGO.mesure(nom).w * 100); c.scale(z, z); c.globalAlpha = clamp((i - 3) / 3, 0, 1); LOGO.mot(c, nom, 0, 0, h2, 'multi', 0); LOGO.mot(c, nom, 0, 0, h2, 'multi', 1);
          c.restore();
        }
        net(); blanc(0.8 - i / 5);
      }, null);
    }
  };
  // ---------- 7. le mode Histoire ----------
  const HIST = [['h1', '3D1.webp', 0.35, 0.5], ['h2', '3D2.webp', 0.55, 0.5, 1], ['h3', '5D1.webp', 0.6, 0.55, 1], ['h4', '6D1.webp', 0.62, 0.4, 1], ['h5', '7D1.webp', 0.52, 0.42], ['h6', '8D1.webp', 0.5, 0.55], ['h7', '2D1.webp', 0.4, 0.5], ['h8', '1D.webp', 0.5, 0.45], ['h9', '4D1.webp', 0.45, 0.45], ['h10', '9D1.webp', 0.5, 0.35]];
  S.histoire = async () => {
    for (let n = 0; n < HIST.length; n++) { const [nom, f, fx, fy, vit] = HIST[n], g = await I(f), s = n % 2 ? 1 : -1;
      await K.plan(nom, nom === 'h10' ? 150 : 84, i => { net(); const e = sort(i / 10), z = 1.42 - 0.24 * e + i * 0.0011; cadre(g, z, fx + s * (0.05 - i * 0.0009), fy); if (vit) vitesse(i, 16, '#fff', 0.5); vignette(0.42); blanc(0.75 - i / 6); }, null); }
    const m = await I('C6.webp'); await K.plan('h_carte', 170, i => { net(); const t = sort(i / 150); cadre(m, 2.3 - 1.22 * t, 0.62 - 0.12 * t, 0.2 + 0.3 * t); vignette(0.5); blanc(0.8 - i / 7); }, null);
  };
  // ---------- 8. Toyran ----------
  S.s_toyran = async () => {
    const g = await I('10D1.webp'), n = teinte(g, 'brightness(0.09) saturate(.6)');
    await K.plan('s_toyran', 280, i => {
      net(); const F = 100, z = i < F ? 1.9 - i * 0.0012 : 1.52 - 0.34 * sort((i - F) / 16) + (i - F) * 0.0007, fy = i < F ? 0.42 : 0.44; cadre(n, z, 0.5, fy);
      const e = [30, 62, F].reduce((m, t) => i >= t ? Math.max(m, Math.exp(-(i - t) / (t === F ? 14 : 5))) : m, 0);
      c.globalAlpha = i < F ? 0.55 * e : 1; cadre(g, z, 0.5, fy); c.globalAlpha = 1;
      if (i >= F) blanc(0.95 - (i - F) / 9); net(); grains(i, 40, i < F ? '#9fe8ff' : '#ffd98a', 1.6); vignette(0.6); if (i < F) bandes(); noir(1 - i / 12);
    }, null);
  };
  // ---------- 9. logo et dernière image ----------
  S.e_logo = async () => {
    const l = await I('assets/ui/logo.webp'), v = teinte(await I('10A.webp'), 'saturate(.8) brightness(.34) blur(7px)');
    await K.plan('e_logo', 420, i => {
      net(); cadre(v, 1.1 + i * 0.0004, 0.5, 0.45); vignette(0.85); const q = clamp(i / 9, 0, 1), z = (2.7 - 1.7 * q * q) * (1 + i * 0.00022), w = 1240 * z, j = i >= 9 ? Math.exp(-(i - 9) / 8) * 26 : 0;
      if (i >= 9) { const r = K.graine(3), k = i - 9; c.globalAlpha = 1; for (let a = 0; a < 90; a++) { const an = r() * TAU, sp = 6 + r() * 22, s = 3 + r() * 9, x = W / 2 + Math.cos(an) * sp * k * Math.exp(-k * 0.012), y = 470 + Math.sin(an) * sp * 0.6 * k * Math.exp(-k * 0.012) + k * k * 0.018; const al = clamp(1.25 - k / (40 + r() * 70), 0, 1); if (!al) continue; c.globalAlpha = al; c.fillStyle = ['#ffb21f', '#38d6ff', '#8a3cff', '#fff'][a % 4]; c.save(); c.translate(x, y); c.rotate(k * 0.12 + a); c.fillRect(-s, -s / 2, s * 2, s); c.restore(); } c.globalAlpha = 1; }
      c.globalAlpha = clamp(i / 4, 0, 1); c.drawImage(l, W / 2 - w / 2 + (Math.random() - 0.5) * j, 470 - w * l.naturalHeight / l.naturalWidth / 2 + (Math.random() - 0.5) * j, w, w * l.naturalHeight / l.naturalWidth); c.globalAlpha = 1;
      if (i >= 9) blanc(1 - (i - 9) / 14); noir((i - 380) / 30);
    }, null);
  };
  S.e_fin = async () => {
    const o = await I('assets/ui/toyran-ombre.webp');
    await K.plan('e_fin', 240, i => {
      fond('#000'); const t = 1500 + i * 1.1, x = W / 2 - t / 2 - t * 0.015, y = 40 - t * 0.12, a = doux((i - 26) / 26), cl = i > 118 && i < 128 ? 1 - Math.abs(i - 123) / 5 : 0;
      c.fillStyle = `rgba(20,34,52,${0.6 * a})`; c.fillRect(0, 0, W, H); c.drawImage(o, x, y, t, t); c.fillStyle = '#140d22'; const ey = y + t * 0.4, eh = t * 0.1, ou = Math.max(0, a - cl); c.fillRect(x + t * 0.3, ey, t * 0.4, eh / 2 * (1 - ou)); c.fillRect(x + t * 0.3, ey + eh - eh / 2 * (1 - ou), t * 0.4, eh / 2 * (1 - ou));
      vignette(0.9); if (i > 206) fond('#000');
    }, null);
  };
  // ---------- titres : images transparentes, à poser et animer dans CapCut ----------
  S.titres = async () => {
    const O = 'or', C = 'cyan', B = { eclats: {}, larg: 1450 }, A = { eclats: { ex: 105 }, larg: 1400 }, P = { larg: 1700 };
    for (const [n, L, o] of [['titre_13toys', [['13 TOYS', O, 250]], B], ['titre_arenes', [['10 ARÈNES', C, 230]], B], ['titre_pitie', [['ZÉRO PITIÉ', O, 230]], A], ['titre_tousla', [['ILS SONT TOUS LÀ', O, 230]], A], ['titre_mouv', [['TOY MOUV', C, 250]], B], ['titre_histoire', [['MODE HISTOIRE', O, 230]], B], ['titre_libere', [['LIBÈRE MARSEILLE', C, 230]], B], ['titre_toyran', [['TOYRAN', 'violet', 250]], B],
      ['mot_cle', [['UN TOUR DE CLÉ…', C, 66]], P], ['mot_souffle', [['… ET MARSEILLE RETIENT SON SOUFFLE.', C, 66]], P], ['mot_figes', [['TOUS LES TOYS SONT FIGÉS.', C, 66]], P], ['mot_sauf', [['TOUS… SAUF UN.', O, 72]], P], ['mot_pc', [['PC • MOBILE • MANETTE', C, 76]], P], ['mot_seul', [['SEUL, À DEUX OU EN LIGNE', O, 62]], P], ['mot_descends', [['« NE BOUGE PAS. JE DESCENDS. »', 'violet', 78]], P]]) await K.png('v2_' + n, LOGO.bloc(1920, 460, L, Object.assign({ angle: /^mot/.test(n) ? -0.012 : -0.035 }, o)));
  };
})();
