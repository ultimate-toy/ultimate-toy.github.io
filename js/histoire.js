// ============================================================
//  ULTIMATE TOY - Mode Histoire : carte, dialogues, combats, récompenses
//  (le scénario est dans histoire-textes.js)
//  - sauvegarde : Save.data.story = { done: [combats gagnés], steps: [étapes finies], diff }
//  - les Toys de l'histoire sont prêtés : pas besoin de les avoir achetés
// ============================================================
(function () {
  const M = () => UT.Menu, D = () => UT.Save.data;
  const el = (t, c, h) => UT.Menu.el(t, c, h), on = (e, f) => UT.Menu.on(e, f);
  const GOLD_FIGHT = 40, GOLD_STEP = 150, COINS_STEP = 5;
  const DIFF = [['calme', 'Tranquille', -1], ['normal', 'Normal', 0], ['tyran', 'Tyran', 2]];
  const STEPS = UT.HISTOIRE;
  const COPY = /^copie:/;
  const liste = v => [].concat(v || []); // un chapitre peut libérer plusieurs Toys et donner plusieurs tenues

  function data() {
    const d = D();
    if (!d.story) d.story = { done: [], steps: [], diff: 'normal' };
    return d.story;
  }
  const fightDone = c => data().done.includes(c.id);
  const vu = c => fightDone(c) || UT.Save.admin(); // combat gagné, ou compte du créateur
  const stepDone = s => data().steps.includes(s.id);
  const stepOpen = i => !STEPS[i].bientot && (i === 0 || data().libre || UT.Save.admin() || stepDone(STEPS[i - 1])); // libre : tous les chapitres prêts sont ouverts (pour essayer)
  const nextFight = s => s.combats.find(c => !fightDone(c)) || null;
  const perso = id => UT.PNJ[id] || UT.CHARS[id]; // un Toy, ou quelqu'un qui parle seulement (Aubin)
  const nameOf = who => COPY.test(who) ? (/^[AEIOU]/i.test(UT.CHARS[who.slice(6)].name) ? 'Copie d\'' : 'Copie de ') + UT.CHARS[who.slice(6)].name : perso(who).name;

  // illustration d'un Toy ou de sa copie (mêmes images, couleurs éteintes)
  function art(who, cls, tenue, pose) { // pose : un autre dessin du Toy, dans assets/histoire
    const id = who.replace(COPY, ''), cv = el('canvas', 'st-art ' + (cls || ''));
    const pnj = UT.PNJ[id], skin = pnj ? '' : tenue || (COPY.test(who) ? 'copie_' + id : UT.Save.skinFor(id).id);
    if (pnj && !(pnj.poses && pnj.poses[pose])) pose = pnj.poses ? '' : pose;
    const cadre = pnj && pnj.poses && pose ? pnj.poses[pose] : pnj && pnj.corps; if (pnj && pnj.poses) pose = '';
    let tries = 0;
    const draw = () => {
      const pic = pose ? UT.Scenes.pret(pose) : pnj ? UT.Scenes.pret(pnj.pic) : UT.Assets.toyPic(id, skin);
      if (!pic) { if (tries++ < 600) requestAnimationFrame(draw); return; }
      const k = !pose && cadre || [0, 0, pic.width, pic.height]; // une planche de poses : on n'en montre qu'une
      cv.width = k[2]; cv.height = k[3];
      cv.getContext('2d').drawImage(pic, k[0], k[1], k[2], k[3], 0, 0, k[2], k[3]);
    };
    draw();
    return cv;
  }

  // ---------------- La carte ----------------
  // l'image de Marseille (assets/histoire/carte.webp) : la place de chaque étape, puis le chemin jusqu'à la suivante, en pixels de l'image
  const CARTE = { w: 1672, h: 941, gauche: 305, droite: 1318, haut: 128, bas: 900 };
  const PLACES = [[367, 833, 57], [643, 820, 55], [901, 790, 54], [841, 648, 50], [1048, 592, 49], [1265, 543, 48], [663, 478, 45], [888, 438, 44], [1078, 403, 43], [1208, 322, 42], [1107, 257, 41], [997, 208, 39]];
  const CHEMIN = [[[423, 850], [520, 838], [590, 825]], [[700, 835], [780, 835], [850, 810]], [[935, 745], [915, 720], [860, 700], [845, 680]], [[890, 635], [950, 610], [1000, 600]], [[1100, 592], [1170, 590], [1225, 570]],
    [[1230, 578], [1150, 570], [1070, 558], [960, 555], [890, 535], [830, 522], [760, 535], [690, 558], [620, 560], [575, 540], [572, 515], [610, 495]], [[705, 478], [780, 468], [845, 452]], [[930, 440], [1000, 428], [1045, 418]], [[1120, 400], [1190, 385], [1222, 355]], [[1200, 290], [1165, 268], [1145, 262]], [[1065, 262], [1000, 250], [990, 232]]];
  const placeDe = i => i === STEPS.length - 1 ? 11 : i; // la 11e place est gardée par un soldat : on n'y passe qu'à la finale
  let marcheur = null; // Elsaho sur la carte : { pts, d, dir }
  function trajet(a, b) {
    const A = Math.min(a, b), B = Math.max(a, b), p = [PLACES[A]]; for (let i = A; i < B; i++) p.push(...CHEMIN[i], PLACES[i + 1]);
    return (a > b ? p.reverse() : p).map(q => [q[0], q[1]]);
  }
  function surChemin(pts, d) { // où on est après d pixels de marche
    for (let i = 1; i < pts.length; i++) {
      const [x, y] = pts[i - 1], [u, v] = pts[i], l = Math.hypot(u - x, v - y);
      if (d <= l) return { x: x + (u - x) * d / (l || 1), y: y + (v - y) * d / (l || 1), dir: u < x ? -1 : 1, fin: false }; d -= l;
    }
    const q = pts[pts.length - 1]; return { x: q[0], y: q[1], dir: 1, fin: true };
  }
  const longueur = p => p.reduce((a, q, i) => i ? a + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);
  // les personnages posés sur la carte : Elsaho, les amis libérés, les soldats
  function peuple(cv, vue, cur) {
    const x = cv.getContext('2d'), S = UT.Sprites, lent = UT.Screen && UT.Screen.mobile, G = document.documentElement.classList.contains('compact') ? 1.4 : 1; let n = 0, avant = performance.now();
    const dernier = stepDone(STEPS[STEPS.length - 2]) || stepOpen(STEPS.length - 1);
    const garde = UT.Soldats.figurant('H', { dir: -1, st: dernier ? 'ko' : 'repos', pose: dernier ? 1 : 0 }), ronde = UT.Soldats.figurant('h', { marche: true });
    const zone = placeDe(cur) + 1, route = zone < 9 && !data().libre ? trajet(zone, zone + 1) : null, rl = route && longueur(route);
    const toy = (id, skin, X, Y, k, anim, i, dir) => {
      if (!S.ready || !S.chars[id]) return; x.save(); x.translate(X, Y); x.scale(k * G, k * G); x.fillStyle = 'rgba(18,13,26,.4)'; x.beginPath(); x.ellipse(0, 2, 36, 9, 0, 0, 7); x.fill();
      S.draw(x, id, S.get(id, anim, i), { x: 0, y: 0, facing: dir, skin }); x.restore();
    };
    const boucle = t => {
      if (!cv.isConnected) return; requestAnimationFrame(boucle); if (lent && ++n % 2) return;
      const dt = Math.max(0, Math.min(60, t - avant)); avant = t; const d = window.devicePixelRatio > 1 ? Math.min(2, window.devicePixelRatio) : 1, W = Math.round(cv.offsetWidth * d), H = Math.round(cv.offsetHeight * d);
      if (!W) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const s = vue.s * d; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(s, 0, 0, s, 0, 0); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = lent ? 'medium' : 'high';
      const L = [];
      STEPS.forEach((e, i) => { // chaque ami libéré attend près de son étape
        if (!stepDone(e)) return; const p = PLACES[placeDe(i)], A = liste(e.libere);
        A.forEach((id, k) => { const X = p[0] + (k - (A.length - 1) / 2) * 46 + (A.length > 1 ? 0 : 30), Y = p[1] - p[2] * 0.42 + (k % 2) * 6; L.push([Y, () => toy(id, id + '_base', X, Y, 0.56, 'idle', 0, k % 2 ? -1 : 1)]); });
      });
      const g = PLACES[10]; garde.age += dt / 16.7; L.push([g[1] + 8, () => { x.save(); x.translate(g[0], g[1] + 10); x.scale(0.72 * G, 0.72 * G); UT.Soldats.pose(x, garde, 0, 0); x.restore(); }]);
      if (route) { const u = (t * 0.045) % (rl * 2), q = surChemin(route, u < rl ? u : rl * 2 - u); ronde.pas += dt / 16.7; ronde.dir = q.dir * (u < rl ? 1 : -1); L.push([q.y, () => { x.save(); x.translate(q.x, q.y + 6); x.scale(0.66 * G, 0.66 * G); UT.Soldats.pose(x, ronde, 0, 0); x.restore(); }]); }
      const m = marcheur; m.d += dt * m.v; const q = surChemin(m.pts, m.d); if (!q.fin) m.dir = q.dir; m.pas = (m.pas || 0) + dt / 16.7;
      L.push([q.y + 12, () => {
        const nb = S.chars.elsaho && S.chars.elsaho.anims.run ? S.chars.elsaho.anims.run.length : 1; toy('elsaho', UT.Save.skinFor('elsaho').id, q.x, q.y + 12, 0.74, q.fin ? 'idle' : 'run', q.fin ? 0 : Math.floor(m.pas / 5) % nb, m.dir || 1);
        const y = q.y + 12 - 120 * G + Math.sin(t * 0.006) * 5; x.beginPath(); x.moveTo(q.x - 17, y - 22); x.lineTo(q.x + 17, y - 22); x.lineTo(q.x, y); x.closePath(); x.lineWidth = 9; x.lineJoin = 'round'; x.strokeStyle = '#120d1a'; x.stroke(); x.fillStyle = '#ffd23f'; x.fill();
      }]);
      L.sort((a, b) => a[0] - b[0]).forEach(o => o[1]());
    };
    requestAnimationFrame(boucle);
  }
  let sel = -1;
  function map() {
    if (UT.CarteDLC && UT.CarteDLC.actif) return UT.CarteDLC.ouvre(); // on est dans le DLC : il a sa propre carte
    const st = data();
    if ((st.toyverse || 0) < 2) { // « Bienvenue dans le Toyverse » : la toute première fois (deux essais si la vidéo ne se lit pas)
      M().clear(); UT.App.menuBg.mode = 'none';
      return UT.Scenes.filmSeul('toyverse', vu => { st.toyverse = vu ? 2 : (st.toyverse || 0) + 1; UT.Save.save(); map(); });
    }
    UT.Audio.music('menu');
    UT.App.menuBg.mode = 'dim';
    let cur = STEPS.findIndex((s, i) => stepOpen(i) && !stepDone(s));
    if (cur < 0) cur = STEPS.reduce((a, s, i) => stepOpen(i) ? i : a, 0);
    if (sel < 0 || !stepOpen(sel)) sel = cur;
    const sc = M().screen('Histoire', () => { sel = -1; M().showMain(); }, 'story-map');
    const wrap = el('div', 'st-map'), monde = el('div', 'st-monde'), plan = el('div', 'st-plan'), info = el('div', 'st-info');
    plan.innerHTML = '<img src="assets/histoire/carte.webp" alt=""><img class="suite" src="assets/histoire/carte.webp" alt="">'; // la 2e, retournée, continue le paysage derrière la fiche
    const but = placeDe(sel);
    if (!marcheur) marcheur = { but, pts: [PLACES[but]], d: 0, v: 0, dir: 1 };
    else if (marcheur.but !== but) { const p = trajet(marcheur.but, but); marcheur = { but, pts: p, d: 0, v: Math.max(0.55, longueur(p) / 1100), dir: 1 }; }
    const boutons = STEPS.map((s, i) => {
      const open = stepOpen(i), p = PLACES[placeDe(i)], b = el('button', 'st-lieu' + (open ? '' : ' lock') + (stepDone(s) ? ' done' : '') + (s.debloque && st.secret ? ' etoile' : '') + (i === sel ? ' sel' : ''));
      b.dataset.key = 'st' + i; b.setAttribute('aria-label', s.num + ' : ' + (open ? s.titre : 'fermé'));
      b.style.cssText = `left:${p[0] / CARTE.w * 100}%;top:${p[1] / CARTE.h * 100}%;width:${p[2] * 2 / CARTE.w * 100}%`;
      b.appendChild(el('span', '', s.debloque && st.secret ? '★' : stepDone(s) ? '✔' : i === 0 ? 'GO' : i === STEPS.length - 1 ? '★' : s.num.replace('Chapitre ', '')));
      on(b, () => {
        if (!open) {
          UT.Audio.play('back');
          M().toast(s.bientot ? 'Ce chapitre arrive bientôt !' : 'Finis d\'abord l\'étape d\'avant.');
          return;
        }
        UT.Audio.play('select'); sel = i; map();
      });
      plan.appendChild(b); return b;
    });
    const gens = el('canvas', 'st-gens'); plan.appendChild(gens); monde.appendChild(plan); sc.s.insertBefore(monde, sc.s.firstChild);

    const s = STEPS[sel], nx = nextFight(s);
    info.appendChild(el('div', 'st-kick', s.num + ' · ' + UT.STAGES[s.lieu].name));
    info.appendChild(el('h2', '', s.titre));
    info.appendChild(el('p', '', s.resume));
    const list = el('div', 'st-fights');
    s.combats.forEach((c, k) => {
      const ok = fightDone(c), can = vu(c) || c === nx;
      const b = el('button', 'st-f' + (ok ? ' ok' : can ? ' now' : ' lock'), `<b>${ok ? '✔' : k + 1}</b><span>${can ? c.titre : '???'}</span>`);
      b.dataset.key = 'sf' + c.id;
      if (can) on(b, () => { UT.Audio.play('select'); play(sel, k); });
      else b.disabled = true;
      list.appendChild(b);
    });
    if (s.combats.some(c => [].concat(c.scene || []).includes('jeu:bassgo') && vu(c))) { // on les a rencontrés : on peut rejouer avec eux
      const b = el('button', 'st-f ok', '<b>★</b><span>Les jeux de Bass &amp; Go</span>'); b.dataset.key = 'sfbg';
      on(b, () => { UT.Audio.play('select'); const r = () => { UT.Audio.music('menu'); map(); }; UT.JeuxBassGo.lance({ suite: r, retour: r }); }); list.appendChild(b);
    }
    if (s.combats.some(c => c.scene === 'picasso' && vu(c))) { // on peut refaire la course
      const t = data().picasso, b = el('button', 'st-f ok', `<b>★</b><span>La course en Picasso${t ? ` · ${String(t).replace('.', ',')} s` : ''}</span>`); b.dataset.key = 'sfpic';
      on(b, () => { UT.Audio.play('select'); const r = () => { UT.Audio.music('menu'); map(); }; UT.Picasso.lance({ suite: r, retour: r }); }); list.appendChild(b);
    }
    for (const [id, titre, apres, unite] of UT.MiniJeux.liste) if (s.combats.some(c => c.id === apres && vu(c))) { // les mini-jeux du chapitre
      const m = (data().mini || {})[id], b = el('button', 'st-f ok', `<b>★</b><span>${titre}${unite && m !== undefined ? ` · ${m}${unite}` : ''}</span>`); b.dataset.key = 'sf' + id;
      on(b, () => { UT.Audio.play('select'); const r = () => { UT.Audio.play('voix_'); UT.Audio.music('menu'); map(); }; UT.MiniJeux.lance(id, { suite: r, retour: r }); }); list.appendChild(b);
    }
    if (s.debloque && (stepDone(s) || UT.Save.admin())) { // l'histoire est finie : on peut revoir le générique
      const b = el('button', 'st-f ok', '<b>★</b><span>Le générique de fin</span>'); b.dataset.key = 'sfgen';
      on(b, () => { UT.Audio.play('select'); generique(() => { UT.Audio.music('menu'); map(); }); }); list.appendChild(b);
    }
    if (s.debloque && (stepDone(s) || UT.Save.admin())) { // la fin secrète, ou ce qu'il reste à faire pour l'ouvrir
      const [n, t] = UT.FinSecrete.compte(st), ok = n === t || UT.Save.admin(), b = el('button', 'st-f secret' + (ok ? st.secret ? ' ok' : ' now' : ' lock'), `<b>${ok ? '★' : '?'}</b><span>${ok ? 'Le masque n\'a pas fini' : `Fin secrète : gagne toute la Finale en Tyran (${n}/${t})`}</span>`);
      b.dataset.key = 'sfsec'; if (ok) on(b, () => { UT.Audio.play('select'); play(sel, 'secret'); }); else b.disabled = true; list.appendChild(b);
    }
    info.appendChild(list);
    const sk = liste(s.tenue).map(t => UT.Catalog.skins.find(x => x.id === t)).filter(Boolean);
    if (sk.length) info.appendChild(el('div', 'st-win', `<span>${stepDone(s) ? 'Gagné' : 'À gagner'}</span> ` + sk.map(k => `<b>${k.name}</b> (${UT.CHARS[k.char].name})`).concat(s.debloque ? ['<b>Toyran</b> et son arène'] : []).join(', ')));
    const foot = el('div', 'st-foot');
    const df = el('button', 'btn ghost st-diff', '<span>Difficulté : </span>' + DIFF.find(x => x[0] === st.diff)[1]);
    df.dataset.key = 'diff';
    on(df, () => {
      const i = DIFF.findIndex(x => x[0] === st.diff);
      st.diff = DIFF[(i + 1) % DIFF.length][0]; UT.Save.save(); UT.Audio.play('hover'); map();
    });
    const k = nx ? s.combats.indexOf(nx) : 0;
    const go = el('button', 'btn huge', nx ? (k || stepDone(s) ? 'Continuer' : 'Commencer') : 'Rejouer');
    go.dataset.launch = '1';
    on(go, () => { UT.Audio.play('select'); play(sel, k); });
    foot.appendChild(df); foot.appendChild(go);
    info.appendChild(foot);
    wrap.appendChild(info);
    sc.c.appendChild(wrap);
    // la carte est cadrée pour que toutes les étapes restent visibles à gauche de la fiche
    const vue = { s: 1 }, cadre = () => {
      if (!monde.isConnected) return removeEventListener('resize', cadre);
      let g = 0; for (let e = info; e && e !== sc.s; e = e.offsetParent) g += e.offsetLeft;
      const W = g - 12, h0 = sc.top.offsetTop + sc.top.offsetHeight, H = monde.offsetHeight, C = CARTE, lw = C.droite - C.gauche, lh = C.bas - C.haut;
      let s = Math.min((W - 12) / lw, (H - h0 - 6) / lh); if (C.h * s < H && C.h * s > H * 0.92) s = H / C.h; // à un poil près : on remplit la hauteur
      vue.s = s; const w = C.w * s, h = C.h * s;
      let x = 6 + (W - 6 - lw * s) / 2 - C.gauche * s, y = h0 + (H - h0 - lh * s) / 2 - C.haut * s;
      x = Math.min(0, x); if (h >= H) y = Math.max(H - h, Math.min(0, y));
      plan.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;--k:${s}`;
    };
    cadre(); addEventListener('resize', cadre); peuple(gens, vue, cur);
  }

  // ---------------- Dialogues ----------------
  // Deux places : à gauche et à droite. Celui qui parle est en avant, l'autre dans l'ombre.
  function dialogue(s, lines, done, fond) { // fond : image du mode Histoire à la place de l'arène du chapitre
    if (!lines || !lines.length) return done();
    M().clear();
    UT.App.menuBg.mode = 'none';
    const root = el('div', 'screen story-dial' + (s.nuit ? ' nuit' : ''));
    const decor = `url("${fond ? `assets/histoire/${fond}.webp` : UT.STAGES[s.lieu].img.src}")`;
    const bg = el('div', 'sd-bg'); bg.style.backgroundImage = decor;
    root.appendChild(bg);
    const slots = [el('div', 'sd-slot l'), el('div', 'sd-slot r')];
    slots.forEach(x => root.appendChild(x));
    const box = el('div', 'sd-box'), who = el('div', 'sd-who'), txt = el('p', 'sd-txt'), next = el('div', 'sd-next', '▼');
    box.appendChild(who); box.appendChild(txt); box.appendChild(next);
    root.appendChild(box);
    const skip = el('button', 'btn ghost sd-skip', 'Passer');
    skip.dataset.nolaunch = '1';
    root.appendChild(skip);
    document.getElementById('ui').appendChild(root);

    UT.Scenes.charge(lines.filter(l => l[2] && l[2].img).map(l => l[2].img).concat(lines.filter(l => l[2] && l[2].fond).map(l => l[2].fond), lines.filter(l => l[2] && l[2].pose && !UT.PNJ[l[0]]).map(l => l[2].pose)));
    const ligneFilm = lines.find(l => l[2] && l[2].film), video = ligneFilm && UT.Scenes.videoFilm(ligneFilm[2].film); // la vidéo se charge dès le début du dialogue
    let projection = false;
    const at = [null, null], noms = {}; // qui occupe chaque place ; un autre nom, quand on apprend le vrai (nom:)
    let last = 1, i = -1, full = '', shown = 0, timer = 0, over = false, fige = 0;
    const place = w => {
      let k = at.indexOf(w);
      if (k < 0) {
        // le héros est toujours à gauche ; les autres remplacent celui d'en face
        k = w === 'elsaho' ? 0 : at[1] === null || at[0] === 'elsaho' ? 1 : 1 - last;
        at[k] = w;
        slots[k].innerHTML = '';
        slots[k].appendChild(art(w));
      }
      return k;
    };
    const write = () => {
      if (!root.isConnected) return;
      shown = Math.min(full.length, shown + 2);
      txt.textContent = full.slice(0, shown);
      if (shown < full.length) timer = setTimeout(write, 24); else box.classList.add('fini');
    };
    const end = () => { if (over) return; over = true; clearTimeout(timer); if (video && !projection) { video.removeAttribute('src'); video.load(); } done(); };
    const step = () => {
      if (over || projection || performance.now() < fige) return;
      if (shown < full.length) { shown = full.length; clearTimeout(timer); write(); return; } // 1er appui : tout le texte
      if (++i >= lines.length) return end();
      const L = lines[i], o3 = L[2];
      if (o3 && o3.film) { // un film au milieu du dialogue, puis la phrase d'après (ou la phrase de secours s'il n'a pas pu être lu)
        projection = true;
        return UT.Scenes.filmSeul(o3.film, vu => { projection = false; if (over || !root.isConnected) return; UT.Audio.music(o3.musique); montre(L[0], vu ? o3.vu : L[1], o3.img ? { img: o3.img } : null); }, video);
      }
      montre(L[0], L[1], o3);
    };
    const montre = (w, t, o3) => {
      const pic = o3 && o3.img !== undefined, opt = pic || (o3 && (o3.fond || o3.noir || o3.pose !== undefined)) ? null : o3;
      if (o3 && (o3.fond || pic)) bg.style.background = ''; // après un écran noir, le décor revient
      if (o3 && o3.fond) { root.classList.remove('img'); bg.style.backgroundImage = `url("assets/histoire/${o3.fond}.webp")`; } // autre décor, avec les Toys devant
      if (pic) { root.classList.toggle('img', !!o3.img); bg.style.backgroundImage = o3.img ? `url("assets/histoire/${o3.img}.webp")` : decor; }
      if (o3 && o3.vide) { at[0] = at[1] = null; slots.forEach(x => { x.innerHTML = ''; }); } // plus personne devant le décor
      if (o3 && o3.noir) { root.classList.add('img'); bg.style.background = '#06050a'; }
      const seul = !!(o3 && o3.seul), rang = i; box.style.visibility = seul ? 'hidden' : ''; bg.style.backgroundPosition = seul ? 'center bottom' : o3 && o3.haut ? 'center top' : ''; // l'image toute seule, un instant, puis la suite arrive
      if (seul) fige = performance.now() + 1000;
      if (seul) setTimeout(() => { if (i === rang && !over && root.isConnected) step(); }, 2800);
      box.className = 'sd-box' + (w ? '' : ' narr');
      if (w) {
        const k = place(w); last = k;
        if (o3 && o3.pose !== undefined) { slots[k].innerHTML = ''; slots[k].appendChild(art(w, '', '', o3.pose)); } // il change d'attitude (null : son dessin habituel)
        if (o3 && o3.nom) noms[w] = o3.nom; who.textContent = noms[w] || nameOf(w); who.className = 'sd-who' + (k ? ' r' : '') + (COPY.test(w) ? ' copie' : '');
        who.style.background = COPY.test(w) ? '' : perso(w).pal.energy;
        slots[k].classList.add('on'); slots[1 - k].classList.remove('on');
      } else { who.textContent = ''; slots.forEach(x => x.classList.remove('on')); }
      full = t; shown = 0; txt.textContent = '';
      UT.Audio.play(opt === 'prout' || o3 && o3.prout ? 'fart' : opt ? 'parry' : 'hover');
      root.classList.remove('choc'); void root.offsetWidth;
      if (opt) root.classList.add('choc');
      write();
    };
    on(skip, ev => { ev.stopPropagation(); UT.Audio.play('back'); end(); });
    root.addEventListener('click', step);
    M().nav = code => { if (code === 'Enter' || code === 'Space' || code === 'KeyJ') step(); };
    M().nav.full = true;
    M().nav.focus = () => { };
    M().back = end;
    step();
  }

  // ---------------- Ouverture d'un chapitre : où on va, et pourquoi ----------------
  function ouverture(s, done) {
    M().clear();
    UT.App.menuBg.mode = 'none';
    const r = el('div', 'screen story-ouv' + (s.nuit ? ' nuit' : '')), bg = el('div', 'so-bg'), box = el('div', 'so-box');
    bg.style.backgroundImage = `url("${UT.STAGES[s.lieu].img.src}")`;
    box.innerHTML = `<span class="so-num">${s.num}</span><h2>${s.titre}</h2><b class="so-lieu">${UT.STAGES[s.lieu].name}</b><p>${s.pourquoi}</p><i class="so-next">▼</i>`;
    r.appendChild(bg); r.appendChild(box); document.getElementById('ui').appendChild(r);
    UT.Audio.play('drum');
    let fini = false; const t0 = performance.now();
    const go = () => { if (fini || performance.now() - t0 < 350) return; fini = true; UT.Audio.play('select'); r.classList.add('sort'); setTimeout(() => { if (r.isConnected) done(); }, 260); };
    r.addEventListener('click', go);
    M().nav = code => { if (code === 'Enter' || code === 'Space' || code === 'KeyJ') go(); };
    M().nav.full = true; M().nav.focus = () => { };
    M().back = map;
  }

  // ---------------- Lancer un combat ----------------
  function play(si, ci) {
    if (ci === 0 && STEPS[si].pourquoi) return ouverture(STEPS[si], () => jouer(si, ci));
    jouer(si, ci);
  }
  function jouer(si, ci) {
    const s = STEPS[si], c = s.combats[ci];
    // couloir + cinématique avant le combat ; s'il est passé, le combat apprend aussi à bouger et à sauter
    const sn = nuitDe(s, c), parle = () => dialogue(sn, c.avant, () => c.joue.length > 1 ? choose(s, c, id => fight(si, ci, id)) : fight(si, ci, c.joue[0], false, c.entree), c.fond);
    if (c.scene) { // une scène, ou plusieurs l'une après l'autre
      const L = [].concat(c.scene), suivante = (i, passee) => i < L.length ? L[i] === 'jeu:bassgo' ? UT.JeuxBassGo.lance({ histoire: true, retour: map, suite: () => suivante(i + 1, false) }) : UT.Scenes.lance(L[i], { retour: map, suite: p => suivante(i + 1, p) }) : c.avant ? parle() : fight(si, ci, c.joue[0], !passee, !passee && c.entree);
      return suivante(0);
    }
    parle();
  }
  const nuitDe = (s, c) => c.nuit ? Object.assign({}, s, { nuit: true }) : s;
  // choix du Toy (combats où l'équipe a plusieurs Toys)
  function choose(s, c, ok) {
    UT.App.menuBg.mode = 'dim';
    const sc = M().screen(c.titre, map, 'story-pick');
    sc.c.appendChild(el('p', 'st-ask', c.but));
    const row = el('div', 'st-picks');
    c.joue.forEach(id => {
      const b = el('button', 'st-pick'); b.dataset.key = 'pk' + id;
      b.appendChild(art(id));
      b.appendChild(el('span', '', UT.CHARS[id].name));
      on(b, () => { UT.Audio.play('select'); ok(id); });
      row.appendChild(b);
    });
    sc.c.appendChild(row);
  }
  // après ces combats, l'histoire est triste : pas de fanfare, et le piano pendant le dialogue
  const TRISTES = ['c7c', 'c9c', 'c9d', 'c10e'];
  // les chefs de chapitre ont leur propre musique de combat (Toyran garde la sienne)
  const CHEFS = ['c1c', 'c2a', 'c2c', 'c2d', 'c2f', 'c3c', 'c4c', 'c5b', 'c5d', 'c6c', 'c7b', 'c7c', 'c8b', 'c9d'];
  let attente = 0;
  // entree : cinématique d'arrivée dans l'arène, juste avant le compte à rebours
  function fight(si, ci, hero, marche, entree) {
    const s = STEPS[si], c = s.combats[ci], add = DIFF.find(x => x[0] === data().diff)[2];
    const lv = n => Math.max(1, Math.min(5, n + add));
    const team = !!c.equipes, players = [M().humanPlayer(hero, UT.Save.skinFor(hero).id, { team: 0 })];
    for (const a of c.allies || (c.allie ? [c.joue.find(id => id !== hero)] : [])) {
      players.push(M().botPlayer(c.nivAllie || 3, { char: a, skin: UT.Save.skinFor(a).id, name: UT.CHARS[a].name, team: 0 }));
    }
    for (const f of c.contre) {
      const p = M().botPlayer(lv(f.niv || 1), {
        char: f.c, skin: f.copie ? 'copie_' + f.c : f.c + '_base', name: f.nom ? f.nom : f.copie ? 'Copie' : UT.CHARS[f.c].name, team: 1, emote: 'facile', ko: 'classique'
      });
      if (f.mannequin) p.kind = 'dummy';
      if (f.vies) p.vies = f.vies;
      players.push(p);
    }
    const cfg = {
      mode: team ? 'teams' : 'ffa', stocks: c.vies || 2, time: 0, stage: c.lieu || s.lieu, kind: 'story', players, night: !!(s.nuit || c.nuit || c.secret), triste: TRISTES.includes(c.id), chef: CHEFS.includes(c.id),
      calme: !!(/^p/.test(c.id) || TRISTES.includes(c.id) || c.tuto || c.bosses || c.girouette || c.clash || c.reflets || c.pluie || c.soldats || c.retenir || c.dispute || c.aubin || c.chariots || c.regles || c.perdu || c.renforts || c.transfo || c.doux || c.secret || c.essai), // ces combats ont déjà leur propre idée
      story: { si, ci, hero, marche, diff: data().diff }, back: map, onStart: g => { begin(g, c); if (c.renforts || c.cle || c.pluie || c.chariots || c.aubin || c.matelas) cfg.dessous = ctx => { if (c.matelas) UT.Scenes.matelas(ctx, c.matelas, g._st.mat); if (c.aubin) UT.Scenes.aubin(ctx, 0, -70, g._st.aub); if (c.renforts) UT.Scenes.potes.dessine(ctx, g._st.pot); if (c.pluie) UT.Scenes.lait.dessine(ctx, g._st.lait); if (c.cle) for (const f of g.fighters.slice(1, c.cle === 2 ? 3 : 2)) UT.Scenes.cleDos(ctx, f, g._st.tour); if (c.chariots) UT.Scenes.chariot.dessine(ctx, g._st.ch); }; if (cfg.entree) UT.Scenes.arrive(cfg.entree, g); }, tick: g => { if (!UT.Scenes.tick(g)) tick(g, c); }, entree
    };
    if (c.soldats) UT.Soldats.charge(c.soldats);
    if (c.secret) { // la fin secrète : Amir, puis le Tyran à cornes
      const moi = ++attente; M().clear(); UT.App.menuBg.mode = 'none';
      UT.FinSecrete.charge().then(() => { if (moi === attente && !UT.App.match) UT.App.startMatch(cfg); });
    } else if (c.lieu) { // arène faite pour l'histoire : on attend ses images
      const moi = ++attente; M().clear(); UT.App.menuBg.mode = 'none';
      Promise.all([UT.Scenes.attend(c.images)].concat(c.contre.filter(f => UT.CHARS[f.c].invite).map(f => UT.Invites.charge(f.c)))).then(() => { if (moi === attente && !UT.App.match) UT.App.startMatch(cfg); });
    } else if (c.contre.some(f => f.c === 'toyran')) { // les images de Toyran arrivent en dernier : on les attend
      const moi = ++attente; M().clear(); UT.App.menuBg.mode = 'none';
      UT.Scenes.toyran(c.transfo ? 'toyran_t' : '').then(() => { if (moi === attente && !UT.App.match) UT.App.startMatch(cfg); });
    } else if (c.contre.some(f => UT.CHARS[f.c].invite)) { // un invité (Doumbé) : ses images arrivent juste avant son combat
      const moi = ++attente; M().clear(); UT.App.menuBg.mode = 'none';
      Promise.all(c.contre.filter(f => UT.CHARS[f.c].invite).map(f => UT.Invites.charge(f.c))).then(() => { if (moi === attente && !UT.App.match) UT.App.startMatch(cfg); });
    } else if (c.tuto === 'bases' || entree) UT.App.startMatch(cfg); // on enchaîne sans l'écran « VS »
    else M().launch(cfg);
  }

  // ---------------- Pendant le combat : consignes ----------------
  // nom de la touche selon ce que le joueur utilise (clavier, manette ou doigts)
  function key(act) {
    const I = UT.Input, m = UT.App.inputMode;
    const T = { attack: 'ATT', special: 'SPÉ', jump: 'SAUT', dodge: 'ESQ', guard: 'GARDE', mouv: 'TOY MOUV' };
    if (UT.App.touchOn && m !== 'pad' && m !== 'kb') return T[act];
    const v = I.getMap(m === 'pad' ? 'pad' : 'kb1')[act], x = Array.isArray(v) ? v[0] : v;
    return x === undefined ? T[act] : m === 'pad' ? I.padLabel(x) : I.keyLabel(x);
  }
  const BASES = [
    [() => UT.App.touchOn ? 'Bouge avec le joystick' : 'Déplace-toi à gauche et à droite', (f, o) => (o.walk = (o.walk || 0) + (Math.abs(f.vx) > 1 && f.grounded ? 1 : 0)) > 40],
    [() => `Saute avec <b>${key('jump')}</b>`, f => !f.grounded && f.vy < -2],
    [() => `Approche-toi et frappe 3 fois avec <b>${key('attack')}</b>`, (f, o) => {
      const d = f.stats.dmgDealt; if (d > (o.d || 0)) { o.d = d; o.n = (o.n || 0) + 1; } return o.n >= 3;
    }],
    [() => `Garde <b>${key('attack')}</b> appuyé, puis lâche : c'est le coup lourd !`, f => f.state === 'attack' && f.move && f.move.id === 'lourd' && f.moveT > f.move.go],
    [() => `Lance une attaque spéciale avec <b>${key('special')}</b>`, f => f.state === 'attack' && f.move && /spec$/.test(f.move.id)],
    [() => `Frappe avec <b>${key('attack')}</b> et, dès que ça touche, appuie sur <b>${key('special')}</b> : c'est l'enchaînement !`, (f, o) => { const n = f.stats.ench || 0; if (o.e === undefined) o.e = n; return n > o.e; }],
    [() => `Protège-toi en gardant <b>${key('guard')}</b> appuyé`, f => f.state === 'guard']
  ];
  function begin(g, c) {
    const i0 = g.cfg.story.marche ? 2 : 0;
    g._st = { i: i0, i0, o: {}, wait: 0 };
    if (c.equipes) { // notre équipe à gauche, les autres à droite
      const sp = g.stage.spawns, n = [0, 0];
      for (const f of g.fighters) {
        const k = f.team ? 1 : 0, s = sp[k + 2 * n[k]++] || [(sp[k][0] + sp[k + 2][0]) / 2, -260];
        f.x = s[0]; f.y = s[1]; f.facing = k ? -1 : 1;
      }
    }
    if (c.jauge) g.fighters[0].mouvG = UT.Mouv.MAX;
    if (c.secret) UT.FinSecrete.debut(g, g._st);
    g._st.lait = []; g._st.ch = []; g._st.pot = []; g._st.aub = 0;
    if (c.regles) g._st.mods = Object.assign({}, g.mods);
    const T = g.fighters[g.fighters.length - 1];
    if (c.perdu || c.doux) T.infinite = true; if (c.boss) T.stocks = c.boss; // un boss a plus de vies que nous
    if (g.fighters[0].charId === 'toyran') g.fighters[0].ch = Object.assign(Object.create(g.fighters[0].ch), { onTick: null }); // son passé : il vient de mettre le masque, il ne se transforme pas encore
    if (c.perdu || c.sansTransfo) T.ch = Object.assign(Object.create(T.ch), { onTick: null }); // il garde sa transformation pour la fin de l'histoire
    if (T.ch.invite && !T.ch.speciaux && T.ctrl) UT.Invites.poings(T);
    if (c.matelas) g._st.mat = g.cfg.entree ? 0 : 1; // déroulé pendant la cinématique ; déjà là si on recommence
    if (c.retenir) { g.fighters[1].infinite = true; g._st.cle = 55; g._st.motT = 330; g._st.dit = '<em>Touche-le pour la ralentir !</em>'; }
    if (c.fragiles) for (const f of g.fighters) if (f.team === 1) f.stocks = 1; // des souvenirs : une seule vie chacun
    if (c.reflets) { g.fighters[1].stocks = 2; for (const f of g.fighters.slice(2)) f.infinite = true; }
  }
  function band(g, html, cls) {
    let b = document.getElementById('story-band');
    if (!b) { b = el('div'); b.id = 'story-band'; document.getElementById('ui').appendChild(b); }
    if (b._h === html) return;
    b._h = html; b.className = cls || ''; b.innerHTML = html;
  }
  const unband = () => { const b = document.getElementById('story-band'); if (b) b.remove(); };
  function tick(g, c) {
    const S = g._st, me = g.fighters[0];
    if (!S) return;
    if (g.ending > 0) return unband();
    if (c.bosses && g.countdown <= 20) dosDane(g, S);
    if (c.girouette && g.countdown <= 20) girouette(g, S);
    if (c.clash && g.countdown <= 20) clash(g, S);
    if (c.reflets && g.countdown <= 20) reflets(g, S);
    if (c.pluie && g.countdown <= 20) pluie(g, S);
    if (c.soldats && g.countdown <= 0) UT.Soldats.vagues(g, S, c.soldats, data().diff);
    if (c.retenir && g.countdown <= 20) return retenir(g, S);
    if (c.dispute && g.countdown <= 20) dispute(g, S);
    if (c.aubin && g.countdown <= 20) equilibre(g, S);
    if (c.chariots && g.countdown <= 20) chariots(g, S);
    if (c.regles && g.countdown <= 20) regles(g, S, c.code);
    if (c.idee && g.countdown <= 0) c.idee(g, S, band, unband);
    if (c.perdu && !c.idee && g.countdown <= 20) (c.matelas ? sommeil : perdu)(g, S, c);
    if (c.renforts && g.countdown <= 20) renforts(g, S);
    if (c.tour && g.countdown <= 20) tourDeCle(g, S);
    if (c.doux && g.countdown <= 20) doux(g, S);
    if (c.transfo && g.countdown <= 0 && !S.tr) { S.tr = 1; const T = g.fighters[g.fighters.length - 1]; T._stocks0 = T.stocks + 1; } // il se transforme tout de suite
    if (c.secret && g.countdown <= 0) UT.FinSecrete.tick(g, S, band, unband);
    if (c.melee && me.out && !g.ending) g.ending = 90; // battu : on n'attend pas la fin du match des autres
    if (c.tuto === 'bases') {
      if (g.countdown > 20) return;
      const B = BASES[S.i];
      if (S.wait > 0) {
        if (--S.wait === 0) {
          S.i++; S.o = { d: me.stats.dmgDealt };
          if (S.i >= BASES.length) { unband(); g.fighters[1].damage = UT.MAX_HP; g.fighters[1].stocks = 1; } // la copie tombe : fin
        }
        return;
      }
      band(g, `<i>${S.i + 1 - S.i0}/${BASES.length - S.i0}</i> ${B[0]()}`);
      if (B[1](me, S.o)) { band(g, '<i>✔</i> Bien joué !', 'ok'); UT.Audio.play('coin'); S.wait = 50; }
    } else if (c.tuto === 'mouv') {
      if (!S.fired) {
        band(g, `Ta jauge est pleine ! Lance ton Toy Mouv avec <b>${key('mouv')}</b>`);
        if (me.move && me.move.id === 'mouv') { S.fired = 1; unband(); }
      }
    } else if (g.countdown > 0) band(g, c.but);
    else if (!S.off && g.frame > 420) { S.off = 1; unband(); }
  }

  // des briques de lait tombent du ciel : une ombre prévient, et ça touche tout le monde
  function pluie(g, S) {
    const n = S.pl = (S.pl || 0) + 1;
    if (n > 120 && n % 95 === 0) {
      const v = g.fighters.filter(f => !f.out && f.respawnT <= 0), f = v[Math.floor(Math.random() * v.length)], m = g.stage.main;
      if (f) S.lait.push({ x: Math.max(m.x + 90, Math.min(m.x + m.w - 90, f.x + (Math.random() - 0.5) * 420)), t: 0 });
    }
    UT.Scenes.lait.tick(g, S.lait);
  }

  // Dadil et Banane se disputent toutes les 13 secondes : pendant 5 secondes, ils ne s'occupent que l'un de l'autre
  const PIQUES = [['dadil', 'T\'AS PRIS MA PLACE, ESPÈCE DE FION !'], ['banane', 'T\'as mis tes DOIGTS dans mon assiette ?!'], ['dadil', 'Goûte, je te dis ! GOÛTE !'], ['banane', 'Mange la bouche FERMÉE !']];
  function dispute(g, S) {
    const [me, d, b] = g.fighters, n = S.dis = (S.dis || 0) + 1, k = n % 780;
    if (me.out || d.out || b.out) {
      if (b.team !== 1) { b.team = 1; unband(); }
      if (g.aliveGroups() <= 1 && !g.ending) { g.ending = 150; g.slow = 70; }
      return;
    }
    if (k === 420) { const p = PIQUES[Math.floor(n / 780) % PIQUES.length]; b.team = 2; S.off = 1; band(g, `<i>${UT.CHARS[p[0]].name}</i> ${p[1]}`); UT.Audio.play('parry'); }
    if (b.team === 2) { if (d.ctrl) d.ctrl.target = b; if (b.ctrl) b.ctrl.target = d; }
    if (k === 0) { b.team = 1; for (const f of [d, b]) if (f.ctrl) f.ctrl.target = null; band(g, '<i>Dadil</i> Attends… c\'est LUI qu\'on doit taper !'); }
    if (k === 110 && n > 780) unband();
  }

  // Aubin garde l'équilibre : toutes les 14 secondes, il sépare les deux et les calme un peu
  function equilibre(g, S) {
    const n = S.eq = (S.eq || 0) + 1, [a, b] = g.fighters, k = n % 840; if (S.aub > 0) S.aub--;
    if (k === 140 && n > 840) unband();
    if (k || a.out || b.out || a.respawnT > 0 || b.respawnT > 0) return;
    S.off = 1; S.aub = 80; band(g, '<i>Aubin</i> Stop. On respire. Tous les deux.', 'ok'); UT.Audio.play('coin');
    const s = a.x < b.x ? -1 : 1;
    for (const [f, d] of [[a, s], [b, -s]]) {
      f.damage = Math.max(0, f.damage - 15); if (f.grabbed || f.grabbedBy) continue;
      f.move = null; f.vx = d * 620; f.vy = -420; f.y -= 2; f.grounded = false; f.setState('air'); g.fx.burst(f.x, f.y - 60, '#cfe2ff', 0.8);
    }
  }

  // des chariots de cantine traversent la rue, une fois d'un côté, une fois de l'autre : on saute, ou on se protège
  function chariots(g, S) {
    const n = S.cn = (S.cn || 0) + 1, k = n % 480, m = g.stage.main, d = Math.floor(n / 480) % 2 ? -1 : 1;
    if (k === 330) { S.off = 1; band(g, `<i>Dadil</i> CHARIOT ! ${d > 0 ? 'Par la gauche ➜' : '⬅ Par la droite'}`); UT.Audio.play('klaxon'); }
    if (k === 420) S.ch.push({ x: d > 0 ? m.x - 140 : m.x + m.w + 140, v: d * 13, vus: [] });
    if (k === 0) unband();
    UT.Scenes.chariot.tick(g, S.ch, m.x - 200, m.x + m.w + 200);
  }

  // Toyran change les règles du monde toutes les 10 secondes, pendant 6 secondes
  const REGLES = [['La gravité baisse. Envolez-vous.', { grav: 0.68 }], ['Tout va plus vite. Suivez, si vous pouvez.', { speed: 1.5 }], ['Chaque coup compte double.', { dmg: 2 }], ['Tout ralentit. Prenez votre temps.', { speed: 0.55 }]];
  function regles(g, S, code) {
    const n = S.reg = (S.reg || 0) + 1, k = n % 600;
    if (k === 240) {
      const R = REGLES[Math.floor(n / 600) % REGLES.length]; g.mods = Object.assign({}, S.mods, R[1]); S.off = 1;
      band(g, `<i>Toyran</i> ${R[0]}`); UT.Audio.play('special'); g.shake(8); g.flash = 5;
    }
    if (code && k === 430) reecrit(g, S);
    if (k === 0) { g.mods = Object.assign({}, S.mods); unband(); if (!code) UT.Audio.play('guard'); }
  }

  // combat perdu d'avance : Toyran se soigne dès qu'on l'a un peu touché, puis il tourne sa clé et tout le monde tombe
  const MOQUE = ['Tu te bats avec des règles que je connais par cœur.', 'Encore. Remonte-toi, petit jouet.', 'C\'est tout ce qu\'il te reste, Créateur ?'];
  function perdu(g, S) {
    const L = g.fighters, me = L[0], T = L[L.length - 1], n = S.per = (S.per || 0) + 1; if (g.ending) return;
    if (T.damage > 62 && !S.fin) {
      T.damage = 0; S.off = 1; S.moq = (S.moq || 0) + 1; S.moqT = 200; band(g, `<i>Toyran</i> ${MOQUE[(S.moq - 1) % MOQUE.length]}`);
      UT.Audio.play('beam'); g.fx.burst(T.x, T.y - 60, '#3fe6d2', 1.4);
    }
    if (S.moqT > 0 && --S.moqT === 0 && !S.fin) unband();
    if (!S.fin && (me.out || n > 2700)) { S.fin = 1; band(g, '<i>Toyran</i> Ça suffit.'); UT.Audio.play('drum'); g.shake(10); }
    else if (S.fin && ++S.fin === 80) { // un tour de clé
      UT.Audio.play('special'); g.flash = 12; g.shake(26); unband();
      for (const f of L) if (f !== T && !f.out) { f.stocks = 1; f.intangible = 0; f.damage = UT.MAX_HP; g.fx.burst(f.x, f.y - 60, '#3fe6d2', 1.2); }
    } else if (S.fin > 200) { for (const f of L) if (f !== T && !f.out) { f.out = true; g.elim.push(f); } g.ending = 60; }
  }

  // combat perdu d'avance contre Doumbé : il laisse frapper le premier, il encaisse tout, puis un seul coup envoie Manoxlababy sur le matelas
  const TRANQUILLE = ['C\'est tout ?', 'Y a personne qui peut me tester, poto.', 'Continue, ça me masse.', 'Frappe plus fort, je m\'endors.'];
  function sommeil(g, S, c) {
    const [me, T] = g.fighters, m = g.stage.main, n = S.per = (S.per || 0) + 1, sol = m.y; if (g.ending) return; const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const dit = (t, d) => { S.off = 1; S.moqT = d || 170; band(g, `<i>Doumbé</i> ${t}`); };
    S.mat = 1; me.infinite = true; if (me.damage >= UT.MAX_HP) me.damage = UT.MAX_HP - 1;
    if (!S.fin) {
      T.locked = n < 330; // il attend, les mains en garde
      if (n === 100) { dit('Vas-y. Frappe le premier.', 220); UT.Audio.play('drum'); }
      if (n === 330) { dit('Bon. À moi.', 110); UT.Audio.play('go'); }
      if (T.damage > 55) { T.damage = 0; S.moq = (S.moq || 0) + 1; dit(TRANQUILLE[(S.moq - 1) % TRANQUILLE.length]); UT.Audio.play('guard'); g.fx.burst(T.x, T.y - 60, '#ffb52e', 1.1); }
      if (S.moqT > 0 && --S.moqT === 0) unband();
      // l'heure de dormir : au bout de 25 secondes, ou quand Manoxlababy n'en peut plus ; on attend qu'il soit debout, sans Toy Mouv en cours
      if ((n > 1500 || me.damage > UT.MAX_HP * 0.78) && n > 420 && !(g.cutT > 0) && !(me.respawnT > 0) && me.grounded && T.grounded && !me.grabbed && !me.grabbedBy && !(me.move && /^(mouv|duo)$/.test(me.move.id)) && !g.projs.length) {
        S.fin = 1; dit('K.O. premier round.', 9999); UT.Audio.play('drum'); g.shake(6); S.x0 = T.x;
      }
      return;
    }
    // la suite est jouée toute seule : personne ne bouge
    const k = S.fin++; for (const f of [me, T]) { f.locked = true; f.move = null; f.vx = 0; f.hitstop = f.hitstun = f.slowT = f.dizzyT = 0; f.trail = 0; }
    const pose = (f, a, i, y) => { f.y = sol + (y || 0); f.vy = 0; f.grounded = !y; if (f.state !== 'idle') f.setState('idle'); f.poseForce = [a, i]; };
    // gros plan sur le coup, puis on recule pour les voir tous les deux
    if (k === 1) g.updateCamera = function () {
      const v = g.stage.view, q = S.fin, L = q < 50 ? 1300 : q < 128 ? 820 : Math.max(900, Math.abs(me.x - T.x) + 460), z = Math.max(g.W / L, g.H / (v.b - v.t)), w = g.W / 2 / z, h = g.H / 2 / z, e = 1 - Math.pow(0.9, g.camStep || 1);
      g.cam.z += (z - g.cam.z) * e; g.cam.x += (clamp((me.x + T.x) / 2, v.l + w, v.r - w) - g.cam.x) * e; g.cam.y += (clamp(clamp(me.y - 40, sol - 170, sol - 100), v.t + h, v.b - h) - g.cam.y) * e;
      const w2 = g.W / 2 / g.cam.z, h2 = g.H / 2 / g.cam.z; g.cam.x = clamp(g.cam.x, v.l + w2, v.r - w2); g.cam.y = clamp(g.cam.y, v.t + h2, v.b - h2);
    };
    if (k < 100) {
      if (k === 1) S.sens = me.x > c.matelas ? -1 : 1; // on l'envoie du côté du matelas
      const but = Math.max(m.x + 60, Math.min(m.x + m.w - 60, me.x - 92 * S.sens)); me.facing = -S.sens;
      pose(me, 'idle', 0);
      if (k < 50) { T.facing = T.x > me.x ? -1 : 1; me.facing = T.x > me.x ? 1 : -1; pose(T, 'idle', 0); S.x0 = T.x; }
      else if (k < 66) { const u = (k - 49) / 16; T.x = S.x0 + (but - S.x0) * u; T.facing = S.sens; pose(T, 'dash', 0); if (k === 50) UT.Audio.play('jump'); }
      else pose(T, k < 90 ? 'crouch' : 'heavy', k < 90 ? 0 : 2);
      if (k === 88) UT.Audio.play('beam');
    }
    if (k === 94 && UT.App.match === g) UT.App.showTouch(false); // plus rien à jouer : les boutons du téléphone ne cachent pas la scène
    if (k === 94) { // le coup
      UT.Audio.play('ko'); UT.Audio.play('hit', 1); g.flash = 10; g.shake(28); g.fx.spark(me.x - 20, me.y - 90, '#ffd23f', 1.6); g.fx.burst(me.x, me.y - 70, '#ffb52e', 1.8); g.fx.text('BONNE NUIT !', me.x, me.y - 210, '#ffd23f', 58);
      me.damage = UT.MAX_HP - 1; S.mx = me.x; unband();
    }
    if (k > 94) {
      const u = Math.min(1, (k - 94) / 46), X = c.matelas; me.facing = -S.sens; me.x = S.mx + (X - S.mx) * u;
      if (u < 1) pose(me, 'ko', u < 0.2 ? 1 : 2, -Math.sin(u * Math.PI) * 260 - 1); else { me.facing = -1; pose(me, 'ko', 5, -12); } // la tête du côté de l'oreiller
      pose(T, k < 150 ? 'heavy' : 'bras', k < 150 ? 2 : 0);
      if (k === 140) { UT.Audio.play('land'); g.shake(9); g.fx.dust(X, sol, 0, 1.6); }
      if (k === 175) { S.off = 1; band(g, '<i>Doumbé</i> Alors ? Je vous avais dit quoi ?'); UT.Audio.play('coin'); }
      if (k > 165 && k % 34 === 0) g.fx.text('Z', X + 70 + (k % 68 ? 14 : 0), sol - 70, '#ffffff', 30 + (k % 68 ? 10 : 0));
    }
    if (k === 350) { unband(); T.stocks = 9; me.stocks = 1; g.ending = 2; } // le classement : Doumbé d'abord
  }

  // ---------------- La finale ----------------
  // les potes arrivent : après dix secondes tout seul, chacun traverse l'arène en fonçant dans les copies
  const POTES = [
    ['nasta', 'LA PERF ! Tu croyais partir sans nous ?'], ['tyzus', 'J\'ai dormi dix minutes. Je suis en pleine forme !'], ['yac6', 'OH LE TOB ! On laisse personne, mon gars !'],
    ['banane', 'OH LE TOY ! Trois copies pour toi tout seul ?'], ['tkn', 'OBJECTION ! Il n\'est PAS tout seul !'], ['mtn', 'Ok, mais est-ce que vous avez BELLINGHAM BOOST ?!'],
    ['dadil', 'POUSSEZ-VOUS, BANDE DE FIONS ! J\'ARRIIIIVE !'], ['branlyx', 'AH, T\'ES LÀ ! Vas-y, FONCE, FUCKING PARROT !'], ['yohan', 'JE SUIS À L\'HEURE ! ET JE VAIS VOUS FIMBU !'],
    ['ngako', 'Doucement avec la veste !'], ['toumi', 'LÀ, je suis HYPÉ ! Et c\'est le vrai Toumi, hein ! Y en a qu\'un !'], ['bena', 'Rappel : on laisse pas un frère tout seul !']
  ];
  function renforts(g, S) {
    const L = g.fighters, me = L[0], m = g.stage.main, n = S.ren = (S.ren || 0) + 1, t = n - 600, i = Math.floor(t / 165), k = t % 165;
    if (n === 1) for (const f of L) f.infinite = true; // personne ne tombe avant que toute l'équipe soit là
    if (n === 380) { S.off = 1; band(g, '<i>Copie</i> PERSONNE. NE VIENDRA.'); UT.Audio.play('guard'); }
    if (t === -60) { unband(); UT.Audio.play('drum'); g.shake(6); }
    if (t >= 0 && k === 0 && POTES[i]) {
      const d = i % 2 ? -1 : 1, p = POTES[i];
      S.pot.push({ id: p[0], x: d > 0 ? m.x - 330 : m.x + m.w + (p[0] === 'branlyx' ? 640 : 330), d, vus: [], pas: 0 });
      band(g, `<i>${UT.CHARS[p[0]].name}</i> ${p[1]}`, 'ok'); UT.Audio.play(p[0] === 'branlyx' ? 'roar' : 'parry'); me.damage = Math.max(0, me.damage - 8);
    }
    if (t === 165 * POTES.length) {
      band(g, 'Toute l\'équipe est là. Finis-les !', 'ok'); UT.Audio.play('go'); g.flash = 6;
      for (const f of L) { f.infinite = false; if (f !== me) { f.stocks = 1; f.damage = Math.max(f.damage, UT.MAX_HP * 0.45); } }
      me.mouvG = UT.Mouv.MAX; me.damage = Math.min(me.damage, UT.MAX_HP * 0.25);
    }
    if (t === 165 * POTES.length + 170) unband();
    UT.Scenes.potes.tick(g, S.pot, m.x - 420, m.x + m.w + 420);
  }

  // Toyran tourne la clé géante toutes les 15 secondes : ceux qui ont les pieds au sol sont touchés et ralentis
  function tourDeCle(g, S) {
    const L = g.fighters, T = L[L.length - 1]; if (T.out || T.respawnT > 0) { if (S.tc % 900 > 700) { S.tc = 1; unband(); } return; }
    const n = S.tc = (S.tc || 0) + 1, k = n % 900;
    if (k === 780) { S.off = 1; band(g, '<i>Toyran</i> Un tour de clé… <b>SAUTE !</b>'); UT.Audio.play('drum'); g.shake(4); }
    if (k === 820 || k === 860) { UT.Audio.play('drum', 1); g.shake(k === 820 ? 7 : 11); }
    if (k || !n) return;
    unband(); UT.Audio.play('special'); g.flash = 8; g.shake(20); g.fx.ring(T.x, T.y - 60, '#ffd23f', 160);
    for (const f of L) {
      if (f === T || f.out || f.respawnT > 0) continue; g.fx.shock(f.x, 0, '#ffd23f');
      if (!f.grounded || ['dodge', 'airdodge', 'guard'].includes(f.state)) continue;
      f.damage = Math.min(UT.MAX_HP - 1, f.damage + 12); f.slowT = 170; g.fx.spark(f.x, f.y - 60, '#ffd23f', 0.8); UT.Audio.play('hit', 0.6);
    }
  }

  // Elsaho corrige la ligne que Toyran vient de changer : la règle s'arrête, et l'équipe reprend des forces
  const CORRIGE = ['Cette ligne-là, c\'est moi qui l\'ai écrite.', 'Corrigé.', 'Annuler. Enregistrer.', 'T\'as oublié une virgule.'];
  function reecrit(g, S) {
    g.mods = Object.assign({}, S.mods); band(g, `<i>Elsaho</i> ${CORRIGE[Math.floor(S.reg / 600) % CORRIGE.length]}`, 'ok'); UT.Audio.play('coin');
    for (const f of g.fighters) if (f.team === 0 && !f.out && f.respawnT <= 0) { f.damage = Math.max(0, f.damage - 18); f.mouvG = Math.min(UT.Mouv.MAX, (f.mouvG || 0) + UT.Mouv.MAX * 0.2); g.fx.burst(f.x, f.y - 60, '#8fe8ff', 0.9); }
  }

  // le dernier un contre un : ils se parlent en se battant, et ça s'arrête sans K.O.
  const PARLE = [
    [16, 'toyran', 'Pourquoi tu n\'as pas répondu ?'], [16, 'elsaho', 'J\'ai pas su quoi dire. Alors j\'ai rien dit.'],
    [58, 'toyran', 'J\'aurais accepté N\'IMPORTE QUELLE réponse !'], [58, 'elsaho', 'Je sais. C\'est ça que je regrette.'],
    [100, 'toyran', 'Et si je pose la clé… il me reste quoi ?'], [100, 'elsaho', 'Nous.']
  ];
  function doux(g, S) {
    const [me, T] = g.fighters; if (g.ending) return;
    S.par = S.par || 0; if (S.parT > 0) S.parT--; const p = PARLE[S.par];
    if (!S.parT && p && T.damage >= p[0]) { S.off = 1; S.par++; S.parT = 170; band(g, `<i>${UT.CHARS[p[1]].name}</i> ${p[2]}`, p[1] === 'elsaho' ? 'ok' : ''); UT.Audio.play('hover'); }
    else if (S.off && S.parT === 1) unband();
    if (me.out || (T.damage < UT.MAX_HP * 0.93 && !(T.respawnT > 0))) return;
    T.infinite = false; T.stocks = 0; T.out = true; g.elim.push(T); unband(); UT.Audio.play('coin');
    if (!(T.respawnT > 0)) g.fx.burst(T.x, T.y - 60, '#ffd23f', 1.8); g.flash = 8; g.ending = 150; g.slow = 70;
  }

  // Nasta remonte sa propre clé. On le retient en le touchant, et ses amis lui parlent. À 100, il redevient une figurine
  const MOTS = [
    [42, 'tyzus', 'Quand j\'arrivais pas à dormir, tu m\'appelais. C\'était DEHKA, Nasta !'],
    [28, 'yohan', 'Je suis toujours en retard, et y a que toi qui m\'attends !'],
    [14, 'elsaho', 'On s\'en fout que tu sois bizarre ! On veut juste que tu restes !']
  ];
  function retenir(g, S) {
    const [me, n] = g.fighters, D = me.stats.dmgDealt;
    n.damage = Math.min(n.damage, 70);
    const v = { calme: 0.7, normal: 1, tyran: 1.25 }[data().diff] || 1;
    S.cle = Math.max(0, Math.min(100, S.cle + 0.02 * v - Math.max(0, D - (S.dd || 0)) * 0.72)); S.dd = D;
    S.tour = ((S.tour || 0) + S.cle * 0.00045) % 1; // plus la jauge monte, plus la clé tourne vite
    S.mot = S.mot || 0; if (S.motT > 0) S.motT--;
    const m = MOTS[S.mot]; if (m && S.cle < m[0]) { S.mot++; S.motT = 300; S.dit = `<em><b>${UT.CHARS[m[1]].name}</b> ${m[2]}</em>`; UT.Audio.play('hover'); }
    band(g, `<i>Sa clé</i><u class="${S.cle > 78 ? 'vite' : ''}"><s style="width:${Math.round(S.cle)}%"></s></u>${S.motT > 0 ? S.dit : ''}`, 'jauge');
    if (S.cle > 0 && S.cle < 100) return;
    const p = S.cle > 0 ? me : n; // jauge vide : il lâche la clé ; jauge pleine : perdu, on recommence
    p.infinite = false; p.stocks = 0; p.out = true; g.elim.push(p); if (p === n) { g.fx.burst(n.x, n.y - 60, '#ffd23f', 1.6); n.damage = 0; }
    UT.Audio.play(p === n ? 'coin' : 'ko'); unband(); g.ending = 150; g.slow = 70;
  }

  // trois Toumi : le vrai (il a la clé) et deux reflets, qui échangent leurs places toutes les 12 secondes
  function reflets(g, S) {
    const T = g.fighters.slice(1), vrai = T[0], n = S.ref = (S.ref || 0) + 1;
    if (vrai.out) { // le vrai est battu : les reflets se brisent
      for (const f of T) if (!f.out) { f.out = true; g.elim.unshift(f); if (f.respawnT <= 0) g.fx.burst(f.x, f.y - 60, '#e8f6ff', 1.4); }
      UT.Audio.play('ko'); if (!g.ending) { g.ending = 150; g.slow = 70; }
      return;
    }
    if (n % 720 === 150 && n > 720) unband();
    if (n % 720) return;
    const L = T.filter(f => f.respawnT <= 0 && !f.grabbed && !f.grabbedBy && f.y < 60); if (L.length < 2) return;
    const P = L.map(f => [f.x, f.y]), d = 1 + Math.floor(Math.random() * (L.length - 1));
    L.forEach((f, i) => { const p = P[(i + d) % P.length]; g.fx.burst(f.x, f.y - 60, '#e8f6ff', 1.1); f.x = p[0]; f.y = p[1]; f.vx = f.vy = 0; });
    S.off = 1; band(g, '<i>Toumi</i> Perdu ! Il est où, le vrai ?'); UT.Audio.play('parry');
  }

  // Bena, Branlyx et Ngako se clashent pendant qu'ils se tapent dessus : une pique toutes les 7 secondes
  const CLASHS = [['bena', 'Même là, tu cours tout droit !'], ['ngako', 'Touche pas au BONNET !'], ['branlyx', 'Regardez-le, il est tout ROUGE !'], ['bena', 'Trois jours, le même ensemble ! TROIS JOURS !'],
    ['ngako', 'Et toi, ton survêt, il a quel âge ?'], ['bena', 'Arrête de rigoler et bats-toi, frère !'], ['branlyx', 'T\'es jaloux, fucking dog !'], ['bena', '40 degrés, gros chameau !']];
  function clash(g, S) {
    const n = S.cl = (S.cl || 0) + 1, k = n % 420;
    if (k === 150) { const p = CLASHS[Math.floor(n / 420) % CLASHS.length]; S.off = 1; band(g, `<i>${UT.CHARS[p[0]].name}</i> ${p[1]}`); UT.Audio.play('hover'); }
    if (k === 370) unband();
  }

  // un adversaire qui lutte contre sa clé : il change de camp toutes les 11 secondes (Bena)
  function girouette(g, S) {
    const [me, b, copie] = g.fighters, n = S.gir = (S.gir || 0) + 1;
    if (b.out) return;
    const camp = me.out ? 1 : copie.out || n % 660 ? b.team : 1 - b.team;
    if (n % 660 === 170 && n > 660) unband();
    if (camp === b.team) return;
    b.team = camp; b.pcolor = UT.TEAMCOLORS[camp]; S.off = 1;
    for (const f of g.fighters) if (f.ctrl && f.ctrl.target) f.ctrl.target = null;
    band(g, camp ? '<i>Bena</i> La clé reprend le dessus ! RECULE !' : '<i>Bena</i> C\'est bon, je la tiens ! Vas-y, on le tape !', camp ? '' : 'ok');
    UT.Audio.play(camp ? 'parry' : 'coin'); if (b.respawnT <= 0) g.fx.burst(b.x, b.y - 60, b.pcolor, 1.2);
    if (!g.ending && g.aliveGroups() <= 1) { g.ending = 150; g.slow = 70; }
  }

  // la Picasso passe sur un dos d'âne : ceux qui sont posés sur le toit décollent (il suffit de sauter juste avant)
  function dosDane(g, S) {
    const n = S.route = (S.route || 0) + 1, t = n % 840;
    if (t === 740) { S.off = 1; band(g, '<i>Nadir</i> DOS D\'ÂNE !'); UT.Audio.play('klaxon'); }
    if (t || !n) return;
    unband(); g.stage.bond = 24; g.shake(18); UT.Audio.play('land'); UT.Audio.play('ko');
    for (const f of g.fighters) {
      if (f.out || f.respawnT > 0 || !f.grounded || f.grabbedBy) continue;
      f.vy = -760; f.y -= 2; f.grounded = false; g.fx.dust(f.x, f.y, 0, 1.3);
      if (['idle', 'run', 'crouch', 'land', 'guard', 'taunt', 'dodge'].includes(f.state)) f.setState('air');
    }
  }

  // ---------------- Fin du combat ----------------
  // or de l'histoire : seulement la première fois
  function reward(won, cfg) {
    const s = STEPS[cfg.story.si], c = s.combats[cfg.story.ci], st = data();
    if (c.essai) return { gold: 0, coins: 0, xp: 0 }; // DLC à l'essai : rien n'est écrit dans la sauvegarde
    if (c.perdu) won = true; // perdu d'avance : l'histoire continue
    const r = { gold: 0, coins: 0, xp: won ? 50 : 15 };
    if (!won) return r;
    cfg.story.last = null;
    if (c.secret) { // une seule fois : de l'or, un peu de monnaie violette, et l'étoile sur la carte
      if (!st.secret) { st.secret = true; r.gold = 300; r.coins = 15; }
      return r;
    }
    if (s.debloque && cfg.story.diff === 'tyran') { st.tyran = st.tyran || []; if (!st.tyran.includes(c.id)) st.tyran.push(c.id); } // la Finale entière en Tyran ouvre la fin secrète
    if (!st.done.includes(c.id)) { st.done.push(c.id); r.gold += GOLD_FIGHT; }
    if (!st.steps.includes(s.id) && s.combats.every(fightDone)) {
      st.steps.push(s.id); r.gold += GOLD_STEP; r.coins += COINS_STEP + (s.bonus || 0);
      if (s.debloque) UT.Toyran.unlock(); // Toyran rejoint les Toys, et son repaire les arènes
      for (const t of liste(s.tenue)) if (!D().owned.skins.includes(t)) D().owned.skins.push(t);
      cfg.story.fini = true;
    }
    return r;
  }
  function after(res, cfg, won, r) {
    unband();
    const { si, ci } = cfg.story, s = STEPS[si], c = s.combats[ci];
    if (!won && !c.perdu) return lost(cfg, c);
    const fini = cfg.story.fini; cfg.story.fini = false;
    if (cfg.triste) UT.Audio.music('emotion');
    const secret = s.debloque && UT.FinSecrete.ouverte(data());
    dialogue(nuitDe(s, c), c.cachee && cfg.story.diff === 'tyran' && !secret ? c.apres.concat(c.cachee) : c.apres, () => {
      if (c.secret) return gagneSecret(r);
      if (c.essai) return c.suite ? c.pont ? c.pont({ suite: () => play(si, c.suite), retour: map }) : play(si, c.suite) : UT.CarteDLC && UT.CarteDLC.actif ? UT.CarteDLC.gagne() : (UT.Audio.music('menu'), map());
      if (s.debloque && ci === s.combats.length - 1) return generique(() => fini ? finished(si, r) : secret && !data().secret ? play(si, 'secret') : (UT.Audio.music('menu'), map())); // la toute fin
      if (fini) return finished(si, r);
      if (r.gold) M().toast(`${c.perdu ? 'Tu as tenu bon.' : 'Combat gagné !'} <b>+${r.gold} or</b>`);
      if (ci + 1 < s.combats.length) play(si, ci + 1); else map();
    }, c.fond);
  }
  // ---------------- Le générique de fin, comme au cinéma ----------------
  // chaque nom monte lentement ; il apparaît et disparaît en même temps que son Toy, en transparence, et le décor change. [Toy, décor], dans l'ordre où ils rejoignent la bande
  const GENERIQUE = [['elsaho', '1b'], ['tyzus', '1a'], ['yac6', '2a'], ['yohan', '2b'], ['tkn', '3b'], ['mtn', '4b'], ['ngako', '5f'], ['bena', '5b'], ['branlyx', '5a'], ['toumi', '6b'], ['nasta', '7b'], ['dadil', '8a'], ['banane', '8b'], ['toyran', '10b']];
  function generique(fin) {
    M().clear(); UT.App.menuBg.mode = 'none'; UT.Audio.music('menu-2');
    const root = el('div', 'screen story-gen'), fonds = el('div', 'sg-fonds'), ombres = el('div', 'sg-ombres'), noms = el('div', 'sg-noms'), skip = el('button', 'btn ghost sd-skip', 'Passer'), N = GENERIQUE.length;
    skip.dataset.nolaunch = '1'; [fonds, ombres, noms, skip].forEach(x => root.appendChild(x)); document.getElementById('ui').appendChild(root);
    const DUREE = 3800, FONDU = 0.2; // temps de chaque Toy, et part de ce temps pour apparaître (autant pour disparaître)
    let pos = 0, cur = -1, ombre = null, avant = performance.now(), vite = 0, appui = false, over = false, bilan = 0;
    const url = n => `assets/histoire/${n}.webp`, titre = t => UT.Lettres.titre(el('h2', '', t));
    const fondu = (boite, x) => { for (const v of [...boite.children]) if (!v.classList.contains('part')) { v.classList.add('part'); setTimeout(() => v.remove(), 1200); } boite.appendChild(x); }; // le nouveau décor arrive par-dessus l'ancien
    const decor = n => { const im = new Image(), f = el('div', 'sg-bg'); im.onload = () => { if (over || !root.isConnected || f.vieux) return; f.style.backgroundImage = `url("${im.src}")`; fondu(fonds, f); }; im.src = url(n); return f; };
    let dernier = null; const change = n => { if (dernier) dernier.vieux = true; dernier = decor(n); };
    const lignes = [titre('Ultimate Toy')].concat(GENERIQUE.map(x => titre(UT.CHARS[x[0]].name))).map((h, k) => { const l = el('div', 'sg-nom' + (k ? '' : ' un')); l.style.opacity = 0; l.appendChild(h); noms.appendChild(l); return l; });
    const end = () => { if (over) return; over = true; fin(); };
    const merci = () => {
      if (bilan) return; bilan = performance.now(); skip.remove(); noms.remove(); root.classList.add('fini'); change('vieux-port'); ombres.remove();
      const p = el('div', 'sg-fin'), t = el('div', 'sg-merci'), g = el('div', 'sg-tous');
      t.appendChild(titre('Merci d\'avoir joué !')); t.appendChild(el('p', '', 'Développé par <b>Elsaho</b>')); p.appendChild(t);
      // deux rangs en quinconce : personne n'est caché derrière un autre
      [['ngako', 'bena', 'toumi', 'nasta', 'branlyx', 'dadil', 'banane'], ['yohan', 'yac6', 'tyzus', 'elsaho', 'toyran', 'tkn', 'mtn']].forEach((L, n) => {
        const r = el('div', 'sg-rang'); L.forEach((id, k) => { const a = art(id); a.style.setProperty('--x', (k + 0.5 + n * 0.5) / 7.5 * 100 + '%'); a.style.setProperty('--t', { toumi: 0.9, toyran: 0.92 }[id] || 1); r.appendChild(a); }); g.appendChild(r);
      }); p.appendChild(g);
      const b = el('button', 'btn huge sg-ok', 'Continuer'); b.dataset.launch = '1'; on(b, ev => { ev.stopPropagation(); UT.Audio.play('select'); end(); }); p.appendChild(b); root.appendChild(p); // cette image reste : le joueur continue quand il veut
    };
    const image = t => {
      if (over || bilan || !root.isConnected) return; requestAnimationFrame(image);
      const dt = Math.min(60, t - avant); avant = t; pos += Math.max(0, dt) / DUREE * (appui || t < vite ? 3 : 1);
      const k = Math.floor(pos); if (k > N) return merci();
      if (k !== cur) { // au suivant (le premier passage montre le titre du jeu)
        if (lignes[cur]) lignes[cur].style.opacity = 0; cur = k; ombres.textContent = ''; ombre = null;
        if (k) { ombre = el('div', 'sg-ombre' + (k % 2 ? '' : ' droite')); ombre.appendChild(art(GENERIQUE[k - 1][0])); ombre.style.opacity = 0; ombres.appendChild(ombre); change(GENERIQUE[k - 1][1]); if (k < N) new Image().src = url(GENERIQUE[k][1]); }
      }
      // le nom et le Toy partagent la même transparence
      const f = pos - k, v = Math.max(0, Math.min(1, f / FONDU, (1 - f) / FONDU)), o = v * v * (3 - 2 * v), H = noms.clientHeight;
      lignes[k].style.opacity = o.toFixed(3); lignes[k].style.transform = `translateY(${(H * (0.62 - 0.24 * f)).toFixed(1)}px) translateY(-50%)`;
      if (ombre) { ombre.style.opacity = o.toFixed(3); ombre.style.transform = `translateX(${((k % 2 ? 1 : -1) * (f - 0.5) * 3).toFixed(2)}%)`; }
    };
    on(skip, ev => { ev.stopPropagation(); UT.Audio.play('back'); merci(); }); // on garde quand même le merci
    root.addEventListener('pointerdown', () => { appui = true; }); for (const e of ['pointerup', 'pointercancel', 'pointerleave']) root.addEventListener(e, () => { appui = false; }); // rester appuyé : ça défile plus vite
    M().nav = code => { if (code !== 'Enter' && code !== 'Space' && code !== 'KeyJ') return; if (!bilan) vite = performance.now() + 700; else if (performance.now() - bilan > 1200) end(); }; M().nav.full = true; M().nav.focus = () => { };
    M().back = () => { if (bilan) end(); else merci(); };
    new Image().src = url(GENERIQUE[0][1]); requestAnimationFrame(image);
  }
  function card(cls, kick, title) {
    M().clear(); UT.App.menuBg.mode = 'dim';
    const root = el('div', 'screen story-end ' + cls), box = el('div', 'se-box');
    box.appendChild(el('div', 'st-kick', kick));
    box.appendChild(el('h2', '', title));
    root.appendChild(box);
    document.getElementById('ui').appendChild(root);
    M().back = map;
    return { root, box };
  }
  function buttons(box, list) {
    const f = el('div', 'st-foot');
    list.forEach(([t, cls, fn]) => { const b = el('button', 'btn ' + cls, t); if (/huge/.test(cls)) b.dataset.launch = '1'; on(b, () => { UT.Audio.play('select'); fn(); }); f.appendChild(b); });
    box.appendChild(f);
  }
  function lost(cfg, c) {
    const { root, box } = card('perdu', c.titre, 'Raté… mais pas fini !');
    root.insertBefore(art(cfg.story.hero), box);
    box.appendChild(el('p', '', c.but + ' Si c\'est trop dur, tu peux baisser la difficulté sur la carte.'));
    buttons(box, [['Carte', 'ghost', map], ['Réessayer', 'huge', () => fight(cfg.story.si, cfg.story.ci, cfg.story.hero, cfg.story.marche)]]);
  }
  function gagneSecret(r) {
    UT.Audio.play('victory'); UT.Audio.music('menu');
    const { root, box } = card('gagne', 'Fin secrète', 'Le Zoo est de retour'), groupe = el('div', 'se-toys');
    groupe.appendChild(art('elsaho')); groupe.appendChild(art('toyran', '', '', 'amir-rire')); root.insertBefore(groupe, box);
    box.appendChild(el('p', 'se-join', 'Tu as vu la vraie fin de l\'histoire.'));
    box.appendChild(el('p', '', r.gold ? 'Une <b>étoile</b> brille maintenant sur Notre-Dame de la Garde. Presque personne ne l\'a.' : 'Le masque est encore cassé. Pour l\'instant.'));
    if (r.gold) box.appendChild(el('div', 'se-gain', `<div class="cur"><span class="ico-gold"></span>+${r.gold}</div><div class="cur"><span class="ico-coin"></span>+${r.coins}</div>`));
    buttons(box, [['Carte', 'huge', map]]);
  }
  const enListe = t => t.length > 1 ? t.slice(0, -1).join(', ') + ' et ' + t[t.length - 1] : t.join('');
  function finished(si, r) {
    const s = STEPS[si], nx = STEPS[si + 1];
    UT.Audio.play('victory'); UT.Audio.music('menu');
    const { root, box } = card('gagne', s.debloque ? 'Fin de l\'histoire' : s.num + ' terminé', s.titre);
    const amis = liste(s.libere), noms = enListe(amis.map(id => `<b>${UT.CHARS[id].name}</b>`)), groupe = el('div', 'se-toys');
    const T = liste(s.tenue).map(t => UT.Catalog.skins.find(x => x.id === t)).filter(Boolean);
    (s.debloque ? ['elsaho'].concat(amis) : amis.length ? amis : ['elsaho']).forEach(id => groupe.appendChild(art(id, '', (T.find(k => k.char === id) || {}).id)));
    root.insertBefore(groupe, box);
    if (amis.length) box.appendChild(el('p', 'se-join', `${noms} ${amis.length > 1 ? 'rejoignent' : 'rejoint'} l'équipe&nbsp;!`));
    if (s.debloque) box.appendChild(el('p', '', 'Tu peux maintenant le jouer. Son arène, <b>Notre-Dame de la Garde</b>, rejoint la liste des arènes.'));
    const sk = T;
    if (sk.length > 1) box.appendChild(el('p', '', `Tenues exclusives reçues : ${enListe(sk.map(k => `<b>${k.name}</b>`))}. Elles sont à toi, mais pas encore jouables : elles arrivent bientôt.`));
    else if (sk.length) box.appendChild(el('p', '', `Tenue exclusive reçue : <b>${sk[0].name}</b>. Elle est à toi, mais pas encore jouable : elle arrive bientôt.`));
    box.appendChild(el('div', 'se-gain', `<div class="cur"><span class="ico-gold"></span>+${r.gold}</div>` + (r.coins ? `<div class="cur"><span class="ico-coin"></span>+${r.coins}</div>` : '')));
    const more = nx && !nx.bientot;
    if (nx) box.appendChild(el('div', 'se-suite', `<b>Ensuite : ${UT.STAGES[nx.lieu].name}${more ? '' : ' (bientôt)'}</b><p>${nx.pourquoi}</p>`));
    const cache = s.debloque && UT.FinSecrete.ouverte(data()) && !data().secret; if (cache) box.appendChild(el('p', 'se-join', 'Clic. … Tu as entendu ?')); // la fin secrète vient de s'ouvrir
    buttons(box, cache ? [['Carte', 'ghost', map], ['Écouter', 'huge', () => play(si, 'secret')]] : more ? [['Carte', 'ghost', map], ['Chapitre suivant', 'huge', () => { sel = si + 1; play(si + 1, 0); }]] : [['Carte', 'huge', map]]);
  }

  UT.Story = {
    map, reward, after, generique, unband, band, touche: key, data, dialogue, play, fight, combat: g => STEPS[g.cfg.story.si].combats[g.cfg.story.ci],
    // a-t-on déjà croisé Toyran en face ? (il descend de sa colline au combat c9c)
    vuToyran() { const d = data(); return d.done.some(id => ['c9c', 'c9d', 'c9e', 'c10c', 'c10d', 'c10m', 'c10e'].includes(id)) || d.steps.includes('ch9') || UT.Save.owns('legends', 'toyran'); },
    progress() { const n = STEPS.filter(s => !s.bientot); return { done: n.filter(stepDone).length, total: STEPS.length }; }
  };
})();
