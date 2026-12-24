// ============================================================
//  ULTIMATE TOY - Boîte à idées
//  Un formulaire dans le jeu : le message (et jusqu'à 3 images) part par e-mail grâce à FormSubmit.
//  DEST : le code donné par FormSubmit. Il remplace l'adresse e-mail, qui ne doit pas être écrite ici (spam).
// ============================================================
(() => {
  const DEST = '367b41e9136191f82d7d45c898baa087';
  const URL_ENVOI = 'https://formsubmit.co/' + DEST; // (l'adresse « /ajax/ » du service perd les images)
  const SUJETS = ['Une idée', 'Un nouveau Toy', 'Un bug', 'Autre chose'];
  const MAX_TXT = 1500, MAX_IMG = 3, PAUSE = 60000, PAR_JOUR = 8, CLE = 'ultimatetoy_idees';
  const M = () => UT.Menu;
  const vide = () => ({ sujet: SUJETS[0], texte: '', mail: '', images: [] });
  let D = vide(), envoi = false; // FormSubmit met parfois plus d'une minute à répondre
  // D : le brouillon, gardé tant que le jeu reste ouvert

  // les envois récents (pour éviter les messages en rafale)
  const recents = () => { try { return JSON.parse(localStorage.getItem(CLE) || '[]').filter(t => t <= Date.now() && Date.now() - t < 864e5); } catch (e) { return []; } };
  const note = () => { try { localStorage.setItem(CLE, JSON.stringify(recents().concat(Date.now()))); } catch (e) { /* stockage plein ou bloqué */ } };

  // image réduite et réenregistrée en JPEG : légère à envoyer, et sans les infos cachées de la photo (lieu, appareil…)
  function prepare(f) {
    return new Promise((ok, non) => {
      const u = URL.createObjectURL(f), i = new Image();
      i.onerror = () => { URL.revokeObjectURL(u); non(new Error('image')); };
      i.onload = () => {
        const k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k));
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        c.toBlob(b => b ? ok({ blob: b, url: URL.createObjectURL(b) }) : non(new Error('image')), 'image/jpeg', 0.84);
      };
      i.src = u;
    });
  }

  function show() {
    const { el, on, screen, toast, showMain } = M();
    UT.App.menuBg.mode = 'dim';
    const sc = screen('Boîte à idées', showMain, 'idees');
    const f = el('form', 'panel idee'); f.noValidate = true; f.autocomplete = 'off';
    f.appendChild(el('p', 'idee-intro', 'Une idée de Toy, d\'arène, d\'attaque ? Un bug ? Écris-nous, on lit tout !'));

    const puces = el('div', 'idee-sujets');
    SUJETS.forEach(s => {
      const b = el('button', 'chip' + (D.sujet === s ? ' sel' : ''), s); b.type = 'button';
      puces.appendChild(on(b, () => { D.sujet = s; UT.Audio.play('hover'); for (const q of puces.children) q.classList.toggle('sel', q === b); }));
    });
    f.appendChild(puces);

    const corps = el('div', 'idee-corps'), gauche = el('div', 'idee-g'), droite = el('div', 'idee-d');
    const t = el('textarea'); t.maxLength = MAX_TXT; t.placeholder = 'Ton idée…'; t.value = D.texte; t.setAttribute('aria-label', 'Ton idée');
    const n = el('small', 'idee-nb'), compte = () => { n.textContent = t.value.length + ' / ' + MAX_TXT; };
    t.addEventListener('input', () => { D.texte = t.value; compte(); }); compte();
    gauche.append(t, n);

    const lab = el('label', '', '<b>Ton e-mail</b> <small>(seulement si tu veux une réponse)</small>');
    const m = el('input'); m.type = 'text'; m.inputMode = 'email'; m.maxLength = 100; m.placeholder = 'facultatif'; m.value = D.mail; m.autocapitalize = 'none'; m.spellcheck = false;
    m.addEventListener('input', () => { D.mail = m.value; }); lab.appendChild(m);
    const imgs = el('div', 'idee-imgs'), choix = el('input'); choix.type = 'file'; choix.accept = 'image/*'; choix.multiple = true; choix.hidden = true;
    const plus = el('button', 'btn blue', '+ Images'); plus.type = 'button';
    on(plus, () => { choix.value = ''; choix.click(); });
    choix.addEventListener('change', async () => {
      const L = [...choix.files]; if (L.length > MAX_IMG - D.images.length) toast(MAX_IMG + ' images maximum');
      for (const q of L) { if (D.images.length >= MAX_IMG) break; try { const p = await prepare(q); if (D.images.length < MAX_IMG) D.images.push(p); } catch (e) { toast('Cette image ne peut pas être lue'); } }
      dessine();
    });
    function dessine() {
      imgs.innerHTML = '';
      D.images.forEach((p, k) => {
        const b = el('button', 'idee-img', '<i>✕</i>'); b.type = 'button'; b.setAttribute('aria-label', 'Retirer l\'image ' + (k + 1));
        const g = new Image(); g.src = p.url; g.alt = ''; b.prepend(g);
        imgs.appendChild(on(b, () => { URL.revokeObjectURL(p.url); D.images.splice(D.images.indexOf(p), 1); UT.Audio.play('back'); dessine(); }));
      });
      plus.style.display = D.images.length >= MAX_IMG ? 'none' : ''; imgs.appendChild(plus);
    }
    dessine();
    const piege = el('input', 'idee-piege'); piege.type = 'text'; piege.name = '_honey'; piege.tabIndex = -1; piege.setAttribute('aria-hidden', 'true'); // les robots le remplissent, pas les joueurs
    const etat = el('p', 'idee-etat'); etat.setAttribute('role', 'status');
    const go = el('button', 'btn huge', 'Envoyer');
    droite.append(lab, el('b', 'idee-t', 'Un dessin, une capture ?'), imgs, choix);
    corps.append(gauche, droite);
    const pied = el('div', 'idee-pied'); pied.append(etat, go);
    f.append(corps, piege, pied, el('small', 'idee-info', 'Ton message part par e-mail avec ton pseudo, grâce au service FormSubmit. N\'écris pas d\'adresse, de numéro ou de mot de passe.'));
    for (const q of [t, m]) q.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') q.blur(); });
    sc.c.appendChild(f);

    const dit = (txt, cls) => { etat.className = 'idee-etat ' + (cls || ''); etat.textContent = txt; };
    // secours : le joueur peut copier son texte pour ne pas le perdre
    const secours = () => {
      dit('L\'envoi n\'a pas marché. Ton message est toujours là : réessaie un peu plus tard.', 'non');
      if (pied.querySelector('.idee-copie')) return;
      const b = el('button', 'btn blue idee-copie', 'Copier mon texte'); b.type = 'button';
      pied.insertBefore(on(b, () => { const fini = () => toast('Texte copié'); if (navigator.clipboard) navigator.clipboard.writeText(D.texte).then(fini, () => t.select()); else t.select(); }), go);
    };

    f.addEventListener('submit', async e => {
      e.preventDefault(); if (envoi) { dit('Ton message précédent est encore en train de partir.'); return; }
      const txt = t.value.trim(), mail = m.value.trim(), R = recents();
      if (txt.length < 10) { dit('Écris au moins quelques mots.', 'non'); return; }
      if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) { dit('Vérifie ton e-mail, ou laisse la case vide.', 'non'); return; }
      if (piege.value) return;
      if (R.length >= PAR_JOUR) { dit('Tu as déjà envoyé beaucoup d\'idées aujourd\'hui. Reviens demain !', 'non'); return; }
      const reste = PAUSE - (Date.now() - Math.max(0, ...R)); if (reste > 0) { dit('Attends encore ' + Math.ceil(reste / 1000) + ' secondes avant le prochain message.', 'non'); return; }
      envoi = true; go.disabled = true; dit('Envoi en cours… Ça peut prendre une ou deux minutes. Tu peux retourner au menu, ça continue tout seul.');
      const F = new FormData(); F.append('_subject', '[Ultimate Toy] ' + D.sujet + ' - ' + UT.Save.data.name); F.append('_template', 'table'); F.append('_captcha', 'false'); F.append('_honey', '');
      F.append('Pseudo', UT.Save.data.name); F.append('Sujet', D.sujet); F.append('Message', txt); if (mail) F.append('email', mail);
      F.append('Appareil', (UT.Screen.mobile ? 'Téléphone ou tablette' : 'Ordinateur') + ', ' + innerWidth + ' x ' + innerHeight);
      D.images.forEach((p, k) => F.append('attachment' + (k ? k + 1 : ''), p.blob, 'image-' + (k + 1) + '.jpg'));
      const stop = new AbortController(), T = setTimeout(() => stop.abort(), 300000); let bien = false;
      try {
        let r; for (let k = 0; k < 3; k++) { // le service tombe parfois en panne (erreur 500) : on réessaie tout seul
          if (k) await new Promise(ok => setTimeout(ok, 3000));
          r = await fetch(URL_ENVOI, { method: 'POST', body: F, signal: stop.signal, credentials: 'omit' }); if (r.status < 500) break;
        }
        bien = r.ok && /submitted successfully/i.test(await r.text()); // la page « merci » du service
      } catch (err) { /* pas de réseau, service en panne ou trop lent */ }
      clearTimeout(T); envoi = false; go.disabled = false;
      if (!bien) { if (!f.isConnected) return toast('Ton idée n\'est pas partie. Elle t\'attend dans « Tes idées ».'); UT.Audio.play('back'); return secours(); }
      note(); const meme = D.texte.trim() === txt; // pendant l'envoi, le joueur a pu revenir écrire autre chose
      if (meme) { D.images.forEach(p => URL.revokeObjectURL(p.url)); D = vide(); if (!f.isConnected && document.querySelector('.idee')) show(); }
      if (!f.isConnected) return toast('Ton idée est bien partie. Merci !'); UT.Audio.play('coin');
      f.innerHTML = ''; f.classList.add('merci');
      const ok = el('button', 'btn huge', 'Retour au menu'), re = el('button', 'btn ghost', 'Une autre idée'); ok.type = re.type = 'button';
      const row = el('div', 'row'); row.append(on(re, () => { UT.Audio.play('select'); show(); }), on(ok, () => { UT.Audio.play('select'); showMain(); }));
      f.append(el('h2', '', 'C\'est envoyé !'), el('p', '', 'Merci ' + String(UT.Save.data.name).replace(/[&<>"']/g, '') + ', on va lire ton idée.'), row);
    });
  }

  UT.Contact = { show };
})();
