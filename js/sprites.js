// Ultimate Toy — découpe des vraies planches de sprites (fond retiré, images extraites)
(function () {
  const S = UT.Sprites = {};

  // Retire le fond d'une planche. mode 'alpha' : la planche a déjà de la transparence.
  // mode 'blue' : fond dégradé bleu, retiré par zones connectées.
  S.removeBg = function (img, mode) {
    const W = img.naturalWidth, H = img.naturalHeight;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0);
    const id = x.getImageData(0, 0, W, H), d = id.data, N = W * H;
    if (mode === 'auto') {
      // devine le type de fond : transparent, blanc ou bleu
      let tr = 0, n = 0;
      for (let i = 0; i < N; i += 97) { n++; if (d[i * 4 + 3] < 40) tr++; }
      const cs = [[W - 3, H - 3], [W - 3, (H / 2) | 0], [(W / 2) | 0, H - 3]].map(([px, py]) => { const o = (py * W + px) * 4; return d[o] + d[o + 1] + d[o + 2]; });
      mode = tr > n * 0.1 ? 'alpha' : cs.filter(v => v > 680).length >= 2 ? 'white' : 'blue';
    }
    S.lastMode = mode;
    if (mode === 'dark' || mode === 'darkblue') return darkBg(img, mode === 'darkblue');
    if (mode === 'white') {
      // fond blanc : on retire le blanc relié au bord, et les grandes zones d'un blanc pur
      const bg = new Uint8Array(N);
      for (let i = 0; i < N; i++) {
        const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
        const mn = Math.min(r, g, b), mx = Math.max(r, g, b);
        bg[i] = (mn > 228 && mx - mn < 14) ? 1 : 0;
      }
      const seen = new Uint8Array(N), stack = new Int32Array(N), list = new Int32Array(N);
      for (let s = 0; s < N; s++) {
        if (!bg[s] || seen[s]) continue;
        let sp = 0, n = 0, border = false, pure = 0;
        stack[sp++] = s; seen[s] = 1;
        while (sp) {
          const p = stack[--sp]; list[n++] = p;
          const px = p % W, py = (p / W) | 0;
          if (px === 0 || py === 0 || px === W - 1 || py === H - 1) border = true;
          if (d[p * 4] > 246 && d[p * 4 + 1] > 246 && d[p * 4 + 2] > 246) pure++;
          if (px > 0 && bg[p - 1] && !seen[p - 1]) { seen[p - 1] = 1; stack[sp++] = p - 1; }
          if (px < W - 1 && bg[p + 1] && !seen[p + 1]) { seen[p + 1] = 1; stack[sp++] = p + 1; }
          if (py > 0 && bg[p - W] && !seen[p - W]) { seen[p - W] = 1; stack[sp++] = p - W; }
          if (py < H - 1 && bg[p + W] && !seen[p + W]) { seen[p + W] = 1; stack[sp++] = p + W; }
        }
        if (border || (n > 140 && pure > n * 0.85)) for (let k = 0; k < n; k++) d[list[k] * 4 + 3] = 0;
      }
      // trous de fond enfermés dans les cheveux (zones claires entourées de noir)
      {
        const lp = new Uint8Array(N), seen2 = new Uint8Array(N), ring = new Uint8Array(N);
        for (let i = 0; i < N; i++) {
          if (d[i * 4 + 3] === 0) continue;
          const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
          const mn = Math.min(r, g, b), mx = Math.max(r, g, b);
          lp[i] = (mn > 175 && mx - mn < 34) ? 1 : 0;
        }
        for (let s = 0; s < N; s++) {
          if (!lp[s] || seen2[s]) continue;
          let sp = 0, n = 0, rn = 0, dark = 0;
          stack[sp++] = s; seen2[s] = 1;
          while (sp) {
            const p = stack[--sp]; list[n++] = p;
            const px = p % W;
            const nb = [px > 0 ? p - 1 : -1, px < W - 1 ? p + 1 : -1, p - W, p + W];
            for (const q of nb) {
              if (q < 0 || q >= N) continue;
              if (lp[q]) { if (!seen2[q]) { seen2[q] = 1; stack[sp++] = q; } continue; }
              if (ring[q] === s % 251 + 1) continue;
              ring[q] = s % 251 + 1; rn++;
              if (d[q * 4 + 3] === 0) { dark++; continue; } // touche le fond : c'est du fond
              if (d[q * 4] + d[q * 4 + 1] + d[q * 4 + 2] < 230) dark++;
            }
          }
          if (n <= 700 && rn > 0 && dark >= rn * 0.72) for (let k = 0; k < n; k++) d[list[k] * 4 + 3] = 0;
        }
      }
      // distance (en px) au fond, jusqu'à 3
      const dist = new Uint8Array(N).fill(9);
      for (let p = 0; p < N; p++) if (d[p * 4 + 3] === 0) dist[p] = 0;
      for (let ring = 1; ring <= 3; ring++) {
        for (let p = W; p < N - W; p++) {
          if (dist[p] <= ring) continue;
          if (dist[p - 1] === ring - 1 || dist[p + 1] === ring - 1 || dist[p - W] === ring - 1 || dist[p + W] === ring - 1) dist[p] = ring;
        }
      }
      // dé-matage : les bords sont un mélange "couleur + blanc" -> on retire le blanc
      for (let p = 0; p < N; p++) {
        const dd = dist[p];
        if (dd === 0 || dd > 3) continue;
        const o = p * 4, r = d[o], g = d[o + 1], b = d[o + 2];
        const mn = Math.min(r, g, b);
        if (mn < 120) continue;
        // couleur de référence : le pixel intérieur le plus sombre autour
        let ref = 255;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const q = p + dy * W + dx;
          if (q < 0 || q >= N || dist[q] <= dd) continue;
          const m = Math.min(d[q * 4], d[q * 4 + 1], d[q * 4 + 2]);
          if (m < ref) ref = m;
        }
        if (ref > 170) { if (dd === 1 && mn > 215) d[o + 3] = 0; continue; }
        const a = Math.max(0, Math.min(1, (255 - mn) / (255 - ref)));
        if (a < 0.08) { d[o + 3] = 0; continue; }
        d[o] = Math.max(0, Math.min(255, (r - (1 - a) * 255) / a));
        d[o + 1] = Math.max(0, Math.min(255, (g - (1 - a) * 255) / a));
        d[o + 2] = Math.max(0, Math.min(255, (b - (1 - a) * 255) / a));
        d[o + 3] = Math.round(a * 255);
      }
      x.putImageData(id, 0, 0);
      return c;
    }
    if (mode === 'alpha') {
      for (let i = 0; i < N; i++) {
        const a = d[i * 4 + 3];
        d[i * 4 + 3] = a < 40 ? 0 : a > 200 ? 255 : Math.round((a - 40) / 160 * 255);
      }
    } else {
      const bgl = new Uint8Array(N);
      for (let i = 0; i < N; i++) {
        const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
        const lum = 0.3 * r + 0.59 * g + 0.11 * b;
        bgl[i] = (b - r > 28 && b - g > 12 && lum < 180 && !(r > g + 25)) ? 1 : 0;
      }
      const seen = new Uint8Array(N), stack = new Int32Array(N), list = new Int32Array(N);
      for (let s = 0; s < N; s++) {
        if (!bgl[s] || seen[s]) continue;
        let sp = 0, n = 0, border = false;
        stack[sp++] = s; seen[s] = 1;
        while (sp) {
          const p = stack[--sp]; list[n++] = p;
          const px = p % W, py = (p / W) | 0;
          if (px === 0 || py === 0 || px === W - 1 || py === H - 1) border = true;
          if (px > 0 && bgl[p - 1] && !seen[p - 1]) { seen[p - 1] = 1; stack[sp++] = p - 1; }
          if (px < W - 1 && bgl[p + 1] && !seen[p + 1]) { seen[p + 1] = 1; stack[sp++] = p + 1; }
          if (py > 0 && bgl[p - W] && !seen[p - W]) { seen[p - W] = 1; stack[sp++] = p - W; }
          if (py < H - 1 && bgl[p + W] && !seen[p + W]) { seen[p + W] = 1; stack[sp++] = p + W; }
        }
        if (border || n > 140) for (let k = 0; k < n; k++) d[list[k] * 4 + 3] = 0;
      }
      // nettoie le liseré bleuté autour des contours
      for (let pass = 0; pass < 2; pass++) {
        const kill = [];
        for (let p = W; p < N - W; p++) {
          if (d[p * 4 + 3] === 0) continue;
          if (d[(p - 1) * 4 + 3] && d[(p + 1) * 4 + 3] && d[(p - W) * 4 + 3] && d[(p + W) * 4 + 3]) continue;
          const r = d[p * 4], g = d[p * 4 + 1], b = d[p * 4 + 2];
          if (b - r > 22 && b - g > 8 && !(r > g + 25) && (0.3 * r + 0.59 * g + 0.11 * b) > 45) kill.push(p);
        }
        for (const p of kill) d[p * 4 + 3] = 0;
      }
    }
    x.putImageData(id, 0, 0);
    return c;
  };

  // Fond sombre (violet, en dégradé) : la couleur du fond est estimée par blocs, puis on retire
  // les pixels proches de cette couleur reliés au bord. Les vêtements noirs sont neutres
  // (pas violets) : la teinte compte double pour ne pas les effacer.
  function darkBg(img, blue) {
    const T = blue ? 14 : 12;
    const W = img.naturalWidth, H = img.naturalHeight;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0);
    const id = x.getImageData(0, 0, W, H), d = id.data, N = W * H;
    // 1) couleur du fond par blocs (médiane des pixels « violet sombre »)
    const B = 16, bw = Math.ceil(W / B), bh = Math.ceil(H / B);
    const est = new Float32Array(bw * bh * 3), has = new Uint8Array(bw * bh);
    const cand = blue
      ? (r, g, b) => b > 140 && b < 245 && b - r > 50 && b - g > 35 && r < g + 6
      : (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx < 120 && mx > 24 && mx - mn < 42 && b >= g + 3 && r >= g - 3; };
    const med = a => a.sort((p, q) => p - q)[a.length >> 1];
    for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) {
      const rs = [], gs = [], bs = [];
      for (let y = by * B; y < Math.min(H, by * B + B); y += 2) for (let xx = bx * B; xx < Math.min(W, bx * B + B); xx += 2) {
        const o = (y * W + xx) * 4;
        if (cand(d[o], d[o + 1], d[o + 2])) { rs.push(d[o]); gs.push(d[o + 1]); bs.push(d[o + 2]); }
      }
      if (rs.length > 12) { const k = (by * bw + bx) * 3; est[k] = med(rs); est[k + 1] = med(gs); est[k + 2] = med(bs); has[by * bw + bx] = 1; }
    }
    // blocs pollués par un vêtement sombre (bien plus sombres que leurs voisins) : rejetés
    const lum = i => est[i * 3] * 0.3 + est[i * 3 + 1] * 0.59 + est[i * 3 + 2] * 0.11;
    const drop = [];
    for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) {
      const i = by * bw + bx; if (!has[i]) continue;
      const ls = [];
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const X = bx + dx, Y = by + dy; if (X < 0 || Y < 0 || X >= bw || Y >= bh) continue;
        if (has[Y * bw + X]) ls.push(lum(Y * bw + X));
      }
      ls.sort((p, q) => p - q);
      if (ls.length > 4 && lum(i) < ls[(ls.length * 0.6) | 0] - 7) drop.push(i);
    }
    for (const i of drop) has[i] = 0;
    for (let pass = 0; pass < 60; pass++) {
      let changed = 0;
      const nh = has.slice();
      for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) {
        const i = by * bw + bx; if (has[i]) continue;
        let r = 0, g = 0, b = 0, n = 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = bx + dx, Y = by + dy; if (X < 0 || Y < 0 || X >= bw || Y >= bh) continue;
          const j = Y * bw + X; if (!has[j]) continue;
          r += est[j * 3]; g += est[j * 3 + 1]; b += est[j * 3 + 2]; n++;
        }
        if (n) { est[i * 3] = r / n; est[i * 3 + 1] = g / n; est[i * 3 + 2] = b / n; nh[i] = 1; changed++; }
      }
      has.set(nh);
      if (!changed) break;
    }
    const bgAt = (xx, y, out) => {
      const fx = Math.min(bw - 1.001, Math.max(0, xx / B - 0.5)), fy = Math.min(bh - 1.001, Math.max(0, y / B - 0.5));
      const x0 = fx | 0, y0 = fy | 0, tx = fx - x0, ty = fy - y0;
      for (let ch = 0; ch < 3; ch++) {
        const a = est[(y0 * bw + x0) * 3 + ch], b = est[(y0 * bw + x0 + 1) * 3 + ch], cc = est[((y0 + 1) * bw + x0) * 3 + ch], dd = est[((y0 + 1) * bw + x0 + 1) * 3 + ch];
        out[ch] = (a * (1 - tx) + b * tx) * (1 - ty) + (cc * (1 - tx) + dd * tx) * ty;
      }
    };
    // 2) distance au fond local (la teinte compte double)
    const bg = new Uint8Array(N), ref = [0, 0, 0], dist = new Float32Array(N);
    for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
      bgAt(xx, y, ref);
      const p = y * W + xx, o = p * 4;
      const dr = d[o] - ref[0], dg = d[o + 1] - ref[1], db = d[o + 2] - ref[2];
      const dd = Math.sqrt(dr * dr + dg * dg + db * db) + 1.5 * Math.abs((d[o + 2] - d[o + 1]) - (ref[2] - ref[1]));
      dist[p] = dd; bg[p] = dd < T ? 1 : 0;
    }
    // traits de séparation entre les rangées (violet plus clair que le fond, sur presque toute la largeur)
    const rr = [0, 0, 0];
    const lineish = o => {
      const r = d[o], g = d[o + 1], b = d[o + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (blue ? !(b > 150 && b - r > 25 && r < g + 6) : !(b >= g - 12 && r >= g - 2 && mx < 200 && mx - mn < 70)) return false;
      const p = o / 4; bgAt(p % W, (p / W) | 0, rr); return r + g + b > rr[0] + rr[1] + rr[2] + 30;
    };
    for (let y = 0; y < H; y++) {
      let n = 0;
      for (let xx = 0; xx < W; xx++) if (lineish((y * W + xx) * 4)) n++;
      if (n < W * 0.4) continue;
      for (let yy = Math.max(0, y - 1); yy <= Math.min(H - 1, y + 1); yy++)
        for (let xx = 0; xx < W; xx++) { const p = yy * W + xx; if (lineish(p * 4)) { bg[p] = 1; dist[p] = 0; } }
    }
    // 3) fond relié au bord, et trous (entre bras et corps) presque exactement de la couleur du fond
    const seen = new Uint8Array(N), stack = new Int32Array(N), list = new Int32Array(N);
    for (let s = 0; s < N; s++) {
      if (!bg[s] || seen[s]) continue;
      let sp = 0, n = 0, border = false, sd = 0;
      stack[sp++] = s; seen[s] = 1;
      while (sp) {
        const p = stack[--sp]; list[n++] = p; sd += dist[p];
        const px = p % W, py = (p / W) | 0;
        if (px === 0 || py === 0 || px === W - 1 || py === H - 1) border = true;
        if (px > 0 && bg[p - 1] && !seen[p - 1]) { seen[p - 1] = 1; stack[sp++] = p - 1; }
        if (px < W - 1 && bg[p + 1] && !seen[p + 1]) { seen[p + 1] = 1; stack[sp++] = p + 1; }
        if (py > 0 && bg[p - W] && !seen[p - W]) { seen[p - W] = 1; stack[sp++] = p - W; }
        if (py < H - 1 && bg[p + W] && !seen[p + W]) { seen[p + W] = 1; stack[sp++] = p + W; }
      }
      if (border || (n > 60 && sd / n < 4)) for (let k = 0; k < n; k++) d[list[k] * 4 + 3] = 0;
    }
    // 3b) voile du fond (fumée violette plus claire / dégradé bleu) relié au fond déjà retiré
    const haze = blue
      ? (r, g, b) => b > 100 && b - r > 40 && b - g > 25 && r <= g + 8
      : (r, g, b) => { const s = r + g + b, mx = Math.max(r, g, b), mn = Math.min(r, g, b); return b > g + 12 && r > g && s > 200 && s < 430 && mx - mn < 90; };
    {
      let sp = 0;
      const hz = new Uint8Array(N);
      for (let p = 0; p < N; p++) if (!d[p * 4 + 3]) { hz[p] = 1; stack[sp++] = p; }
      while (sp) {
        const p = stack[--sp], px = p % W;
        for (const q of [px > 0 ? p - 1 : -1, px < W - 1 ? p + 1 : -1, p - W, p + W]) {
          if (q < 0 || q >= N || hz[q]) continue;
          const o = q * 4;
          if (!haze(d[o], d[o + 1], d[o + 2])) continue;
          hz[q] = 1; d[o + 3] = 0; dist[q] = 0; stack[sp++] = q;
        }
      }
    }
    // 4) contour adouci
    for (let p = W; p < N - W; p++) {
      const o = p * 4; if (!d[o + 3]) continue;
      if (d[o - 1] && d[o + 7] && d[(p - W) * 4 + 3] && d[(p + W) * 4 + 3]) continue;
      d[o + 3] = Math.round(255 * Math.max(0, Math.min(1, (dist[p] - T * 0.8) / (T * 1.6))));
    }
    x.putImageData(id, 0, 0);
    return c;
  }

  // Efface les étiquettes (rectangles sombres avec texte) : petites zones pleines et larges.
  S.removeLabels = function (c) {
    const W = c.width, H = c.height;
    const x = c.getContext('2d', { willReadFrequently: true });
    const id = x.getImageData(0, 0, W, H), d = id.data, N = W * H;
    const seen = new Uint8Array(N), stack = new Int32Array(N), list = new Int32Array(N);
    for (let s = 0; s < N; s++) {
      if (seen[s] || d[s * 4 + 3] < 100) continue;
      let sp = 0, n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, dark = 0, white = 0;
      stack[sp++] = s; seen[s] = 1;
      while (sp) {
        const p = stack[--sp]; list[n++] = p;
        const px = p % W, py = (p / W) | 0;
        if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
        const r = d[p * 4], g = d[p * 4 + 1], b = d[p * 4 + 2];
        if (r + g + b < 240) dark++;
        else if (r + g + b > 540 && Math.abs(b - r) < 26 && Math.abs(g - r) < 26) white++;
        if (b - r > 20 && r + g + b < 360) dark++;
        if (px > 0 && !seen[p - 1] && d[(p - 1) * 4 + 3] >= 100) { seen[p - 1] = 1; stack[sp++] = p - 1; }
        if (px < W - 1 && !seen[p + 1] && d[(p + 1) * 4 + 3] >= 100) { seen[p + 1] = 1; stack[sp++] = p + 1; }
        if (py > 0 && !seen[p - W] && d[(p - W) * 4 + 3] >= 100) { seen[p - W] = 1; stack[sp++] = p - W; }
        if (py < H - 1 && !seen[p + W] && d[(p + W) * 4 + 3] >= 100) { seen[p + W] = 1; stack[sp++] = p + W; }
      }
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
      const label = (bh <= 44 && bw >= bh * 1.6 && n >= bw * bh * 0.72 && dark >= n * 0.4) ||
        // lettres blanches isolées (le fond bleu de l'étiquette a déjà été retiré)
        (bh <= 26 && white >= n * 0.3 && white + dark >= n * 0.8);
      if (label) for (let k = 0; k < n; k++) d[list[k] * 4 + 3] = 0;
    }
    x.putImageData(id, 0, 0);
  };

  // Découpage des planches : bandes (lignes) puis bornes en x de chaque image.
  // [y0, y1, { anim: [x0, x1, x2, ...] }]  -> une image entre deux bornes consécutives
  const SHEETS = {
    elsaho: {
      mode: 'alpha', erase: [[0, 0, 250, 136], [0, 0, 212, 250], [458, 506, 110, 30], [655, 503, 68, 28]],
      rows: [
        [0, 136, { idle: [265, 360, 446, 524, 604, 700], run: [712, 810, 890, 966, 1036, 1125] }],
        [136, 250, { walk: [212, 286, 354, 416, 476, 540], dash: [536, 628, 708, 788, 878], turn: [878, 938, 990, 1046, 1112] }],
        [250, 378, { jump: [0, 76, 154, 228, 302], fall: [300, 384, 460, 550], land: [550, 648, 745], crouch: [745, 834, 908], guard: [908, 1000, 1115] }],
        [378, 500, { light: [0, 108, 186, 256, 352, 447], heavy: [447, 548, 648, 795], air: [795, 876, 966, 1125] }],
        [500, 638, { sside: [0, 102, 180], sdown: [180, 328], sup: [328, 456], sneutral: [456, 655], throw: [655, 770, 856, 935], taunt: [935, 1036, 1125] }],
        [638, 750, { hurt: [0, 86, 162, 238, 330], ko: [328, 448, 560, 654, 748], fx: [748, 870, 945, 1022, 1125] }]
      ]
    },
    // Nasta (nouveau look : chemise blanche, afro) : planche détourée 1774x887 (nasta-planche-2)
    nasta: {
      mode: 'alpha', main: true, ref: [1774, 887], erase: [],
      rows: [
        [5, 172, { idle: [30, 135, 255, 365], turn: [255, 365, 470, 585], run: [620, 770, 895, 1004, 1126], dash: [1110, 1345, 1555, 1762] }],
        [175, 330, { walk: [25, 120, 222, 325, 432, 535], crouch: [568, 668], jump: [668, 770, 890, 1012, 1128], fall: [1012, 1128], land: [1128, 1304, 1456] }],
        [339, 476, { guard: [10, 122], light: [122, 242, 372, 508, 650, 785], heavy: [650, 785, 920, 1125], air: [1270, 1400, 1562, 1765] }],
        [487, 612, { sdown: [660, 880], sneutral: [1452, 1752] }],
        [618, 760, { throw: [255, 362, 460, 590], sside: [462, 590, 710], sup: [1190, 1382], taunt: [1385, 1578, 1772] }],
        [762, 883, { hurt: [10, 132, 248, 385, 540], ko: [540, 688, 840] }]
      ]
    },
    banane: {
      mode: 'blue', erase: [],
      rows: [
        [0, 205, { idle: [365, 506, 616, 730, 848, 960], run: [960, 1105, 1216, 1318, 1415, 1525] }],
        [205, 355, { walk: [300, 388, 486, 576, 668, 760], dash: [756, 895, 996, 1112, 1215], turn: [1220, 1294, 1364, 1442, 1520] }],
        [355, 525, { jump: [10, 106, 208, 314, 405], fall: [405, 520, 618, 755], land: [755, 890, 1010], crouch: [1035, 1144, 1255], guard: [1280, 1396, 1515] }],
        [525, 690, { light: [25, 142, 258, 372, 490, 640], heavy: [650, 785, 905, 1100], air: [1105, 1212, 1350, 1530] }],
        [690, 860, { sside: [5, 266], sdown: [266, 462], sup: [462, 670], sneutral: [670, 915], throw: [920, 1022, 1126, 1245], taunt: [1262, 1418, 1528] }],
        [860, 1024, { hurt: [15, 134, 232, 332, 470], ko: [470, 660, 816, 1012], fx: [1020, 1320, 1525] }]
      ]
    },
    // planches de 1536x1024 (mises à l'échelle automatiquement si la taille diffère)
    // Dadil (nouveau look : qamis blanc, kufi, lunettes) : déplacements (haut) + attaques (bas)
    // assemblés en une planche détourée de 1774x1774 (dadil-planche-complete)
    dadil: {
      mode: 'alpha', main: true, ref: [1774, 1774], erase: [],
      rows: [
        [5, 207, { turn: [500, 610, 775, 945] }],
        [216, 388, { walk: [85, 220, 415, 625, 815, 1025, 1215, 1410, 1610, 1770] }],
        [396, 563, { run: [35, 185, 365, 595, 812, 1028, 1248, 1485, 1665] }],
        [574, 716, { dash: [175, 340, 590, 815, 1025], land: [1035, 1290, 1500], crouch: [1500, 1720] }],
        [730, 882, { sside: [160, 345, 550, 735] }],
        [893, 1102, { idle: [40, 234, 440, 646], light: [640, 875, 1115, 1365], throw: [640, 875, 1115], sneutral: [875, 1115], guard: [1365, 1556, 1745] }],
        [1123, 1328, { heavy: [200, 345, 630, 870], air: [395, 630, 870] }],
        [1335, 1515, { hurt: [1050, 1260] }],
        [1533, 1763, { jump: [160, 340, 495], fall: [345, 495], sdown: [645, 925], ko: [920, 1100], sup: [1105, 1290], taunt: [1290, 1515, 1770] }]
      ]
    },
    branlyx: {
      mode: 'auto', erase: [[0, 0, 368, 192], [0, 0, 292, 336], [636, 700, 126, 28]], ref: [1536, 1024],
      rows: [
        [0, 195, { idle: [370, 500, 625, 735, 850, 955], run: [990, 1110, 1220, 1320, 1410, 1530] }],
        [195, 345, { walk: [298, 395, 495, 585, 668, 755], dash: [745, 875, 985, 1085, 1210], turn: [1212, 1285, 1360, 1432, 1525] }],
        [345, 515, { jump: [10, 110, 212, 315, 415], fall: [418, 520, 620, 760], land: [762, 890, 1015], crouch: [1020, 1140, 1255], guard: [1262, 1380, 1525] }],
        [515, 675, { light: [8, 140, 245, 345, 478, 615], heavy: [618, 755, 870, 1090], air: [1090, 1200, 1325, 1530] }],
        [675, 860, { sside: [10, 140, 248], sdown: [250, 440], sup: [440, 630], sneutral: [630, 885], throw: [890, 978, 1062, 1165, 1265], taunt: [1270, 1430, 1530] }],
        [860, 1024, { hurt: [10, 120, 228, 330, 450], ko: [450, 605, 770, 895, 1015], fx: [1020, 1205, 1300, 1400, 1530] }]
      ]
    },
    // MTN Unity : fond violet sombre, pigeons qui volent autour de chaque pose.
    // main : on ne garde que la silhouette principale (et ce qui la touche), pas les pigeons isolés
    // nouvelle planche : déplacements + attaques + spéciaux assemblés (mtn-planche-assemblee, détourée)
    // la dernière rangée est dessinée plus petite sur la planche d'origine : agrandie x1.44 à l'affichage
    mtn: {
      mode: 'alpha', main: true, ref: [2172, 2158], erase: [],
      rows: [
        [40, 190, { idle: [290, 424, 552, 680, 804, 924, 1052, 1178, 1300] }],
        [200, 340, { walk: [248, 308, 376, 440, 505, 570, 636, 702, 778], run: [785, 880, 964, 1039, 1105, 1180, 1249, 1323, 1408] }, 1.3],
        [350, 470, { dash: [30, 134, 240, 344, 448, 560, 656], turn: [728, 836, 950, 1056, 1180, 1284, 1386] }, 1.36],
        [488, 606, { jump: [26, 106, 190, 278, 366, 448, 534], fall: [544, 656, 754, 850, 946], land: [966, 1088, 1190, 1294, 1382] }, 1.36],
        [620, 712, { crouch: [40, 140, 240, 342, 440], guard: [540, 650, 770, 900, 1040, 1200] }, 1.36],
        [711, 860, { light: [310, 505, 760, 1015, 1320, 1630, 1900, 2100] }],
        [862, 1005, { throw: [295, 465, 710], sneutral: [715, 950] }],
        [890, 955, { bird: [1500, 1612] }],
        [1007, 1136, { heavy: [670, 920, 1190, 1530] }],
        [1140, 1290, { air: [500, 700, 960, 1240], sup: [505, 700], sside: [730, 960, 1240] }],
        [1294, 1430, { sdown: [1280, 1560] }],
        [2012, 2158, { taunt: [236, 350, 462], hurt: [715, 830, 948, 1054, 1156], ko: [1156, 1278, 1420] }, 1.44]
      ]
    },
    mtnAncien: {
      mode: 'dark', main: true, ref: [1536, 1024],
      erase: [[0, 0, 560, 222], [0, 0, 340, 362],
        // étiquettes (IDLE, RUN, WALK…)
        [591, 9, 158, 37], [1183, 9, 78, 37], [344, 222, 73, 34], [838, 187, 81, 37], [1227, 187, 81, 37], [10, 364, 75, 37], [367, 364, 73, 37], [776, 364, 73, 37], [1023, 364, 96, 37], [1314, 364, 91, 37], [7, 519, 155, 37], [625, 519, 155, 37], [1103, 522, 140, 36], [4, 665, 115, 37], [61, 696, 120, 34], [277, 688, 120, 37], [494, 688, 93, 37], [710, 688, 136, 37], [972, 678, 85, 36], [1180, 678, 81, 36], [1345, 678, 114, 36], [4, 847, 151, 37], [440, 847, 59, 37]],
      rows: [
        [0, 185, { idle: [586, 700, 795, 882, 978], run: [1140, 1306, 1408, 1520] }],
        [185, 360, { walk: [490, 588, 678, 792], dash: [792, 995, 1194], turn: [1196, 1294, 1356, 1424, 1522] }],
        [362, 520, { jump: [4, 116, 216, 336], fall: [338, 446, 548, 650, 768], land: [770, 888, 1022], crouch: [1026, 1148, 1292], guard: [1296, 1416, 1522] }],
        [530, 672, { light: [10, 136, 278, 392, 502, 622], heavy: [624, 766, 912, 1098], air: [1100, 1222, 1352, 1532] }],
        [684, 855, { sside: [0, 212], sdown: [212, 444], sup: [444, 672], sneutral: [674, 925], throw: [925, 1100], taunt: [1104, 1310, 1532] }],
        [855, 1024, { hurt: [6, 122, 240, 342, 472], ko: [472, 750] }],
        // un pigeon en vol (projectile du Toy)
        [888, 950, { bird: [540, 612] }]
      ]
    },
    // Manoxlababy (Yohan) : fond blanc, planche de 1312x1199
    yohan: {
      mode: 'auto', main: true, fadeLight: true, ref: [1312, 1199],
      erase: [[0, 0, 1312, 205], [0, 0, 332, 386],
        // étiquettes bleues (SPECIALS, Side Special…, THROW, TAUNT, HURT, KO)
        [4, 818, 100, 30], [22, 842, 108, 32], [198, 842, 120, 32], [394, 842, 100, 32], [566, 842, 130, 32],
        [782, 838, 76, 32], [1079, 839, 80, 32], [4, 1006, 140, 36], [386, 1008, 52, 34]],
      rows: [
        [205, 380, { idle: [340, 440, 540, 638, 730], run: [740, 857, 955, 1048, 1140, 1228, 1312] }],
        [380, 522, { walk: [30, 128, 218, 292, 384, 470, 556], dash: [570, 742, 860, 972], turn: [974, 1056, 1124, 1184, 1238, 1304] }],
        [522, 678, { jump: [10, 104, 195, 282], fall: [282, 362, 460, 550, 648], land: [650, 768, 890], crouch: [892, 987, 1092], guard: [1098, 1196, 1300] }],
        [678, 820, { light: [14, 114, 203, 308, 422, 530], heavy: [540, 662, 778, 945], air: [948, 1036, 1146, 1312] }],
        [820, 1008, { sside: [5, 184], sdown: [186, 382], sup: [384, 552], sneutral: [554, 772], throw: [774, 880, 1068], taunt: [1070, 1300] }],
        [1008, 1199, { hurt: [20, 120, 220, 366], ko: [384, 650, 840] }]
      ]
    },
    // Bena : fond violet sombre, planche 1536x1024
    bena: {
      mode: 'dark', main: true, ref: [1536, 1024],
      erase: [[0, 0, 615, 182], [0, 0, 592, 402],
        [622, 6, 146, 36], [1056, 8, 72, 34], [601, 183, 83, 34], [881, 183, 85, 34], [1264, 184, 80, 34],
        [22, 403, 82, 34], [418, 408, 72, 34], [759, 385, 72, 34], [1019, 385, 104, 34], [1299, 385, 100, 34],
        [14, 534, 152, 34], [667, 534, 147, 34], [1112, 536, 122, 34], [14, 666, 114, 34],
        [66, 694, 156, 47], [294, 684, 122, 50], [506, 684, 178, 50], [721, 684, 186, 52],
        [986, 683, 90, 34], [1186, 683, 85, 34], [1362, 683, 106, 34], [14, 854, 140, 36], [444, 854, 59, 36], [962, 854, 102, 36]],
      rows: [
        [10, 178, { idle: [636, 732, 826, 908, 1000], run: [1055, 1160, 1255, 1340, 1425, 1536] }],
        [212, 368, { walk: [595, 685, 768, 860], dash: [870, 1075, 1250], turn: [1262, 1350, 1436, 1536] }],
        [405, 535, { jump: [20, 120, 248, 360], fall: [400, 562, 770], land: [775, 910, 1030], crouch: [1034, 1152, 1270], guard: [1285, 1400, 1530] }],
        [536, 672, { light: [20, 176, 264, 376, 515], heavy: [518, 660, 786, 1022], air: [1024, 1176, 1336, 1530] }],
        [700, 862, { sup: [0, 236], sdown: [240, 462], sside: [466, 690], sneutral: [692, 965], throw: [968, 1145], taunt: [1150, 1310, 1536] }],
        [880, 1020, { hurt: [10, 155, 280, 420], ko: [430, 740] }]
      ]
    },
    // Tyzus : fond bleu en dégradé, planche 1536x1024
    tyzus: {
      mode: 'darkblue', main: true, ref: [1536, 1024],
      erase: [[0, 0, 578, 200], [0, 0, 536, 374], [1240, 0, 296, 40], [1400, 0, 136, 58],
        [569, 6, 162, 42], [1069, 6, 85, 42], [544, 204, 87, 40], [869, 204, 87, 40], [1284, 204, 84, 40],
        [6, 373, 82, 38], [437, 373, 75, 38], [750, 373, 75, 38], [1028, 373, 102, 38], [1291, 373, 94, 38],
        [6, 521, 169, 37], [651, 521, 135, 37], [1107, 521, 129, 37],
        [6, 660, 106, 37], [33, 689, 126, 49], [311, 681, 109, 52], [543, 681, 94, 52], [719, 681, 147, 52],
        [984, 672, 90, 37], [1223, 688, 84, 35], [1385, 672, 102, 37], [14, 852, 172, 40], [449, 856, 49, 38], [1024, 851, 97, 40]],
      rows: [
        [40, 195, { idle: [585, 678, 760, 838, 935, 1030], run: [1035, 1160, 1268, 1392, 1530] }],
        [228, 365, { walk: [538, 620, 695, 770, 850], dash: [860, 1046, 1130, 1240], turn: [1270, 1368, 1440, 1530] }],
        [395, 525, { jump: [15, 122, 240, 340, 425], fall: [440, 545, 640, 745], land: [770, 893, 1000], crouch: [1030, 1148, 1265], guard: [1280, 1390, 1530] }],
        [548, 672, { light: [10, 168, 300, 490, 650], heavy: [655, 898, 1085], air: [1090, 1234, 1381, 1536] }],
        [690, 862, { sside: [0, 262], sdown: [270, 472], sup: [478, 684], sneutral: [688, 940], throw: [945, 1066, 1165], taunt: [1165, 1368, 1536] }],
        [880, 1020, { hurt: [20, 160, 290, 425], ko: [430, 720] }]
      ]
    },
    // Toumi : fond blanc, planche 1536x1024 sans étiquettes
    toumi: {
      mode: 'auto', main: true, ref: [1536, 1024], erase: [],
      rows: [
        [4, 160, { idle: [40, 160, 300, 420], turn: [420, 540, 660, 770, 880] }],
        [172, 304, { walk: [15, 105, 195, 295, 400, 495, 595], run: [598, 700, 845, 978, 1118, 1260, 1386, 1525] }],
        [312, 470, { jump: [110, 230, 370, 505, 640], fall: [370, 505, 640], land: [640, 770, 910], crouch: [910, 1040, 1175], sup: [110, 230, 370, 505], sdown: [640, 770, 910] }],
        [484, 624, { guard: [5, 100, 200], light: [100, 200, 330, 452, 578, 700], heavy: [700, 880, 995, 1140], air: [1140, 1260, 1410, 1530] }],
        [620, 746, { throw: [10, 130, 260], sneutral: [260, 410, 595, 795], sside: [795, 935, 1065, 1205, 1335] }],
        [743, 872, { dash: [5, 165, 350, 475, 598, 715] }],
        [870, 1022, { hurt: [10, 132, 250], ko: [250, 398, 640], taunt: [1120, 1300, 1500] }]
      ]
    },
    // Yac6 : planche 1536x1024 déjà détourée (fond violet retiré à l'avance : yac6.webp, tiré de yac6-planche-3.png)
    yac6: {
      mode: 'alpha', main: true, ref: [1536, 1024],
      erase: [[0, 0, 505, 385], [0, 698, 965, 54],
        // flèches dessinées entre les coups légers
        [112, 585, 37, 34], [216, 585, 44, 34], [313, 585, 42, 34]],
      rows: [
        [55, 180, { idle: [560, 660, 755, 845, 920, 1015], run: [1045, 1162, 1250, 1340, 1430, 1530] }],
        [225, 345, { walk: [500, 572, 642, 706, 762, 830], dash: [860, 1010, 1106, 1205], turn: [1245, 1320, 1390, 1458, 1530] }],
        [392, 515, { jump: [5, 95, 195, 290, 380], fall: [390, 492, 588, 700], land: [710, 855, 965], crouch: [995, 1094, 1188, 1280], guard: [1285, 1392, 1530] }],
        [550, 668, { light: [10, 125, 245, 360, 462, 570], heavy: [630, 738, 860, 1075], air: [1080, 1195, 1350, 1536] }],
        [700, 862, { sup: [5, 255], sside: [255, 470], sneutral: [490, 700], sdown: [712, 965], throw: [965, 1170], taunt: [1180, 1340, 1500] }],
        [895, 1010, { hurt: [10, 125, 235, 340], ko: [400, 585, 790] }]
      ]
    }
  };
  S.SHEETS = SHEETS;

  // ---------------- Nouvelles planches en grille (CAHIER-SPRITES-GPT.md) ----------------
  // A = 4×2 cases (384×512), B = 3×2 cases (512×512) ; Toy debout, regarde à droite, pieds alignés.
  // Une planche remplace les animations qu'elle contient ; les autres restent celles de l'ancienne planche.
  const R8 = [0, 1, 2, 3, 4, 5, 6, 7], R6 = [0, 1, 2, 3, 4, 5];
  const GRID_KINDS = {
    idle: ['A', { idle: R8 }],
    run: ['A', { run: R8, walk: R8 }],
    walk: ['A', { walk: R8 }],
    'dash-turn': ['A', { dash: [0, 1, 2, 3], turn: [4, 5, 6, 7] }],
    // impulsion (0-1), montée (2-3), chute (4-5), atterrissage (6-7)
    jump: ['A', { jump: [1, 2, 3, 3], fall: [4, 5], land: [6, 7] }, true],
    'crouch-guard-hurt': ['A', { crouch: [0, 1], guard: [2, 3, 4], hurt: [5, 6, 7] }],
    light: ['B', { light: R6 }],
    heavy: ['B', { heavy: R6 }],
    air: ['B', { air: R6 }],
    'special-neutral': ['B', { sneutral: R6 }],
    'special-side': ['B', { sside: R6 }],
    'special-up': ['B', { sup: R6 }],
    'special-down': ['B', { sdown: R6 }],
    throw: ['B', { throw: R6 }],
    ko: ['B', { ko: R6 }],
    // K.O. en 8 images (4×2) : touché, vacille, tombe, à genoux, puis allongé (4 images).
    // On garde 6 images pour rester compatible avec S.pick (1-2 en vol, 3 et 5 au sol)
    ko8: ['A', { ko: [0, 2, 3, 4, 5, 7] }],
    taunt: ['A', { taunt: R8 }],
    // effets (projectiles, impacts) : chaque image est centrée sur elle-même
    fx: ['B', { vfx: R6 }, 'center'],
    // Toy Mouv (js/toymouv.js) : 6 poses, et 4 grands effets en 2×2 cases (768×512). Chargées à part.
    toymouv: ['B', { mouv: R6 }],
    'toymouv-fx': ['C', { mouvfx: [0, 1, 2, 3] }, 'center'],
    'toymouv-squad': ['Q', {}, true], // 3 personnages invoqués (lignes) × course 1, course 2, coup, touché
    // planche unique de 6 poses (Toyran, en attendant ses vraies planches) :
    // 0 garde · 1 talismans · 2 coup + anneau · 3 lévitation · 4 invocation · 5 tourbillon
    planche6: ['B', { idle: [0], walk: [0], run: [0], dash: [2], turn: [0], jump: [3], fall: [3], land: [0], crouch: [0], guard: [0],
      light: [1, 1, 2, 2, 5, 5], heavy: [2], air: [5], sneutral: [1], sside: [2], sup: [3], sdown: [4], throw: [5], taunt: [4] }],
    // séquence de transformation de Toyran : forme normale → forme à cornes
    transformation: ['A', { transfo: R8 }],
    // une seule image pour tout (forme normale de Toyran, en attendant ses planches)
    solo: ['S', Object.fromEntries(['idle', 'walk', 'run', 'dash', 'turn', 'jump', 'fall', 'land', 'crouch', 'guard',
      'light', 'heavy', 'air', 'sneutral', 'sside', 'sup', 'sdown', 'throw', 'taunt'].map(k => [k, [0]]))]
  };
  // planches présentes pour chaque Toy (dossier planches/, fichier <pre>-<type>.webp ou .png)
  // V2 « chibi » complète (21/12) : les 16 planches de chaque Toy (la planche fx = effets, pas encore utilisée)
  const ALL = Object.keys(GRID_KINDS).filter(k => k !== 'planche6' && k !== 'solo' && k !== 'transformation' && k !== 'ko8' && !k.startsWith('toymouv'));
  S.GRIDS = {
    elsaho: { dir: 'assets/Toy/elsaho/planches/', pre: 'elsaho', has: ALL, v: 2 },
    banane: { dir: 'assets/Toy/banane-avion/planches/', pre: 'banane-avion', has: ALL, v: 2 },
    branlyx: { dir: 'assets/Toy/branlyx/planches/', pre: 'branlyx', has: ALL, v: 2 },
    tyzus: { dir: 'assets/Toy/tyzus/planches/', pre: 'tyzus', has: ALL, v: 2 },
    // lot 2 (21/12). Bena et YAC6 : leur planche fx d'origine montre le Toy avec l'effet ;
    // la planche fx du jeu n'en garde que l'effet (isolé par sa couleur, l'original est dans sources/)
    nasta: { dir: 'assets/Toy/nasta/planches/', pre: 'nasta', has: ALL, v: 2 },
    mtn: { dir: 'assets/Toy/unity-legendary/planches/', pre: 'mtn-unity', has: ALL, v: 2 },
    bena: { dir: 'assets/Toy/bena/planches/', pre: 'bena', has: ALL, v: 3 },
    yac6: { dir: 'assets/Toy/yac6/planches/', pre: 'yac6', has: ALL, v: 3 },
    // lot 3 (21/12) : Dadil, et Toumi complété ensuite (17 planches).
    // Option fill (si un Toy n'a pas toutes ses planches) : { anim: [[planche, case], ...] } reprend
    // des images de ses autres planches, ex. fill: { heavy: [['light', 3], ['light', 5]] }
    dadil: { dir: 'assets/Toy/dadil/planches/', pre: 'dadil', has: ALL, v: 1 },
    toumi: { dir: 'assets/Toy/toumi/planches/', pre: 'spider-toumi', has: ALL, v: 2 },
    yohan: { dir: 'assets/Toy/manoxlababy/planches/', pre: 'manoxlababy', has: ALL, v: 1 },
    ngako: { dir: 'assets/Toy/ngako/planches/', pre: 'ngako', has: ALL, v: 1 },
    tkn: { dir: 'assets/Toy/nadir-tkn/planches/', pre: 'tkn', has: ALL, v: 1 },
    // Toyran : forme normale (masque ivoire) et transformation (cornes, 6 poses)
    // forme normale : les 16 planches + fx, comme les autres Toys, + la séquence de transformation
    // (21/12) provocation = talismans tournants (8 images), K.O. = effondrement en 8 images (ko8)
    toyran: { dir: 'assets/Toy/toyran/planches/', pre: 'toyran', has: ALL.filter(k => k !== 'ko').concat('ko8', 'transformation'), v: 6 },
    // forme transformée (cornes) : ses 16 planches V2 (21/12). Pas de planche fx.
    // (l'ancienne planche de 6 poses, toyran-transfo-planche6, est rangée dans « Images histoire/Originaux »)
    toyran_t: { dir: 'assets/Toy/toyran/planches/', pre: 'toyran-transfo', v: 3, has: ALL.filter(k => k !== 'fx') }
  };
  S.GRID_KINDS = GRID_KINDS;
  // attaques jouées d'un bout à l'autre sur toutes les images de leur planche
  const GRID_MOVES = {
    jab1: ['light', [0, 1]], jab2: ['light', [2, 3]], jab3: ['light', [4, 5]],
    ftilt: ['heavy'], nair: ['air'], fair: ['air'],
    nspec: ['sneutral'], sspec: ['sside'], uspec: ['sup'], dspec: ['sdown'], suplex: ['sdown', [2, 3, 3, 4, 4, 5]],
    throwF: ['throw'], throwB: ['throw'], throwU: ['throw'], throwD: ['throw']
  };
  // le découpage lui-même est dans js/decoupe.js (partagé avec le worker)
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // déjà en haute définition : pas d'agrandissement ni de planche HD à calculer
  const pret = cells => { for (const f of cells) if (f) { const c = f.c; c._big = c._huge = c; c._hdLock = true; f.sx = f.sy = 0; f.hd = c; f.grid = true; } return cells; };
  function cutGrid(img, kind) { return pret(UT.Decoupe.cutGrid(img, GRID_KINDS[kind], mk)); }
  // Planche à nettoyer puis découper, sans figer le jeu : dans un worker si le navigateur le permet, sinon ici.
  // Deux fils : un pour les Toys et leurs tenues, un pour les planches des Toy Mouv.
  let nbDem = 0;
  const dem = new Map(), fil = () => {
    try {
      if (!(window.Worker && window.OffscreenCanvas && window.createImageBitmap) || location.protocol === 'file:') return null;
      const o = new Worker('js/decoupe.js');
      o.onmessage = e => {
        const m = e.data, q = dem.get(m.n);
        if (!q) return;
        if (m.b) return q.image(m.i, m.b);
        dem.delete(m.n);
        if (m.fini) q.fini(); else if (m.cells) q.ok(pret(m.cells)); else if (m.absent) q.no(new Error('planche absente')); else q.ici();
      };
      o.onerror = () => { if (o === ouvrier) ouvrier = null; if (o === ouvrier2) ouvrier2 = null; for (const [n, q] of [...dem]) if (q.o === o) { dem.delete(n); q.ici(); } };
      return o;
    } catch (e) { return null; }
  };
  let ouvrier = fil(), ouvrier2 = ouvrier && fil();
  S.planche = function (base, kind, cols, rows) { // base : adresse sans l'extension
    const urls = ['.webp', '.png'].map(x => new URL(base + x, location.href).href);
    return new Promise((ok, no) => {
      const ici = () => {
        const im = new Image(); let k = 0; im.decoding = 'async';
        im.onload = () => (im.decode ? im.decode() : Promise.resolve()).catch(() => { }).then(() => ok(cutGrid(UT.Decoupe.clean(im, cols, rows, mk), kind))).catch(no);
        im.onerror = () => { if (++k < urls.length) im.src = urls[k]; else no(new Error('planche absente')); };
        im.src = urls[0];
      };
      if (!ouvrier2) return ici();
      const n = ++nbDem; dem.set(n, { ok, no, ici, o: ouvrier2 });
      ouvrier2.postMessage({ n, urls, cols, rows, spec: [GRID_KINDS[kind][0], 0, GRID_KINDS[kind][2]] });
    });
  };
  S.cutGrid = cutGrid;
  // remplace les animations d'un Toy par celles de ses nouvelles planches
  S.applyGrids = function (id) {
    const imgs = UT.Assets.gridImgs && UT.Assets.gridImgs[id];
    if (!imgs) return;
    const fresh = {}, byKind = {};
    for (const kind in GRID_KINDS) {
      const im = imgs[kind];
      if (!im || !im.naturalWidth) continue;
      let cells;
      try { cells = cutGrid(im, kind); } catch (e) { console.warn('Planche ' + id + '-' + kind + ' illisible', e); continue; }
      byKind[kind] = cells;
      const map = GRID_KINDS[kind][1];
      // planche de 6 poses à côté de vraies planches : elle ne comble que les animations manquantes,
      // remise à la taille des vraies planches (ses cases ne sont pas à la même échelle)
      if (kind === 'planche6' && fresh.idle) {
        const ref = fresh.idle[1] || fresh.idle[0], p0 = cells[0];
        const k = p0 ? (ref.ay - ref.top) / (p0.ay - p0.top) : 1;
        for (const a in map) {
          if (fresh[a]) continue;
          const fr = map[a].map(i => cells[i]).filter(Boolean);
          for (const f of fr) f.ds = k;
          if (fr.length) fresh[a] = fr;
        }
        continue;
      }
      for (const a in map) { const fr = map[a].map(i => cells[i]).filter(Boolean); if (fr.length) fresh[a] = fr; }
    }
    // animations sans planche : images reprises d'autres planches du même Toy
    const fill = S.GRIDS[id] && S.GRIDS[id].fill;
    if (fill) for (const a in fill) if (!fresh[a]) {
      const fr = fill[a].map(([k, i]) => byKind[k] && byKind[k][i]).filter(Boolean);
      if (fr.length) fresh[a] = fr;
    }
    if (!Object.keys(fresh).length) return;
    let C = S.chars[id];
    if (!C) { if (!fresh.idle) return; C = S.chars[id] = { anims: {}, scale: 1, mode: 'alpha' }; }
    const oldScale = C.scale;
    const ref = fresh.idle ? (fresh.idle[1] || fresh.idle[0]) : null;
    // hauteur de référence : 140 unités pour le Toy au repos (comme avant)
    const newScale = ref ? 140 / (ref.ay - ref.top) : oldScale;
    if (C.anims.idle && newScale !== oldScale) {
      for (const a in C.anims) if (!fresh[a]) for (const fr of C.anims[a]) fr.ds = (fr.ds || 1) * oldScale / newScale;
    }
    Object.assign(C.anims, fresh);
    C.scale = newScale;
    C.gridAnims = Object.assign(C.gridAnims || {}, Object.fromEntries(Object.keys(fresh).map(k => [k, true])));
    C.idleSeq = null;
  };

  // Composantes connexes sur une grille grossière (cellules de 4 px), pour regrouper cheveux/effets.
  function gridComponents(c, cell) {
    const W = c.width, H = c.height;
    const d = c.getContext('2d').getImageData(0, 0, W, H).data;
    const gw = Math.ceil(W / cell), gh = Math.ceil(H / cell);
    const occ = new Uint8Array(gw * gh);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
      if (d[(y * W + x) * 4 + 3] > 100) occ[((y / cell) | 0) * gw + ((x / cell) | 0)] = 1;
    const lab = new Int32Array(gw * gh).fill(-1), comps = [];
    for (let s = 0; s < gw * gh; s++) {
      if (!occ[s] || lab[s] >= 0) continue;
      const st = [s]; lab[s] = comps.length;
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0;
      while (st.length) {
        const p = st.pop(); n++;
        const px = p % gw, py = (p / gw) | 0;
        if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const qx = px + dx, qy = py + dy;
          if (qx < 0 || qy < 0 || qx >= gw || qy >= gh) continue;
          const q = qy * gw + qx;
          if (occ[q] && lab[q] < 0) { lab[q] = comps.length; st.push(q); }
        }
      }
      comps.push({ x0: x0 * cell, y0: y0 * cell, x1: (x1 + 1) * cell, y1: (y1 + 1) * cell, n,
        cx: (x0 + x1 + 1) * cell / 2, cy: (y0 + y1 + 1) * cell / 2 });
    }
    return { lab, comps, gw, cell };
  }

  // Fond clair des cadres (halo pâle des effets qui touche le bord du cadre) : on le rend transparent
  // progressivement, en partant des bords. Les baskets blanches, entourées de contour noir, ne sont pas touchées.
  function fadeLightEdges(d, W, H) {
    const N = W * H, seen = new Uint8Array(N), st = [];
    const light = p => { const o = p * 4; if (d[o + 3] < 20) return true; const r = d[o], g = d[o + 1], b = d[o + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mn > 196 && mx - mn < 48; };
    for (let x = 0; x < W; x++) for (const y of [0, H - 1]) { const p = y * W + x; if (!seen[p] && light(p)) { seen[p] = 1; st.push(p); } }
    for (let y = 0; y < H; y++) for (const x of [0, W - 1]) { const p = y * W + x; if (!seen[p] && light(p)) { seen[p] = 1; st.push(p); } }
    while (st.length) {
      const p = st.pop(), o = p * 4;
      if (d[o + 3]) d[o + 3] = Math.min(d[o + 3], Math.max(0, (255 - Math.min(d[o], d[o + 1], d[o + 2])) * 4));
      const px = p % W, py = (p / W) | 0;
      if (px > 0 && !seen[p - 1] && light(p - 1)) { seen[p - 1] = 1; st.push(p - 1); }
      if (px < W - 1 && !seen[p + 1] && light(p + 1)) { seen[p + 1] = 1; st.push(p + 1); }
      if (py > 0 && !seen[p - W] && light(p - W)) { seen[p - W] = 1; st.push(p - W); }
      if (py < H - 1 && !seen[p + W] && light(p + W)) { seen[p + W] = 1; st.push(p + W); }
    }
  }

  // Garde le plus grand bloc opaque d'une image et les blocs qui chevauchent sa boîte
  // (sauf les bandes fines et larges). Renvoie le repère des pieds / de la tête.
  function keepMainBlob(d, W, H) {
    const N = W * H, lab = new Int32Array(N).fill(-1), boxes = [], st = [];
    // bande de sol violette sous les pieds (bas de la rangée) : rangées presque pleines -> effacées
    for (let y = H - 1; y >= Math.max(0, H - 14); y--) {
      let n = 0;
      for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 60) n++;
      if (n < W * 0.5) continue;
      for (let x = 0; x < W; x++) {
        const o = (y * W + x) * 4, r = d[o], g = d[o + 1], b = d[o + 2], mx = Math.max(r, g, b);
        if (b >= g - 2 && mx < 150 && mx - Math.min(r, g, b) < 60) d[o + 3] = 0;
      }
    }
    for (let s = 0; s < N; s++) {
      if (lab[s] >= 0 || d[s * 4 + 3] <= 60) continue;
      const id = boxes.length; lab[s] = id; st.push(s);
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0;
      while (st.length) {
        const p = st.pop(); n++;
        const px = p % W, py = (p / W) | 0;
        if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const qx = px + dx, qy = py + dy;
          if (qx < 0 || qy < 0 || qx >= W || qy >= H) continue;
          const q = qy * W + qx;
          if (lab[q] < 0 && d[q * 4 + 3] > 60) { lab[q] = id; st.push(q); }
        }
      }
      boxes.push({ x0, y0, x1, y1, n });
    }
    if (!boxes.length) return null;
    let bi = 0;
    for (let i = 1; i < boxes.length; i++) if (boxes[i].n > boxes[bi].n) bi = i;
    const M = boxes[bi];
    const keep = boxes.map((b, i) => {
      if (i === bi) return true;
      const h = b.y1 - b.y0 + 1, w = b.x1 - b.x0 + 1;
      if (h < 10 && w > h * 3) return false;
      return !(b.x1 < M.x0 || b.x0 > M.x1 || b.y1 < M.y0 || b.y0 > M.y1);
    });
    let sx = 0, sw = 0, bottom = 0, top = 1e9;
    for (let p = 0; p < N; p++) {
      const o = p * 4;
      if (d[o + 3] === 0) continue;
      const l = lab[p];
      if (l >= 0 && !keep[l]) { d[o + 3] = 0; continue; }
      if (l < 0) { // pixel très transparent : on le garde seulement près du bloc principal
        const px = p % W, py = (p / W) | 0;
        if (px < M.x0 - 2 || px > M.x1 + 2 || py < M.y0 - 2 || py > M.y1 + 2) d[o + 3] = 0;
        continue;
      }
      if (l === bi) {
        const py = (p / W) | 0;
        if (py > bottom) bottom = py; if (py < top) top = py;
        if (d[o] + d[o + 1] + d[o + 2] < 200) { sx += p % W; sw++; }
      }
    }
    return { sx: sw ? sx / sw : (M.x0 + M.x1) / 2, bottom, top };
  }

  // Extrait toutes les images d'une planche détourée
  S.extract = function (c, spec) {
    const cell = 4;
    const G = gridComponents(c, cell);
    const src = c.getContext('2d');
    const anims = {};
    for (const [ry0, ry1, sections, ds] of spec.rows) {
      for (const name in sections) {
        const B = sections[name];
        const frames = [];
        // composantes appartenant à cette section (par leur centre)
        const SX0 = B[0], SX1 = B[B.length - 1];
        const mine = G.comps.map((k, i) => i).filter(i => {
          const k = G.comps[i];
          if (k.n < 3) return false;
          // planche « main » : une zone qui déborde sur plusieurs rangées compte pour chacune (puis est recoupée)
          if (spec.main ? Math.min(k.y1, ry1) - Math.max(k.y0, ry0) < Math.min(30, (ry1 - ry0) * 0.4) : (k.cy < ry0 || k.cy >= ry1)) return false;
          if (k.cx >= SX0 && k.cx < SX1) return true;
          return Math.min(k.x1, SX1) - Math.max(k.x0, SX0) > 20; // déborde dans la section
        });
        for (let f = 0; f < B.length - 1; f++) {
          const bx0 = B[f], bx1 = B[f + 1];
          // pour chaque composante : entière si son centre est dans l'intervalle et qu'elle déborde peu,
          // sinon découpée par colonnes
          const parts = [];
          for (const i of mine) {
            const k = G.comps[i];
            const crosses = B.some(b => k.x0 < b - 20 && k.x1 > b + 20);
            if (!crosses) { if (k.cx >= bx0 && k.cx < bx1) parts.push([i, k.x0, k.x1]); }
            else { const a = Math.max(k.x0, bx0), b = Math.min(k.x1, bx1); if (b > a) parts.push([i, a, b]); }
          }
          if (!parts.length) continue;
          if (spec.main && parts.length > 1) {
            // silhouette principale = la plus grande pièce ; on garde ce qui la touche
            // taille de chaque pièce DANS cette image (une grosse zone partagée ne compte que pour sa part)
            const area = p => {
              let n = 0;
              const gx0 = Math.floor(p[1] / cell), gx1 = Math.ceil(p[2] / cell), gy0 = Math.floor(ry0 / cell), gy1 = Math.ceil(ry1 / cell);
              for (let gy = gy0; gy < gy1; gy++) for (let gx = gx0; gx < gx1; gx++) if (G.lab[gy * G.gw + gx] === p[0]) n++;
              return n;
            };
            let best = parts[0], bestN = -1;
            for (const p of parts) { const n = area(p); if (n > bestN) { bestN = n; best = p; } }
            const K = G.comps[best[0]], m = 6;
            const mx0 = best[1] - m, mx1 = best[2] + m, my0 = Math.max(K.y0, ry0) - m, my1 = Math.min(K.y1, ry1) + m;
            for (let q = parts.length - 1; q >= 0; q--) {
              const p = parts[q], k = G.comps[p[0]];
              if (p !== best && (p[2] < mx0 || p[1] > mx1 || k.y1 < my0 || k.y0 > my1)) parts.splice(q, 1);
            }
          }
          let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
          for (const [i, a, b] of parts) { const k = G.comps[i]; x0 = Math.min(x0, a); x1 = Math.max(x1, b); y0 = Math.min(y0, k.y0); y1 = Math.max(y1, k.y1); }
          if (spec.main) { y0 = Math.max(y0, Math.floor(ry0)); y1 = Math.min(y1, Math.ceil(ry1)); }
          const w = x1 - x0, h = y1 - y0;
          const fc = document.createElement('canvas'); fc.width = w + 4; fc.height = h + 4;
          const fx = fc.getContext('2d', { willReadFrequently: true });
          fx.drawImage(c, x0, y0, w, h, 2, 2, w, h);
          // ne garde que les pixels des composantes retenues
          const im = fx.getImageData(0, 0, fc.width, fc.height), dd = im.data;
          const allow = new Map(parts.map(p => [p[0], p]));
          let sx = 0, sw = 0, bottom = 0, top = 1e9;
          for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
            const gx = x0 + xx, gy = y0 + yy;
            const li = G.lab[((gy / cell) | 0) * G.gw + ((gx / cell) | 0)];
            const p = allow.get(li);
            const o = ((yy + 2) * fc.width + xx + 2) * 4;
            if (!p || gx < p[1] || gx >= p[2] || (spec.main && (gy < ry0 || gy >= ry1))) { dd[o + 3] = 0; continue; }
            if (dd[o + 3] > 100) {
              if (yy > bottom) bottom = yy; if (yy < top) top = yy;
              if (dd[o] + dd[o + 1] + dd[o + 2] < 200) { sx += xx; sw++; }
            }
          }
          if (spec.main) {
            // une fois recoupée, la silhouette se détache des morceaux voisins : on ne garde que
            // le plus grand bloc et ce qui le chevauche (pas les bandes fines ni les pigeons isolés)
            if (spec.fadeLight) fadeLightEdges(dd, fc.width, fc.height);
            const r = keepMainBlob(dd, fc.width, fc.height);
            if (r) { sx = r.sx - 2; sw = 1; bottom = r.bottom - 2; top = r.top - 2; }
          }
          fx.putImageData(im, 0, 0);
          frames.push({ c: fc, w: fc.width, h: fc.height, ax: (sw ? sx / sw : w / 2) + 2, ay: bottom + 3, top: top + 2, sx: x0, sy: y0 });
        }
        // rangée dessinée plus petite sur la planche : on l'agrandit à l'affichage
        if (ds) for (const fr of frames) fr.ds = ds;
        anims[name] = frames;
      }
    }
    return anims;
  };

  // Netteté : accentuation des détails + contours lissés (anti-crénelage) après détourage
  function polish(fr, amount) {
    const W = fr.w, H = fr.h;
    const x = fr.c.getContext('2d', { willReadFrequently: true });
    const im = x.getImageData(0, 0, W, H), d = im.data;
    const src = new Uint8ClampedArray(d);
    for (let y = 1; y < H - 1; y++) for (let xx = 1; xx < W - 1; xx++) {
      const o = (y * W + xx) * 4;
      const a = src[o + 3];
      // contour : moyenne de l'alpha sur 3x3 pour adoucir les bords en escalier
      let as = 0, opaqueN = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const q = o + (dy * W + dx) * 4;
        as += src[q + 3]; if (src[q + 3] > 100) opaqueN++;
      }
      if (a > 0 && opaqueN < 9) d[o + 3] = Math.round(a * 0.55 + (as / 9) * 0.45);
      if (a < 100) continue;
      // accentuation (masque flou) sur les pixels opaques
      for (let ch = 0; ch < 3; ch++) {
        let s = 0, n = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const q = o + (dy * W + dx) * 4;
          if (src[q + 3] > 100) { s += src[q + ch]; n++; }
        }
        const v = src[o + ch];
        d[o + ch] = v + (v - s / n) * amount;
      }
    }
    x.putImageData(im, 0, 0);
  }

  // version demi-taille pré-filtrée : évite le scintillement quand le sprite est affiché petit
  function half(c) {
    if (c._half !== undefined) return c._half;
    if (c.width < 24 || c.height < 24) return (c._half = null);
    const h = document.createElement('canvas');
    h.width = Math.ceil(c.width / 2); h.height = Math.ceil(c.height / 2);
    const x = h.getContext('2d');
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    x.drawImage(c, 0, 0, h.width, h.height);
    return (c._half = h);
  }

  // ---------------- Agrandissement haute qualité (x2 bicubique + netteté) ----------------
  // utilisé quand le sprite est affiché en grand (menus, caméra proche, téléphone)
  const CR = t => { // poids Catmull-Rom
    const a = -0.5, x = Math.abs(t);
    return x <= 1 ? (a + 2) * x * x * x - (a + 3) * x * x + 1 : x < 2 ? a * x * x * x - 5 * a * x * x + 8 * a * x - 4 * a : 0;
  };
  // ---------------- Rendu HD des sprites ----------------
  // 1) débruitage qui garde les contours  2) agrandissement bicubique (x2 ou x4)
  // 3) silhouette lissée (plus d'escaliers sur les bords)  4) netteté sans halo
  function enhance(src, F) {
    const W = src.width, H = src.height, W2 = W * F, H2 = H * F, N = W * H;
    const d = src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
    const P = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { const a = d[i * 4 + 3] / 255; P[i * 4] = d[i * 4] * a; P[i * 4 + 1] = d[i * 4 + 1] * a; P[i * 4 + 2] = d[i * 4 + 2] * a; P[i * 4 + 3] = d[i * 4 + 3]; }
    // 1) filtre bilatéral 3x3 : lisse le bruit de compression des aplats
    const Q = new Float32Array(N * 4), S2 = 2 * 22 * 22;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4;
      if (P[o + 3] < 1) continue;
      let r = 0, g = 0, b = 0, a = 0, ws = 0;
      for (let j = -1; j <= 1; j++) {
        const yy = y + j; if (yy < 0 || yy >= H) continue;
        for (let i = -1; i <= 1; i++) {
          const xx = x + i; if (xx < 0 || xx >= W) continue;
          const q = (yy * W + xx) * 4;
          const dr = P[q] - P[o], dg = P[q + 1] - P[o + 1], db = P[q + 2] - P[o + 2], da = P[q + 3] - P[o + 3];
          const w = Math.exp(-(dr * dr + dg * dg + db * db + da * da) / S2) * (i || j ? 0.55 : 1);
          r += P[q] * w; g += P[q + 1] * w; b += P[q + 2] * w; a += P[q + 3] * w; ws += w;
        }
      }
      Q[o] = r / ws; Q[o + 1] = g / ws; Q[o + 2] = b / ws; Q[o + 3] = a / ws;
    }
    // 2) agrandissement Catmull-Rom séparable
    const taps = (n, n2) => {
      const ix = new Int32Array(n2 * 4), w = new Float32Array(n2 * 4);
      for (let X = 0; X < n2; X++) {
        const s = (X + 0.5) / F - 0.5, i = Math.floor(s), t = s - i, ws = [CR(1 + t), CR(t), CR(1 - t), CR(2 - t)];
        for (let k = 0; k < 4; k++) { ix[X * 4 + k] = Math.min(n - 1, Math.max(0, i - 1 + k)); w[X * 4 + k] = ws[k]; }
      }
      return [ix, w];
    };
    const [tx, wx] = taps(W, W2), [ty, wy] = taps(H, H2);
    const T = new Float32Array(W2 * H * 4);
    for (let y = 0; y < H; y++) for (let X = 0; X < W2; X++) {
      const o = (y * W2 + X) * 4;
      for (let k = 0; k < 4; k++) {
        const q = (y * W + tx[X * 4 + k]) * 4, w = wx[X * 4 + k];
        T[o] += Q[q] * w; T[o + 1] += Q[q + 1] * w; T[o + 2] += Q[q + 2] * w; T[o + 3] += Q[q + 3] * w;
      }
    }
    const M = W2 * H2, O = new Float32Array(M * 4);
    for (let Y = 0; Y < H2; Y++) for (let x = 0; x < W2; x++) {
      const o = (Y * W2 + x) * 4;
      for (let k = 0; k < 4; k++) {
        const q = (ty[Y * 4 + k] * W2 + x) * 4, w = wy[Y * 4 + k];
        O[o] += T[q] * w; O[o + 1] += T[q + 1] * w; O[o + 2] += T[q + 2] * w; O[o + 3] += T[q + 3] * w;
      }
    }
    // 3) silhouette : flou de l'alpha puis contraste doux = bord lisse et anti-crénelé
    const R = F >= 4 ? 2 : 1;
    const box = (src4, ch) => { // flou boîte séparable sur un canal (ou les 4 si ch < 0)
      const tmp = new Float32Array(M * 4), out = new Float32Array(M * 4), n = (2 * R + 1);
      const c0 = ch < 0 ? 0 : ch, c1 = ch < 0 ? 4 : ch + 1;
      for (let Y = 0; Y < H2; Y++) for (let X = 0; X < W2; X++) for (let c = c0; c < c1; c++) {
        let s = 0; for (let k = -R; k <= R; k++) s += src4[(Y * W2 + Math.min(W2 - 1, Math.max(0, X + k))) * 4 + c];
        tmp[(Y * W2 + X) * 4 + c] = s / n;
      }
      for (let Y = 0; Y < H2; Y++) for (let X = 0; X < W2; X++) for (let c = c0; c < c1; c++) {
        let s = 0; for (let k = -R; k <= R; k++) s += tmp[(Math.min(H2 - 1, Math.max(0, Y + k)) * W2 + X) * 4 + c];
        out[(Y * W2 + X) * 4 + c] = s / n;
      }
      return out;
    };
    const B = box(O, -1);
    const C = new Float32Array(M * 3), A = new Float32Array(M);
    for (let i = 0; i < M; i++) {
      const o = i * 4, ba = B[o + 3] / 255;
      const t = Math.max(0, Math.min(1, (ba - 0.14) / 0.72));
      A[i] = 255 * t * t * (3 - 2 * t);
      const oa = O[o + 3];
      if (oa > 110) { C[i * 3] = O[o] / oa * 255; C[i * 3 + 1] = O[o + 1] / oa * 255; C[i * 3 + 2] = O[o + 2] / oa * 255; }
      else if (B[o + 3] > 0.5) { C[i * 3] = B[o] / B[o + 3] * 255; C[i * 3 + 1] = B[o + 1] / B[o + 3] * 255; C[i * 3 + 2] = B[o + 2] / B[o + 3] * 255; }
    }
    // 4) netteté bornée par les voisins : traits nets, sans halo ni grain
    const amt = F >= 4 ? 1.25 : 0.9;
    const c = document.createElement('canvas'); c.width = W2; c.height = H2;
    const x = c.getContext('2d');
    const im = x.createImageData(W2, H2), dd = im.data;
    for (let Y = 0; Y < H2; Y++) for (let X = 0; X < W2; X++) {
      const i = Y * W2 + X, o = i * 4, a = A[i];
      if (a < 1) continue;
      for (let ch = 0; ch < 3; ch++) {
        const v = C[i * 3 + ch];
        let s = 0, n = 0, lo = v, hi = v;
        for (let j = -1; j <= 1; j++) {
          const yy = Y + j; if (yy < 0 || yy >= H2) continue;
          for (let k = -1; k <= 1; k++) {
            const xx = X + k; if (xx < 0 || xx >= W2) continue;
            const q = yy * W2 + xx; if (A[q] < 60) continue;
            const u = C[q * 3 + ch], w = (j && k) ? 1 : (j || k) ? 2 : 4;
            s += u * w; n += w; if (u < lo) lo = u; if (u > hi) hi = u;
          }
        }
        const sv = n ? v + (v - s / n) * amt : v;
        dd[o + ch] = Math.max(lo, Math.min(hi, sv));
      }
      dd[o + 3] = a;
    }
    x.putImageData(im, 0, 0);
    return c;
  }
  S.enhance = enhance;

  // ---------------- Planches HD (agrandies par IA, Real-ESRGAN) ----------------
  // Le découpage reste fait sur la planche d'origine ; la planche HD ne fournit que
  // les couleurs de l'intérieur de la silhouette. Le bord vient de l'image d'origine
  // (déjà nettoyée), donc pas de halo de fond.
  const hdQueue = [];
  S.addHD = function (charId, hd, srcW) {
    const C = S.chars[charId];
    if (!C || !hd || !hd.naturalWidth) return;
    const K = hd.naturalWidth / srcW;
    if (K < 1.5) return;
    for (const k in C.anims) for (const fr of C.anims[k]) if (!fr.hd && !fr.grid) hdQueue.push([fr, hd, K]);
  };
  const smooth01 = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  function buildHD(fr, hd, K) {
    const k = Math.round(K), W = fr.w * k, H = fr.h * k;
    // couche 1 : image d'origine agrandie (bords propres)
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    x.drawImage(fr.c, 0, 0, W, H);
    const im = x.getImageData(0, 0, W, H), d = im.data;
    // couche 2 : détails HD de la planche
    const t = document.createElement('canvas'); t.width = W; t.height = H;
    const tx = t.getContext('2d', { willReadFrequently: true });
    tx.drawImage(hd, (fr.sx - 2) * K, (fr.sy - 2) * K, fr.w * K, fr.h * K, 0, 0, W, H);
    const h = tx.getImageData(0, 0, W, H).data;
    // érosion de l'alpha (min sur un carré) : on ne prend le HD que bien à l'intérieur
    const N = W * H, A = new Uint8Array(N), tmp = new Uint8Array(N), E = new Uint8Array(N), R = k + 1;
    for (let i = 0; i < N; i++) A[i] = d[i * 4 + 3];
    for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
      let m = 255; for (let j = -R; j <= R; j++) { const q = xx + j; const v = q < 0 || q >= W ? 0 : A[y * W + q]; if (v < m) m = v; }
      tmp[y * W + xx] = m;
    }
    for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
      let m = 255; for (let j = -R; j <= R; j++) { const q = y + j; const v = q < 0 || q >= H ? 0 : tmp[q * W + xx]; if (v < m) m = v; }
      E[y * W + xx] = m;
    }
    for (let i = 0; i < N; i++) {
      const o = i * 4, a = A[i];
      if (a === 0) continue;
      const w = smooth01(150, 250, E[i]);
      if (w > 0) { d[o] += (h[o] - d[o]) * w; d[o + 1] += (h[o + 1] - d[o + 1]) * w; d[o + 2] += (h[o + 2] - d[o + 2]) * w; }
      d[o + 3] = 255 * smooth01(0.2, 0.8, a / 255); // contour net et lisse
    }
    x.putImageData(im, 0, 0);
    return c;
  }
  function pumpHD(t0, budget) {
    while (hdQueue.length && performance.now() - t0 < budget) {
      const [fr, hd, K] = hdQueue.shift();
      try {
        fr.hd = buildHD(fr, hd, K);
        fr.c._big = fr.c._huge = fr.hd; fr.c._hdLock = true;
        fr.skins = null; // les skins seront recalculés en HD
      } catch (e) { hdQueue.length = 0; console.warn('HD indisponible', e); }
    }
  }
  S.hdPending = () => hdQueue.length;

  // x2 pour le combat, x4 pour les grands affichages (menus, gros plans)
  const bigQueue = new Map(), bigCache = [], hugeCache = [];
  const BIG_MAX = 140, HUGE_MAX = 30;
  S.wantBig = function (c, f) {
    f = f || 2;
    if (f === 4 ? c._huge : c._big) return;
    if ((bigQueue.get(c) || 0) < f) bigQueue.set(c, f);
  };
  S.pump = function (budgetMs) {
    const t0 = performance.now();
    if (hdQueue.length) pumpHD(t0, Math.min(budgetMs || 6, UT.Screen && UT.Screen.mobile ? 4 : 8));
    if (!bigQueue.size) return;
    for (const [c, f] of bigQueue) {
      bigQueue.delete(c);
      if (!c._big) {
        c._big = enhance(c, 2); bigCache.push(c);
        if (bigCache.length > BIG_MAX) { const old = bigCache.shift(); if (!old._hdLock) old._big = null; }
      }
      if (f === 4 && !c._huge) {
        c._huge = enhance(c, 4); hugeCache.push(c);
        if (hugeCache.length > HUGE_MAX) { const old = hugeCache.shift(); if (!old._hdLock) old._huge = null; }
      }
      if (performance.now() - t0 > (budgetMs || 6)) break;
    }
  };

  S.chars = {};
  S.ready = false;
  S.quality = 'high'; // 'medium' pendant les combats (réglé par main.js)
  // Construit les sprites des 3 Toys à partir des images chargées
  S.build = function (baked) {
    baked = baked || {};
    // Toys pré-découpés : on reconstruit juste les images à partir des planches prêtes à l'emploi
    for (const id in baked) { try { S.fromBaked(id, baked[id]); } catch (e) { console.warn('Sprites pré-découpés de ' + id + ' illisibles', e); } }
    for (const id in SHEETS) {
      if (S.chars[id]) continue;
      const img = UT.Assets.imgs[id];
      if (!img || !img.naturalWidth) continue;
      try {
        let spec = SHEETS[id];
        // adapte le découpage si la planche n'a pas la taille de référence
        if (spec.ref && (img.naturalWidth !== spec.ref[0] || img.naturalHeight !== spec.ref[1])) {
          const kx = img.naturalWidth / spec.ref[0], ky = img.naturalHeight / spec.ref[1];
          spec = Object.assign({}, spec, {
            erase: spec.erase.map(r => [r[0] * kx, r[1] * ky, r[2] * kx, r[3] * ky]),
            rows: spec.rows.map(([a, b, secs, ds]) => [a * ky, b * ky, Object.fromEntries(Object.entries(secs).map(([k, v]) => [k, v.map(q => q * kx)])), ds])
          });
        }
        const c = S.removeBg(img, spec.mode);
        const mode = S.lastMode;
        const cx = c.getContext('2d');
        for (const r of spec.erase) cx.clearRect(r[0], r[1], r[2], r[3]);
        S.removeLabels(c);
        const anims = S.extract(c, spec);
        for (const k in anims) for (const fr of anims[k]) polish(fr, mode === 'alpha' ? 0.75 : 0.55);
        const ref = (anims.idle && (anims.idle[1] || anims.idle[0]));
        if (!ref) continue;
        S.chars[id] = { anims, scale: 140 / (ref.ay - ref.top), mode };
      } catch (e) { console.warn('Planche de ' + id + ' illisible', e); }
    }
    for (const id in S.GRIDS) if (!baked[id]) S.applyGrids(id);
    S.ready = true;
    S.readyAt = Math.round(performance.now()); // moment où les sprites sont prêts (mesure du chargement)
  };

  // ---------------- Sprites pré-découpés (assets/sprites/) ----------------
  // Le détourage, le découpage, la netteté et la HD coûtent plusieurs secondes de calcul.
  // Ils sont faits une fois (S.bake), puis enregistrés en planches prêtes à l'emploi + atlas.json.
  // Si la configuration d'un Toy change (nouvelle planche...), sa signature change : il est
  // alors re-découpé au lancement comme avant, en attendant un nouveau pré-découpage.
  const BAKE_V = 1;
  S.sig = function (id) {
    const s = JSON.stringify([BAKE_V, UT.CHARS[id] && UT.CHARS[id].img, SHEETS[id] || null, S.GRIDS[id] || null]);
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  };
  // Résolution des sprites selon l'appareil, réglée sur la taille réelle du Toy à l'écran
  // (environ 200 px sur téléphone) : 280 px sur PC et tablette, 238 px sur téléphone,
  // 140 px sur les appareils à 2 Go de mémoire ou moins. Mémoire des sprites : 171 / 171 / 124 / 43 Mo
  // (Safari sur iPhone limite fortement la mémoire des images)
  S.res = (function () {
    const Scr = UT.Screen, mem = navigator.deviceMemory || 8;
    if (mem <= 2) return 0.5;
    if (!Scr || !Scr.mobile) return 1;
    // HD : téléphone 0.85 (238 px, ~124 Mo), tablette pleine résolution
    const small = Math.min(screen.width || innerWidth, screen.height || innerHeight);
    return small < 600 ? 0.85 : 1;
  })();
  // Images d'un Toy découpées par le worker : prêtes à dessiner (sinon le navigateur redécode la planche
  // entière à la première apparition de chaque pose, en plein combat). false : à faire ici, à l'ancienne.
  S.decoupe = function (B) {
    if (!ouvrier) return Promise.resolve(false);
    const L = [];
    return envoie({ planches: B.urls, frames: B.data.frames, K: S.res }, null, (i, b) => { L[i] = b; })
      .then(() => { if (B.data.frames.some((_, i) => !L[i])) return false; B.bmps = L; return true; });
  };
  S.fromBaked = function (id, B) {
    const D = B.data, K = S.res;
    if (!B.bmps && B.imgs.some(i => !i.naturalWidth)) return;
    const frames = D.frames.map(([a, x, y, w, h, ax, ay, top], i) => {
      const W = Math.max(1, Math.round(w * K)), H = Math.max(1, Math.round(h * K));
      let c = B.bmps && B.bmps[i];
      if (!c) {
        c = document.createElement('canvas'); c.width = W; c.height = H;
        const g = c.getContext('2d');
        if (K !== 1) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; }
        g.drawImage(B.imgs[a], x, y, w, h, 0, 0, W, H);
      }
      c._big = c._huge = c; c._hdLock = true;
      return { c, w: W, h: H, ax: ax * W / w, ay: ay * H / h, top: top * H / h, sx: 0, sy: 0, hd: c, grid: true };
    });
    const anims = {};
    for (const k in D.anims) anims[k] = D.anims[k].map(i => frames[i]);
    S.chars[id] = { anims, scale: D.scale / K, mode: 'alpha', baked: true, src: { urls: B.urls, data: D.frames, list: frames }, gridAnims: Object.fromEntries((D.grid || []).map(k => [k, true])) };
  };
  // Autre forme d'un Toy, chargée seulement quand il est dans le combat (golem de Yac6) : assets/sprites/<fichier>.json + planche.
  // Fichiers fabriqués par Bande-annonce/outils/coupe-golem.js. Ses poses « transfo » servent aussi au Toy normal.
  const formes = {};
  S.chargeForme = function (id, de, fichier) {
    return formes[id] || (formes[id] = fetch('assets/sprites/' + fichier + '.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('' + r.status); return r.json(); }).then(async D => {
      const urls = D.files.map(f => new URL('assets/sprites/' + f + '?v=' + D.v, location.href).href), B = { data: D, urls, imgs: [] };
      if (!await S.decoupe(B)) B.imgs = await Promise.all(urls.map(u => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = u; })));
      while (!S.ready || !S.chars[de]) await new Promise(r => setTimeout(r, 200));
      S.fromBaked(id, B);
      const C = S.chars[id], O = S.chars[de], T = C.anims.transfo || [];
      C.coups = D.coups;
      for (const a in C.anims) if (a !== 'transfo') for (const fr of C.anims[a]) fr.brut = true; // les tenues ne repeignent pas le bois
      if (T.length) O.anims.transfo = T.map(fr => Object.assign({}, fr, { ds: C.scale / O.scale, basHaut: 0.71 }));
    }).catch(e => { delete formes[id]; console.warn('Forme ' + id + ' indisponible', e); }));
  };
  // Poses en plus d'un Toy (coups chargés de Dadil et de Banane Avion), chargées seulement quand il est dans le combat : anims.charge
  // Fichiers fabriqués par Bande-annonce/outils/coupe-charges.js
  S.PLUS = { dadil: 1, banane: 1 };
  S.chargePlus = function (id) {
    const k = id + '_plus';
    return formes[k] || (formes[k] = fetch('assets/sprites/' + id + '-plus.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('' + r.status); return r.json(); }).then(async D => {
      const urls = D.files.map(f => new URL('assets/sprites/' + f + '?v=' + D.v, location.href).href), B = { data: D, urls, imgs: [] };
      if (!await S.decoupe(B)) B.imgs = await Promise.all(urls.map(u => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = u; })));
      while (!S.ready || !S.chars[id]) await new Promise(r => setTimeout(r, 200));
      S.fromBaked(k, B);
      const C = S.chars[k], O = S.chars[id]; delete S.chars[k];
      for (const a in C.anims) { for (const fr of C.anims[a]) fr.ds = C.scale / O.scale; O.anims[a] = C.anims[a]; }
      const m = UT.App && UT.App.match; if (m) for (const f of m.fighters) if (f.charId === id) S.prepareMouv(id, f.skinId);
    }).catch(e => { delete formes[k]; console.warn('Poses de ' + id + ' indisponibles', e); }));
  };
  // Skins dessinés (vraies images, pas une couleur) : assets/sprites/skin-<tenue>.json + planches, chargés quand on en a besoin.
  // Fabriqués par Bande-annonce/outils/skins-import. Chaque pose garde le même point d'appui que l'originale ;
  // une pose qui manque montre la tenue classique.
  S.DESSINES = {}; // tenue -> id du Toy
  const dessines = {};
  S.chargeDessin = function (skin) {
    const id = S.DESSINES[skin];
    return dessines[skin] || (dessines[skin] = fetch('assets/sprites/skin-' + skin + '.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('' + r.status); return r.json(); }).then(async D => {
      const L = await Promise.all(D.files.map(f => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = 'assets/sprites/' + f + '?v=' + D.v; })));
      while (!S.ready || !S.chars[id]) await new Promise(r => setTimeout(r, 200));
      const R = {};
      for (const [anim, k, f, x, y, w, h, ax, ay, ref] of D.frames) {
        const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(L[f], x, y, w, h, 0, 0, w, h);
        (R[anim] = R[anim] || [])[k] = { c: peinte(c), w, h, ax, ay, ref };
      }
      return (dessines[skin].R = R);
    }).catch(e => { setTimeout(() => { delete dessines[skin]; }, 5000); console.warn('Skin ' + skin + ' indisponible', e); }));
  };
  // la même pose dans la tenue dessinée (ou la pose normale)
  function habille(charId, fr, skin) {
    if (!skin || S.DESSINES[skin] !== charId) return fr;
    const p = S.chargeDessin(skin), R = p.R; if (!R) return fr;
    if (!p.m) p.m = new Map();
    let q = p.m.get(fr);
    if (q === undefined) {
      q = null;
      const A = S.chars[charId].anims;
      for (const a in R) { const i = A[a] ? A[a].indexOf(fr) : -1, n = i >= 0 && R[a][i]; if (n) { const z = fr.h / n.ref; q = Object.assign({}, fr, { c: n.c, hd: null, skins: null, brut: true, w: n.w * z, h: n.h * z, ax: n.ax * z, ay: n.ay * z }); break; } }
      if (q || fr.c) p.m.set(fr, q);
    }
    return q || fr;
  }
  // mémoire occupée par les images des Toys (en Mo), pour vérifier
  S.memMo = function () {
    const seen = new Set(); let px = 0;
    for (const id in S.chars) for (const a in S.chars[id].anims) for (const fr of S.chars[id].anims[a]) {
      for (const c of [fr.c, fr.hd, fr.c && fr.c._big, fr.c && fr.c._huge, fr.c && fr.c._half]) if (c && !seen.has(c)) { seen.add(c); px += c.width * c.height; }
      if (fr.skins) for (const k in fr.skins) { const c = fr.skins[k]; if (c && !seen.has(c)) { seen.add(c); px += c.width * c.height; } }
    }
    return Math.round(px * 4 / 1048576);
  };
  // Pré-découpe tous les Toys (outil de développement) : renvoie atlas.json + les planches (canvas)
  // D = pixels par unité du jeu : un Toy au repos (140 unités) fait 140 × D pixels
  S.bake = function (D) {
    D = D || 2;
    while (hdQueue.length) pumpHD(performance.now(), 100000);
    const MAXW = 2048, MAXH = 2048, PAD = 2;
    const json = { v: Date.now(), chars: {} }, sheets = [];
    for (const id in S.chars) {
      const C = S.chars[id];
      if (!(UT.CHARS[id] || S.GRIDS[id]) || C.baked) continue;
      const list = [], index = new Map();
      for (const a in C.anims) for (const fr of C.anims[a]) if (!index.has(fr)) { index.set(fr, list.length); list.push(fr); }
      const items = list.map(fr => { const q = C.scale * (fr.ds || 1) * D; return { fr, q, w: Math.max(1, Math.round(fr.w * q)), h: Math.max(1, Math.round(fr.h * q)) }; });
      // rangement en étagères, des plus hautes aux plus basses
      const pages = [];
      let cur = null;
      const newPage = () => (cur = { x: 0, y: 0, rowH: 0, w: 0, h: 0, items: [] }, pages.push(cur), cur);
      for (const it of items.slice().sort((p, q) => q.h - p.h)) {
        if (!cur) newPage();
        if (cur.x + it.w > MAXW) { cur.y += cur.rowH + PAD; cur.x = 0; cur.rowH = 0; }
        if (cur.y + it.h > MAXH) newPage();
        it.page = pages.length - 1; it.x = cur.x; it.y = cur.y;
        cur.x += it.w + PAD; cur.rowH = Math.max(cur.rowH, it.h);
        cur.w = Math.max(cur.w, it.x + it.w); cur.h = Math.max(cur.h, it.y + it.h);
        cur.items.push(it);
      }
      const files = pages.map((p, i) => {
        const c = document.createElement('canvas'); c.width = p.w; c.height = p.h;
        const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
        for (const it of p.items) { const src = it.fr.hd || it.fr.c; x.drawImage(src, 0, 0, src.width, src.height, it.x, it.y, it.w, it.h); }
        const name = id + '-' + i + '.webp';
        sheets.push({ name, canvas: c });
        return name;
      });
      const r1 = v => Math.round(v * 10) / 10;
      json.chars[id] = {
        sig: S.sig(id), scale: 1 / D, files,
        grid: Object.keys(C.gridAnims || {}),
        frames: items.map(it => [it.page, it.x, it.y, it.w, it.h, r1(it.fr.ax * it.q), r1(it.fr.ay * it.q), r1(it.fr.top * it.q)]),
        anims: Object.fromEntries(Object.entries(C.anims).map(([k, A]) => [k, A.map(fr => index.get(fr))]))
      };
    }
    return { json, sheets };
  };

  // ---------------- Skins : recoloration des vêtements ----------------
  // light = haut blanc (Elsaho), red = t-shirt rouge (Nasta), cloth = vêtements noirs
  const SKIN_FX = {
    elsaho_nuit: { light: '#3a4fa8', cloth: '#1c2350', clothMin: 0.45 },
    elsaho_or: { light: '#ffcc33', cloth: '#3b2a0a', clothMin: 0.45 },
    elsaho_survet: { light: '#9a9aa2', cloth: '#7a7a84', clothMin: 0.45 },
    elsaho_createur: { light: '#ffffff', cloth: '#ffffff', clothMin: 0.58, bande: [0.84, 0.865], bandeCol: [24, 150, 142] }, // tout en blanc, liseré turquoise en bas
    nasta_sang: { light: '#c8182f' },
    nasta_royal: { light: '#8a4dff', cloth: '#e8e6f4', clothMin: 0.55 },
    banane_jaune: { cloth: '#f2c200', clothMax: 0.6 },
    banane_abysse: { cloth: '#4a1a80' },
    dadil_ocean: { haut: 0.19, light: '#3f8fe8', lightMax: 0.97 },
    dadil_ombre: { haut: 0.19, light: '#3a3a46', lightMax: 0.97 },
    branlyx_menthe: { pink: '#7de0b5', light: '#8fe8c0' },
    branlyx_feu: { pink: '#ff5a2a', light: '#ff6a36' },
    mtn_emeraude: { red: '#1f9a62' },
    mtn_nuit: { red: '#4a33a8' },
    ngako_defile: { red: '#f6e0c0' },
    nasta_evade: { light: '#f4f0f6', cloth: '#f4f0f6', clothMin: 0.6, raye: '#6a2a9c' }, // rayures blanches et violettes
    dadil_insupportable: { light: '#ffd21f', lightMax: 0.84, bande: [0.76, 0.81] }, // jaune, avec une bande noire en bas
    banane_vraivisage: { cloth: '#7a35b8', clothMin: 0.46, clothMax: 0.68 }, // manteau violet, pantalon noir
    toumi_sansmasque: { light: '#f4f3f8', uni: true }, // chemise blanche unie : les écussons disparaissent
    bena_imprevisible: { cloth: '#e0a028', clothMin: 0.4, moitie: true }, // une moitié dorée, une moitié noire, inversées en bas
    branlyx_granddog: { pink: '#93592f', light: '#93592f' },
    mtn_sansreine: { red: '#2f2a38', light: '#918c96', lightMax: 0.95 },
    yohan_or: { cloth: '#c9a227', clothMin: 0.3, brun: 0.31 },
    yohan_perdu: { cloth: '#8a1430', clothMin: 0.3, brun: 0.31 },
    yohan_blanc: { cloth: '#e9e6f2', clothMin: 0.3, brun: 0.31 },
    bena_noir: { light: '#3a3540' },
    bena_azur: { red: '#2a7bd8' },
    tyzus_violet: { cloth: '#5b2a9a', clothMin: 0.3 },
    tyzus_quatorze: { cloth: '#3b4675', clothMin: 0.3 },
    tyzus_blanc: { cloth: '#d8d4e6', clothMin: 0.3 },
    toumi_noir: { light: '#34323c' },
    toumi_bresil: { light: '#ffd21f' },
    yac6_bleu: { haut: 0.235, orange: '#2a6bd8' },
    yac6_noir: { haut: 0.235, orange: '#3a3640' },
    ngako_bleu: { red: '#2a6bd8' },
    ngako_vert: { red: '#1f9a4a' },
    tkn_bleu: { haut: 0.235, orange: '#2a6bd8' },
    tkn_noir: { haut: 0.235, orange: '#3a3640' },
    tkn_maitre: { orange: '#1f1b26' },
    yac6_gardien: { orange: '#1f5a36' }
  };
  // copies sans âme du mode Histoire : tout le Toy vire au turquoise de Toyran
  for (const id in UT.CHARS) SKIN_FX['copie_' + id] = { copy: true };
  // la peinture elle-même est dans js/decoupe.js (partagée avec le worker)
  function recolor(fr, fx, srcC) {
    srcC = srcC || fr.c;
    const c = document.createElement('canvas'); c.width = srcC.width; c.height = srcC.height;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(srcC, 0, 0);
    UT.Decoupe.peindre(x, c.width, c.height, fr, fx);
    return c;
  }
  // Tenues recolorées : toutes les images des Toys du combat sont peintes d'avance dans le worker, dès l'écran VS
  // (en plein combat, chaque pose peinte coûtait 30 à 100 ms : le jeu saccadait). Sans worker : à la demande, comme avant.
  const tenues = new Map(); // « toy:tenue » -> promesse
  const peinte = (c) => { c._big = c._huge = c; c._hdLock = true; return c; };
  const envoie = (msg, move, image) => new Promise(fini => { const n = ++nbDem; dem.set(n, { image, fini, ici: fini, o: ouvrier }); ouvrier.postMessage(Object.assign({ n }, msg), move || []); });
  // liste : [[toy, tenue], …] du prochain combat ; renvoie une promesse (tout est prêt)
  S.prepare = function (liste) {
    // les tenues des combats d'avant sont libérées
    const garde = new Set(liste.map(q => q[1]));
    for (const id in S.chars) for (const a in S.chars[id].anims) for (const fr of S.chars[id].anims[a]) if (fr && fr.skins) for (const k in fr.skins) if (!garde.has(k)) delete fr.skins[k];
    for (const k of tenues.keys()) if (!garde.has(k.split(':')[1])) tenues.delete(k);
    for (const k in dessines) if (!garde.has(k)) delete dessines[k];
    const D = liste.filter(q => S.DESSINES[q[1]]).map(q => S.chargeDessin(q[1]));
    if (!ouvrier) return Promise.all(D);
    return Promise.all(D.concat(liste.map(([id, skin]) => {
      const C = S.chars[id], fx = SKIN_FX[skin], k = id + ':' + skin;
      if (!C || !C.src || !fx) return null;
      if (!tenues.has(k)) tenues.set(k, envoie({ planches: C.src.urls, frames: C.src.data, K: S.res, fx }, null, (i, b) => { const fr = C.src.list[i]; fr.skins = fr.skins || {}; if (!fr.skins[skin]) fr.skins[skin] = peinte(b); }));
      S.prepareMouv(id, skin);
      return tenues.get(k);
    })));
  };
  // idem pour les poses du Toy Mouv (planche à part, chargée au début du combat)
  S.prepareMouv = function (id, skin) {
    prepareAnim(id, skin, 'mouv'); prepareAnim(id, skin, 'charge'); prepareAnim(id, skin, 'duo');
  };
  function prepareAnim(id, skin, quoi) {
    const C = S.chars[id], fx = SKIN_FX[skin], A = C && C.anims[quoi], k = id + ':' + skin + ':' + quoi;
    if (!ouvrier || !A || !fx || tenues.has(k)) return;
    tenues.set(k, Promise.all(A.map((fr, i) => fr && !(fr.skins && fr.skins[skin]) ? createImageBitmap(fr.c).then(b => ({ b, i, fr: { w: fr.w, h: fr.h, ax: fr.ax, ay: fr.ay, top: fr.top } })) : null)).then(L => {
      const bmps = L.filter(Boolean);
      return ouvrier && envoie({ bmps, fx }, bmps.map(q => q.b), (i, b) => { const fr = A[i]; fr.skins = fr.skins || {}; if (!fr.skins[skin]) fr.skins[skin] = peinte(b); });
    }).catch(() => { }));
  }
  function frameCanvas(fr, skin) {
    const fx = skin && !fr.brut && SKIN_FX[skin];
    if (!fx) return fr.c;
    fr.skins = fr.skins || {};
    if (fr.skins[skin]) return fr.skins[skin];
    const sc = recolor(fr, fx);
    if (fr.hd) { sc._big = sc._huge = fr.hd === fr.c ? sc : recolor(fr, fx, fr.hd); sc._hdLock = true; }
    return (fr.skins[skin] = sc);
  }
  // version teintée (contour lumineux, aura, éclats) : faite sur l'image HD si elle existe
  function tinted(src, col) {
    src._tints = src._tints || {};
    if (src._tints[col]) return src._tints[col];
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    const x = c.getContext('2d');
    x.drawImage(src, 0, 0);
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
    return (src._tints[col] = c);
  }

  // Illustration en pied pour les menus (image fixe) : recadrée au plus près, réduite à 800 px de haut,
  // et recolorée pour les skins (même règle que les sprites). Gardée en cache sur l'image.
  // S.picBudget : nombre d'illustrations qu'on a encore le droit de préparer pendant cette image.
  // Chaque préparation coûte 20 à 40 ms : en préparer 30 d'un coup gelait le menu (Toy Store) près d'une seconde.
  // Le budget est remis à 1 à chaque image (main.js) : les illustrations apparaissent une à une, sans à-coup.
  S.picBudget = Infinity;
  S.splashCanvas = function (img, skin, petit) {
    const fx = skin && SKIN_FX[skin], p = petit ? 'p:' : '', key = p + (fx ? skin : 'base');
    img._pics = img._pics || {};
    if (img._pics[key]) return img._pics[key];
    if (S.picBudget <= 0) return null; // pas encore prête : on la fera à la prochaine image
    S.picBudget -= 1;
    let base = img._pics[p + 'base'];
    if (!base) {
      // HD : jusqu'à 1200 px de haut (1000 sur téléphone, pour la mémoire) ; l'image d'origine fait 1536 px
      const maxH = petit ? 620 : UT.Screen && UT.Screen.mobile ? 1000 : 1200;
      const k = Math.min(1, maxH / img.naturalHeight), W = Math.round(img.naturalWidth * k), H = Math.round(img.naturalHeight * k);
      const t = document.createElement('canvas'); t.width = W; t.height = H;
      const tx = t.getContext('2d', { willReadFrequently: true }); tx.imageSmoothingQuality = 'high'; tx.drawImage(img, 0, 0, W, H);
      const d = tx.getImageData(0, 0, W, H).data;
      let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) { x0 = y0 = 0; x1 = W - 1; y1 = H - 1; }
      base = document.createElement('canvas'); base.width = x1 - x0 + 1; base.height = y1 - y0 + 1;
      base.getContext('2d').drawImage(t, x0, y0, base.width, base.height, 0, 0, base.width, base.height);
      img._pics[p + 'base'] = base;
    }
    if (!fx) return base;
    return (img._pics[key] = recolor({ w: base.width, ay: base.height, top: 0, pic: !img._pose, ax: img._pose ? base.width / 2 : undefined }, fx, base));
  };

  // image d'effet n°i de la planche fx d'un Toy (null s'il n'en a pas)
  // un nom à la place du numéro : grand effet à part, dans assets/effets/
  const EFFETS = {};
  for (const n of ['portail', 'marteau', 'mains', 'bulle', 'plumes', 'enceinte', 'lait', 'sprint', 'dragon', 'branche', 'arbre', 'racines', 'barreaux', 'ballon', 'chechia-vole', 'chechia-tete', 'chechia-main', 'eponge', 'eponge-ecrasee', 'mousse', 'flaque', 'colosse', 'tourbillon', 'impact', 'pics']) {
    const im = new Image();
    im.onload = () => { EFFETS[n] = { c: im, w: im.naturalWidth, h: im.naturalHeight }; };
    im.src = 'assets/effets/' + n + '.webp';
  }
  S.ajouteEffet = (n, c) => { EFFETS[n] = { c, w: c.naturalWidth || c.width, h: c.naturalHeight || c.height }; };
  S.vfx = function (charId, i) {
    if (typeof i === 'string') return EFFETS[i] || null;
    const C = S.chars[charId], A = C && C.anims.vfx;
    return A && A[i] || null;
  };
  // dessine un effet centré en (x, y), sa plus grande dimension faisant `size` unités
  S.drawVfx = function (ctx, fr, x, y, size, o) {
    o = o || {};
    const k = size / Math.max(fr.w, fr.h), w = fr.w * k, h = fr.h * k;
    ctx.save();
    ctx.translate(x, y);
    if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
    if (o.rot) ctx.rotate(o.rot);
    ctx.scale((o.flip || 1) * (o.sx || 1), o.sy || 1);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
    ctx.drawImage(fr.hd || fr.c, -w / 2, o.bottom ? -h : -h / 2, w, h);
    ctx.restore();
  };

  S.get = function (charId, anim, i) {
    const C = S.chars[charId];
    if (!C) return null;
    const A = C.anims[anim] || C.anims.idle;
    if (!A || !A.length) return null;
    return A[Math.max(0, Math.min(A.length - 1, i < 0 ? A.length + i : i))];
  };

  // Dessine un sprite. o : { x, y, facing, scale, alpha, rot, sqx, sqy, tint, skin }
  S.draw = function (ctx, charId, fr, o) {
    if (!fr) return false;
    const C = S.chars[charId];
    fr = habille(charId, fr, o.skin);
    const sc = C.scale * (o.scale || 1) * (fr.ds || 1);
    ctx.save();
    ctx.translate(o.x, o.y);
    if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
    ctx.scale((o.facing || 1) * sc * (o.sqx || 1), sc * (o.sqy || 1));
    const rot = o.rot ? (((o.rot % 360) + 360) % 360) : 0;
    if (rot) { const py = (fr.ay - fr.top) * 0.5; ctx.translate(0, -py); ctx.rotate(rot * Math.PI / 180); ctx.translate(0, py); }
    if (o.lean) ctx.rotate(o.lean * Math.PI / 180);
    const base = o.tint ? fr.c : frameCanvas(fr, o.skin);
    // qualité de lissage : 'high' coûte très cher à la carte graphique en combat (saccades) ;
    // les silhouettes teintées (contours, traînées) n'ont pas besoin de finesse
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = o.tint ? 'low' : S.quality;
    const m = ctx.getTransform(), eff = Math.hypot(m.a, m.b);
    let src = base;
    if (eff < 0.55) src = half(base) || base;
    else if (o.tint) { /* silhouette : la version normale suffit, pas de HD */ }
    else if (eff > 0.9) {
      const f = eff > 2.3 ? 4 : 2;
      if (f === 4 && base._huge) src = base._huge;
      else { if (base._big) src = base._big; S.wantBig(base, f); }
    }
    const img = o.tint ? tinted(src, o.tint) : src;
    ctx.drawImage(img, -fr.ax, -fr.ay, fr.w, fr.h);
    ctx.restore();
    return true;
  };

  // ---------------- Choix de l'image selon l'action du combattant ----------------
  // pour chaque attaque : une image par étape de l'animation (kf)
  // une étape peut contenir plusieurs images, réparties sur sa durée (animation plus fluide)
  const MOVE_SPR = {
    jab1: [['guard', 0], [['light', 0], ['light', 1]], ['light', 1]],
    jab2: [['light', 1], [['light', 2], ['light', 1]], ['light', 1]],
    jab3: [[['guard', 0], ['light', 3]], [['light', 3], ['light', 4]], ['light', 4]],
    ftilt: [[['guard', 0], ['heavy', 0]], [['heavy', 1], ['heavy', 2]], ['heavy', 2]],
    utilt: [[['crouch', 0], ['crouch', 1]], [['jump', 0], ['sup', 0]], ['sup', 0]],
    dtilt: [['crouch', 0], [['crouch', 1], ['light', 3]], ['crouch', 1]],
    slide: [[['dash', 2], ['dash', 3]], ['dash', 3]],
    nair: [['air', 0]],
    fair: [[['jump', 3], ['air', 1]], [['air', 1], ['air', 2]], ['air', 2]],
    uair: [[['fall', 0], ['jump', 3]], [['jump', 2], ['air', 0]], ['air', 0]],
    dair: [[['jump', 3], ['fall', 1]], [['fall', 2], ['fall', 2]], ['fall', 2]],
    grab: [['guard', 0], [['light', 0], ['throw', 0]], ['throw', 0]],
    throwF: [['throw', 0], [['throw', 1], ['throw', -1]], ['throw', -1]],
    throwB: [['throw', 0], [['throw', 1], ['throw', -1]], ['throw', -1]],
    throwU: [['throw', 0], ['throw', 1]],
    throwD: [['throw', 0], ['throw', 1]],
    nspec: [[['guard', 0], ['guard', 1]], ['sneutral', 0]],
    sspec: [[['dash', 0], ['dash', 1]], [['dash', 2], ['sside', 0]], [['sside', 0], ['sside', -1]]],
    uspec: [['crouch', 0], [['jump', 0], ['sup', 0]], [['sup', 0], ['jump', 3]]],
    dspec: [[['jump', 2], ['jump', 3]], [['fall', 1], ['sdown', 0]], ['sdown', 0]],
    counterHit: [[['heavy', 1], ['heavy', 2]]]
  };
  S.MOVE_SPR = MOVE_SPR;

  // étape courante (index kf) et progression dans l'étape
  function kfPos(m, t) {
    const kf = m.kf || [[0]];
    let i = 0;
    while (i < kf.length - 1 && kf[i + 1][0] <= t) i++;
    const a = kf[i][0], b = i < kf.length - 1 ? kf[i + 1][0] : (m.total || a + 10);
    return { i, k: Math.max(0, Math.min(0.999, (t - a) / Math.max(1, b - a))), start: a };
  }
  S.kfPos = kfPos;

  function moveFrame(m, t, step, charId, f) {
    // le coup choisit lui-même sa pose (transformation de Yac6 en golem)
    if (m.pose) { const P = m.pose(t, f), A = S.chars[charId]; if (P && A && A.anims[P[0]]) return P; }
    // nouvelles planches : l'attaque parcourt toutes ses images du début à la fin
    const C = charId && S.chars[charId], G = C && C.gridAnims && GRID_MOVES[m.id];
    if (m.id === 'mouv' || m.poses) return C && C.anims.mouv ? ['mouv', m.frame(t)] : ['sneutral', 2]; // Toy Mouv : ses propres poses
    if (G && C.gridAnims[G[0]] && !C.coups) {
      const idx = G[1] || C.anims[G[0]].map((_, i) => i);
      const tt = step === undefined ? t : Math.max(0, t - 3);
      const k = Math.max(0, Math.min(0.999, tt / Math.max(1, m.total || 20)));
      return [G[0], idx[Math.floor(k * idx.length)]];
    }
    const p = kfPos(m, t);
    const i = step === undefined ? p.i : step;
    const L = C && C.coups && C.coups[m.id] || MOVE_SPR[m.id] || [['light', 0]]; // coups : poses propres à une forme (golem)
    const e = L[Math.min(i, L.length - 1)];
    if (Array.isArray(e[0])) {
      const k = step === undefined ? p.k : 0.999;
      return e[Math.min(e.length - 1, Math.floor(k * e.length))];
    }
    return e;
  }
  S.moveFrame = moveFrame;

  S.pick = function (f) {
    const st = f.state, t = f.stateT;
    if (f.poseForce) return f.poseForce; // pose choisie par une cinématique (mode Histoire)
    if (f.rireT > 0 && st === 'dizzy') return ['idle', 0]; // mort de rire (Le Masque Touminesque)
    if (f.danseT > 0 && st === 'dizzy') { const k = Math.floor((f.danseT + f.slot * 5) / 9) % 4; return k === 0 ? ['jump', 0] : k === 2 ? ['taunt', 1] : ['crouch', 0]; } // forcé à danser (La Tige)
    if (f.gelT > 0 && st === 'dizzy') return ['hurt', 0]; // gelé sur place (Rayan Toumi)
    if (f.statueT > 0 && st === 'dizzy') return ['idle', 0]; // changé en figurine (Un Tour de Clé)
    // sprId : autre jeu de sprites pour le même Toy (ex. Toyran transformé)
    const sid = f.sprId || f.ch.id;
    // séquence de transformation (Toyran) : 8 images sur toute sa durée
    if (f.transfoT > 0) return ['transfo', Math.min(7, ((UT.TOYRAN_TRANSFO_T - f.transfoT) / 7) | 0)];
    // fin du golem : l'écorce s'en va (transformation jouée à l'envers)
    if (f.golemT > 0 && f.sprId && f.golemT < 16 && st !== 'attack' && st !== 'down' && st !== 'tumble') return ['transfo', f.ch.mue ? f.golemT >> 1 : f.golemT > 10 ? 3 : f.golemT > 5 ? 2 : 1];
    if (st === 'attack' && f.move) return moveFrame(f.move, f.moveT, undefined, sid, f);
    // planches V2 : KO = touché, projeté, en vol, choc au sol, étourdi, allongé ; blessé = choc, étoiles, retour
    if (st === 'taunt' && f.emote) { const m = UT.Cosmo.pas(f.emote.id, t); return [m.a, m.i]; } // l'emote équipée
    const GA = S.chars[sid] && S.chars[sid].gridAnims;
    if (GA) {
      if (GA.ko && st === 'tumble') return ['ko', t < 5 ? 1 : 2];
      if (GA.ko && st === 'down') return ['ko', t < 6 ? 3 : 5];
      if (GA.hurt && (st === 'hitstun' || st === 'grabbed')) return ['hurt', 0];
      if (GA.hurt && st === 'dizzy') return ['hurt', f.toileT > 0 ? 0 : 1];
    }
    switch (st) {
      case 'run': {
        const sp = Math.abs(f.vx), run = f.ch.runSpeed || 600;
        if (f.runT < 6 && sp > 200) return ['dash', 0];
        // nombre d'images réel de la planche (certains Toys en ont moins de 5)
        const A = S.chars[sid] && S.chars[sid].anims;
        if (sp > run * 0.6) return ['run', Math.floor(f.runT / 5) % ((A && A.run && A.run.length) || 5)];
        return ['walk', Math.floor(f.runT / 7) % ((A && A.walk && A.walk.length) || 5)];
      }
      case 'crouch': return ['crouch', t < 4 ? 0 : 1];
      case 'land': return ['land', t < Math.max(2, f.landT / 2) ? 0 : 1];
      case 'guard': return ['guard', t <= 8 ? 1 : 0];
      case 'dodge': return f.dodgeType === 'roll' ? ['dash', 1 + Math.floor(t / 6) % 3] : ['guard', 0];
      case 'airdodge': return ['fall', 0];
      case 'hitstun': case 'grabbed': return ['hurt', Math.floor(t / 8) % 2];
      case 'tumble': return ['ko', 0];
      case 'down': return ['ko', 1];
      case 'dizzy': return ['hurt', 2 + Math.floor(t / 14) % 2];
      case 'taunt': return ['taunt', Math.floor(t / 22) % 2];
      case 'wall': return ['jump', 3];
      case 'air': {
        if (f.flipT > 0) return ['jump', 2];
        if (f.vy < -520) return ['jump', f.airT < 4 ? 0 : 1];
        if (f.vy < -120) return ['jump', 2];
        if (f.vy < 220) return ['jump', 3];
        return ['fall', f.fastFall ? 1 : 0];
      }
    }
    return ['idle', 1];
  };

  // démonstration : enchaînements complets (préparation -> coup -> retour), avec durée par image
  const RUN = [0, 1, 2, 3, 4, 0, 1, 2, 3, 4].map(i => ['run', i, 5]);
  const DEMO = [
    [['guard', 0, 8], ['light', 0, 7], ['light', 1, 9], ['light', 2, 7], ['light', 3, 8], ['light', 4, 16]],
    [['guard', 0, 10], ['heavy', 0, 9], ['heavy', 1, 7], ['heavy', 2, 18]],
    [['guard', 1, 12], ['sneutral', 0, 28]],
    [['crouch', 0, 5], ['jump', 0, 5], ['jump', 1, 6], ['jump', 2, 6], ['jump', 3, 7], ['air', 1, 7], ['air', 2, 14], ['fall', 0, 7], ['land', 0, 5], ['land', 1, 6]],
    [['dash', 0, 6], ['sside', 0, 10], ['sside', -1, 16]],
    [['crouch', 0, 6], ['sup', 0, 22], ['fall', 0, 8], ['land', 1, 6]],
    [['jump', 2, 6], ['jump', 3, 8], ['sdown', 0, 24]],
    RUN.concat([['dash', 3, 12]]),
    [['taunt', 0, 26], ['taunt', 1, 26]]
  ];
  const IDLE_GAP = 46;
  const DEMO_LEN = DEMO.reduce((s, q) => s + IDLE_GAP + q.reduce((a, f) => a + f[2], 0), 0);
  S.showcase = function (t, mode) {
    // menus : plus de démo d'attaques, seulement la garde qui respire (animation légère)
    if (mode === 'idle' || mode === 'showcase') return ['idle', 1];
    if (mode === 'victory') return ['taunt', Math.floor(t / 40) % 2];
    let k = t % DEMO_LEN;
    for (const q of DEMO) {
      if (k < IDLE_GAP) return ['idle', 1];
      k -= IDLE_GAP;
      for (const f of q) { if (k < f[2]) return [f[0], f[1]]; k -= f[2]; }
    }
    return ['idle', 1];
  };

  const IDLE_SET = { elsaho: [1], nasta: [1], banane: [1], dadil: [0, 1, 2], branlyx: [1, 2, 3, 4], mtn: [0, 1, 2, 3, 4, 5, 6, 7], yohan: [0, 1, 2, 3], bena: [0, 1, 2], tyzus: [0, 1], toumi: [0, 1, 2], yac6: [0, 1] };
  // Repos vivant : on parcourt toutes les images de la garde en aller-retour, avec fondu entre elles
  S.idleCycle = function (charId, t, hold) {
    const C = S.chars[charId];
    const n = C && C.anims.idle ? C.anims.idle.length : 1;
    if (n < 2) return { a: 0, b: 0, k: 0 };
    if (!C.idleSeq) {
      // certaines planches ont une "rotation" (face, profil, dos) sur la ligne IDLE :
      // on ne garde que les images de garde de profil
      // nouvelle planche : boucle complète de 8 images ; ancienne : aller-retour sur les images de profil
      const grid = C.gridAnims && C.gridAnims.idle;
      const use = grid ? C.anims.idle.map((_, i) => i) : (IDLE_SET[charId] || [1]).filter(i => i < n);
      const seq = use.slice();
      if (!grid) for (let i = use.length - 2; i > 0; i--) seq.push(use[i]);
      C.idleSeq = seq;
    }
    if (C.idleSeq.length < 2) return { a: C.idleSeq[0] || 0, b: C.idleSeq[0] || 0, k: 0 };
    const seq = C.idleSeq, h = hold || 11;
    const p = (t / h) % seq.length, i = Math.floor(p), f = p - i;
    const k = f < 0.55 ? 0 : (f - 0.55) / 0.45;
    return { a: seq[i], b: seq[(i + 1) % seq.length], k: k * k * (3 - 2 * k) };
  };
  // dessine un mélange de deux images (A pleine, B en fondu par-dessus)
  S.drawBlend = function (ctx, charId, fa, fb, k, o) {
    S.draw(ctx, charId, fa, k > 0.98 && fb ? Object.assign({}, o, { alpha: (o.alpha === undefined ? 1 : o.alpha) * 0 }) : o);
    if (fb && fb !== fa && k > 0.02) S.draw(ctx, charId, fb, Object.assign({}, o, { alpha: (o.alpha === undefined ? 1 : o.alpha) * k }));
  };
  // contour lumineux (rim light) pour détacher le Toy du décor
  S.drawRim = function (ctx, charId, fr, o, color, a) {
    if (!fr) return;
    const sc = o.scale || 1;
    for (const d of [-1, 1]) S.draw(ctx, charId, fr, Object.assign({}, o, { x: o.x + d * 1.6 * sc, y: o.y - 0.8 * sc, tint: color, alpha: a * 0.6 }));
    S.draw(ctx, charId, fr, Object.assign({}, o, { y: o.y - 2.2 * sc, tint: color, alpha: a * 0.5 }));
  };

  // Animateur pour les menus : fondu entre images, impact sur les coups, respiration au repos
  const ATK = new Set(['light', 'heavy', 'air', 'sside', 'sup', 'sdown', 'sneutral', 'throw']);
  S.Anim = class {
    constructor() { this.key = null; this.fr = null; this.prev = null; this.t0 = 0; }
    draw(ctx, charId, pk, o, t) {
      const fr = S.get(charId, pk[0], pk[1]);
      if (!fr) return;
      const key = pk[0] + pk[1];
      if (key !== this.key) {
        this.prev = (this.prevAnim === 'idle' || pk[0] === 'idle') && this.prevAnim !== pk[0] ? this.fr : null;
        this.t0 = t; this.key = key; this.fr = fr;
        this.atk = ATK.has(pk[0]) && !(this.prevAnim === pk[0] && pk[0] === 'run');
        this.prevAnim = pk[0];
      }
      const dt = t - this.t0, f = o.facing || 1, sc = o.scale || 1;
      let sx = 1, sy = 1, dx = 0;
      let lean = 0;
      if (pk[0] === 'idle') { const b = Math.sin(t * 0.075); sy = 1 + b * 0.02; sx = 1 - b * 0.008; lean = Math.sin(t * 0.031) * 1.3; }
      if (this.atk) { const p = Math.max(0, 1 - dt / 9), e = p * p; sx = 1 + 0.08 * e; sy = 1 - 0.05 * e; dx = 10 * e; }
      const base = Object.assign({}, o, { sqx: sx, sqy: sy, lean: (o.lean || 0) + lean });
      const C = S.chars[charId];
      Object.assign(base, { x: o.x + f * dx * sc * C.scale });
      if (o.rim) {
        S.drawRim(ctx, charId, pk[0] === 'idle' ? S.get(charId, 'idle', S.idleCycle(charId, t).a) : fr, base, o.rim, 0.55);
      }
      if (this.prev && dt < 6) S.draw(ctx, charId, this.prev, Object.assign({}, o, { alpha: (o.alpha === undefined ? 1 : o.alpha) * 0.6 * (1 - dt / 6) }));
      if (pk[0] === 'idle') {
        const ic = S.idleCycle(charId, t);
        S.drawBlend(ctx, charId, S.get(charId, 'idle', ic.a), S.get(charId, 'idle', ic.b), ic.k, base);
      } else S.draw(ctx, charId, fr, base);
      // éclat d'énergie au moment de l'impact
      if (this.atk && dt < 7) {
        const p = 1 - dt / 7;
        S.draw(ctx, charId, fr, Object.assign({}, base, { tint: o.energy || '#ffffff', alpha: 0.45 * p * p }));
      }
    }
  };
})();
