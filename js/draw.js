// ============================================================
//  ULTIMATE TOY - Dessin des Toys (squelette animé, style cartoon)
// ============================================================
UT.Draw = (function () {
  const D2R = Math.PI / 180;
  const OUT = '#120d1a';

  const shadeCache = {};
  function shade(hex, amt) {
    const key = hex + amt;
    if (shadeCache[key]) return shadeCache[key];
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (amt < 0) { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
    else { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
    const res = 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
    shadeCache[key] = res;
    return res;
  }

  function stroke(ctx, pts, w, col, outline) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (outline) {
      ctx.strokeStyle = OUT;
      ctx.lineWidth = w + 5;
      ctx.stroke();
    }
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.stroke();
  }

  function circle(ctx, x, y, r, fill, outline) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (outline) { ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(x, y, r + 2.5, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function limb(o, a1, a2, l1, l2) {
    const A = a1 * D2R, B = (a1 + a2) * D2R;
    const k = [o[0] + Math.sin(A) * l1, o[1] + Math.cos(A) * l1];
    const e = [k[0] + Math.sin(B) * l2, k[1] + Math.cos(B) * l2];
    return { pts: [o, k, e], angB: B };
  }

  function skeleton(p) {
    const hipY = -54 + p.hy;
    const lean = p.lean * D2R;
    const td = [Math.sin(lean), -Math.cos(lean)];
    const hip = [0, hipY];
    const neck = [td[0] * 33, hipY + td[1] * 33];
    const sh = [td[0] * 27, hipY + td[1] * 27];
    const head = [neck[0] + td[0] * 19, neck[1] + td[1] * 19];
    return {
      hip, neck, head, td, lean,
      armF: limb([sh[0] + 3, sh[1]], p.afS + p.lean, p.afE, 19, 18),
      armB: limb([sh[0] - 4, sh[1]], p.abS + p.lean, p.abE, 19, 18),
      legF: limb([4, hipY], p.lfH, p.lfK, 26, 27),
      legB: limb([-4, hipY], p.lbH, p.lbK, 26, 27)
    };
  }

  // ---------------- Cheveux ----------------
  function bumps(ctx, cx, cy, R, n, br, extra) {
    ctx.moveTo(cx + R, cy);
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + 0.2;
      const x = cx + Math.cos(a) * (R - 3), y = cy + Math.sin(a) * (R - 3);
      ctx.moveTo(x + br + extra, y);
      ctx.arc(x, y, br + extra, 0, Math.PI * 2);
    }
  }

  function hairBack(ctx, pal, lag, simple) {
    const st = pal.hairStyle;
    const col = pal.hair;
    if (st === 'afro' || st === 'afroBig') {
      const big = st === 'afroBig';
      const R = big ? 29 : 25, cx = big ? -5 : -4, cy = (big ? -15 : -13) + lag;
      const n = big ? 14 : 12, br = big ? 10 : 9;
      ctx.beginPath(); bumps(ctx, cx, cy, R, n, br, 3); ctx.fillStyle = OUT; ctx.fill();
      ctx.beginPath(); bumps(ctx, cx, cy, R, n, br, 0); ctx.fillStyle = col; ctx.fill();
      if (!simple) {
        ctx.fillStyle = shade(col, 0.12);
        for (let i = 0; i < 7; i++) {
          const a = i * 0.9 + 0.3;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * R * 0.55, cy + Math.sin(a) * R * 0.5, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (st === 'long') {
      // boucles qui tombent derrière et sur les côtés
      const pts = [[-14, -2], [-20, 8], [-24, 20], [-23, 32], [-17, 43], [-7, 40], [-11, 27], [-2, 30],
        [15, 4], [20, 15], [20, 27], [16, 38]];
      ctx.fillStyle = OUT;
      for (const [x, y] of pts) { ctx.beginPath(); ctx.arc(x, y + lag * 1.4, 12, 0, Math.PI * 2); ctx.fill(); }
      for (const [x, y] of pts) {
        const k = Math.min(1, Math.max(0, (y + 5) / 45));
        ctx.fillStyle = k > 0.6 ? pal.hairTip : col;
        ctx.beginPath(); ctx.arc(x, y + lag * 1.4, 9.5, 0, Math.PI * 2); ctx.fill();
        if (!simple && k > 0.3 && k <= 0.6) { ctx.fillStyle = pal.hairTip; ctx.beginPath(); ctx.arc(x + 2, y + 5 + lag * 1.4, 4, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.beginPath(); bumps(ctx, -3, -12 + lag, 26, 13, 9.5, 3); ctx.fillStyle = OUT; ctx.fill();
      ctx.beginPath(); bumps(ctx, -3, -12 + lag, 26, 13, 9.5, 0); ctx.fillStyle = col; ctx.fill();
      if (!simple) {
        ctx.fillStyle = pal.hairTip;
        for (let i = 0; i < 6; i++) {
          const a = i * 1.05 + 0.5;
          ctx.beginPath(); ctx.arc(-3 + Math.cos(a) * 17, -12 + lag + Math.sin(a) * 15, 3.2, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  }

  function hairFront(ctx, pal, lag) {
    const st = pal.hairStyle;
    const col = pal.hair;
    const y = (st === 'afroBig' ? -17 : -14) + lag;
    ctx.fillStyle = col;
    const xs = st === 'long' ? [-14, -6, 2, 10, 16] : [-15, -7, 1, 9, 15];
    for (const x of xs) { ctx.beginPath(); ctx.arc(x, y + (x > 10 ? 3 : 0), 8, 0, Math.PI * 2); ctx.fill(); }
    if (st === 'long') {
      ctx.fillStyle = pal.hairTip;
      ctx.beginPath(); ctx.arc(17, y + 10, 5, 0, Math.PI * 2); ctx.fill();
    }
  }

  function face(ctx, pal, expr, blink) {
    // oreille
    circle(ctx, -8, 3, 5, shade(pal.skin, -0.1), true);
    // visage
    ctx.fillStyle = OUT;
    ctx.beginPath(); ctx.ellipse(3, 2, 21.5, 23.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pal.skin;
    ctx.beginPath(); ctx.ellipse(3, 2, 19, 21, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shade(pal.skin, -0.12);
    ctx.beginPath(); ctx.ellipse(-4, 6, 9, 14, 0, 0, Math.PI * 2); ctx.fill();
    // barbe
    if (pal.beard === 'beard') {
      ctx.strokeStyle = pal.hair; ctx.lineCap = 'round';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(4, 2, 17, 0.25, 2.3); ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(8, 11); ctx.lineTo(18, 10); ctx.stroke();
    } else if (pal.beard === 'goatee') {
      ctx.fillStyle = pal.hair;
      ctx.beginPath(); ctx.ellipse(13, 19, 5, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = pal.hair; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(9, 11); ctx.lineTo(19, 10); ctx.stroke();
    }
    // yeux
    ctx.fillStyle = OUT;
    if (expr === 'ko' || expr === 'dizzy') {
      ctx.strokeStyle = OUT; ctx.lineWidth = 2.2;
      for (const ex of [13, 2]) {
        ctx.beginPath(); ctx.moveTo(ex - 3, -4); ctx.lineTo(ex + 3, 2); ctx.moveTo(ex + 3, -4); ctx.lineTo(ex - 3, 2); ctx.stroke();
      }
    } else if (expr === 'hurt' || blink) {
      ctx.strokeStyle = OUT; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(10, -1); ctx.lineTo(17, 0); ctx.moveTo(0, -1); ctx.lineTo(5, 0); ctx.stroke();
    } else {
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.ellipse(13.5, -1, 4, 4.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(2.5, -1, 2.8, 4.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = OUT;
      ctx.beginPath(); ctx.ellipse(15, -0.5, 2.4, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(3.6, -0.5, 1.8, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
    // sourcils (air déterminé)
    ctx.strokeStyle = OUT; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(9, -8); ctx.lineTo(19, -6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1, -6); ctx.lineTo(5, -8); ctx.stroke();
    // nez + bouche
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(20, 3); ctx.lineTo(21, 7); ctx.lineTo(18, 8); ctx.stroke();
    ctx.beginPath();
    if (expr === 'attack' || expr === 'hurt') { ctx.fillStyle = '#5a1f1f'; ctx.ellipse(14, 13.5, 3.5, 2.8, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (expr === 'happy') { ctx.arc(13, 11, 4, 0.2, Math.PI - 0.2); ctx.stroke(); }
    else { ctx.moveTo(10, 14); ctx.lineTo(17, 13); ctx.stroke(); }
  }

  // ---------------- Corps complet ----------------
  // o : { x, y, facing, pose, pal, scale, alpha, tint, vy, t, expr, glow }
  function fighter(ctx, o) {
    const p = o.pose, pal = o.pal;
    const tint = o.tint;
    const simple = !!tint;
    const C = k => tint || pal[k];
    const sk = skeleton(p);
    const sc = o.scale || 1;
    ctx.save();
    ctx.translate(o.x, o.y);
    if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
    ctx.scale(o.facing * sc * (o.sqx || 1), sc * (o.sqy || 1));
    if (p.oy) ctx.translate(0, p.oy);
    const rot = ((p.rot % 360) + 360) % 360;
    if (rot) { ctx.translate(0, -56); ctx.rotate(rot * D2R); ctx.translate(0, 56); }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const skinB = tint || shade(pal.skin, -0.25);
    const pantsB = tint || shade(pal.pants, -0.3);
    const sleeveCol = tint || (pal.jacket || pal.shirt);
    const sleeveB = tint || shade(pal.jacket || pal.shirt, -0.3);
    const lagHair = Math.max(-6, Math.min(6, -(o.vy || 0) * 0.005));

    function drawArm(a, back) {
      const up = [a.pts[0], a.pts[1]], low = [a.pts[1], a.pts[2]];
      stroke(ctx, up, 12, back ? sleeveB : sleeveCol, true);
      const foreCol = pal.sleeves === 'long' ? (back ? sleeveB : sleeveCol) : (back ? skinB : C('skin'));
      stroke(ctx, low, 10, foreCol, true);
      if (pal.sleeves === 'long' && !simple) stroke(ctx, up, 12, back ? sleeveB : sleeveCol, false);
      const h = a.pts[2];
      circle(ctx, h[0], h[1], 7.5, back ? skinB : C('skin'), true);
    }
    function drawLeg(l, back) {
      stroke(ctx, l.pts, 14, back ? pantsB : C('pants'), true);
      // chaussure
      const f = l.pts[2];
      const B = l.angB;
      const fx = Math.cos(B), fy = -Math.sin(B);
      ctx.save();
      ctx.translate(f[0] + fx * 5, f[1] + fy * 5 + 2);
      ctx.rotate(Math.atan2(fy, fx));
      ctx.fillStyle = OUT;
      ctx.beginPath(); ctx.ellipse(0, 0, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = back ? (tint || shade(pal.shoe, -0.25)) : C('shoe');
      ctx.beginPath(); ctx.ellipse(0, 0, 10.5, 5.8, 0, 0, Math.PI * 2); ctx.fill();
      if (!simple) { ctx.fillStyle = OUT; ctx.fillRect(-9, 2, 19, 2); }
      ctx.restore();
    }

    // arrière
    drawArm(sk.armB, true);
    drawLeg(sk.legB, true);
    // bassin
    circle(ctx, sk.hip[0], sk.hip[1] + 2, 13, C('pants'), true);
    // buste
    const torsoCol = C(pal.jacket ? 'jacket' : 'shirt');
    stroke(ctx, [sk.hip, sk.neck], 27, torsoCol, true);
    if (!simple) {
      // ombre du buste
      const off = [-Math.cos(sk.lean) * 7, -Math.sin(sk.lean) * 7];
      stroke(ctx, [[sk.hip[0] + off[0], sk.hip[1] + off[1]], [sk.neck[0] + off[0], sk.neck[1] + off[1] + 4]], 9,
        pal.jacket ? pal.jacketDark : pal.shirtDark || shade(pal.shirt, -0.2), false);
      if (pal.jacket) {
        const fo = [Math.cos(sk.lean) * 6, Math.sin(sk.lean) * 6];
        stroke(ctx, [[sk.hip[0] + fo[0] + sk.td[0] * 4, sk.hip[1] + fo[1] + sk.td[1] * 4], [sk.neck[0] + fo[0], sk.neck[1] + fo[1]]], 8, pal.shirt, false);
      }
      if (pal.logo) {
        const c = [sk.hip[0] + sk.td[0] * 22 + Math.cos(sk.lean) * 5, sk.hip[1] + sk.td[1] * 22 + Math.sin(sk.lean) * 5];
        ctx.strokeStyle = '#ddd'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(c[0] - 3, c[1] - 3); ctx.lineTo(c[0] + 3, c[1] + 3); ctx.moveTo(c[0] + 3, c[1] - 3); ctx.lineTo(c[0] - 3, c[1] + 3); ctx.stroke();
      }
    }
    // jambe avant
    drawLeg(sk.legF, false);
    // cou
    stroke(ctx, [sk.neck, [sk.neck[0] + sk.td[0] * 8, sk.neck[1] + sk.td[1] * 8]], 11, C('skin'), true);
    if (pal.collar && !simple) {
      ctx.fillStyle = pal.shirt; ctx.strokeStyle = OUT; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sk.neck[0] - 9, sk.neck[1] - 1); ctx.lineTo(sk.neck[0] + 1, sk.neck[1] + 7); ctx.lineTo(sk.neck[0] + 11, sk.neck[1] - 2);
      ctx.lineTo(sk.neck[0] + 4, sk.neck[1] + 1); ctx.lineTo(sk.neck[0] - 3, sk.neck[1] + 2); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    // tête
    ctx.save();
    ctx.translate(sk.head[0], sk.head[1]);
    ctx.rotate((p.head + p.lean * 0.3) * D2R);
    if (simple) {
      hairBack(ctx, Object.assign({}, pal, { hair: tint, hairTip: tint }), lagHair, true);
      ctx.fillStyle = tint; ctx.beginPath(); ctx.ellipse(3, 2, 19, 21, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      hairBack(ctx, pal, lagHair, false);
      face(ctx, pal, o.expr, o.blink);
      hairFront(ctx, pal, lagHair);
    }
    ctx.restore();
    // bras avant
    drawArm(sk.armF, false);
    // énergie dans la main
    if (o.glow && !simple) {
      const h = sk.armF.pts[2];
      const g = ctx.createRadialGradient(h[0], h[1], 2, h[0], h[1], 26);
      g.addColorStop(0, pal.energy2); g.addColorStop(0.4, pal.energy); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(h[0], h[1], 26, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
    return sk;
  }

  // Interpolation entre deux poses
  function lerpPose(out, a, b, k) {
    for (const key of UT.POSE_KEYS) out[key] = a[key] + (b[key] - a[key]) * k;
    return out;
  }
  function clonePose(p) { const o = {}; for (const k of UT.POSE_KEYS) o[k] = p[k]; return o; }

  // Texte à contour noir, dessiné une seule fois dans une petite image puis réutilisé à toutes les tailles.
  // (un texte qui change de taille à chaque image force le navigateur à redessiner toutes ses lettres : gros à-coups)
  // o : { trait: épaisseur du contour, ital, net: taille à laquelle l'image est préparée, bas: y = ligne de base (sinon : milieu) }
  // coul : une couleur, ou plusieurs (dégradé de haut en bas)
  const textes = new Map();
  if (document.fonts) document.fonts.addEventListener('loadingdone', () => textes.clear()); // la police du jeu vient d'arriver
  function texte(ctx, str, x, y, taille, coul, o) {
    const N = o.net || taille, k = str + '|' + N + '|' + coul + '|' + o.trait + (o.ital ? 'i' : '');
    let T = textes.get(k);
    if (!T) {
      const c = document.createElement('canvas'), g = c.getContext('2d'), police = (o.ital ? 'italic ' : '') + '900 ' + N + 'px "Lilita One", "Arial Black", sans-serif';
      const e = o.trait * N / (o.pour || N);
      g.font = police;
      const w = Math.ceil(g.measureText(str).width + N * 0.3 + e * 2), h = Math.ceil(N * 1.35 + e * 2);
      c.width = w; c.height = h;
      g.font = police; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.lineWidth = e; g.strokeStyle = OUT; g.strokeText(str, w / 2, h / 2);
      let f = coul;
      if (Array.isArray(coul)) { f = g.createLinearGradient(0, h / 2 - N / 2, 0, h / 2 + N / 2); coul.forEach((q, i) => f.addColorStop(i / (coul.length - 1), q)); }
      g.fillStyle = f; g.fillText(str, w / 2, h / 2);
      if (textes.size > 90) textes.delete(textes.keys().next().value);
      textes.set(k, T = { c, N });
    }
    const z = taille / T.N, w = T.c.width * z, h = T.c.height * z;
    ctx.drawImage(T.c, x - w / 2, y - h / 2 - (o.bas ? taille * 0.33 : 0), w, h);
  }

  return { fighter, shade, lerpPose, clonePose, OUT, circle, stroke, texte };
})();
