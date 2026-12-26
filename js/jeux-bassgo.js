// ============================================================
//  ULTIMATE TOY - Les mini-jeux de Bass & Go
//  on vote pour Bass ou pour Go : l'autre devient l'adversaire. Trois jeux, deux questions chacun, le premier qui trouve marque.
//  UT.JeuxBassGo.lance({ suite, retour, histoire }) : suite() à la fin (ou si on passe), retour() pour la carte
// ============================================================
(function () {
  const M = () => UT.Menu, el = (t, c, h) => UT.Menu.el(t, c, h), on = (e, f) => UT.Menu.on(e, f);
  const pioche = L => L[Math.floor(Math.random() * L.length)];
  const melange = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NOM = { bass: 'Bass', go: 'Go' }, autre = q => q === 'bass' ? 'go' : 'bass', OR = 40;
  // place de chacun, tout seul, dans leur image
  const POSES = { bass: { garde: [577, 8, 140, 340], poing: [1304, 14, 205, 282], joie: [2110, 7, 194, 334] }, go: { garde: [385, 7, 164, 341], poing: [1117, 7, 185, 290], joie: [1923, 8, 187, 334] } };

  // ---------------- Les questions ----------------
  // cinq mots, du plus vague au plus précis ; les premiers vont à plusieurs Toys, exprès
  const TOYS = {
    elsaho: ['Blanc', 'Boucles', 'Café', 'Casque', 'Portail'], nasta: ['Blanc', 'Boucles', 'Rire', 'Frais', 'Brique'], banane: ['Boucles', 'École', 'Crous', 'Éponge', 'Aile'], dadil: ['Lunettes', 'École', 'Crous', 'Métro', 'Chanson'],
    branlyx: ['Lunettes', 'Voiture', 'Rose', 'Dog', 'Gabriella'], mtn: ['Roi', 'Cape', 'Trône', 'Couronne', 'Plumes'], yohan: ['Noir', 'Fierté', 'Ballon', 'Frappe', 'Fimbu'], bena: ['Noir', 'Cheveux', 'Clash', 'Rappel', 'Prise'],
    tyzus: ['Lunettes', 'Trésor', 'Rond', 'Dehka', 'Fortnite'], toumi: ['Rouge', 'Hype', 'Dos', 'Plafond', 'Toile'], yac6: ['Orange', 'Innocent', 'Bois', 'Accusé', 'Odeur'], ngako: ['Rouge', 'Rapide', 'Bonnet', 'Miroir', 'Mode'], tkn: ['Orange', 'Voiture', 'Dossier', 'Tribunal', 'Défense']
  };
  const LIEUX = [['Le Vélodrome', ['Grand', 'Foule', 'Bruit', 'Virage', 'Ballon']], ['Notre-Dame de la Garde', ['Grand', 'Haut', 'Vue', 'Colline', 'Or']], ['Le Vieux-Port', ['Foule', 'Eau', 'Bateaux', 'Poisson', 'Quai']], ['La Canebière', ['Foule', 'Longue', 'Tram', 'Façades', 'Avenue']],
    ['Les Calanques', ['Vue', 'Eau', 'Bateaux', 'Blanc', 'Falaises']], ['La gare Saint-Charles', ['Grand', 'Foule', 'Haut', 'Escaliers', 'Départ']], ['Noailles', ['Foule', 'Bruit', 'Métro', 'Marché', 'Épices']]];
  // le mot, puis cinq faux qui lui ressemblent
  const ENVERS = [['Pigeon', 'Plongeon', 'Pinson', 'Piton', 'Pignon', 'Poison'], ['Gabian', 'Gardien', 'Galion', 'Gabarit', 'Gamin', 'Gradin'], ['Noailles', 'Nouilles', 'Noisettes', 'Médailles', 'Volailles', 'Murailles'], ['Caillols', 'Cailloux', 'Caillots', 'Carillons', 'Cagoles', 'Camions'],
    ['Vélodrome', 'Aérodrome', 'Hippodrome', 'Autodrome', 'Vélomoteur', 'Vélocité'], ['Portail', 'Poitrail', 'Portrait', 'Portique', 'Portable', 'Portillon'], ['Canebière', 'Cafetière', 'Carrière', 'Crémière', 'Cimetière', 'Cannelure'], ['Calanque', 'Calandre', 'Calque', 'Claque', 'Caravane', 'Cantique'],
    ['Mistral', 'Magistral', 'Minéral', 'Martial', 'Mental', 'Mural'], ['Valentine', 'Valentin', 'Vaillante', 'Volante', 'Clémentine', 'Argentine'], ['Estaque', 'Estrade', 'Estragon', 'Attaque', 'Escale', 'Étiquette'], ['Savonnette', 'Sonnette', 'Savonnerie', 'Serviette', 'Salopette', 'Savane']];
  // les faux qui partagent le plus de mots avec la bonne réponse passent devant
  const pieges = (mots, L) => melange(L).sort((a, b) => b[1].filter(m => mots.includes(m)).length - a[1].filter(m => mots.includes(m)).length).slice(0, 5).map(x => x[0]);
  const CACHE = 2400; // le mot à l'envers s'efface
  const envers = m => [...m.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')].reverse().join('');
  const JEUX = {
    mots: { titre: '5 mots max', regle: 'Les mots arrivent un par un. Trouve la réponse avant l\'autre équipe.', temps: [5200, 7400],
      question(pris) {
        const lieu = !pris.lieu && Math.random() < 0.4; let bon, mots, faux;
        if (lieu) { pris.lieu = true; const L = melange(LIEUX); [bon, mots] = L[0]; faux = pieges(mots, L.slice(1)); }
        else { const L = melange(Object.keys(TOYS)), id = L.find(x => !pris[x]); pris[id] = true; bon = UT.CHARS[id].name; mots = TOYS[id]; faux = pieges(mots, L.filter(x => x !== id).map(x => [UT.CHARS[x].name, TOYS[x]])); }
        return { bon, mots, choix: melange([bon].concat(faux)) };
      } },
    envers: { titre: 'À l\'envers', regle: 'Le mot est écrit à l\'envers, et il s\'efface vite. Lequel c\'était ?', temps: [4600, 6400],
      question(pris) { const L = melange(ENVERS).find(x => !pris[x[0]]); pris[L[0]] = true; return { bon: L[0], mot: envers(L[0]), choix: melange(L) }; } },
    intrus: { titre: 'L\'intrus', regle: 'Ils sont tous pareils. Sauf un, qui regarde de l\'autre côté. Touche-le, et vite !', temps: [5000, 7200],
      question(pris) { const id = melange(Object.keys(TOYS)).find(x => !pris['i' + x]); pris['i' + id] = true; const n = pris.grille ? 32 : 24; pris.grille = true; return { id, n, bon: Math.floor(Math.random() * n), sens: Math.random() < 0.5 }; } }
  };
  const ORDRE = ['mots', 'envers', 'intrus'];
  const DIT = { bass: { gagne: ['Facile.', 'Et voilà !', 'Vote Bass, je te dis !'], perd: ['Je l\'avais !', 'Ça compte pas.', 'On refait.'] }, go: { gagne: ['Trop facile !', 'Vote Go !', 'Je l\'avais avant toi !'], perd: ['Quoi ?!', 'Non, on refait !', 'T\'as regardé ma feuille !'] } };

  function portrait(qui, pose) {
    const cv = el('canvas', 'jb-perso'); let n = 0;
    cv.pose = p => { const i = UT.Scenes.pret('bassgo'), c = POSES[qui][p]; cv.dataset.pose = p; if (!i) { if (n++ < 600) requestAnimationFrame(() => cv.dataset.pose === p && cv.pose(p)); return; } cv.width = c[2]; cv.height = 341; cv.getContext('2d').drawImage(i, c[0], c[1], c[2], c[3], 0, 341 - c[3], c[2], c[3]); };
    cv.pose(pose); return cv;
  }

  function lance(o) {
    M().clear(); UT.App.menuBg.mode = 'none'; UT.Scenes.charge(['bassgo']); UT.Audio.music('boutique');
    const root = el('div', 'screen jb'), pts = { bass: 0, go: 0 }, pris = {}, cote = {}; let equipe = null, horloge = 0, sortie = false;
    root.appendChild(el('div', 'jb-fond'));
    for (const q of ['bass', 'go']) {
      const c = cote[q] = { box: el('div', 'jb-cote ' + q), bulle: el('div', 'jb-bulle'), score: el('div', 'jb-score', '0'), perso: portrait(q, 'garde') };
      c.box.append(c.bulle, c.perso, el('div', 'jb-nom', NOM[q]), c.score);
    }
    const centre = el('div', 'jb-centre'), skip = el('button', 'btn ghost jb-skip', o.histoire ? 'Passer' : 'Retour');
    root.append(cote.bass.box, centre, cote.go.box, skip); document.getElementById('ui').appendChild(root);
    const fin = fn => { if (sortie) return; sortie = true; clearInterval(horloge); fn(); };
    on(skip, () => { UT.Audio.play('back'); fin(o.histoire ? o.suite : o.retour); });
    M().back = () => fin(o.retour);
    const parle = (q, t, ms) => { const b = cote[q].bulle; b.textContent = t; b.classList.remove('la'); void b.offsetWidth; b.classList.add('la'); clearTimeout(b.t); if (ms) b.t = setTimeout(() => b.classList.remove('la'), ms); };
    const pose = (q, p) => cote[q].perso.pose(p);
    // le temps s'arrête si on quitte l'onglet ou si une fenêtre passe devant
    const compte = pas => { clearInterval(horloge); let av = performance.now(); horloge = setInterval(() => { const t = performance.now(), d = Math.min(200, t - av); av = t; if (!root.isConnected) return clearInterval(horloge); if (!document.hidden && !document.querySelector('.modal-bg')) pas(d); }, 50); };
    const apres = (ms, fn) => { let r = ms; compte(d => { if ((r -= d) <= 0) { clearInterval(horloge); fn(); } }); };
    const carte = cls => { centre.textContent = ''; const c = el('div', 'jb-carte ' + (cls || '')); centre.appendChild(c); return c; };

    function vote() {
      const c = carte('vote'); c.append(UT.Lettres.titre(el('h2', '', 'Vote !')), el('p', '', 'Trois jeux, un seul gagnant. Choisis ton équipe : l\'autre joue contre toi.'));
      const r = el('div', 'jb-votes');
      for (const q of ['bass', 'go']) { const b = el('button', 'jb-vote ' + q, 'Vote ' + NOM[q]); b.dataset.key = 'jb' + q; on(b, () => { equipe = q; UT.Audio.play('select'); for (const z of ['bass', 'go']) { cote[z].box.classList.toggle('toi', z === q); pose(z, z === q ? 'joie' : 'poing'); } parle(q, 'Bon choix !', 1800); parle(autre(q), 'Tu vas le regretter.', 1800); regle(0); }); r.appendChild(b); }
      c.appendChild(r); parle('bass', 'Vote Bass !'); apres(900, () => { if (!equipe) parle('go', 'Non, vote Go !'); });
    }
    function regle(n) {
      const J = JEUX[ORDRE[n]], c = carte('regle'); c.append(el('div', 'st-kick', `Jeu ${n + 1} sur 3`), UT.Lettres.titre(el('h2', '', J.titre)), el('p', '', J.regle));
      const b = el('button', 'btn huge', 'C\'est parti !'); b.dataset.launch = '1'; on(b, () => { UT.Audio.play('select'); question(n, 0); }); c.appendChild(b);
    }
    function suivant(n, k) {
      if (n > 2) return bilan();
      if (k < 1) return question(n, k + 1);
      if (n < 2) return regle(n + 1);
      if (pts.bass === pts.go) return question(3, 1); // égalité : une dernière question
      bilan();
    }
    function question(n, k) {
      const cle = ORDRE[n] || 'mots', J = JEUX[cle], q = J.question(pris), adv = autre(equipe), c = carte('q ' + cle);
      pose('bass', 'garde'); pose('go', 'garde');
      c.appendChild(el('div', 'st-kick', n > 2 ? 'Égalité ! La question en or' : `${J.titre} · ${k + 1} sur 2`));
      const boutons = []; let bloque = 0, clos = false, vu = 0, pasMot = 0, mot = null;
      const ligne = el('div', 'jb-mots');
      if (cle === 'mots') { q.mots.forEach(() => ligne.appendChild(el('span', '', '…'))); c.appendChild(ligne); }
      if (cle === 'envers') { mot = el('div', 'jb-envers', q.mot); c.appendChild(mot); }
      const zone = el('div', cle === 'intrus' ? 'jb-grille n' + q.n : 'jb-choix');
      const finit = (gagnant, b) => {
        if (clos) return; clos = true; clearInterval(horloge); mot = null; pts[gagnant]++; const perdant = autre(gagnant); cote[gagnant].score.textContent = pts[gagnant]; cote[gagnant].score.classList.remove('plus'); void cote[gagnant].score.offsetWidth; cote[gagnant].score.classList.add('plus');
        if (cle === 'envers') c.querySelector('.jb-envers').textContent = q.mot; boutons.forEach(x => { x.disabled = true; if (x.bon) x.classList.add('bon'); }); pose(gagnant, 'joie'); pose(perdant, 'poing'); parle(gagnant, pioche(DIT[gagnant].gagne), 1700); parle(perdant, pioche(DIT[perdant].perd), 1700);
        info.textContent = gagnant === equipe ? 'Bien vu ! Un point pour ' + NOM[equipe] + '.' : NOM[adv] + ' a trouvé avant toi.'; info.className = 'jb-info ' + (gagnant === equipe ? 'oui' : 'non'); UT.Audio.play(gagnant === equipe ? 'coin' : 'parry');
        apres(1900, () => suivant(n, k));
      };
      const essaie = b => {
        if (clos || bloque > 0 || b.rate) return; if (b.bon) return finit(equipe, b);
        b.rate = true; b.classList.add('rate'); bloque = 3000; c.classList.add('bloque'); info.textContent = 'Raté ! Attends trois secondes…'; info.className = 'jb-info non'; UT.Audio.play('back');
      };
      if (cle === 'intrus') for (let i = 0; i < q.n; i++) {
        const b = el('button', 'jb-case'), cv = el('canvas'), bon = i === q.bon, dos = q.sens !== bon; b.setAttribute('aria-label', 'Case ' + (i + 1)); cv.width = cv.height = 150; b.bon = bon; let essais = 0;
        const dessine = () => { const p = UT.Assets.toyPic(q.id, q.id + '_base'); if (!p) { if (essais++ < 600) requestAnimationFrame(dessine); return; } const g = cv.getContext('2d'), w = Math.min(p.width, p.height * 0.56); if (dos) { g.translate(150, 0); g.scale(-1, 1); } g.drawImage(p, (p.width - w) / 2, 0, w, w, 0, 4, 150, 150); };
        dessine(); b.appendChild(cv); on(b, () => essaie(b)); boutons.push(b); zone.appendChild(b);
      } else q.choix.forEach((t, i) => { const b = el('button', 'jb-rep', `<i>${i + 1}</i><span>${t}</span>`); b.bon = t === q.bon; on(b, () => essaie(b)); boutons.push(b); zone.appendChild(b); });
      c.appendChild(zone);
      const barre = el('div', 'jb-barre'), plein = el('i'), info = el('div', 'jb-info', NOM[adv] + ' réfléchit…'); barre.appendChild(plein); c.append(info, barre);
      M().nav = code => { const i = /^(Digit|Numpad)([1-6])$/.exec(code); if (i && cle !== 'intrus' && boutons[i[2] - 1]) boutons[i[2] - 1].click(); };
      const dur = { calme: 1.35, normal: 1, tyran: 0.8 }[UT.Story.data().diff] || 1, T = (J.temps[0] + Math.random() * (J.temps[1] - J.temps[0])) * dur * (q.n === 32 ? 1.15 : k ? 0.9 : 1); // la deuxième question va plus vite
      compte(d => {
        vu += d; if (bloque > 0 && (bloque -= d) <= 0) { c.classList.remove('bloque'); info.textContent = NOM[adv] + ' réfléchit…'; info.className = 'jb-info'; }
        if (cle === 'mots' && pasMot < 5 && vu >= pasMot * 1300 * Math.min(1, dur)) { const s = ligne.children[pasMot]; s.textContent = q.mots[pasMot++]; s.className = 'la'; UT.Audio.play('hover'); }
        if (mot && vu > CACHE * dur) { mot.textContent = '?'.repeat(q.mot.length); mot.classList.add('efface'); mot = null; }
        plein.style.width = Math.min(100, vu / T * 100) + '%'; if (vu >= T) finit(adv);
      });
    }
    function bilan() {
      const g = pts.bass > pts.go ? 'bass' : 'go', gagne = g === equipe, st = UT.Story.data(), c = carte('bilan'); let or = 0; M().nav = null;
      if (gagne && !st.bassgo) { or = OR; UT.Save.data.gold += or; } if (gagne) { st.bassgo = true; UT.Save.save(); }
      pose(g, 'joie'); pose(autre(g), 'poing'); parle(g, 'Vote ' + NOM[g] + ' !'); parle(autre(g), 'La revanche. Maintenant.'); UT.Audio.play(gagne ? 'cheer' : 'back');
      c.append(UT.Lettres.titre(el('h2', '', NOM[g] + ' gagne !')), el('p', '', `<b>Bass ${pts.bass} – ${pts.go} Go.</b> ${gagne ? 'Ton équipe a gagné !' : 'Ton équipe a perdu de peu. On refait ?'}`));
      if (or) c.appendChild(el('div', 'se-gain', `<div class="cur"><span class="ico-gold"></span>+${or}</div>`));
      if (o.histoire) c.appendChild(el('p', 'jb-indice', '« Ton gars au masque rouge ? La galerie des masques, au fond. Il marchait au PLAFOND. »'));
      const r = el('div', 'st-foot'), re = el('button', 'btn ghost', 'Rejouer'), ok = el('button', 'btn huge', o.histoire ? 'Continuer' : 'Carte'); ok.dataset.launch = '1';
      on(re, () => { UT.Audio.play('select'); fin(() => lance(o)); }); on(ok, () => { UT.Audio.play('select'); fin(o.histoire ? o.suite : o.retour); }); r.append(re, ok); c.appendChild(r);
    }
    vote();
  }
  UT.JeuxBassGo = { lance };
})();
