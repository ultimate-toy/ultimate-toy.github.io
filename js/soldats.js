// ============================================================
//  ULTIMATE TOY - Les Soldats-Clés de Toyran (mode Histoire)
//  Petits soldats mécaniques : ils gardent les rues et viennent en renfort dans certains combats.
//  - hallebardier : longue portée, il pique ou il balaie
//  - garde        : son bouclier arrête les coups de face
//  - canonnier    : il tire de loin ; un coup bien placé renvoie le boulet
//  - gabian       : goéland à ressort ; il vole, crie, puis pique. S'il rate, son bec reste planté dans le sol
//  - contrôleur   : il pince de près, et de loin il lance une amende qui ralentit
//  - rat          : petit et rapide ; il saute, mord et reste accroché. Un coup le décroche
//  - sanglier     : il gratte le sol puis charge tout droit. S'il se cogne au bout, il est sonné
//  Chacun existe en version élite (masque ivoire) : plus solide et plus rapide.
//  Images : assets/Toy/Soldats (découpées depuis « Images histoire/Soldats »)
// ============================================================
(function () {
  const INK = '#120d1a', TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // cases : [x, y, largeur, hauteur, pied x, pied y] ; [0] = masque noir, [1] = élite
  // r repos · m marche · a attaque (prépare, frappe, revient) · b balayage · t touché · k à terre
  const CASES = {
    h: [{ r: [[0, 0, 202, 276, 75, 273], [204, 0, 232, 259, 102, 256]], m: [[438, 0, 185, 283, 70, 281], [625, 0, 181, 282, 68, 280], [808, 0, 184, 282, 71, 280], [994, 0, 181, 284, 68, 281]], a: [[1177, 0, 247, 248, 164, 246], [0, 286, 314, 240, 128, 238], [316, 286, 192, 256, 73, 254]], b: [[510, 286, 245, 220, 98, 217], [757, 286, 287, 221, 113, 219], [1046, 286, 252, 222, 87, 220]], t: [[1300, 286, 235, 293, 109, 290], [0, 581, 185, 259, 127, 257]], k: [[187, 581, 286, 239, 166, 237]] },
      { r: [[475, 581, 225, 276, 86, 274], [702, 581, 229, 262, 92, 260]], m: [[933, 581, 194, 260, 75, 258], [1129, 581, 193, 263, 75, 260], [1324, 581, 192, 257, 75, 255], [0, 859, 190, 265, 74, 263]], a: [[192, 859, 250, 249, 167, 247], [444, 859, 327, 240, 131, 237], [773, 859, 194, 252, 82, 250]], b: [[969, 859, 240, 220, 105, 218], [1211, 859, 287, 221, 128, 219], [0, 1126, 250, 223, 94, 221]], t: [[252, 1126, 238, 291, 108, 289], [492, 1126, 205, 256, 127, 253]], k: [[699, 1126, 280, 240, 163, 238]] }],
    g: [{ r: [[0, 0, 170, 254, 89, 252], [172, 0, 172, 235, 90, 233], [346, 0, 171, 241, 90, 239], [519, 0, 170, 254, 89, 252]], m: [[691, 0, 166, 254, 76, 252], [859, 0, 159, 250, 73, 248], [1020, 0, 161, 255, 75, 253], [1183, 0, 160, 250, 75, 248]], a: [[1345, 0, 179, 248, 84, 246], [0, 257, 237, 242, 96, 240], [239, 257, 178, 247, 84, 245]], t: [[419, 257, 168, 227, 93, 225]] },
      { r: [[589, 257, 165, 255, 90, 253], [756, 257, 167, 237, 90, 234], [925, 257, 167, 243, 91, 241], [1094, 257, 165, 255, 90, 253]], m: [[1261, 257, 161, 256, 76, 253], [0, 515, 156, 249, 73, 247], [158, 515, 156, 254, 75, 252], [316, 515, 156, 249, 75, 247]], a: [[474, 515, 179, 251, 83, 249], [655, 515, 237, 245, 95, 243], [894, 515, 178, 251, 83, 249]], t: [[1074, 515, 172, 236, 87, 234]] }],
    c: [{ r: [[0, 0, 181, 255, 70, 253], [183, 0, 182, 244, 69, 242], [367, 0, 181, 255, 70, 253], [550, 0, 181, 255, 70, 253]], m: [[733, 0, 168, 259, 65, 257], [903, 0, 165, 255, 64, 252], [1070, 0, 167, 260, 65, 258], [1239, 0, 164, 255, 64, 252]] },
      { r: [[0, 262, 182, 256, 76, 254], [184, 262, 181, 246, 76, 243], [367, 262, 180, 256, 74, 254], [549, 262, 181, 256, 75, 254]], m: [[732, 262, 171, 260, 72, 258], [905, 262, 168, 255, 70, 252], [1075, 262, 170, 260, 72, 258], [1247, 262, 166, 254, 70, 252]] }],
    v: [{ r: [[0, 0, 274, 285, 138, 280], [276, 0, 276, 211, 142, 230], [554, 0, 276, 227, 143, 236]], a: [[832, 0, 255, 289, 115, 278], [1089, 0, 259, 268, 122, 240], [0, 291, 277, 212, 146, 206]], t: [[279, 291, 301, 276, 170, 251]], k: [[582, 291, 274, 178, 156, 170]] }],
    // j : il lance une amende · x : il mord · c : il court · s : il est sonné
    k: [{ r: [[0, 0, 214, 347, 130, 340]], m: [[216, 0, 224, 341, 125, 334], [442, 0, 294, 344, 117, 337]], a: [[738, 0, 246, 323, 152, 315], [986, 0, 285, 320, 108, 311], [0, 0, 214, 347, 130, 340]], j: [[0, 0, 214, 347, 130, 340], [0, 349, 300, 329, 116, 321], [0, 349, 300, 329, 116, 321]], t: [[302, 349, 286, 336, 162, 331]], k: [[590, 349, 295, 183, 145, 174]] }],
    r: [{ r: [[0, 0, 252, 169, 132, 162]], m: [[254, 0, 311, 177, 181, 172], [567, 0, 308, 170, 168, 166]], a: [[877, 0, 253, 178, 140, 170], [1132, 0, 269, 187, 154, 187], [0, 0, 252, 169, 132, 162]], x: [[0, 189, 276, 198, 128, 192]], t: [[278, 189, 268, 228, 134, 223]], k: [[548, 189, 254, 179, 133, 157]] }],
    s: [{ r: [[0, 0, 275, 221, 138, 214]], m: [[0, 0, 275, 221, 138, 214], [542, 0, 295, 213, 155, 207]], a: [[277, 0, 263, 215, 114, 206], [1135, 0, 278, 258, 95, 252], [0, 0, 275, 221, 138, 214]], c: [[542, 0, 295, 213, 155, 207], [839, 0, 294, 211, 130, 205]], s: [[0, 260, 239, 246, 115, 238]], t: [[241, 260, 249, 279, 110, 273]], k: [[492, 260, 298, 185, 145, 156]] }]
  };
  // h : taille · portee : distance de frappe · arme : images de préparation (on a le temps de réagir)
  const TYPES = {
    h: { img: 'hallebardier', h: 108, pv: 18, vit: 150, portee: 165, dmg: 5, arme: 32, repos: 75 },
    g: { img: 'garde', h: 110, pv: 20, vit: 125, portee: 112, dmg: 4, arme: 26, repos: 70 },
    c: { img: 'canonnier', h: 104, pv: 12, vit: 120, portee: 620, dmg: 5, arme: 46, repos: 105 },
    v: { img: 'gabian', h: 90, pv: 14, vit: 260, portee: 340, dmg: 5, arme: 38, repos: 80, e: 0.5 }, // e : taille de l'image
    k: { img: 'controleur', h: 112, pv: 18, vit: 130, portee: 116, dmg: 4, arme: 32, repos: 75, e: 0.335, jet: 540 }, // jet : distance de ses amendes
    r: { img: 'rat', h: 60, pv: 7, vit: 300, portee: 260, dmg: 2, arme: 24, repos: 70, e: 0.42 },
    s: { img: 'sanglier', h: 108, pv: 26, vit: 105, portee: 620, dmg: 7, arme: 48, repos: 85, e: 0.6, l: 56 } // l : demi-largeur
  };
  const ALTITUDE = 235; // hauteur de vol du gabian : un saut suffit pour le toucher
  const REPOS = { h: [0], g: [0, 2, 1, 2], c: [0, 0, 1, 1], k: [0], r: [0], s: [0] };
  const ACTIFS = ['arme', 'frappe', 'retour', 'pend', 'plante', 'mord'];
  const IMG = {};
  const image = k => { if (!IMG[k]) { IMG[k] = new Image(); IMG[k].src = `assets/Toy/Soldats/${TYPES[k].img}.webp`; } return IMG[k]; };
  const charge = codes => Promise.all((codes ? [...new Set(codes.map(c => c.toLowerCase()))] : Object.keys(TYPES)).map(k => new Promise(ok => { const i = image(k); if (i.complete) return ok(); i.addEventListener('load', ok); i.addEventListener('error', ok); setTimeout(ok, 8000); })));

  // code : 'h', 'g', 'c', 'v' (gabian), 'k' (contrôleur), 'r' (rat) ou 's' (sanglier) ; en majuscule = élite. o.a / o.b : il ne sort pas de cette zone. o.ciel : il tombe du ciel
  function ajoute(g, code, x, o) {
    o = o || {}; const k = code.toLowerCase(), elite = code !== k, T = TYPES[k], m = g.stage.main; image(k);
    if (!g.soldats) { g.soldats = []; g.boulets = []; g.pieces = []; }
    const s = { id: g.soldatN = (g.soldatN || 0) + 1, k, elite, T, x, y: o.ciel ? m.y - 950 : k === 'v' ? m.y - ALTITUDE : m.y, vx: 0, vy: 0, dir: o.dir || -1, st: o.ciel && k !== 'v' ? 'tombe' : 'repos', t: 0, pas: 0, age: 0,
      a: o.a === undefined ? m.x + 60 : o.a, b: o.b === undefined ? m.x + m.w - 60 : o.b, chez: x, pv: T.pv * (elite ? 1.5 : 1), cd: 40, vus: new Set(), rot: 0, choc: 0 };
    s.pv0 = s.pv; g.soldats.push(s); return s;
  }
  const vivants = g => (g.soldats || []).filter(s => s.st !== 'ko').length;
  const etat = (s, st) => { s.st = st; s.t = 0; };
  const cibles = g => g.fighters.filter(f => f.team === 0 && !f.out && !(f.respawnT > 0) && !f.cache);
  const FORT = 8; // à partir de ces dégâts, un coup passe à travers le bouclier

  // le soldat encaisse un coup. dir : sens du coup ; fort : passe à travers le bouclier
  function touche(s, g, dmg, dir, fort, qui) {
    if (s.st === 'ko') return;
    const face = dir === -s.dir;
    if (s.k === 'g' && face && !fort && dmg < FORT && !['frappe', 'retour', 'touche', 'pend'].includes(s.st)) { // bouclier
      etat(s, 'bloque'); s.vx = dir * 170; s.choc = 6; UT.Audio.play('guard'); g.fx.spark(s.x + s.dir * 34, s.y - 60, '#ffd23f', 0.15); return;
    }
    const cloue = s.st === 'plante' || s.k === 'v' && s.st === 'pend'; if (cloue) dmg *= 1.5; // bec planté ou sonné : il ne peut rien faire
    const lance = s.k === 's' && s.st === 'frappe' && !fort && dmg < FORT; // un petit coup n'arrête pas un sanglier lancé
    s.pv -= dmg; s.choc = 9; if (!lance) s.vx = cloue ? 0 : dir * (180 + dmg * 14) * (s.k === 's' ? 0.6 : 1); s.vu = true;
    g.fx.spark(s.x, s.y - 62, '#3fe6d2', 0.3); UT.Audio.play('hit', 0.35);
    if (qui && !g.cfg.scene && UT.Mouv.has(qui)) UT.Mouv.add(qui, UT.Mouv.MAX * 0.012 * Math.min(dmg, 10) / 5);
    if (s.pv > 0) { if (s.st !== 'tombe' && !cloue && !lance) { etat(s, 'touche'); s.dir = -dir || s.dir; } return; }
    // cassé : il s'envole, et ses pièces avec
    etat(s, 'ko'); s.tient = false; s.vx = dir * 420; s.vy = -620; s.sens = dir || 1; s.dir = -s.sens; UT.Audio.play('ko'); g.shake(7);
    for (let i = 0; i < 5; i++) g.pieces.push({ n: i ? i % 2 : 2, x: s.x, y: s.y - 60, vx: dir * 90 + (Math.random() - 0.5) * 620, vy: -380 - Math.random() * 420, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.5, t: 0 });
    g.fx.dust(s.x, s.y, dir, 1.2);
  }
  // le soldat touche un Toy
  function frappe(s, g, v, dmg, kb, dir) {
    if (!v.canBeHit() || v.sdT > g.frame) return false;
    v.sdT = g.frame + 46; // pas de coups en rafale quand ils sont plusieurs
    const r = g.hitFighter(null, v, { dmg, kb, kg: 0, ang: 38, fixed: true }, dir, v.x - dir * 20, v.centerY, true);
    if (g.cfg.scene) v.damage = 0; // dans une rue, ils repoussent seulement
    return r;
  }
  function tire(s, g) {
    if (s.k === 'k') { // une amende : elle colle et ralentit
      g.boulets.push({ ticket: true, x: s.x + s.dir * 50, y: s.y - 66, vx: s.dir * (s.elite ? 470 : 390), r: 15, t: 0, dmg: 1, ami: false, vus: new Set() }); UT.Audio.play('whip'); return;
    }
    g.boulets.push({ x: s.x + s.dir * 62, y: s.y - 70, vx: s.dir * (s.elite ? 500 : 420), r: 17, t: 0, dmg: s.T.dmg + (s.elite ? 1 : 0), ami: false, vus: new Set() });
    UT.Audio.play('beam'); g.shake(3); g.fx.dust(s.x + s.dir * 60, s.y - 60, s.dir, 0.7); s.vx = -s.dir * 170;
  }

  // ---------------- Le gabian mécanique ----------------
  function vole(s, g, C, m) {
    const T = s.T, haut = m.y - ALTITUDE + Math.sin((s.age + s.id * 40) * 0.05) * 9;
    let bas = m.y; for (const p of g.stage.platforms) if (p.solid && p !== m && s.x > p.x && s.x < p.x + p.w && p.y > s.y - 20 && p.y < bas) bas = p.y; // il peut se planter dans une caisse
    let v = null, bd = 1e9; for (const f of C) { const d = Math.abs(f.x - s.x); if (d < bd) { bd = d; v = f; } }
    const dx = v ? v.x - s.x : 0, ax = Math.abs(dx), loin = !v || (g.cfg.scene && (v.x < s.a - 620 || v.x > s.b + 620));
    const monte = () => { s.vy += clamp(clamp((haut - s.y) * 3.4, -460, 420) - s.vy, -45, 45); };
    if (g.cine) { // une cinématique : les gabians proches s'en vont, les autres attendent
      if (v && ax < 1100 && s.vu) { s.mort = true; g.fx.dust(s.x, s.y - 40, 0, 1.6); }
      if (s.st !== 'repos') etat(s, 'repos'); s.vx *= 0.9; monte();
    } else if (s.frein && s.st !== 'touche') { // il fonce sur le toit du tram pour le retenir
      const q = s.frein.x - s.x, w = T.vit * (s.elite ? 2 : 1.6); s.vu = true; if (Math.abs(q) > 20) s.dir = Math.sign(q);
      s.vx += clamp(clamp(q * 2.6, -w, w) - s.vx, -30, 30); if (Math.abs(q) < 46) s.vy = Math.min(640, s.vy + 34); else monte();
      if (s.y >= m.y - 8 && Math.abs(q) < 46) { etat(s, 'pend'); s.dir = 1; g.shake(5); g.fx.dust(s.x, m.y, 0, 1); UT.Audio.play('guard'); }
    } else if (s.st === 'touche') { s.vx *= 0.92; s.vy *= 0.9; if (s.t > 22) { etat(s, 'repos'); s.cd = Math.max(s.cd, 24); } }
    else if (s.st === 'plante') {
      s.vx = 0; s.vy = s.y < bas ? s.vy + 40 : 0; if (s.t > (s.sonne ? 105 : 68)) { etat(s, 'retour'); s.sonne = false; UT.Audio.play('jump'); }
    } else if (s.st === 'arme') { // il crie, bec ouvert : c'est le moment de bouger
      s.vx *= 0.85; monte(); if (v && s.t < T.arme - 10) { s.dir = Math.sign(dx) || s.dir; s.vise = [v.x, v.y - 50]; }
      if (s.t >= T.arme * (s.elite ? 0.8 : 1)) {
        const c = s.vise || [s.x + s.dir * 150, m.y], qx = c[0] - s.x, qy = Math.max(60, c[1] - (s.y - 45), Math.abs(qx) * 0.55), n = Math.hypot(qx, qy), k = s.elite ? 1060 : 920;
        s.vx = qx / n * k; s.vy = qy / n * k; if (Math.abs(qx) > 20) s.dir = Math.sign(qx); etat(s, 'frappe'); UT.Audio.play('dash');
      }
    } else if (s.st === 'frappe') {
      for (const f of C) {
        if (Math.abs(f.x - s.x) > 60 || Math.abs(f.centerY - (s.y - 45)) > 78) continue;
        const r = frappe(s, g, f, T.dmg + (s.elite ? 1 : 0), 420, Math.sign(s.vx) || s.dir);
        if (r === 'counter') { etat(s, 'plante'); s.sonne = true; s.vy = 0; break; }
        if (r) { etat(s, 'retour'); s.vy = -260; s.vx *= -0.25; break; }
      }
      if (s.st === 'frappe' && s.y + s.vy / 60 >= bas) { s.y = bas; s.vx = s.vy = 0; etat(s, 'plante'); g.shake(5); g.fx.dust(s.x + s.dir * 30, bas, s.dir, 1); UT.Audio.play('guard'); }
    } else {
      monte(); if (s.st === 'retour' && Math.abs(haut - s.y) < 34) { etat(s, 'repos'); s.cd = T.repos * (s.elite ? 0.75 : 1) + (s.id * 13) % 30; }
      if (!loin && !s.vu && ax < 640) { s.vu = true; s.alerte = 40; UT.Audio.play('hover'); }
      if (s.alerte > 0) s.alerte--;
      let veut;
      if (s.vu && !loin) { s.dir = Math.sign(dx) || s.dir; veut = clamp((v.x - s.dir * 210 - s.x) * 2.2, -T.vit, T.vit); } // il tourne autour de sa cible
      else { veut = clamp((s.chez + Math.sin(s.age * 0.012 + s.id) * 130 - s.x) * 1.5, -110, 110); if (Math.abs(veut) > 25) s.dir = Math.sign(veut); }
      s.vx += clamp(veut - s.vx, -16, 16);
      if (s.st === 'repos' && s.vu && !loin && s.cd <= 0 && ax < T.portee && s.y > m.y - ALTITUDE - 90 && !(g.sdTour > g.frame)) { etat(s, 'arme'); s.vise = null; g.sdTour = g.frame + 38; UT.Audio.play('whip'); }
      for (const q of g.soldats) if (q !== s && q.k === 'v' && q.st !== 'ko' && Math.abs(q.x - s.x) < 110) s.x += (s.x === q.x ? (s.id > q.id ? 1 : -1) : Math.sign(s.x - q.x)) * 1.6;
    }
    s.x = clamp(s.x + s.vx / 60, s.a, s.b); s.y = Math.min(bas, s.y + s.vy / 60);
  }

  // ---------------- Le rat : il saute, mord et reste accroché ----------------
  function saute(s, g, C) {
    for (const f of C) {
      if (Math.abs(f.x - s.x) > 50 || Math.abs(f.centerY - (s.y - 34)) > 72) continue;
      const r = frappe(s, g, f, s.T.dmg, 120, s.dir);
      if (r === 'counter' || r === 'block') { etat(s, 'touche'); s.vx = -s.dir * 260; s.vy = -260; return; }
      if (r) { etat(s, 'mord'); s.prise = f; return; }
    }
    if (s.t > 4 && s.y >= g.stage.main.y) { etat(s, 'retour'); g.fx.dust(s.x, s.y, 0, 0.6); }
  }
  function mord(s, g) {
    const f = s.prise; f.lourdT = 10; s.dir = -f.facing; s.x = clamp(f.x + f.facing * 34, s.a - 400, s.b + 400); s.y = f.y - 26; s.vx = s.vy = 0;
    if (s.t % 26 === 13) { g.fx.spark(s.x, s.y - 30, '#ffd9a0', 0.12); UT.Audio.play('guard'); }
    if (s.t > (s.elite ? 150 : 105) || f.out || f.cache || ['dodge', 'airdodge', 'ko'].includes(f.state)) { etat(s, 'retour'); s.vx = -s.dir * 240; s.vy = -330; s.cd = s.T.repos; }
  }
  // ---------------- Le sanglier : il charge jusqu'au bout de sa zone ----------------
  function fonce(s, g, C, m) {
    if (s.coup) { s.vx *= 0.86; if (s.t > 22) { s.coup = false; etat(s, 'retour'); } return; } // il vient de donner son coup de tête
    s.vx = s.dir * (s.elite ? 760 : 640); if (s.t % 5 === 0) g.fx.dust(s.x - s.dir * 60, s.y, -s.dir, 0.7);
    for (const f of C) {
      const q = (f.x - s.x) * s.dir; if (q < -40 || q > 84 || f.y < s.y - 74 || f.y > s.y + 40) continue;
      const r = frappe(s, g, f, s.T.dmg + (s.elite ? 1 : 0), 640, s.dir);
      if (r === 'counter') return sonne(s, g);
      if (r) { s.coup = true; s.t = 0; g.shake(9); return; }
    }
    let mur = s.dir > 0 ? s.x >= s.b - 1 : s.x <= s.a + 1;
    for (const p of g.stage.platforms) if (p !== m && p.solid && p.y < s.y - 30 && p.y + p.h > s.y - 60 && s.x + s.dir * 70 > p.x && s.x + s.dir * 70 < p.x + p.w) mur = true;
    if (mur) sonne(s, g); else if (s.t > 95) etat(s, 'retour');
  }
  function sonne(s, g) { etat(s, 'plante'); s.vx = -s.dir * 140; g.shake(10); g.fx.dust(s.x + s.dir * 60, s.y, s.dir, 1.4); g.fx.text('BONK !', s.x + s.dir * 30, s.y - 150, '#ffd23f'); UT.Audio.play('ko'); }

  function step(g) {
    const L = g.soldats; if (!L) return;
    const m = g.stage.main, C = cibles(g), fin = g.ending > 0; for (const f of g.fighters) if (f.ticketT > 0) f.ticketT--;
    for (const s of L) {
      s.t++; s.age++; if (s.choc > 0) s.choc--; if (s.cd > 0) s.cd--;
      const T = s.T, sol = s.y >= m.y && s.vy >= 0;
      if (fin && s.st !== 'ko') touche(s, g, 999, s.x < 0 ? -1 : 1, true); // le combat est fini : ils tombent tous
      if (s.st === 'ko') {
        s.vy += 2400 / 60; s.x += s.vx / 60; s.y += s.vy / 60;
        if (s.y >= m.y && s.vy > 0) { s.y = m.y; if (!s.pose) { s.pose = s.t; UT.Audio.play('land'); g.fx.dust(s.x, s.y, 0, 0.8); } s.vy = 0; s.vx *= 0.8; }
        s.x = clamp(s.x, m.x - 80, m.x + m.w + 80); if (s.pose && s.t - s.pose > 70) s.mort = true;
        continue;
      }
      if (s.k === 'v' && (s.st !== 'pend' || g.cine)) { s.tient = false; vole(s, g, C, m); recoit(s, g); continue; }
      if (s.st === 'pend' && !g.cine) { // accroché à la poignée du frein (métro) : il faut sauter pour le décrocher
        const k = Math.min(1, s.t / 14); s.vx = s.vy = 0; s.x = s.frein.x; s.y = s.k === 'v' ? m.y : m.y + (s.frein.y + T.h - 4 - m.y) * k; s.tient = k >= 1; // (le gabian, lui, plante son bec dans le toit du tram)
        if (s.t === 14) UT.Audio.play('crisse');
        recoit(s, g); if (s.st !== 'pend') s.tient = false; continue;
      }
      if (s.st === 'mord' && !g.cine) { mord(s, g); recoit(s, g); continue; }
      s.tient = false; if (!sol) s.vy += 2400 / 60;
      s.x = clamp(s.x + s.vx / 60, s.a, s.b); s.y = Math.min(m.y, s.y + s.vy / 60); if (s.y >= m.y) s.vy = 0;
      if (s.st === 'tombe') { if (s.y >= m.y) { etat(s, 'repos'); s.cd = 45; g.shake(6); g.fx.dust(s.x, m.y, 0, 1.4); UT.Audio.play('land'); } }
      else if (g.cine) { // une cinématique : les soldats proches s'en vont, les autres attendent
        s.vx *= 0.8; if (ACTIFS.includes(s.st)) { etat(s, 'repos'); s.coup = false; }
        if (C[0] && Math.abs(C[0].x - s.x) < 1100 && s.vu) { s.mort = true; g.fx.dust(s.x, s.y, 0, 1.6); }
        continue;
      } else if (s.st === 'touche' || s.st === 'bloque') { s.vx *= 0.86; if (s.t > (s.st === 'touche' ? 20 : 16)) { etat(s, 'repos'); if (s.k === 'g' && s.cd < 12) s.cd = 6; } }
      else {
        let v = null, bd = 1e9;
        for (const f of C) { const d = Math.abs(f.x - s.x) + Math.abs(f.y - s.y) * 0.5; if (d < bd) { bd = d; v = f; } }
        const dx = v ? v.x - s.x : 0, ax = Math.abs(dx), dy = v ? v.y - s.y : 0, loin = !v || (g.cfg.scene && (v.x < s.a - 620 || v.x > s.b + 620));
        if (s.frein) { // il ne s'occupe pas de nous : il court vers le frein
          const q = s.frein.x - s.x; s.vu = true;
          if (Math.abs(q) < 16 && s.y >= m.y) { s.marche = false; etat(s, 'pend'); UT.Audio.play('jump'); }
          else { s.dir = Math.sign(q) || s.dir; s.vx += clamp(s.dir * Math.min(T.vit * 1.7, 60 + Math.abs(q) * 5) - s.vx, -30, 30); s.pas += Math.abs(s.vx) / 130; s.marche = true; }
        } else if (s.st === 'plante') { // le sanglier s'est cogné : c'est le moment de frapper
          s.vx *= 0.85; if (s.t > (s.elite ? 80 : 110)) { etat(s, 'retour'); s.cd = 40; }
        } else if (s.st === 'arme') {
          s.vx *= 0.8; if (s.t < (s.k === 's' ? 26 : 8) && v) s.dir = Math.sign(dx) || s.dir;
          if (s.k === 's' && s.t % 14 === 6) { g.fx.dust(s.x + s.dir * 24, s.y, -s.dir, 0.8); UT.Audio.play('land'); }
          if (s.t >= T.arme * (s.elite ? 0.8 : 1)) { etat(s, 'frappe'); s.fait = s.coup = false; if (s.k === 'c' || s.jette) tire(s, g); else if (s.k === 'r') { s.vx = s.dir * clamp(ax / 0.4, 260, 560); s.vy = -520; UT.Audio.play('jump'); } else if (s.k === 's') UT.Audio.play('roar'); else { s.vx = s.dir * (s.k === 'g' ? 300 : 190); UT.Audio.play('jump'); } }
        } else if (s.st === 'frappe' && s.k === 'r') saute(s, g, C);
        else if (s.st === 'frappe' && s.k === 's') fonce(s, g, C, m);
        else if (s.st === 'frappe') {
          s.vx *= 0.85;
          if (s.k !== 'c' && !s.jette && s.t <= 9 && !s.fait) for (const f of C) {
            const q = (f.x - s.x) * s.dir, haut = s.balaie ? 120 : 84;
            if (q > -24 && q < T.portee + 22 && f.y - s.y > -haut && f.y - s.y < 60 && frappe(s, g, f, T.dmg + (s.elite ? 1 : 0), s.balaie ? 520 : 400, s.dir)) s.fait = true;
          }
          if (s.t > 14) etat(s, 'retour');
        } else if (s.st === 'retour') { s.vx *= 0.8; if (s.t > 16) { etat(s, 'repos'); s.cd = T.repos * (s.elite ? 0.75 : 1) + (s.id * 13) % 30; } }
        else {
          if (!loin && !s.vu && ax < 640) { s.vu = true; s.alerte = 40; UT.Audio.play('hover'); } // il nous a repérés
          if (s.alerte > 0) s.alerte--;
          let veut = 0;
          if (s.vu && !loin) {
            s.dir = Math.sign(dx) || s.dir;
            if (s.k === 'c') veut = ax < 300 ? -s.dir * 0.8 : ax > 560 ? s.dir : 0; else if (s.k === 's') veut = ax > 420 ? s.dir : ax < 190 ? -s.dir : 0; else veut = ax > T.portee * 0.82 ? s.dir : ax < 46 ? -s.dir * 0.6 : 0;
            if (s.cdJet > 0) s.cdJet--; const jette = !!T.jet && ax > 210 && ax < T.jet && !(s.cdJet > 0);
            // un seul se prépare à la fois : on peut toujours réagir
            if (s.cd <= 0 && (jette || ax < T.portee) && Math.abs(dy) < (s.k === 'c' ? 150 : 120) && !(g.sdTour > g.frame)) { etat(s, 'arme'); s.jette = jette; if (jette) s.cdJet = 190; s.balaie = s.k === 'h' && (s.elite ? s.id + s.age & 1 : dy < -60); g.sdTour = g.frame + 34; veut = 0; }
          } else if (Math.abs(s.chez - s.x) > 20) { veut = Math.sign(s.chez - s.x) * 0.6; s.dir = Math.sign(veut); } // il retourne à sa place
          s.vx += clamp(veut * T.vit * (s.elite ? 1.2 : 1) - s.vx, -26, 26);
          if (Math.abs(s.vx) > 22) s.pas += Math.abs(s.vx) / 130; s.marche = Math.abs(s.vx) > 22;
        }
        // ils ne se marchent pas dessus
        if (!s.frein) for (const q of L) if (q !== s && q.k !== 'v' && q.st !== 'ko' && Math.abs(q.x - s.x) < 62) s.x = clamp(s.x + (s.x === q.x ? (s.id > q.id ? 1 : -1) : Math.sign(s.x - q.x)) * 1.2, s.a, s.b);
      }
      recoit(s, g);
    }
    boulets(g, C, m);
    for (const p of g.pieces) { p.t++; p.vy += 2000 / 60; p.x += p.vx / 60; p.y += p.vy / 60; p.r += p.vr; if (p.y > m.y - 8 && p.vy > 0) { p.y = m.y - 8; p.vy *= -0.45; p.vx *= 0.6; p.vr *= 0.6; } }
    g.pieces = g.pieces.filter(p => p.t < 80); g.soldats = L.filter(s => !s.mort);
  }
  // coups et projectiles de notre équipe
  function recoit(s, g) {
    if (s.st === 'ko') return;
    const l = s.T.l || 32, bx = s.x - l, by = s.y - s.T.h, bh = s.T.h;
    for (const f of g.fighters) {
      if (f.team !== 0 || f.out) continue;
      const mv = f.state === 'attack' && f.move && (f.move.id === 'mouv' || /^duo/.test(f.move.id));
      if (mv && f.moveT > 40 && Math.abs(f.x - s.x) < 620) return touche(s, g, 999, Math.sign(s.x - f.x) || 1, true, f); // un Toy Mouv les balaie tous
      for (const hb of f.activeHits() || []) {
        const cle = 'sd' + s.id + ':' + hb.key;
        if (f.hitSet.has(cle) || !(hb.x < bx + l * 2 && hb.x + hb.w > bx && hb.y < by + bh && hb.y + hb.h2 > by)) continue;
        f.hitSet.add(cle); const d = hb.h.grab ? 6 : hb.h.dmg;
        touche(s, g, d, Math.sign(s.x - f.x) || f.facing, hb.h.grab || /spec/.test(f.move.id), f); f.hitstop = Math.max(f.hitstop || 0, 4); // une saisie passe le bouclier
        if (s.st === 'ko') return;
      }
    }
    for (const p of g.projs) {
      if (p.dead || p.inerte || p.t < (p.arme || 0) || !p.owner || p.owner.team !== 0 || s.vus.has(p)) continue;
      const cx = clamp(p.x, bx, bx + l * 2), cy = clamp(p.y, by, by + bh); if ((cx - p.x) ** 2 + (cy - p.y) ** 2 >= p.r * p.r) continue;
      s.vus.add(p); touche(s, g, (p.h && p.h.dmg) || 6, p.dir, p.mouv, p.owner); if (!p.mouv) { if (--p.hitsLeft <= 0) p.pop(g, 1); else p.touche(s, g); }
      if (s.st === 'ko') return;
    }
  }
  function boulets(g, C, m) {
    for (const b of g.boulets) {
      b.t++; b.x += b.vx / 60;
      if (b.t > 200 || g.cine || g.ending > 0) { b.fini = true; continue; }
      for (const p of g.stage.platforms) if (p !== m && p.solid && b.x > p.x && b.x < p.x + p.w && b.y > p.y && b.y < p.y + p.h) b.fini = true; // un mur ou une caisse
      const renvoie = f => { b.ami = f; b.vx = -b.vx * 1.5; b.t = 0; UT.Audio.play('parry'); g.fx.text('RENVOYÉ !', b.x, b.y - 60, '#8ff3ff'); g.fx.ring(b.x, b.y, '#8ff3ff', 60); };
      if (!b.ami) for (const f of C) {
        const fr = (f.activeHits() || []).find(h => !h.h.grab && h.x < b.x + b.r && h.x + h.w > b.x - b.r && h.y < b.y + b.r && h.y + h.h2 > b.y - b.r);
        if ((fr || UT.enRenvoi(f, b)) && (b.x - f.x) * b.vx < 0) { renvoie(f); break; }
        const r = f.hurtbox(), cx = clamp(b.x, r.x, r.x + r.w), cy = clamp(b.y, r.y, r.y + r.h); if ((cx - b.x) ** 2 + (cy - b.y) ** 2 > b.r * b.r || !f.canBeHit()) continue;
        f.sdT = 0; const q = frappe(b, g, f, b.dmg, b.ticket ? 130 : 380, Math.sign(b.vx)); b.fini = true;
        if (b.ticket && q && !['counter', 'block'].includes(q)) { f.lourdT = f.ticketT = 150; g.fx.text('AMENDE !', f.x, f.y - 170, '#ffd23f'); }
        break;
      } else for (const s of g.soldats) if (s.st !== 'ko' && Math.abs(s.x - b.x) < 44 && b.y > s.y - s.T.h && b.y < s.y) { touche(s, g, b.ticket ? 7 : 14, Math.sign(b.vx), true, b.ami); b.fini = true; break; }
      if (b.fini) g.fx.burst(b.x, b.y, b.ticket ? '#f3ecd8' : '#3fe6d2', 0.6);
    }
    g.boulets = g.boulets.filter(b => !b.fini);
  }

  // ---------------- Dessin ----------------
  function cas(s) {
    const K = CASES[s.k][s.elite ? 1 : 0] || CASES[s.k][0], c = (n, i) => K[n][i % K[n].length];
    if (s.k === 'v' && s.st !== 'ko') {
      const i = ['arme', 'frappe', s.st === 'pend' ? 'pend' : 'plante'].indexOf(s.st); if (i >= 0) return K.a[i]; if (s.st === 'touche') return K.t[0];
      return K.r[[0, 1, 2, 1][Math.floor((s.age + s.id * 5) / (s.st === 'retour' || s.vy < -80 ? 4 : 7)) % 4]];
    }
    if (s.st === 'mord') return K.x[0];
    if (s.k === 's') { if (s.st === 'plante') return K.s[0]; if (s.st === 'frappe') return s.coup ? K.a[1] : c('c', Math.floor(s.t / 6)); }
    if (s.st === 'ko') return s.pose && K.k ? K.k[0] : K.t ? c('t', K.t.length - 1) : K.r[1];
    if (s.st === 'touche' || s.st === 'pend') return K.t ? K.t[0] : K.r[1];
    if (s.st === 'bloque') return K.t[0];
    if (s.st === 'tombe') return K.r[1] || K.m[1];
    if (['arme', 'frappe', 'retour'].includes(s.st)) { const i = s.st === 'arme' ? 0 : s.st === 'frappe' ? 1 : 2; return s.k === 'c' ? K.r[i ? 0 : 1] : K[s.jette ? 'j' : s.balaie ? 'b' : 'a'][i]; }
    if (s.marche) return c('m', Math.floor(s.pas / (K.m.length > 2 ? 6 : 13)));
    const R = REPOS[s.k]; return K.r[R[Math.floor((s.age + s.id * 9) / 16) % R.length]];
  }
  // une pose, pieds en (x, y) ; aussi utilisé par la carte du mode Histoire
  function pose(ctx, s, x, y, o) {
    const im = image(s.k); if (!im.complete || !im.naturalWidth) return; o = o || {};
    const c = cas(s), e = s.T.e || s.T.h / 250;
    ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(s.dir * e * (o.sx || 1), e * (o.sy || 1));
    ctx.drawImage(im, c[0], c[1], c[2], c[3], -c[4], -c[5], c[2], c[3]); ctx.restore();
  }
  // la poignée visée clignote ; pleine et rouge quand il tire dessus
  function alerteFrein(ctx, s) {
    const f = s.frein, k = 0.5 + 0.5 * Math.sin(s.age * (s.tient ? 0.5 : 0.2)); ctx.save(); ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(f.x, f.y, 46 + k * 7, 0, TAU); ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = s.tient ? '#ff3d5a' : '#ffd23f'; ctx.stroke(); ctx.restore();
  }
  function ticket(ctx, x, y, rot, k, ami) { // petit papier cranté
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.lineJoin = 'round'; ctx.beginPath();
    ctx.moveTo(-19, -11); ctx.lineTo(19, -11); ctx.lineTo(19, -4); ctx.arc(19, 0, 4, -Math.PI / 2, Math.PI / 2, true); ctx.lineTo(19, 11); ctx.lineTo(-19, 11); ctx.lineTo(-19, 4); ctx.arc(-19, 0, 4, Math.PI / 2, -Math.PI / 2, true); ctx.closePath();
    ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = ami ? '#ffd23f' : '#f3ecd8'; ctx.fill(); ctx.fillStyle = INK; ctx.fillRect(-9, -6, 18, 2.4); ctx.fillRect(-9, -1, 12, 2.4); ctx.fillStyle = '#d8423a'; ctx.fillRect(-9, 4, 18, 3); ctx.restore();
  }
  function dessine(ctx, g) {
    if (!g.soldats) return; const m = g.stage.main;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
    for (const s of g.soldats) {
      if (s.frein && s.st !== 'ko') alerteFrein(ctx, s);
      const haut = clamp(1 - (m.y - s.y) / 700, 0.25, 1); ctx.fillStyle = `rgba(0,0,0,${0.32 * haut})`; ctx.beginPath(); ctx.ellipse(s.x, m.y + 2, 38 * haut, 8 * haut, 0, 0, TAU); ctx.fill();
      if (s.st === 'ko' && s.pose && s.t - s.pose > 42 && Math.floor(s.t / 4) % 2) continue; // il disparaît
      const o = { sx: 1, sy: 1, rot: 0 }; let x = s.x, y = s.y;
      if (s.choc > 0) x += Math.sin(s.choc * 2.4) * s.choc * 0.7;
      if (s.st === 'ko') {
        if (!s.pose) { o.rot = s.sens * Math.min(1.5, s.t * 0.06); y -= 20; } else if (!CASES[s.k][0].k) { o.rot = s.sens * 1.45; y -= 24; }
      } else if (s.st === 'touche') o.rot = -s.dir * 0.16 * (1 - s.t / 20);
      else if (s.st === 'pend') { o.rot = Math.sin(s.t * (s.k === 'v' ? 0.5 : 0.16)) * (s.k === 'v' ? 0.07 : 0.2); if (s.tient && s.k !== 'v') { x += -Math.sin(o.rot) * s.T.h; y += (Math.cos(o.rot) - 1) * s.T.h; } }
      else if (s.st === 'mord') o.rot = Math.sin(s.t * 0.9) * 0.09;
      else if (s.st === 'plante') o.rot = Math.sin(s.t * 0.14) * 0.05;
      else if (s.st === 'frappe' && s.k === 's') { if (!s.coup) y -= Math.abs(Math.sin(s.t * 0.26)) * 7; }
      else if (s.st === 'arme') { const k = s.t / s.T.arme; x += Math.sin(s.t * 1.6) * 1.8 * k - s.dir * 7 * k; o.sy = 1 - 0.05 * k; }
      else if (s.st === 'frappe') { const k = Math.max(0, 1 - s.t / 7); x += s.dir * (s.k === 'c' ? -13 : 9) * k; o.sx = 1 + 0.08 * k; }
      else if (s.st === 'tombe') { o.sy = 1.06; o.sx = 0.95; }
      else if (!s.marche) o.sy = 1 + Math.sin((s.age + s.id * 20) * 0.09) * 0.012;
      else y -= Math.abs(Math.sin(s.pas * 0.26)) * 3;
      pose(ctx, s, x, y, o);
      if (s.st === 'arme' || s.alerte > 0) { // « ! » : il va frapper (rouge) ou il vient de nous voir (jaune)
        const yy = s.y - s.T.h - (s.k === 'v' ? 86 : 32), k = 1 + 0.25 * Math.max(0, 1 - s.t / 8); ctx.save(); ctx.translate(s.x, yy); ctx.scale(k, k); ctx.rotate(0.08);
        ctx.font = '400 40px "Lilita One", "Arial Black", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.strokeText('!', 0, 0);
        ctx.fillStyle = s.st === 'arme' ? '#ff3d5a' : '#ffd23f'; ctx.fillText('!', 0, 0); ctx.restore();
      } else if (s.pv < s.pv0 && s.st !== 'ko') { // petite barre de vie
        const w = 58, yy = s.y - s.T.h - (s.k !== 'v' ? 22 : s.st === 'plante' ? 34 : 66); ctx.fillStyle = INK; ctx.fillRect(s.x - w / 2 - 3, yy - 3, w + 6, 12); ctx.fillStyle = '#ff5a3c'; ctx.fillRect(s.x - w / 2, yy, w * Math.max(0, s.pv / s.pv0), 6);
      }
    }
    for (const f of g.fighters) if (f.ticketT > 0) { ticket(ctx, f.x + f.facing * 12, f.y - 72 + Math.sin(f.ticketT * 0.2) * 2, 0.22 * f.facing, 1.15); } // l'amende collée sur nous
    for (const p of g.pieces) { // clé, ressorts et boulons
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.lineJoin = 'round';
      if (p.n === 2) { for (const [w, col] of [[11, INK], [5, '#e2ab3c']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(-10, -8, 8, 0, TAU); ctx.moveTo(-2, 8); ctx.arc(-10, 8, 8, 0, TAU); ctx.moveTo(-2, 0); ctx.lineTo(22, 0); ctx.stroke(); } }
      else if (p.n) { for (const [w, col] of [[8, INK], [3.5, '#c9ced6']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 6; i++) ctx.lineTo(-15 + i * 5, i % 2 ? 7 : -7); ctx.stroke(); } }
      else { ctx.fillStyle = '#e2ab3c'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.beginPath(); for (let i = 0; i < 6; i++) ctx.lineTo(Math.cos(i * TAU / 6) * 10, Math.sin(i * TAU / 6) * 10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    for (const b of g.boulets) if (b.ticket) ticket(ctx, b.x, b.y, b.t * 0.34 * Math.sign(b.vx), 1.25, b.ami); // une amende qui vole
    else { // boulet turquoise, deux tons, avec sa petite traînée
      const d = Math.sign(b.vx); ctx.save(); ctx.translate(b.x, b.y); ctx.scale(d, 1); ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = INK;
      ctx.fillStyle = b.ami ? '#ffd23f' : '#3fe6d2'; ctx.beginPath(); ctx.moveTo(0, -b.r); ctx.lineTo(-40 - Math.sin(b.t * 0.8) * 8, -6); ctx.lineTo(-26, 1); ctx.lineTo(-38 + Math.sin(b.t * 0.8) * 7, 9); ctx.lineTo(0, b.r); ctx.closePath(); ctx.stroke(); ctx.fill();
      ctx.fillStyle = b.ami ? '#c98a12' : '#12707a'; ctx.beginPath(); ctx.arc(0, 0, b.r, 0, TAU); ctx.stroke(); ctx.fill(); ctx.fillStyle = b.ami ? '#ffe98a' : '#8ff3ea'; ctx.beginPath(); ctx.arc(4, -4, b.r * 0.5, 0, TAU); ctx.fill(); ctx.restore();
    }
  }

  // ---------------- Renforts pendant un combat ----------------
  // liste : ['g', 'h', 'C'…]. Deux à la fois (un seul en Tranquille, trois en Tyran ; un de moins si on se bat seul), ils tombent du ciel
  function vagues(g, S, liste, diff) {
    const V = S.vag || (S.vag = { i: 0, t: 0, att: 90 }), max = Math.max(1, ({ calme: 1, normal: 2, tyran: 3 }[diff] || 2) - (cibles(g).length > 1 ? 0 : 1)); if (g.ending) return;
    V.t++; if (V.att > 0) { V.att--; return; }
    if (V.i >= liste.length || vivants(g) >= max) return;
    const m = g.stage.main, L = cibles(g), c = L.length ? L[0].x : 0, d = V.i % 2 ? -1 : 1; let x = c + d * 330; if (x < m.x + 90 || x > m.x + m.w - 90) x = c - d * 330;
    ajoute(g, liste[V.i++], clamp(x, m.x + 90, m.x + m.w - 90), { ciel: true, dir: -d }).vu = true; UT.Audio.play('drum'); V.att = V.i < max ? 40 : 210;
  }

  UT.Soldats = {
    heurte: (g, v, dmg, kb, dir) => frappe(null, g, v, dmg, kb, dir), // un obstacle percute un Toy
    assomme: (s, g, dir) => touche(s, g, 999, dir || Math.sign(s.x - g.fighters[0].x) || 1, true),
    ajoute, step, dessine, vagues, vivants, charge, pose, TYPES,
    // un soldat est-il collé à ce Toy ? (pour que nos alliés se défendent)
    pres(f, g) { return f.team === 0 && g.soldats && g.soldats.find(s => s.st !== 'ko' && s.st !== 'tombe' && Math.abs(s.x - f.x) < 120 && Math.abs(s.y - f.y) < 90); },
    // figurant pour un menu : { k, elite, dir, marche }
    figurant(code, o) { const k = code.toLowerCase(); return Object.assign({ id: 1, k, elite: code !== k, T: TYPES[k], dir: 1, st: 'repos', t: 0, pas: 0, age: 0 }, o); }
  };
})();
