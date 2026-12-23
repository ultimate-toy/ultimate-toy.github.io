// les plans de combat : pour chacun, le meilleur moment de dizaines de combats joués par les bots
(() => {
  const K = window.KAM, J = (...a) => a.map(q => typeof q === 'string' ? { id: q } : q);
  K.J = J;
  // part juste avant un gros coup, au centre du décor, avec un maximum d'impacts derrière
  K.meilleur = (o, total, fen, veutKO) => {
    let res = [];
    for (let g = 1; g <= (o.essais || 30); g++) {
      const pl = UT.Audio.play; UT.Audio.play = () => { }; let m; const X = [];
      try { m = K.monte(Object.assign({}, o, { graine: g })); for (let i = 0; i < total; i++) { const n = m._ev.length; K.pas(m, o); for (let q = n; q < m._ev.length; q++) { const e = m._ev[q], f = m.fighters[e.v]; X[q] = e.ko ? 0 : f.x; if (o.boss !== undefined && !e.ko) { const q2 = m.fighters[o.boss]; e.pres = (e.a === o.boss || e.v === o.boss) && Math.abs((e.a === o.boss ? f : (m.fighters[e.a] || f)).x - q2.x) < 560 ; } } } } finally { UT.Audio.play = pl; }
      const mid = m.stage.main.x + m.stage.main.w / 2, bon = e => Math.abs(e.x - mid) < 330 && e.y > -330;
      m._ev.forEach(e => {
        if (e.p < (veutKO ? 2000 : 750) || (veutKO && !e.ko) || (o.boss !== undefined && !(e.a === o.boss || e.v === o.boss)) || e.t < 80 || e.t + fen + 60 > total || !bon(e)) return;
        const a = e.t - (veutKO ? Math.round(fen * 0.3) : 7), E = m._ev.filter(q => q.t >= a && q.t < a + fen); let s = veutKO ? 4 : 0, mx = 0;
        for (const q of E) { s += (bon(q) ? 1 : -1.2) * (q.ko ? 2.5 : Math.min(3, q.p / 600) + 0.4); mx = Math.max(mx, Math.hypot(q.x - e.x, (q.y - e.y) * 1.3)); if (o.boss !== undefined && (q.a === o.boss || q.v === o.boss)) s += 2; }
        s -= K.SERRE ? Math.max(0, mx - 140) / 45 : Math.max(0, mx - 260) / 90; s += new Set(E.map(q => q.a)).size * 0.7; res.push({ graine: g, avant: a, s: +s.toFixed(2) });
      });
    }
    res.sort((x, y) => y.s - x.s); return res[0];
  };
  const M = K.MONTAGE = [
    ['m01', { joueurs: J({ id: 'elsaho', ko: 'classique' }, 'nasta', 'yac6', 'tyzus'), lieu: 'jade', mortel: 1, prepare(m) { for (const f of m.fighters) f.damage = 95; } }, 100, true],
    ['m02', { joueurs: J('branlyx', 'bena', 'ngako', 'dadil'), lieu: 'canebiere' }, 50],
    ['m03', { joueurs: J('toumi', 'elsaho', 'mtn', 'yohan'), lieu: 'port' }, 50],
    ['m04', { joueurs: J('tkn', 'banane', 'yac6', 'nasta'), lieu: 'cite' }, 50],
    ['m05', { joueurs: J('ngako', 'tyzus', 'dadil', 'bena'), lieu: 'stade' }, 50],
    ['m06', { joueurs: J('yohan', 'toumi', 'branlyx', 'mtn'), lieu: 'caillols', cam: { vise: 1, marge: 1250, vif: 0.16, haut: 20 } }, 50],
    ['m07', { joueurs: J('banane', 'elsaho', 'tkn', 'ngako'), lieu: 'velodrome', cam: { vise: 1, marge: 1250, vif: 0.16, haut: 20 } }, 50],
    ['m08', { joueurs: J({ id: 'tyzus', ko: 'eclair' }, { id: 'yac6', ko: 'eclair' }, { id: 'bena', ko: 'eclair' }, { id: 'toumi', ko: 'eclair' }), lieu: 'pomme', mortel: 1, prepare(m) { for (const f of m.fighters) f.damage = 95; } }, 50, true],
    ['m09', { joueurs: J('nasta', 'dadil', 'yohan', 'branlyx'), lieu: 'valentine' }, 50],
    ['m10', { joueurs: J('bena', 'mtn', 'elsaho'), lieu: 'caillols' }, 28],
    ['m11', { joueurs: J('yac6', 'tkn', 'tyzus'), lieu: 'port' }, 28],
    ['m12', { joueurs: J('toumi', 'ngako', 'banane'), lieu: 'jade' }, 28],
    ['m13', { joueurs: J('dadil', 'elsaho', 'branlyx'), lieu: 'stade' }, 28],
    ['m14', { joueurs: J({ id: 'mtn', ko: 'sardine' }, { id: 'nasta', ko: 'sardine' }, { id: 'yohan', ko: 'sardine' }, { id: 'tkn', ko: 'sardine' }), lieu: 'canebiere', mortel: 1, prepare(m) { for (const f of m.fighters) f.damage = 95; } }, 100, true],
    ['m15', { joueurs: J('elsaho', 'bena', 'ngako', 'yac6'), lieu: 'cite' }, 50],
    // la fin : que des coups très courts
    ['x01', { joueurs: J('nasta', 'elsaho', 'tyzus'), lieu: 'pomme' }, 20], ['x02', { joueurs: J('bena', 'yac6', 'dadil'), lieu: 'velodrome' }, 20],
    ['x03', { joueurs: J('branlyx', 'toumi', 'yohan'), lieu: 'jade' }, 20], ['x04', { joueurs: J('tkn', 'ngako', 'mtn'), lieu: 'valentine' }, 20],
    ['x05', { joueurs: J('banane', 'nasta', 'bena'), lieu: 'port' }, 20], ['x06', { joueurs: J('elsaho', 'dadil', 'tkn'), lieu: 'caillols' }, 20],
    ['x07', { joueurs: J('tyzus', 'yohan', 'branlyx'), lieu: 'canebiere' }, 20], ['x08', { joueurs: J('yac6', 'mtn', 'toumi'), lieu: 'cite' }, 20]
  ];
  K.montage = async (noms) => { for (const [n, o, fen, ko] of M) { if (noms && !noms.includes(n)) continue; const b = K.meilleur(o, 1100, fen, ko); if (!b) { K.log[n] = 'rien'; continue; } await K.filme(n, Object.assign({ cam: { vise: 1, marge: ko ? 1020 : 880, vif: 0.16, haut: 20 } }, o, b, { duree: fen + 36 })); K.log[n].b = b; } };

  // ---------- les Toy Mouv : mise en scène ----------
  const place = (...X) => m => { m.fighters.forEach((f, i) => { f.x = X[i]; f.y = 0; f.state = 'idle'; f.grounded = true; f.facing = i ? (X[i] > X[0] ? -1 : 1) : (X[1] > X[0] ? 1 : -1); }); };
  const TM = K.TM = [
    ['t_elsaho', ['elsaho', 'nasta', 'yac6'], 'jade', [-230, 190, 300], 200, { sur: [0, 1, 2], marge: 420 }],
    ['t_nasta', ['nasta', 'dadil', 'bena'], 'velodrome', [-260, 200, 330], 190, { sur: [0, 1, 2], marge: 420 }],
    ['t_tyzus', ['tyzus', 'elsaho', 'toumi', 'yohan'], 'pomme', [0, -260, 250, 400], 230, { sur: [0, 1, 2], marge: 420 }],
    ['t_mtn', ['mtn', 'branlyx', 'tkn', 'banane'], 'port', [-330, 60, 200, 330], 250, { sur: [0, 1, 2, 3], marge: 760, haut: 150 }, i => i < 92 || i > 148 ? 1 : 1.6], // la pluie est accélérée : Bellingham se pose vers 3 s
    ['t_tkn', ['tkn', 'ngako', 'dadil', 'elsaho'], 'canebiere', [-300, 60, 200, 330], 240, { sur: [0, 1, 2, 3], marge: 420 }],
    ['t_yac6', ['yac6', 'elsaho', 'yohan'], 'stade', [0, -170, 190], 200, { sur: [0, 1, 2], marge: 420 }],
    ['t_toyran', ['toyran', 'elsaho', 'nasta', 'bena'], 'garde', [0, -300, 220, 340], 300, { sur: [0, 1, 2], marge: 460 }],
    ['t_ngako', ['ngako', 'tyzus', 'mtn'], 'stade', [-300, 80, 240], 210, { sur: [0, 1, 2], marge: 420 }],
    ['t_branlyx', ['branlyx', 'nasta', 'yac6'], 'caillols', [-250, 160, 290], 210, { sur: [0, 1, 2], marge: 420 }]
  ];
  K.mouvs = async noms => {
    for (const [n, J2, lieu, X, d, cam, vitesse] of TM) {
      if (noms && !noms.includes(n)) continue;
      await K.filme(n, { joueurs: J(...J2), lieu, graine: 3, avant: 14, duree: d, vitesse, cam, prepare: place(...X), pilote(m, t) { const a = m.fighters[0]; if (t === 18) a.mouvG = 100; a.k = { mouv: t === 20 }; } });
    }
  };
  // ---------- la blague ----------
  K.gags = async noms => {
    const ok = n => !noms || noms.includes(n), em = (i, id, q) => (m, t) => { for (const f of m.fighters) f.k = {}; const a = m.fighters[i]; if (t === q) { a.emote = UT.Catalog.emotes.find(e => e.id === id); a.k = { taunt: true }; } };
    if (ok('g_pet')) await K.filme('g_pet', { joueurs: J('yac6', 'elsaho'), lieu: 'stade', graine: 2, avant: 14, duree: 170, cam: { sur: [0, 1], marge: 380, max: 2.6 }, prepare: place(-90, 120), pilote: em(0, 'prout', 18) });
    if (ok('g_fioun')) await K.filme('g_fioun', { joueurs: J('dadil', 'elsaho'), lieu: 'canebiere', graine: 2, avant: 14, duree: 170, cam: { sur: [0, 1], marge: 460, max: 2.4, haut: 110 }, prepare: place(-110, 130), pilote: em(0, 'fioun', 18) });
    if (ok('g_dog')) await K.filme('g_dog', { joueurs: J('branlyx'), lieu: 'caillols', graine: 2, avant: 14, duree: 180, cam: { sur: [0], marge: 760, max: 2.4, haut: 110 }, prepare(m) { place(0)(m); }, pilote: em(0, 'dog', 18) });
  };
  // ---------- Toyran contre tous ----------
  K.boss = async noms => {
    const B = [['b01', 50, ['toyran', 'elsaho', 'nasta', 'yac6']], ['b02', 50, ['toyran', 'tyzus', 'bena', 'dadil']], ['b03', 50, ['toyran', 'ngako', 'branlyx', 'tkn']], ['b04', 50, ['toyran', 'elsaho', 'mtn', 'toumi']]];
    for (const [n, fen, J2] of B) {
      if (noms && !noms.includes(n)) continue;
      const o = { joueurs: J2.map((id, i) => ({ id, equipe: i ? 0 : 1 })), equipes: 1, lieu: 'garde', boss: 0, cam: { avec: 0, marge: 560 } }, b = K.meilleur(o, 1300, fen); if (!b) { K.log[n] = 'rien'; continue; }
      await K.filme(n, Object.assign({}, o, b, { duree: fen + 36 })); K.log[n].b = b;
    }
  };
  // mis en scène : Toyran bien visible, ses attaques, puis sa transformation
  K.boss2 = async noms => {
    const cam = (sur, marge) => ({ sur, marge, max: 2.5, haut: 40, vif: 0.12 });
    const B = [
      ['b01', ['toyran', 'elsaho'], [-190, 330], cam([0, 1], 430), (m, t) => { const [a, b] = m.fighters; b.k = { left: t > 4 && t < 34 }; a.k = t === 16 ? { right: true, special: true } : {}; }],
      ['b02', ['toyran', 'tyzus', 'bena'], [200, -170, -300], cam([0, 1], 450), (m, t) => { const [a, b, c] = m.fighters; a.k = { special: t === 14 || t === 50 }; b.k = c.k = { right: t > 20 && t < 44 }; }],
      ['b03', ['toyran', 'ngako', 'branlyx', 'tkn'], [0, -190, 200, 300], cam([0, 1, 2], 420), (m, t) => { const [a, b, c, e] = m.fighters; a.k = t === 14 ? { down: true, special: true } : {}; b.k = { right: t > 6 && t < 22 }; c.k = e.k = { left: t > 6 && t < 26 }; }],
      ['b04', ['toyran', 'elsaho', 'nasta', 'yac6'], [0, -170, 175, 260], cam([0], 640), (m, t) => { const a = m.fighters[0]; if (t === 12) a.damage = 85; }]
    ];
    for (const [n, J2, X, c2, pil] of B) { if (noms && !noms.includes(n)) continue; await K.filme(n, { joueurs: J(...J2), lieu: 'garde', graine: 4, avant: 10, duree: 112, cam: c2, prepare: place(...X), pilote: pil }); }
  };
  K.suite = Promise.resolve();
  K.apres = (nom, fn) => { K.suite = K.suite.then(async () => { K.enCours = nom; try { await fn(); } catch (e) { K.errs.push(nom + ' : ' + e.message + ' ' + (e.stack || '').split('\n')[1]); } K.enCours = null; }); };
})();
