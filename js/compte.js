// ============================================================
//  ULTIMATE TOY - Comptes joueurs (Clerk) : la progression suit le joueur d'un appareil à l'autre
//  Clerk n'est chargé que si le joueur ouvre l'écran « Compte » ou s'il est déjà connecté.
// ============================================================
window.UT = window.UT || {};

(function () {
  // clé publique de Clerk (faite pour être visible dans la page ; la clé secrète ne doit jamais venir ici)
  const CLE_PUB = 'pk_test_aGVhbHRoeS1naWJib24tMjA5OC5jbGVyay5hY2NvdW50cy5kZXYk';
  const HOTE = 'https://' + atob(CLE_PUB.split('_')[2]).slice(0, -1);
  const SAUVE = 'ultimatetoy_save_v1', LIEN = 'ultimatetoy_compte';
  const APPLI = /Electron/.test(navigator.userAgent);
  const MAX = 7800; // Clerk garde 8 Ko par joueur
  // compte du créateur du jeu : son pseudo brille (lié au compte, donc pas à qui prend le même pseudo)
  const PATRON = 'user_3O0oOejvhSjrbpoB2Px4u4f9i95';
  let brille = false;
  let C = null, attente = null, minuteur = 0, occupe = false, pret = false;

  // lien entre cet appareil et le compte : { id, vu : version en ligne déjà reçue, emp : empreinte de la progression à ce moment }
  const lien = () => { try { return JSON.parse(localStorage.getItem(LIEN)) || {}; } catch (e) { return {}; } };
  const note = o => { brille = !!o && o.id === PATRON; if (brille && UT.Toyran && UT.Save.data) UT.Toyran.sync(); try { o ? localStorage.setItem(LIEN, JSON.stringify(o)) : localStorage.removeItem(LIEN); } catch (e) { /* stockage bloqué */ } };

  brille = lien().id === PATRON;

  // ---------- Progression en version compacte (les réglages de son et de boutons restent propres à l'appareil) ----------
  const progression = () => { const d = Object.assign({}, UT.Save.data); delete d.settings; delete d.profile; return JSON.stringify(d); };
  function empreinte(t) { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36) + t.length; }
  async function passe(octets, flux) { return new Uint8Array(await new Response(new Blob([octets]).stream().pipeThrough(flux)).arrayBuffer()); }
  async function serre(t) {
    const z = await passe(new TextEncoder().encode(t), new CompressionStream('deflate-raw'));
    let b = ''; for (const o of z) b += String.fromCharCode(o);
    return btoa(b);
  }
  async function ouvre(s) {
    const z = Uint8Array.from(atob(s), c => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(await passe(z, new DecompressionStream('deflate-raw'))));
  }

  // ---------- Chargement de Clerk ----------
  const FR = {
    locale: 'fr-FR',
    socialButtonsBlockButton: 'Continuer avec {{provider|titleize}}', dividerText: 'ou',
    formFieldLabel__emailAddress: 'Adresse e-mail', formFieldLabel__username: 'Pseudo', formFieldLabel__password: 'Mot de passe',
    formFieldLabel__emailAddress_username: 'E-mail ou pseudo', formFieldInputPlaceholder__emailAddress: 'Ton adresse e-mail',
    formFieldInputPlaceholder__emailAddress_username: 'Ton e-mail ou ton pseudo', formFieldInputPlaceholder__password: 'Ton mot de passe',
    formFieldInputPlaceholder__username: 'Ton pseudo', formFieldAction__forgotPassword: 'Mot de passe oublié ?',
    formFieldHintText__optional: 'Facultatif', formButtonPrimary: 'Continuer', backButton: 'Retour',
    signIn: {
      start: { title: 'Connexion', titleCombined: 'Connexion', subtitle: 'Retrouve ta progression', subtitleCombined: 'Pas encore de compte ? Entre ton e-mail, on le crée.', actionText: 'Pas encore de compte ?', actionLink: 'Créer un compte', actionLink__use_email: 'Utiliser l\'e-mail', actionLink__use_username: 'Utiliser le pseudo', actionLink__use_email_username: 'Utiliser l\'e-mail ou le pseudo' },
      password: { title: 'Ton mot de passe', subtitle: 'Entre le mot de passe de ton compte', actionLink: 'Autre méthode' },
      emailCode: { title: 'Regarde tes e-mails', subtitle: 'pour continuer', formTitle: 'Code reçu', resendButton: 'Pas reçu ? Renvoyer le code' },
      forgotPasswordAlternativeMethods: { title: 'Mot de passe oublié ?', label__alternativeMethods: 'Ou connecte-toi autrement', blockButton__resetPassword: 'Changer mon mot de passe' },
      alternativeMethods: { title: 'Autre méthode', actionLink: 'Besoin d\'aide ?', blockButton__emailCode: 'Recevoir un code à {{identifier}}', blockButton__password: 'Avec mon mot de passe' }
    },
    signUp: {
      start: { title: 'Créer un compte', titleCombined: 'Créer un compte', subtitle: 'Ta progression te suivra partout', subtitleCombined: 'Ta progression te suivra partout', actionText: 'Déjà un compte ?', actionLink: 'Se connecter' },
      emailCode: { title: 'Regarde tes e-mails', subtitle: 'Entre le code qu\'on vient de t\'envoyer', formTitle: 'Code reçu', formSubtitle: 'Entre le code reçu par e-mail', resendButton: 'Pas reçu ? Renvoyer le code' },
      continue: { title: 'Encore une chose', subtitle: 'Complète pour continuer', actionText: 'Déjà un compte ?', actionLink: 'Se connecter' }
    },
    unstable__errors: {
      passwordComplexity: { sentencePrefix: 'Ton mot de passe doit avoir', minimumLength: 'au moins {{length}} caractères', maximumLength: 'moins de {{length}} caractères', requireLowercase: 'une minuscule', requireUppercase: 'une majuscule', requireNumbers: 'un chiffre', requireSpecialCharacter: 'un caractère spécial' },
      form_identifier_not_found: 'Aucun compte trouvé avec cet identifiant.', form_password_incorrect: 'Mot de passe incorrect.',
      form_code_incorrect: 'Code incorrect.', form_identifier_exists__email_address: 'Cette adresse a déjà un compte.',
      form_identifier_exists__username: 'Ce pseudo est déjà pris.', form_password_pwned: 'Ce mot de passe est trop connu : choisis-en un autre.',
      form_password_length_too_short: 'Mot de passe trop court.', user_quota_exceeded: 'Il n\'y a plus de place pour de nouveaux comptes pour le moment. Tu peux jouer en local.'
    }
  };
  const LOOK = {
    variables: { colorPrimary: '#ffd23f', colorPrimaryForeground: '#120d1a', colorBackground: '#141a5c', colorForeground: '#ffffff', colorMutedForeground: '#c9d2ff', colorInput: '#0a0f3a', colorInputForeground: '#ffffff', colorNeutral: '#ffffff', colorDanger: '#ff6b81', borderRadius: '4px', fontFamily: 'Nunito, sans-serif', fontFamilyButtons: 'Nunito, sans-serif' },
    elements: Object.assign({ cardBox: { boxShadow: 'none', border: '3px solid #120d1a', width: '100%' }, rootBox: { width: '100%' } },
      // Google refuse les connexions depuis un logiciel : dans l'appli, on passe par l'e-mail
      APPLI ? { socialButtonsRoot: { display: 'none' }, dividerRow: { display: 'none' } } : {})
  };
  function script(src, cle) {
    return new Promise((ok, non) => {
      const s = document.createElement('script');
      s.src = src; s.async = true; s.crossOrigin = 'anonymous';
      if (cle) s.setAttribute('data-clerk-publishable-key', cle);
      s.onload = ok; s.onerror = () => { s.remove(); non(new Error('Clerk ne répond pas')); };
      document.head.appendChild(s);
    });
  }
  function charge() {
    if (!attente) attente = (async () => {
      await Promise.all([script(HOTE + '/npm/@clerk/ui@1/dist/ui.browser.js'), script(HOTE + '/npm/@clerk/clerk-js@6/dist/clerk.browser.js', CLE_PUB)]);
      await window.Clerk.load({ ui: { ClerkUI: window.__internal_ClerkUICtor }, localization: FR, appearance: LOOK, telemetry: false });
      C = window.Clerk;
    })().catch(e => { attente = null; throw e; });
    return attente;
  }

  // ---------- Sauvegarde en ligne ----------
  const enMenu = () => !(UT.App && UT.App.match);
  const enLigne = () => { const m = C.user.unsafeMetadata || {}; return m.s ? m : null; };

  async function envoie() {
    const t = progression(), s = await serre(t);
    if (s.length > MAX) throw new Error('sauvegarde trop lourde');
    const vu = Date.now();
    await C.user.update({ unsafeMetadata: { v: 1, t: vu, s } });
    note({ id: C.user.id, vu, emp: empreinte(t) });
  }
  // range une progression sur cet appareil (les réglages de l'appareil restent)
  function pose(d, l) {
    if (!d || typeof d !== 'object' || !d.owned) throw new Error('sauvegarde illisible');
    d.settings = UT.Save.data.settings; d.profile = 'account';
    localStorage.setItem(SAUVE, JSON.stringify(d));
    UT.Save.load();
    if (UT.Toyran) UT.Toyran.sync();
    note({ id: C.user.id, vu: l.vu, emp: l.emp === undefined ? empreinte(progression()) : l.emp });
  }

  // ---------- Réunir deux progressions : rien n'est perdu ----------
  // invite : « ici » a été gagné sans compte, donc ça s'ajoute (moins l'argent offert au départ).
  // Sinon c'est le même compte joué sur deux appareils : on garde le plus grand, pour ne rien compter deux fois.
  const DEPART = { gold: 1000, coins: 50 };
  const unis = (a, b) => { const vu = new Set(), r = []; for (const x of (a || []).concat(b || [])) { const k = JSON.stringify(x); if (!vu.has(k)) { vu.add(k); r.push(x); } } return r; };
  const jour = d => String((d && d.last) || '').split('-').reduce((n, x) => n * 100 + (+x || 0), 0);
  function mele(a, b) { // l'histoire : tout ce qui est fini d'un côté ou de l'autre reste fini
    if (a === undefined || a === null) return b;
    if (b === undefined || b === null) return a;
    if (Array.isArray(a)) return unis(a, Array.isArray(b) ? b : []);
    if (typeof a === 'object') { const r = Object.assign({}, a); for (const k in b) if (k !== '__proto__') r[k] = mele(r[k], b[k]); return r; }
    return typeof a === 'number' ? Math.max(a, +b || 0) : typeof a === 'boolean' ? a || !!b : a;
  }
  function fusionne(la, ici, invite) {
    const r = Object.assign({}, ici, la), plus = (a, b) => invite ? (+a || 0) + (+b || 0) : Math.max(+a || 0, +b || 0);
    for (const k in DEPART) r[k] = plus(la[k], invite ? Math.max(0, (+ici[k] || 0) - DEPART[k]) : ici[k]);
    r.xp = plus(la.xp, ici.xp);
    r.stats = {}; for (const k in Object.assign({}, ici.stats, la.stats)) r.stats[k] = plus((la.stats || {})[k], (ici.stats || {})[k]);
    r.owned = {}; for (const k in Object.assign({}, ici.owned, la.owned)) r.owned[k] = unis((la.owned || {})[k], (ici.owned || {})[k]);
    r.claimed = unis(la.claimed, ici.claimed);
    r.daily = jour(ici.daily) > jour(la.daily) ? ici.daily : la.daily;
    r.equip = Object.assign({}, ici.equip, la.equip, { skin: Object.assign({}, (ici.equip || {}).skin, (la.equip || {}).skin) });
    r.story = mele(la.story, ici.story);
    return r;
  }
  // l'invité a-t-il quelque chose à garder ? (le Toy offert tout seul ne compte pas)
  const aJoue = () => { const d = UT.Save.data, s = d.story || {}; return d.xp > 0 || d.stats.matches > 0 || d.owned.legends.length > 1 || d.gold > DEPART.gold || d.coins > DEPART.coins || !!((s.done || []).length || (s.dlc || []).length); };
  // progression d'un autre compte pas encore envoyée : elle attend ici que ce compte se reconnecte
  const reserve = id => SAUVE + '_' + id;

  // met d'accord l'appareil et le compte ; renvoie true si la progression de l'appareil a changé
  async function accorde() {
    if (occupe || !C || !C.user) return false;
    if (!enMenu()) { pret = true; plusTard(5000); return false; } // en plein combat : on s'en occupe juste après
    occupe = true;
    try {
      await C.user.reload();
      const id = C.user.id, m = enLigne(); let L = lien(), la = m ? await ouvre(m.s) : null;
      if (la && !la.owned) throw new Error('sauvegarde illisible');
      if (L.id && L.id !== id) { // l'appareil servait à un autre compte
        if (L.emp !== empreinte(progression())) localStorage.setItem(reserve(L.id), progression());
        const reglages = UT.Save.data.settings; UT.Save.reset(); UT.Save.data.settings = reglages; ecrit();
        L = { attend: 1 }; note(L);
      }
      const aMoi = L.id === id, change = !aMoi || L.emp !== empreinte(progression());
      let garde = null; try { garde = JSON.parse(localStorage.getItem(reserve(id))); } catch (e) { /* illisible */ }
      if (garde) la = la ? fusionne(la, garde, false) : garde;
      if (aMoi && !garde && m && m.t === L.vu) { if (change) await envoie(); return false; }
      if (la && !garde && !(aMoi ? change : aJoue())) { pose(la, { vu: m.t }); return true; } // rien de neuf ici : on prend le compte
      const ici = JSON.parse(progression());
      // l'appareil d'abord, l'envoi ensuite : si la page se recharge entre les deux, rien n'est perdu ni compté deux fois
      pose(la ? fusionne(la, ici, !aMoi) : ici, { vu: m ? m.t : 0, emp: '' });
      if (garde) localStorage.removeItem(reserve(id));
      await envoie(); return true;
    } finally { occupe = false; pret = true; }
  }

  // chaque sauvegarde du jeu part aussi vers le compte, un peu après et groupée
  const ecrit = UT.Save.save.bind(UT.Save);
  UT.Save.save = function () { ecrit(); if (pret && C && C.user) plusTard(15000); };
  // menu principal ou accueil affiché : on le redessine avec la nouvelle progression (l'écran titre reste)
  const rafraichit = () => { if (enMenu() && document.querySelector('.hub, .welcome-opts, .welcome-name, .starter-grid')) UT.Menu.showMain(); };
  function plusTard(ms) {
    clearTimeout(minuteur);
    minuteur = setTimeout(() => {
      if (occupe || !enMenu()) return plusTard(15000);
      accorde().then(ch => { if (ch) rafraichit(); }).catch(() => plusTard(60000));
    }, ms);
  }

  // ---------- Écran « Compte » ----------
  function show(retour) {
    const M = UT.Menu, fin = retour || M.showSettings;
    UT.App.menuBg.mode = 'dim';
    const sc = M.screen('Compte', quitte, 'compte');
    const z = document.createElement('div'); z.className = 'compte-zone'; sc.c.appendChild(z);
    let stop = null, monte = null;
    function quitte() { if (stop) stop(); if (monte) { C.unmountSignIn(monte); monte = null; if (!C.user && lien().attend) note(null); if (location.hash) history.replaceState(null, '', location.pathname); } C && C.user ? M.showMain() : fin(); }
    const dit = (h, boutons) => {
      z.innerHTML = `<div class="panel compte-boite">${h}<div class="row"></div></div>`;
      const r = z.querySelector('.row');
      (boutons || []).forEach(([lb, cls, fn]) => { const b = document.createElement('button'); b.className = 'btn ' + cls; b.textContent = lb; b.addEventListener('click', () => { UT.Audio.play('select'); fn(); }); r.appendChild(b); });
    };
    dit('<h4>Un instant…</h4><p>On ouvre les comptes.</p>');
    charge().then(() => { if (z.isConnected) C.user ? connecte() : connexion(); })
      .catch(() => { if (z.isConnected) dit('<h4>Pas de connexion</h4><p>Impossible de joindre les comptes. Vérifie ton Internet et réessaie. Tu peux toujours jouer en local.</p>', [['Réessayer', 'blue', () => show(retour)]]); });

    function connexion() {
      z.innerHTML = '<div class="compte-clerk"></div><p class="compte-info">Tu as déjà joué ici ? Tu gardes tout : tes Toys, ton or et ton histoire passent sur ton compte, et te suivent sur tous tes appareils. Ton e-mail et ta progression sont gardés par Clerk, notre service de comptes, et ne servent qu\'à ça. Tu peux supprimer ton compte quand tu veux.</p>';
      monte = z.firstChild;
      if (!lien().id) note({ attend: 1 }); // la page se recharge après la connexion : on saura qu'il faut finir
      C.mountSignIn(monte, { routing: 'hash', withSignUp: true, forceRedirectUrl: location.origin + location.pathname, signUpForceRedirectUrl: location.origin + location.pathname });
      stop = C.addListener(({ user }) => {
        if (!user || !monte) return;
        stop && stop(); stop = null; monte = null;
        dit('<h4>Connecté !</h4><p>On récupère ta progression…</p>');
        accorde().then(() => { UT.Audio.play('coin'); UT.Menu.toast('Connecté, ta progression est sur ton compte'); UT.Menu.showMain(); }).catch(rate);
      });
    }
    function rate() { if (z.isConnected) dit('<h4>Ta progression n\'est pas partie</h4><p>Elle reste sur cet appareil. On réessaiera tout seul.</p>', [['Réessayer', 'blue', () => accorde().then(() => connecte()).catch(rate)]]); plusTard(60000); }
    function connecte() {
      if (UT.Save.needsProfile()) { UT.Save.data.profile = 'account'; ecrit(); }
      dit('<h4>Tu es connecté</h4><p class="compte-qui"></p><p>Ta progression est gardée sur ton compte.</p>', [
        ['Gérer mon compte', 'ghost', () => C.openUserProfile()],
        ['Se déconnecter', 'red', sortir]
      ]);
      const e = C.user.primaryEmailAddress;
      z.querySelector('.compte-qui').textContent = (e && e.emailAddress) || '';
    }
    function sortir() {
      UT.Menu.modal('Se déconnecter ?', 'Ta progression reste sur ton compte. Cet appareil repart de zéro.', [
        { label: 'Annuler', cls: 'ghost' },
        { label: 'Se déconnecter', cls: 'red', fn: async () => {
          dit('<h4>Un instant…</h4><p>On garde ta progression.</p>');
          try {
            if (await accorde()) { connecte(); return UT.Menu.toast('Ta progression a changé : vérifie, puis recommence'); }
          } catch (e) { connecte(); return UT.Menu.toast('Pas d\'Internet : réessaie plus tard pour ne rien perdre'); }
          clearTimeout(minuteur); pret = false;
          const reglages = UT.Save.data.settings;
          note(null); UT.Save.data = null; localStorage.removeItem(SAUVE); UT.Save.load();
          UT.Save.data.settings = reglages; ecrit();
          await C.signOut(() => location.reload());
        } }
      ]);
    }
  }

  UT.Compte = {
    show, charge, accorde, serre, ouvre, progression,
    connecte: () => !!(C && C.user),
    lie: () => !!lien().id, // cet appareil est-il déjà sur un compte ?
    fusionne,
    // mon pseudo, brillant si c'est le compte du créateur (moi : ce joueur est bien celui de cet appareil)
    brille: () => brille,
    jeton: async () => { await charge(); return C.session ? C.session.getToken() : null; }, // preuve signée pour le serveur des combats
    nom: (n, moi, or) => or || (brille && moi) ? `<span class="pseudo-or">${n}</span>` : n,
    // au lancement : si l'appareil est lié à un compte (ou si on revient de Google), on récupère la progression
    init() {
      const retour = /__clerk|sso-callback/.test(location.search + location.hash);
      const neuf = lien().attend;
      if (!lien().id && !neuf && !retour) return;
      charge().then(() => {
        if (!C.user) { if (retour) show(UT.Menu.showMain); else if (neuf) note(null); return; }
        return accorde().then(ch => { if (ch) rafraichit(); if (neuf) UT.Menu.toast('Connecté, ta progression est sur ton compte'); });
      }).catch(() => { pret = true; plusTard(60000); });
      window.addEventListener('online', () => plusTard(2000));
    }
  };
})();
