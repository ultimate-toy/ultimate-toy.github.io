// ============================================================
//  ULTIMATE TOY - Nettoyage et découpage des planches en grille
//  Le même fichier sert deux fois : dans la page, et dans un « worker » (un fil à part),
//  pour que les planches des Toy Mouv se préparent sans jamais figer l'image.
// ============================================================
(function (G) {
  const median = a => { const s = a.slice().sort((p, q) => p - q); return s[s.length >> 1]; };
  // mk(largeur, hauteur) : fabrique une surface de dessin (canvas dans la page, OffscreenCanvas dans le worker)
  function cutGrid(img, spec, mk) {
    const [g, , perFrameFeet] = spec, center = perFrameFeet === 'center';
    const cols = g === 'A' || g === 'Q' ? 4 : g === 'S' ? 1 : g === 'C' ? 2 : 3, rows = g === 'S' ? 1 : g === 'Q' ? 3 : 2, W = img.naturalWidth, H = img.naturalHeight, cw = W / cols, chh = H / rows;
    const src = mk(W, H);
    const sx = src.getContext('2d', { willReadFrequently: true }); sx.drawImage(img, 0, 0);
    const d = sx.getImageData(0, 0, W, H).data;
    const cells = [];
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const X0 = Math.round(q * cw), Y0 = Math.round(r * chh), X1 = Math.round((q + 1) * cw), Y1 = Math.round((r + 1) * chh);
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, cx = 0, cn = 0;
      for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
        const o = (y * W + x) * 4;
        if (d[o + 3] <= 40) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (d[o] + d[o + 1] + d[o + 2] < 200) { cx += x - X0; cn++; }
      }
      cells.push(x1 < 0 ? null : { X0, Y0, x0, y0, x1, y1, bx: cn ? cx / cn : (x0 + x1) / 2 - X0 });
    }
    const ok = cells.filter(Boolean);
    if (!ok.length) return [];
    // même ligne de pieds et même axe pour toute la planche : les pas en avant / sauts restent visibles, sans tremblement
    const feet = median(ok.map(k => k.y1 - k.Y0)), axis = median(ok.map(k => k.bx));
    return cells.map(k => {
      if (!k) return null;
      const P = 2, w = k.x1 - k.x0 + 1, h = k.y1 - k.y0 + 1;
      const c = mk(w + P * 2, h + P * 2);
      c.getContext('2d').drawImage(src, k.x0, k.y0, w, h, P, P, w, h);
      if (center) return { c, w: c.width, h: c.height, ax: c.width / 2, ay: c.height / 2, top: P };
      const ay = (perFrameFeet ? k.y1 : k.Y0 + feet) - k.y0 + P + 1;
      return { c, w: c.width, h: c.height, ax: k.X0 + axis - k.x0 + P, ay, top: P };
    });
  }

  // Nettoie une planche de Toy Mouv : retire le voile presque transparent et les poussières laissés par le détourage
  // (ils dessineraient un rectangle pâle autour du Toy). Un dessin qui déborde un peu de sa case y est
  // remis en entier : chaque grand morceau va dans la case de son centre, les petits (gouttes, éclats)
  // suivent le grand morceau le plus proche, et les cases sont agrandies d'un quart.
  function clean(im, cols, rows, mk) {
    const W = im.naturalWidth || im.width, H2 = im.naturalHeight || im.height, c = mk(W, H2);
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0);
    const cw = W / cols, ch = H2 / rows, mx = Math.round(cw / 8), my = Math.round(ch / 8), W2 = W + mx * 2 * cols, H3 = H2 + my * 2 * rows;
    const out = x.createImageData(W2, H3), o32 = new Uint32Array(out.data.buffer);
    const D = x.getImageData(0, 0, W, H2), s32 = new Uint32Array(D.data.buffer), d = D.data, N = W * H2;
    for (let i = 3; i < d.length; i += 4) d[i] = d[i] < 60 ? 0 : d[i] > 200 ? 255 : Math.round((d[i] - 60) / 140 * 255);
    const seen = new Uint8Array(N), L = new Int32Array(N), parts = [];
    let end = 0;
    for (let s = 0; s < N; s++) {
      if (seen[s] || !d[s * 4 + 3]) continue;
      const from = end; L[end++] = s; seen[s] = 1;
      let sx = 0, sy = 0, x0 = W, x1 = 0, y0 = H2, y1 = 0;
      const see = q => { if (!seen[q] && d[q * 4 + 3]) { seen[q] = 1; L[end++] = q; } };
      for (let n = from; n < end; n++) {
        const p = L[n], px = p % W, py = (p / W) | 0;
        sx += px; sy += py;
        if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
        if (px) see(p - 1); if (px < W - 1) see(p + 1); if (py) see(p - W); if (py < H2 - 1) see(p + W);
      }
      const n = end - from;
      if (n < 60) end = from; // poussière
      else parts.push({ from, end, n, cx: sx / n, cy: sy / n, x0, x1, y0, y1 });
    }
    const big = parts.filter(p => p.n > 12000);
    for (const p of parts) {
      let ref = p;
      const cell = q => Math.floor(q.cx / cw) + cols * Math.floor(q.cy / ch);
      // (une case faite seulement de petits morceaux, comme des étoiles, les garde pour elle)
      if (p.n <= 12000 && big.some(b => cell(b) === cell(p))) {
        let best = Infinity;
        for (const b of big) { const dist = Math.hypot(Math.max(b.x0 - p.cx, 0, p.cx - b.x1), Math.max(b.y0 - p.cy, 0, p.cy - b.y1)) + Math.hypot(b.cx - p.cx, b.cy - p.cy) * 0.05; if (dist < best) { best = dist; ref = b; } }
      }
      const ox = mx * (2 * Math.floor(ref.cx / cw) + 1), oy = my * (2 * Math.floor(ref.cy / ch) + 1);
      for (let n = p.from; n < p.end; n++) {
        const X = L[n] % W + ox, Y = ((L[n] / W) | 0) + oy;
        if (X >= 0 && Y >= 0 && X < W2 && Y < H3) o32[Y * W2 + X] = s32[L[n]];
      }
    }
    c.width = W2; c.height = H3;
    x.putImageData(out, 0, 0);
    c.naturalWidth = W2; c.naturalHeight = H3;
    return c;
  }

  function hexRGB(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  // Repeint les vêtements d'une image déjà dessinée sur x (fx : voir SKIN_FX dans js/sprites.js)
  function peindre(x, CW, CH, fr, fx) {
    const SK = CW / fr.w;
    const im = x.getImageData(0, 0, CW, CH), d = im.data;
    if (fx.copy) {
      for (let o = 0; o < d.length; o += 4) {
        if (!d[o + 3]) continue;
        const l = (d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11) / 255;
        d[o] = 18 + 130 * l; d[o + 1] = 22 + 205 * l; d[o + 2] = 40 + 190 * l;
      }
      return x.putImageData(im, 0, 0);
    }
    const L = fx.light && hexRGB(fx.light), R = fx.red && hexRGB(fx.red), K = fx.cloth && hexRGB(fx.cloth), P = fx.pink && hexRGB(fx.pink), O = fx.orange && hexRGB(fx.orange), Y = fx.raye && hexRGB(fx.raye);
    const hh = Math.max(1, fr.ay - fr.top);
    // cheveux bruns et habit noir : la teinte moyenne autour de chaque point sombre dit si c'est une mèche (on n'y touche pas)
    let meche = null;
    if (K && fx.brun) {
      const Q = CW + 1, A = new Float32Array(Q * (CH + 1)), N = new Float32Array(Q * (CH + 1)), z = Math.max(2, Math.round(5 * SK));
      for (let y = 0; y < CH; y++) for (let xx = 0, a = 0, n = 0; xx < CW; xx++) {
        const o = (y * CW + xx) * 4, m = Math.max(d[o], d[o + 1], d[o + 2]);
        if (d[o + 3] > 200 && m < 95 && m > 14) { a += (d[o] - d[o + 2]) / m; n++; }
        const i = (y + 1) * Q + xx + 1; A[i] = A[i - Q] + a; N[i] = N[i - Q] + n;
      }
      meche = (xx, y) => { const a = Math.max(0, xx - z), b = Math.min(CW, xx + z + 1), c = Math.max(0, y - z) * Q, e = Math.min(CH, y + z + 1) * Q; return A[e + b] - A[e + a] - A[c + b] + A[c + a] > fx.brun * (N[e + b] - N[e + a] - N[c + b] + N[c + a]); };
    }
    for (let y = 0; y < CH; y++) {
      const ry = (y / SK - fr.top) / hh;           // 0 = haut de la tête, 1 = pieds
      const body = ry > (fr.pic && fx.haut || 0.3) && ry < 0.92; // haut : grandes illustrations où le vêtement monte plus haut que 0.3
      if (!body) continue;
      for (let xx = 0; xx < CW; xx++) {
        const o = (y * CW + xx) * 4;
        if (d[o + 3] < 30) continue;
        const r = d[o], g = d[o + 1], b = d[o + 2];
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        const lum = (r + g + b) / 3, sat = mx ? (mx - mn) / mx : 0;
        let T = null, k = 0;
        if (P && r > 140 && r - g > 10 && b >= g - 4 && r >= b - 6 && ry < 0.75) { T = P; k = lum / 290; }
        // t-shirt orange (Yac6) : très saturé, plus que la peau
        else if (O && sat > 0.72 && r > 140 && r > g * 1.25 && g > b * 1.3 && ry < (fr.basHaut || 0.66)) { T = O; k = Math.min(1, lum / 140); }
        else if (L && lum > 150 && sat < 0.22 && ry < (fx.lightMax || 0.72)) { T = L; k = lum / 255; }
        else if (fx.uni && lum > 48 && ry < 0.72 && sat > 0.28 && (g > r * 1.08 || b > r * 1.08 || (g > r * 0.8 && b < g * 0.7))) { T = L; k = 0.8; }
        else if (R && sat > 0.55 && r > g * 2.4 && r > b * 2 && lum < 170) { T = R; k = Math.min(1, lum / 110); }
        else if (K && (!fx.moitie || (xx / SK < fr.ax) === (ry < 0.66)) && (!fx.moitie || ry > 0.6 || r - b < 10) && mx < 95 && lum > 14 && sat < 0.5 && ry < (fx.clothMax || 1) && ry > (fx.clothMin || 0) && !(meche && meche(xx, y))) { T = K; k = 0.35 + 0.65 * lum / 95; }
        if (!T) continue;
        if (fx.bande && ry > fx.bande[0] && ry < fx.bande[1]) { T = fx.bandeCol || [44, 42, 50]; if (fx.bandeCol) k = 0.8; }
        if (Y) { if (ry < 0.43) continue; if (Math.floor(ry * 17) % 2) T = Y; } // pas sur les dents
        d[o] = Math.min(255, T[0] * k * 1.25); d[o + 1] = Math.min(255, T[1] * k * 1.25); d[o + 2] = Math.min(255, T[2] * k * 1.25);
      }
    }
    x.putImageData(im, 0, 0);
  }

  if (typeof document !== 'undefined') { G.UT.Decoupe = { cutGrid, clean, peindre }; return; }

  // ---------------- Côté worker ----------------
  const mk = (w, h) => new OffscreenCanvas(w, h);
  // découpe les images d'un Toy dans ses planches (fx : en les repeignant aux couleurs d'une tenue), et les renvoie une à une
  async function images({ n, planches, frames, K, fx, bmps }) {
    const rends = (i, src, sx, sy, sw, sh, fr) => {
      const c = mk(fr.w, fr.h), x = c.getContext('2d', { willReadFrequently: true }); // dessin par le processeur : l'image est prête tout de suite
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
      x.drawImage(src, sx, sy, sw, sh, 0, 0, fr.w, fr.h);
      if (fx) peindre(x, fr.w, fr.h, fr, fx);
      const b = c.transferToImageBitmap(); G.postMessage({ n, i, b }, [b]);
    };
    for (const { b, i, fr } of bmps || []) { rends(i, b, 0, 0, b.width, b.height, fr); b.close(); }
    for (let a = 0; a < (planches || []).length; a++) {
      const r = await fetch(planches[a]); if (!r.ok) throw new Error('planche ' + r.status);
      const im = await createImageBitmap(await r.blob());
      frames.forEach(([p, x, y, w, h, ax, ay, top], i) => {
        if (p !== a) return;
        const W = Math.max(1, Math.round(w * K)), H = Math.max(1, Math.round(h * K));
        rends(i, im, x, y, w, h, { w: W, h: H, ax: ax * W / w, ay: ay * H / h, top: top * H / h });
      });
      im.close();
    }
  }
  G.onmessage = async e => {
    const { n, urls, cols, rows, spec } = e.data;
    if (e.data.frames || e.data.bmps) { try { await images(e.data); } catch (err) { } return G.postMessage({ n, fini: true }); }
    try {
      let b = null;
      for (const u of urls) { const r = await fetch(u); if (r.ok) { b = await r.blob(); break; } }
      if (!b) return G.postMessage({ n, absent: true });
      const im = await createImageBitmap(b), cells = cutGrid(clean(im, cols, rows, mk), spec, mk);
      im.close();
      const move = [];
      for (const f of cells) if (f) { f.c = f.c.transferToImageBitmap(); move.push(f.c); }
      G.postMessage({ n, cells }, move);
    } catch (err) { G.postMessage({ n, err: String(err) }); }
  };
})(typeof window !== 'undefined' ? window : self);
