// ============================================================
//  ULTIMATE TOY - DLC « Les Origines Ancestrales », chapitre 7 : le tronc (à l'essai, seulement sur l'ordinateur de développement)
//  Yac6, Hac3ne et Monsieur Choupachup remontent l'Huveaune debout sur un tronc.
//  saut : passer sur les ponts, les rochers et les caddies ; bas : se baisser sous les branches ; droite : ramer contre le courant ; spécial : le pet turbo
//  Un choc fait reculer le tronc : s'il sort de l'écran, on repart du dernier tiers. UT.Tronc.lance({ suite, retour })
// ============================================================
(function () {
  'use strict';
  if (!UT.CHARS.senju || !UT.CHARS.hac3ne || !UT.PNJ.choupachup) return;
  const O = UT.MiniJeux.outils, { mot, jauge, dis, temps, bulle, haut, touches, toy, tour, diff, pioche, alea } = O, TAU = Math.PI * 2, INK = '#120d1a', pret = n => UT.Scenes.pret(n), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const SOL = 105, LONG = 27000, X0 = -250, PERDU = -730, RAPIDES = [[7200, 10200], [17800, 21600]]; // SOL : là où on pose les pieds ; X0 : la place du tronc
  const YAC = 95, HAC = -55, CHOU = -195; // leur place sur le tronc
  const PONT = 460, CASSE = 225, TROU = 190; // largeurs : le pont, chaque moitié du pont cassé, son trou
  UT.PNJ.choupachup.cadre = UT.PNJ.choupachup.cadre || [30, 4, 160];
  let R = null, record = 0;

  const PX = p => p - R.d + X0; // une place sur la rivière -> l'écran
  const rapide = d => RAPIDES.some(([a, b]) => d > a && d < b);

  // ---------------- La rivière : l'image du créateur, une fois à l'endroit, une fois en miroir : elle défile sans coupure ----------------
  const L = 1600, E = L / 1248;
  function riviere(ctx) {
    const i = pret('dlc-riviere'); if (!i || !R) return; const h = 832 * E, y = 280 - h, n0 = Math.floor(R.d / L);
    for (let n = n0; n < n0 + 2; n++) { const x = -800 + n * L - R.d; ctx.save(); if (n % 2) { ctx.translate(x + L, 0); ctx.scale(-1, 1); } else ctx.translate(x, 0); ctx.drawImage(i, -1, y, L + 2, h); ctx.restore(); }
  }
  function courant(ctx, bas) { // les traits du courant
    const v = R.fort; ctx.lineCap = 'round';
    for (let n = 0; n < 26; n++) { const y = -38 + n * 12.4; if (bas ? y < SOL + 62 : y >= SOL + 62) continue; const k = 1.25 + n % 4 * 0.12, x = 1000 - ((R.d * k + R.t * (2 + v * 9) + n * 613) % 2000), w = 60 + n * 47 % 90 + v * 90; ctx.strokeStyle = `rgba(235,252,250,${0.4 + v * 0.35})`; ctx.lineWidth = 4 + v * 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 5, x + w, y); ctx.stroke(); }
  }
  function ecume(ctx, x, y, l) { ctx.fillStyle = 'rgba(240,252,250,.85)'; for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5; ctx.beginPath(); ctx.ellipse(x + u * l, y + Math.sin(R.t * 0.13 + i * 2) * 3, l * 0.1, 7 + Math.sin(R.t * 0.1 + i) * 2, 0, 0, TAU); ctx.fill(); } }

  // ---------------- Les obstacles ----------------
  // la hauteur d'un pont au-dessus du tronc, à cette place de l'écran (0 : rien)
  function pont(x) {
    let m = 0;
    for (const o of R.obs) {
      const u = x - PX(o.p); if (o.q === 'pont' && u > 0 && u < PONT) m = Math.max(m, 60 + 38 * Math.sin(u / PONT * Math.PI));
      if (o.q === 'casse' && (u > 0 && u < CASSE || u > CASSE + TROU && u < CASSE * 2 + TROU)) m = Math.max(m, 66);
    }
    return m;
  }
  const BAS = { rocher: [190, 58], caddie: [104, 66] }, BRANCHE = [640, 250, 610]; // [largeur, hauteur à sauter] ; la branche : largeur, début et fin des feuilles basses
  function trace(d0) {
    const o = R.obs = [], s = R.suc = []; let p = d0 + 1500, der = '';
    const suc = (a, n, h) => { for (let i = 0; i < n; i++) s.push({ p: a + i * 105, h: typeof h === 'function' ? h(i) : h }); };
    while (p < LONG - 900) {
      const n = p / LONG, vif = rapide(p + 200) || rapide(p + 900), C = vif ? ['rocher', 'caddie'] : n < 0.12 ? ['rocher', 'pont', 'branche'] : ['rocher', 'pont', 'branche', 'casse', 'caddie', 'deux', 'mixte'], q = der = pioche(C.filter(x => x !== der)); let l = 200;
      if (q === 'pont') { o.push({ p, q }); suc(p + 70, 4, 190); l = PONT; } else if (q === 'casse') { o.push({ p, q }); suc(p + CASSE - 10, 3, i => i === 1 ? 250 : 215); l = CASSE * 2 + TROU; } else if (q === 'branche') { o.push({ p: p - 250, q }); suc(p + 40, 3, 30); l = 380; }
      else if (q === 'deux') { o.push({ p, q: 'rocher' }, { p: p + 560, q: 'caddie' }); suc(p + 230, 3, 60); l = 700; } else if (q === 'mixte') { o.push({ p, q: 'caddie' }, { p: p + 330, q: 'branche' }); l = 1050; } else { o.push({ p, q }); suc(p - 60, 3, i => i === 1 ? 175 : 140); }
      p += l + (vif ? 900 : 640) * diff(1.2, 1, 0.85) - 130 * n + alea(0, 190);
    }
  }
  function zero(d) { R = Object.assign(R && R.garde ? { chutes: R.chutes, garde: 1 } : { chutes: 0, garde: 1 }, { d, t: 0, x: X0, v: 0, fort: 0, inv: 0, jauge: R ? R.jauge || 0 : 0, turbo: 0, coups: R ? R.coups || 0 : 0, tangue: 0, Y: { h: 0, vh: 0, bas: 0, sol: 1 }, H: { h: 0, vh: 0, bas: 0, sol: 1 }, C: { h: 0 }, obs: [], suc: [] }); }

  // un passager : saute, retombe sur le tronc ou sur un pont ; rend vrai s'il s'est cogné au bord d'un pont
  function corps(P, x, saut) {
    const s = pont(x); let choc = false; if (saut && P.sol) { P.vh = 16.4; P.h += 0.1; P.sol = 0; }
    P.vh -= 0.82; P.h += P.vh; if (P.h <= s) { if (s - P.h > 30 - Math.min(0, P.vh)) choc = true; P.h = s; P.vh = 0; P.sol = 1; } else if (P.sol) { if (P.h - s < 14) { P.h = s; P.vh = 0; } else P.sol = 0; }
    return choc;
  }
  function touche(o, x, P) { // le corps de Yac6 contre un rocher, un caddie ou une branche
    const u = x - PX(o.p); if (o.vol) return false;
    if (BAS[o.q]) return Math.abs(u) < BAS[o.q][0] * 0.4 + 16 && P.h < BAS[o.q][1] - 12;
    if (o.q === 'branche') return u > BRANCHE[1] && u < BRANCHE[2] && P.h + (P.bas ? 88 : 136) > 122;
    return false;
  }

  function objet(ctx, o) {
    const x = PX(o.p); if (x > 900 || x < -1700) return;
    if (o.q === 'pont') { const i = pret('dlc-pont'); if (i) { ctx.drawImage(i, x - 10, SOL - 118, PONT + 20, 204); ecume(ctx, x + 46, SOL + 82, 120); ecume(ctx, x + PONT - 46, SOL + 82, 120); } return; }
    if (o.q === 'casse') { const i = pret('dlc-pont-casse'); if (!i) return; const w = i.naturalWidth / 2, h = i.naturalHeight; ctx.drawImage(i, 0, 0, w, h, x - 14, SOL - 148, CASSE + 24, 205); ctx.drawImage(i, w, 0, w, h, x + CASSE + TROU - 10, SOL - 148, CASSE + 24, 205); ecume(ctx, x + 50, SOL + 55, 80); ecume(ctx, x + CASSE * 2 + TROU - 45, SOL + 55, 80); return; }
    if (o.q === 'branche') { const i = pret('dlc-branche'); if (i) ctx.drawImage(i, x, SOL - 122 - 507 + Math.sin(R.t * 0.05 + o.p) * 4, BRANCHE[0], 507); return; }
    const i = pret('dlc-' + o.q), w = BAS[o.q][0], h = i && w * i.naturalHeight / i.naturalWidth; if (!i) return;
    if (o.vol) { o.vol++; ctx.save(); ctx.translate(x + o.vol * 5, SOL - o.vol * 14 + o.vol * o.vol * 0.42); ctx.rotate(o.vol * 0.17); ctx.drawImage(i, -w / 2, -h / 2, w, h); ctx.restore(); return; }
    const y = o.q === 'caddie' ? Math.sin(R.t * 0.08 + o.p) * 5 : 0, bas = SOL - BAS[o.q][1] + h; ctx.drawImage(i, x - w / 2, SOL - BAS[o.q][1] + y, w, h); ecume(ctx, x, Math.min(bas - 8, SOL + 60), w * 0.95);
  }
  function sucette(ctx, x, y, t) { const i = pret('dlc-sucette'); if (!i) return; ctx.save(); ctx.translate(x, y + Math.sin(t * 0.08 + x * 0.01) * 4); ctx.rotate(0.3); ctx.drawImage(i, -29, -29, 58, 96); ctx.restore(); }
  function tronc(ctx) { const i = pret('dlc-tronc'), y = SOL - 56 + R.tangue; if (!i) return; ctx.save(); ctx.translate(R.x, y + 95); ctx.rotate(Math.sin(R.t * 0.045) * 0.012 + R.tangue * 0.002); ctx.drawImage(i, -310, -95, 620, 190); ctx.restore(); ecume(ctx, R.x, SOL + 92, 600); ecume(ctx, R.x + 290, SOL + 40, 90); }

  UT.Scenes.liste.tronc = {
    id: 'tronc', heros: 'yac6', depart: 0, fixe: O.FIXE, musique: 'poursuite', images: ['dlc-sucette', 'dlc-riviere', 'dlc-tronc', 'dlc-pont', 'dlc-pont-casse', 'dlc-branche', 'dlc-rocher', 'dlc-caddie', 'dlc-choupachup'],
    decor: () => O.decor('L\'Huveaune', '', 'cite', 280, riviere),
    debut(c) { O.cache(c); R = null; zero(0); c.noir(1, 0); c.joue(this.ouverture(c)); },
    coule(v) { R.t++; R.d += v; R.tangue = Math.sin(R.t * 0.06) * 4; },
    *ouverture(c) {
      const vogue = v => f => { this.coule(v); return f(); }, dit = (q, t, v = 0.6) => { const f = c.dit(q, t); return f && (() => vogue(v)(f)); }; let i = 0;
      yield 10; c.noir(0, 0.6); yield () => { this.coule(0.6); return ++i > 50; };
      if (!c.rejoue) {
        yield dit('hac3ne', 'On avance pas. Y a trop de poids.'); yield dit('', 'Ils se retournent tous les deux.'); yield dit('choupachup', '… Je peux descendre.'); yield dit('yac6', 'Reste. Mais tu rames.');
      }
      const d = R.d; zero(0); R.d = d % 1600; trace(R.d);
    },
    recule(c, o) { // un choc : le courant nous ramène en arrière
      const g = c.g; R.inv = 85; R.coups++; R.x -= diff(120, 150, 180); c.son('hit', 0.9); g.shake(15); g.fx.burst(R.x + YAC, SOL - R.Y.h - 60, '#dff6f4', 1.2); if (o && BAS[o.q] && o.q === 'caddie') o.vol = 1;
      dis(c, ...(o && o.q === 'branche' ? pioche([['yac6', 'Ma COIFFURE !'], ['hac3ne', 'On se BAISSE, Yac. C\'est une branche.'], ['yac6', 'Qui a mis un arbre ICI ?!']]) : o && o.q === 'caddie' ? pioche([['yac6', 'C\'est Bernard !'], ['hac3ne', 'Encore un caddie ?!'], ['yac6', 'Il a pas mis son clignotant !']]) : pioche([['yac6', 'AÏE ! Mes tibias !'], ['hac3ne', 'Yac, SAUTE !'], ['yac6', 'Elle était pas là, cette pierre !']])));
    },
    marche(c) {
      const g = c.g, { h, d } = touches(c), bt = UT.Story.touche, tel = UT.App.touchOn, une = (k, f) => { if (!c.vu[k]) { c.vu[k] = 1; f(); } }, Y = R.Y, H = R.H, n = R.d / LONG; temps(c);
      const fort = rapide(R.d); R.fort += ((fort ? 1 : 0) - R.fort) * 0.04; R.v += (((8.6 + 2 * n) * diff(0.9, 1, 1.12) + (R.turbo > 0 ? 6 : 0)) - R.v) * 0.05; this.coule(R.v); if (R.inv > 0) R.inv--; if (R.turbo > 0) R.turbo--;
      // le tronc avance ou recule
      R.x += (h.right ? 2.7 : 0) - (h.left ? 3.2 : 0) - R.fort * diff(1.7, 2.1, 2.45) + (R.x < X0 && !fort ? 0.45 : 0) + (R.turbo > 0 ? 5 : 0); R.x = Math.min(R.x, 60);
      // Yac6
      Y.bas = Y.sol && (h.down || Y.bas > 0 && h.down) ? 1 : 0; const saut = (d.jump || d.up) && !h.down; if (saut) R.elan = 7; else if (R.elan > 0) R.elan--; const part = R.elan > 0 && Y.sol; if (part) { R.elan = 0; c.son('jump'); }
      const vh = Y.vh, sol = Y.sol, cogne = corps(Y, R.x + YAC, part); if (!sol && Y.sol && vh < -4) { c.son('land', 0.7); if (Y.h < 5) g.fx.dust(R.x + YAC, SOL, 0, 0.7); } if (!Y.sol && !(h.jump || h.up) && Y.vh > 7) Y.vh = 7; // petit appui, petit saut
      const vise = R.inv <= 0 && R.turbo <= 0; if (cogne && vise) this.recule(c, null); if (vise) for (const o of R.obs) if (touche(o, R.x + YAC, Y)) { this.recule(c, o); break; }
      if (R.turbo > 0) for (const o of R.obs) if (BAS[o.q] && !o.vol && touche(o, R.x + YAC, Y)) { o.vol = 1; c.son('hit', 0.6); g.shake(6); }
      // Hac3ne se débrouille tout seul ; Monsieur Choupachup traverse tout sans rien remarquer
      const hx = R.x + HAC; let hs = false, hb = 0; for (const o of R.obs) { const u = PX(o.p) - hx; if (o.vol) continue; if (BAS[o.q] && u > 0 && u < 150) hs = true; if ((o.q === 'pont' || o.q === 'casse') && u > 0 && u < 115) hs = true; if (o.q === 'casse' && u + CASSE > 0 && u + CASSE < 34) hs = true; if (o.q === 'branche' && u + BRANCHE[1] < 60 && u + BRANCHE[2] > -20) hb = 1; } corps(H, hx, hs && H.sol); H.bas = hb && H.sol ? 1 : 0;
      R.C.h += (pont(R.x + CHOU) - R.C.h) * 0.25;
      // les sucettes : Monsieur Choupachup rame plus fort
      for (const s of R.suc) if (!s.pris && Math.abs(PX(s.p) - R.x - YAC) < 52 && Math.abs(s.h - Y.h - (Y.bas ? 40 : 70)) < 78) { s.pris = 1; c.son('coin'); R.x += 9; const a = R.jauge; R.jauge = Math.min(100, a + 7); if (a < 100 && R.jauge >= 100) dis(c, 'yac6', 'Euh… Les gars. Ça monte.'); else une('suc', () => dis(c, 'choupachup', '… Merci.')); }
      if (d.special && R.jauge >= 100) { R.jauge = 0; R.turbo = 130; R.fois = (R.fois || 0) + 1; c.son('fart'); c.son('special'); g.shake(18); g.fx.text('PROOOUT !', R.x - 120, SOL - 260, '#b8d63c'); dis(c, ...[['hac3ne', 'PAS DANS LE VENT, YAC !'], ['yac6', 'C\'est le moteur, mon gars !'], ['hac3ne', 'Le pire, c\'est que ça marche.']][(R.fois - 1) % 3]); }
      if (R.turbo > 0 && R.t % 2 === 0) g.fx.add({ type: 'dot', x: R.x - 300, y: SOL + alea(-20, 40), vx: -alea(300, 700), vy: alea(-120, 40), life: 30, size: alea(12, 26), color: pioche(['#8fe03a', '#b8d63c', '#6fb52e']), grav: 0, drag: 0.94 });
      if (R.t % 4 === 0) g.fx.add({ type: 'dot', x: R.x + 300, y: SOL + 60, vx: -alea(100, 300), vy: -alea(60, 200), life: 20, size: alea(4, 9), color: '#e8fbf9', grav: 14, drag: 0.96 });
      if (fort) une('fort' + (R.d < 14000 ? 1 : 2), () => dis(c, ...(R.d < 14000 ? ['hac3ne', 'Le courant ! RAMEZ !'] : ['yac6', 'Choupachup ! La RAME, elle est pas décorative !']))); if (n > 0.45) une('mi', () => dis(c, 'yac6', 'Il est toujours là, derrière ?')); if (n > 0.49) une('mi2', () => dis(c, 'choupachup', '… Oui.')); if (n > 0.86) une('fin', () => dis(c, 'hac3ne', 'Je sens la forêt. On y est presque.'));
      c.consigne(fort ? `Le courant est fort : ${tel ? 'pousse le stick vers la <b>droite</b>' : 'tiens la flèche <b>droite</b>'} pour ramer !` : R.jauge >= 100 ? `<b>${bt('special')}</b> le pet turbo !` : R.d < 5200 ? `<b>${bt('jump')}</b> sauter · ${tel ? 'le stick vers le <b>bas</b>' : 'la flèche <b>bas</b>'} pour se baisser` : '');
      R.obs = R.obs.filter(o => PX(o.p) > -1700 && !(o.vol > 80)); R.suc = R.suc.filter(s => !s.pris && PX(s.p) > -900);
      if (R.x < PERDU) { c.consigne(''); return c.joue(this.emporte(c)); }
      if (R.d >= LONG) { c.consigne(''); c.joue(this.arrive(c), () => O.finir(c)); }
    },
    *emporte(c) { // trop en arrière : la rivière gagne
      c.bu = null; R.chutes++; c.son('splash'); c.g.shake(16); for (let i = 0; i < 40; i++) { this.coule(1); R.x -= 9; yield 1; } yield c.dit(...(R.chutes === 1 ? ['yac6', 'On est revenus au DÉBUT, mon gars !'] : R.chutes === 2 ? ['hac3ne', 'Je reconnais cet arbre. C\'est la troisième fois.'] : ['choupachup', '…']));
      c.noir(1, 0.3); yield 22; const d = R.d > LONG * 0.66 ? LONG * 0.66 : R.d > LONG * 0.33 ? LONG * 0.33 : 0; zero(d); trace(d); c.passe = false; c.noir(0, 0.4); yield 12;
    },
    *arrive(c) {
      c.bu = null; R.fort = R.turbo = 0; R.Y.h = R.H.h = R.C.h = 0; R.Y.bas = R.H.bas = 0; R.obs = R.obs.filter(o => PX(o.p) < R.x - 900); c.son('cheer'); const note = Math.max(1, 4 - R.chutes); record = Math.max(record, note);
      let v = R.v; const dit = (q, t) => { const f = c.dit(q, t); return f && (() => { v *= 0.97; this.coule(Math.max(1.4, v)); return f(); }); };
      yield dit('hac3ne', 'On est arrivés. Je suis trempé, mais on est arrivés.'); yield dit('yac6', 'Et lui, il est SEC ! Comment il fait ?!'); yield dit('choupachup', '… J\'ai ramé.'); c.noir(1, 0.4); yield 26;
    },
    peint(ctx, c) {
      if (!R) return; const t = R.t; ctx.lineJoin = 'round'; courant(ctx, false);
      if (R.x < -520 && t % 20 < 11 && !c.cine) mot(ctx, '!', -735, SOL - 60, 110, '#ff5a3c');
      const derriere = o => o.q === 'pont' || o.q === 'casse'; tronc(ctx); for (const o of R.obs) if (derriere(o)) objet(ctx, o);
      const cp = UT.PNJ.choupachup, ci = pret(cp.pic); if (ci) { const [a, b, w, h] = cp.corps, k = 142 / h, x = R.x + CHOU, y = SOL + R.tangue * (R.C.h < 4 ? 1 : 0) - R.C.h; ctx.drawImage(ci, a, b, w, h, x - w * k / 2, y - 142, w * k, 142); }
      const perso = (id, P, off, clig) => { if (clig && Math.floor(R.inv / 5) % 2) return; const x = R.x + off, y = SOL - P.h + (P.h < 4 ? R.tangue : 0), A = !P.sol ? ['jump', P.vh > 0 ? 1 : 2] : P.bas ? ['crouch', 1] : P.h > 5 ? ['run', tour(id, 'run', t / 4)] : clig && R.inv > 60 ? ['hurt', 0] : ['idle', tour(id, 'idle', t / 11)]; toy(ctx, id, A[0], A[1], x, y, 1, 1); };
      perso('hac3ne', R.H, HAC); perso('yac6', R.Y, YAC, !c.cine);
      for (const s of R.suc) { const x = PX(s.p); if (x < 900) sucette(ctx, x, SOL - s.h, t); }
      for (const o of R.obs) if (!derriere(o)) objet(ctx, o); courant(ctx, true);
    },
    dessine(ctx, c) {
      if (!R || c.cine) return; const x = c.g.cam.x, y = haut(c.g) + 40, q = c.bu && c.bu.qui; bulle(ctx, c, R.x + (q === 'hac3ne' ? HAC : q === 'choupachup' ? CHOU : YAC), SOL - 170 - (q === 'yac6' ? R.Y.h : 0)); jauge(ctx, x, y, 460, R.d / LONG, '#58c4d8'); mot(ctx, 'La forêt', x + 300, y + 9, 22); jauge(ctx, x + 40, y + 38, 230, R.jauge / 100, R.jauge >= 100 && R.t % 16 < 8 ? '#fff' : '#b8d63c'); mot(ctx, 'Pet', x - 104, y + 47, 21);
    }
  };
  UT.Tronc = { lance(o, dejaVu) { O.rejoue(!!dejaVu); UT.Scenes.lance('tronc', o); }, etat: () => R, record: () => record };
})();
