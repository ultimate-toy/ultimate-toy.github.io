// ============================================================
//  ULTIMATE TOY - Sauvegarde + catalogue (boutique, casier...)
// ============================================================
window.UT = window.UT || {};

(function () {
  const KEY = 'ultimatetoy_save_v1';
  const TOY_PRICE = 4000; // tous les Toys en or ont le même prix

  // ---------- Catalogue de tout ce qui peut s'acheter / s'équiper ----------
  const Catalog = {
    // Tous les Toys sont payants, sauf UN offert au choix au début du jeu.
    // Même prix élevé pour tous (Save.toyPrice). bientot : visible mais pas encore en vente.
    legends: {
      elsaho: { cur: 'gold' },
      nasta: { cur: 'gold' },
      banane: { cur: 'gold' },
      dadil: { cur: 'gold' },
      branlyx: { cur: 'gold' },
      mtn: { cur: 'gold' },
      yohan: { cur: 'gold' },
      bena: { cur: 'gold' },
      tyzus: { cur: 'gold' },
      toumi: { cur: 'gold' },
      yac6: { cur: 'gold' },
      ngako: { cur: 'gold' },
      tkn: { cur: 'gold' },
      // personnage caché : jamais en vente, débloqué en le battant (js/toyran.js)
      toyran: { price: -1, cur: 'gold', secret: true }
    },
    skins: [
      { id: 'elsaho_base', char: 'elsaho', name: 'Classique', price: 0, cur: 'gold', pal: {} },
      { id: 'elsaho_nuit', char: 'elsaho', name: 'Nuit Bleue', price: 1600, cur: 'gold',
        pal: { shirt: '#26305c', shirtDark: '#161c3a', pants: '#0b0d18', energy: '#4fd1ff', energy2: '#c8f4ff' } },
      { id: 'elsaho_or', char: 'elsaho', name: 'Champion Doré', price: 180, cur: 'coins',
        pal: { shirt: '#ffd34d', shirtDark: '#c99a1a', pants: '#2a1a05', energy: '#ffcf33', energy2: '#fff6c2' } },
      { id: 'elsaho_survet', char: 'elsaho', name: 'Survêt Gris', price: 1800, cur: 'gold',
        splash: 'assets/Toy/elsaho/elsaho-survet-splash.webp',
        pal: { shirt: '#9a9aa2', shirtDark: '#6c6c74', pants: '#6a6a72', energy: '#d8d8e0', energy2: '#ffffff' } },
      { id: 'elsaho_createur', char: 'elsaho', name: 'Le Créateur', price: -1, cur: 'gold', story: true,
        splash: 'assets/histoire/tenues/elsaho.webp', pal: { shirt: '#f4f6fb', shirtDark: '#c9cfdc', pants: '#2a2630', energy: '#2fd0c0', energy2: '#e0fffa' } },
      { id: 'nasta_base', char: 'nasta', name: 'Classique', price: 0, cur: 'gold', pal: {} },
      { id: 'nasta_sang', char: 'nasta', name: 'Rouge Sang', price: 1800, cur: 'gold',
        pal: { shirt: '#c8182f', shirtDark: '#8a0f20', energy: '#ff3b5c', energy2: '#ffc2cc' } },
      { id: 'nasta_royal', char: 'nasta', name: 'Violet Royal', price: 225, cur: 'coins',
        pal: { shirt: '#8a4dff', shirtDark: '#5f2fc0', pants: '#d8d6e8', energy: '#9d5cff', energy2: '#e9dbff' } },
      { id: 'nasta_evade', char: 'nasta', name: 'Évadé du Toyverse', price: -1, cur: 'gold', story: true,
        splash: 'assets/histoire/tenues/nasta.webp', pal: { shirt: '#6a2a9c', shirtDark: '#421763', pants: '#f0ecf4', energy: '#a35cff', energy2: '#f1e4ff' } },
      { id: 'banane_base', char: 'banane', name: 'Classique', price: 0, cur: 'gold', pal: {} },
      { id: 'banane_jaune', char: 'banane', name: 'Banane Mûre', price: 1400, cur: 'gold',
        pal: { shirt: '#ffd400', shirtDark: '#c9a400', energy: '#ffe14d', energy2: '#fff7c2', hairTip: '#ffe680' } },
      { id: 'banane_abysse', char: 'banane', name: 'Abysse', price: 210, cur: 'coins',
        pal: { shirt: '#1a0b2e', shirtDark: '#0e0619', pants: '#120822', energy: '#c04dff', energy2: '#f0c8ff', hairTip: '#c77dff' } },
      { id: 'banane_vraivisage', char: 'banane', name: 'Le Vrai Visage', price: -1, cur: 'gold', story: true,
        splash: 'assets/histoire/tenues/banane.webp', pal: { shirt: '#5b2a86', shirtDark: '#381556', energy: '#a45cff', energy2: '#ffe27a' } },
      { id: 'dadil_base', char: 'dadil', name: 'Classique', price: 0, cur: 'gold', pal: {} },
      { id: 'dadil_ocean', char: 'dadil', name: 'Océan', price: 1600, cur: 'gold',
        pal: { shirt: '#3fa0ff', shirtDark: '#2470c0', energy: '#3fd0ff', energy2: '#d8f6ff' } },
      { id: 'dadil_ombre', char: 'dadil', name: 'Ombre Rose', price: 195, cur: 'coins',
        pal: { shirt: '#2a2a33', shirtDark: '#18181f', energy: '#ff5fa8', energy2: '#ffd6ea' } },
      { id: 'dadil_insupportable', char: 'dadil', name: 'L\'Insupportable', price: -1, cur: 'gold', story: true,
        splash: 'assets/histoire/tenues/dadil.webp', pal: { shirt: '#ffcf1a', shirtDark: '#c99a00', energy: '#ffd84a', energy2: '#fff4c0' } },
      { id: 'branlyx_base', char: 'branlyx', name: 'Classique', price: 0, cur: 'gold', pal: {} },
      { id: 'branlyx_menthe', char: 'branlyx', name: 'Menthe Glaciale', price: 1800, cur: 'gold',
        pal: { shirt: '#7de0b5', shirtDark: '#4fb48a', energy: '#4dffc3', energy2: '#d8fff1' } },
      { id: 'branlyx_feu', char: 'branlyx', name: 'Cyclone de Feu', price: 225, cur: 'coins',
        pal: { shirt: '#ff5a2a', shirtDark: '#c23a12', energy: '#ff8a2a', energy2: '#ffe2c2' } },
      { id: 'branlyx_granddog', char: 'branlyx', name: 'Grand Dog', price: -1, cur: 'gold', story: true,
        splash: 'assets/histoire/tenues/branlyx.webp', pal: { shirt: '#8a5430', shirtDark: '#5c351c', energy: '#ffc24a', energy2: '#fff0cc' } },
      { id: 'mtn_base', char: 'mtn', name: 'Classique', price: 0, cur: 'gold', pal: {} },
      { id: 'mtn_emeraude', char: 'mtn', name: 'Cape Émeraude', price: 1800, cur: 'gold',
        pal: { shirt: '#1f8a5a', shirtDark: '#13603c', energy: '#5dffb0', energy2: '#e0fff0' } },
      { id: 'mtn_nuit', char: 'mtn', name: 'Roi de la Nuit', price: 225, cur: 'coins',
        pal: { shirt: '#3b2a7a', shirtDark: '#24194f', energy: '#b58cff', energy2: '#efe4ff' } },
      { id: 'mtn_sansreine', char: 'mtn', name: 'Roi sans Reine', price: -1, cur: 'gold', story: true,
        splash: 'assets/histoire/tenues/mtn.webp', pal: { shirt: '#2b2733', shirtDark: '#17141d', energy: '#c98aa0', energy2: '#f4dfe6' } },
      { id: 'yohan_base', char: 'yohan', name: 'Classique', price: 0, cur: 'gold', pal: {} },
      { id: 'yohan_or', char: 'yohan', name: 'Tenue Dorée', price: 1800, cur: 'gold',
        pal: { shirt: '#c9a227', shirtDark: '#8f7116', energy: '#ffd84d', energy2: '#fff6c8' } },
      { id: 'yohan_perdu', char: 'yohan', name: 'Jamais Perdu', price: -1, cur: 'gold', story: true,
        splash: 'assets/histoire/tenues/yohan.webp', pal: { shirt: '#8a1430', energy: '#ff5a6e', energy2: '#ffe0e4' } },
      { id: 'yohan_blanc', char: 'yohan', name: 'Boubou Blanc', price: 225, cur: 'coins',
        pal: { shirt: '#e9e6f2', shirtDark: '#bdb8cc', energy: '#ff7ad1', energy2: '#ffe0f4' } },
      { id: 'bena_base', char: 'bena', name: 'Classique', price: 0, cur: 'gold', pal: {} },
      { id: 'bena_noir', char: 'bena', name: 'Kimono Noir', price: 1800, cur: 'gold',
        pal: { jacket: '#2b2830', jacketDark: '#17151a', energy: '#ff5a3a', energy2: '#ffd9c8' } },
      { id: 'bena_azur', char: 'bena', name: 'Lutteur Azur', price: 225, cur: 'coins',
        pal: { shirt: '#2a7bd8', energy: '#5fc8ff', energy2: '#e0f6ff' } },
      { id: 'bena_imprevisible', char: 'bena', name: 'L\'Imprévisible', price: -1, cur: 'gold', story: true,
        splash: 'assets/histoire/tenues/bena.webp', pal: { jacket: '#d89a22', jacketDark: '#1d1b20', energy: '#ffc83a', energy2: '#fff3cf' } },
      { id: 'tyzus_base', char: 'tyzus', name: 'Classique', price: 0, cur: 'gold', pal: {} },
      { id: 'tyzus_violet', char: 'tyzus', name: 'Mode Streamer', price: 1800, cur: 'gold',
        pal: { shirt: '#5b2a9a', energy: '#d06bff', energy2: '#f6e2ff' } },
      { id: 'tyzus_quatorze', char: 'tyzus', name: 'Quatorze Jours', price: -1, cur: 'gold', story: true,
        splash: 'assets/histoire/tenues/tyzus.webp', pal: { shirt: '#3b4675', energy: '#4f8ad8', energy2: '#dce8ff' } },
      { id: 'tyzus_blanc', char: 'tyzus', name: 'Tenue Blanche', price: 225, cur: 'coins',
        pal: { shirt: '#d8d4e6', energy: '#5fa8ff', energy2: '#e2efff' } },
      { id: 'toumi_base', char: 'toumi', name: 'Classique', price: 0, cur: 'gold', pal: {} },
      { id: 'toumi_noir', char: 'toumi', name: 'Veste Noire', price: 1800, cur: 'gold',
        pal: { jacket: '#34323c', jacketDark: '#1e1d24', energy: '#c8c8d8', energy2: '#ffffff' } },
      { id: 'toumi_bresil', char: 'toumi', name: 'Maillot Brésil', price: 225, cur: 'coins',
        pal: { jacket: '#ffd21f', jacketDark: '#c9a20f', energy: '#2fd36a', energy2: '#e6ffe8' } },
      { id: 'toumi_sansmasque', char: 'toumi', name: 'Sans Masque', price: -1, cur: 'gold', story: true,
        splash: 'assets/histoire/tenues/toumi.webp', pal: { jacket: '#f6f4f8', jacketDark: '#c4202a', energy: '#ff5a5a', energy2: '#ffffff' } },
      { id: 'yac6_base', char: 'yac6', name: 'Classique', price: 0, cur: 'gold', pal: {} },
      { id: 'yac6_bleu', char: 'yac6', name: 'Maillot Bleu', price: 1800, cur: 'gold',
        pal: { shirt: '#2a6bd8', shirtDark: '#1a4a9e', energy: '#4fb4ff', energy2: '#dff2ff' } },
      // tenue gagnée dans le mode Histoire (jamais en vente)
      { id: 'yac6_gardien', char: 'yac6', name: 'Coach de l\'Urban', price: -1, cur: 'gold', story: true,
        splash: 'assets/histoire/tenues/yac6.webp',
        pal: { shirt: '#1f5a36', shirtDark: '#143a24', energy: '#3fe6b0', energy2: '#e0fff4' } },
      { id: 'yac6_noir', char: 'yac6', name: 'Tout en Noir', price: 225, cur: 'coins',
        pal: { shirt: '#3a3640', shirtDark: '#24212a', energy: '#c99bff', energy2: '#f2e6ff' } },
      { id: 'ngako_base', char: 'ngako', name: 'Classique', price: 0, cur: 'gold', pal: {} },
      { id: 'ngako_bleu', char: 'ngako', name: 'Veste Bleue', price: 1800, cur: 'gold',
        pal: { jacket: '#2a6bd8', jacketDark: '#1a4a9e', energy: '#4fb4ff', energy2: '#dff2ff' } },
      { id: 'ngako_vert', char: 'ngako', name: 'Veste Verte', price: 225, cur: 'coins',
        pal: { jacket: '#1f9a4a', jacketDark: '#136a30', energy: '#ffd23a', energy2: '#fff4c2' } },
      { id: 'ngako_defile', char: 'ngako', name: 'Défilé des Caillols', price: -1, cur: 'gold', story: true,
        splash: 'assets/histoire/tenues/ngako.webp', pal: { jacket: '#efe0c8', jacketDark: '#6b1530', energy: '#ffd9a8', energy2: '#fff6e8' } },
      { id: 'tkn_base', char: 'tkn', name: 'Classique', price: 0, cur: 'gold', pal: {} },
      { id: 'tkn_bleu', char: 'tkn', name: 'Tee-shirt Bleu', price: 1800, cur: 'gold',
        pal: { shirt: '#2a6bd8', shirtDark: '#1a4a9e', energy: '#4fb4ff', energy2: '#dff2ff' } },
      { id: 'tkn_noir', char: 'tkn', name: 'Tout en Noir', price: 225, cur: 'coins',
        pal: { shirt: '#3a3640', shirtDark: '#24212a', energy: '#c99bff', energy2: '#f2e6ff' } },
      { id: 'tkn_maitre', char: 'tkn', name: 'Maître Nadir', price: -1, cur: 'gold', story: true,
        splash: 'assets/histoire/tenues/tkn.webp', pal: { shirt: '#221e2a', shirtDark: '#141119', energy: '#ffd76a', energy2: '#fff4d2' } },
      { id: 'toyran_base', char: 'toyran', name: 'Classique', price: 0, cur: 'gold', pal: {} }
    ],
    // dessins et animations : js/cosmetiques.js
    emotes: [
      { id: 'salut', name: 'Wesh la team', desc: 'Il saute sur place pour dire bonjour à tout le monde.', pose: 'wave', price: 0, cur: 'gold' },
      { id: 'facile', name: 'Petite sieste', desc: 'Parasol, serviette, dodo. En plein combat.', pose: 'cross', price: 0, cur: 'gold' },
      { id: 'gg', name: 'GG de l\'espace', desc: 'Deux lettres énormes tombent du ciel.', pose: 'wave', price: 600, cur: 'gold' },
      { id: 'rire', name: 'Mort de rire', desc: 'Il rigole tellement qu\'il finit par terre.', pose: 'cross', price: 800, cur: 'gold' },
      { id: 'prout', name: 'C\'est pas moi', desc: 'Il lâche une bombe, puis il fait l\'innocent.', pose: 'cross', price: 1000, cur: 'gold' },
      { id: 'feu', name: 'Sol brûlant', desc: 'Le sol prend feu, il court sur place.', pose: 'victory', price: 1200, cur: 'gold' },
      { id: 'match', name: 'T\'as fait quoi ?', desc: '« Et toi, t\'as fait quoi dans le match ? » La feuille de match fait mal.', pose: 'wave', price: 1400, cur: 'gold' },
      { id: 'fioun', name: 'Sale fioun', desc: 'Il le crie bien en face, puis il se retourne et il remue.', pose: 'wave', price: 1400, cur: 'gold' },
      { id: 'dog', name: 'Oh le dog', desc: 'Le chiot de Branlyx, le grand chien doré, puis toute la meute.', pose: 'victory', price: 1800, cur: 'gold' },
      { id: 'toupie', name: 'Toupie', desc: 'Breakdance sur la tête, avec le carton et le gros poste.', pose: 'dance', price: 1800, cur: 'gold' },
      { id: 'danse', name: 'Disco du Vieux-Port', desc: 'Boule à facettes, dalles lumineuses, huit temps de danse.', pose: 'dance', price: 60, cur: 'coins' },
      { id: 'moonwalk', name: 'Moonwalk', desc: 'Il glisse à reculons sous le projecteur.', pose: 'dance', price: 90, cur: 'coins' },
      { id: 'fumi', name: 'Ambiance de virage', desc: 'Fumigènes, écharpe et tout le stade qui chante.', pose: 'victory', price: 120, cur: 'coins' }
    ],
    podiums: [
      { id: 'classique', name: 'Coffre à jouets', desc: 'Le coffre, les cubes et le ballon.', price: 0, cur: 'gold', colors: ['#14215c', '#3a56d6'] },
      { id: 'or', name: 'Salle du trône', desc: 'Tapis rouge, trône doré et tas de pièces.', price: 2000, cur: 'gold', colors: ['#5a1030', '#a8284a'] },
      { id: 'port', name: 'Pointu du Vieux-Port', desc: 'Ton Toy pose sur sa barque, au milieu des vagues.', price: 2400, cur: 'gold', colors: ['#ff9a5a', '#ffb87a'] },
      { id: 'cosmos', name: 'Petite planète', desc: 'Une planète rien qu\'à lui, avec son drapeau et sa fusée.', price: 3000, cur: 'gold', colors: ['#150a35', '#3a1f7a'] },
      { id: 'neon', name: 'Salle d\'arcade', desc: 'Deux bornes et une piste qui clignote.', price: 90, cur: 'coins', colors: ['#2a0a45', '#7a1f8f'] },
      { id: 'boite', name: 'Boîte collector', desc: 'Ton Toy dans sa boîte neuve, avec son nom écrit dessus.', price: 120, cur: 'coins', colors: ['#0f4a52', '#1fa79a'] }
    ],
    koEffects: [
      { id: 'classique', name: 'Gros boum', desc: 'L\'explosion de BD, avec la fumée.', price: 0, cur: 'gold', colors: ['#ff8a1f', '#ffd23f'] },
      { id: 'pieces', name: 'En pièces', desc: 'Engrenages, ressorts, cubes : le jouet est cassé.', price: 1000, cur: 'gold', colors: ['#c9d3e6', '#ffc62e'] },
      { id: 'eclair', name: 'Coup de foudre', desc: 'Un nuage noir arrive, et la foudre tombe.', price: 1400, cur: 'gold', colors: ['#d6f8ff', '#2fb8ff'] },
      { id: 'violet', name: 'Crâne en feu', desc: 'Un crâne en flammes violettes se moque du perdant.', price: 1800, cur: 'gold', colors: ['#c98bff', '#8f34ee'] },
      { id: 'sardine', name: 'La sardine', desc: 'Celle qui a bouché le port de Marseille.', price: 2600, cur: 'gold', colors: ['#dfeaf4', '#2f9fe0'] },
      { id: 'confettis', name: 'Boîte surprise', desc: 'Un gant de boxe sur ressort et plein de confettis.', price: 75, cur: 'coins', colors: ['#ff4d6d', '#ffd23f'] },
      { id: 'tampon', name: 'Éliminé !', desc: 'Un tampon géant s\'écrase sur l\'écran.', price: 105, cur: 'coins', colors: ['#fff4e0', '#e8243c'] },
      { id: 'trounoir', name: 'Trou noir', desc: 'Il avale le perdant et les jouets autour.', price: 120, cur: 'coins', colors: ['#d39bff', '#5b17a8'] }
    ],
    missions: [
      { id: 'play5', name: 'Jouer 5 combats', stat: 'matches', goal: 5, reward: { gold: 200 } },
      { id: 'win1', name: 'Gagner 1 combat', stat: 'wins', goal: 1, reward: { gold: 150 } },
      { id: 'ko10', name: 'Faire 10 KO', stat: 'kos', goal: 10, reward: { gold: 250 } },
      { id: 'dmg1000', name: 'Infliger 1000 dégâts', stat: 'damage', goal: 1000, reward: { coins: 20 } },
      { id: 'win10', name: 'Gagner 10 combats', stat: 'wins', goal: 10, reward: { coins: 50 } },
      { id: 'tour1', name: 'Gagner un tournoi', stat: 'tournaments', goal: 1, reward: { coins: 100 } },
      { id: 'ko100', name: 'Faire 100 KO', stat: 'kos', goal: 100, reward: { gold: 1000 } }
    ],
    daily: [
      { gold: 80 }, { gold: 100 }, { gold: 150 }, { coins: 10 }, { gold: 200 }, { gold: 250 }, { coins: 50 }
    ]
  };

  function defaults() {
    return {
      name: 'Joueur',
      gold: 1000,
      coins: 50,
      xp: 0,
      owned: {
        legends: [], // le premier Toy est choisi (et offert) au premier lancement
        skins: ['elsaho_base', 'nasta_base', 'banane_base', 'dadil_base', 'branlyx_base', 'mtn_base', 'yohan_base', 'bena_base', 'tyzus_base', 'toumi_base', 'yac6_base', 'ngako_base', 'tkn_base'],
        emotes: ['salut', 'facile'],
        podiums: ['classique'],
        koEffects: ['classique']
      },
      equip: {
        skin: { elsaho: 'elsaho_base', nasta: 'nasta_base', banane: 'banane_base' },
        emote: 'salut',
        podium: 'classique',
        ko: 'classique'
      },
      settings: {
        master: 0.8, sfx: 0.9, music: 0.45,
        shake: true, arenes: true, suivre: true, showPct: false, touch: 'auto', tapJump: true, hitboxes: false,
        padDead: 0.25, padRumble: true, padRStick: true // manette : zone morte du stick, vibrations, stick droit = attaque
      },
      stats: { matches: 0, wins: 0, kos: 0, damage: 0, tournaments: 0, falls: 0 },
      claimed: [],
      daily: { last: '', streak: 0 },
      friends: [
        { name: 'ToyMaster', status: 'Hors ligne' },
        { name: 'Nasta_Fan', status: 'Hors ligne' }
      ],
      lastChar: null,
      musique: 'random', // musique des combats (« random » : au hasard)
      starter: null, // Toy offert au début (choisi par le joueur)
      profile: null  // 'local' = joue sur cet appareil ; plus tard 'account' (compte en ligne)
    };
  }

  function deepMerge(base, extra) {
    for (const k in extra) {
      if (k === '__proto__') continue;
      if (extra[k] && typeof extra[k] === 'object' && !Array.isArray(extra[k]) && base[k] && typeof base[k] === 'object') {
        deepMerge(base[k], extra[k]);
      } else {
        base[k] = extra[k];
      }
    }
    return base;
  }

  const Save = {
    data: null,
    load() {
      let d = defaults();
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) d = deepMerge(d, JSON.parse(raw));
        // nouveaux Toys : leurs skins de base sont toujours débloqués
        // (les Toys eux-mêmes ne sont plus offerts : un seul au choix, les autres s'achètent)
        for (const s of Catalog.skins) if (s.price === 0 && !d.owned.skins.includes(s.id)) d.owned.skins.push(s.id);
        // anciens pseudos : on retire ce qui pourrait casser l'affichage
        d.name = Save.cleanName(d.name) || 'Joueur';
      } catch (e) { /* sauvegarde corrompue : on repart de zéro */ }
      this.data = d;
      return d;
    },
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { }
    },
    reset() {
      this.data = defaults();
      this.save();
    },
    // compte du créateur (reconnu par Clerk, voir js/compte.js) : tout est ouvert, sans rien écrire dans la sauvegarde
    admin() { return !!UT.Compte && UT.Compte.brille(); },
    owns(kind, id) { return this.admin() || this.data.owned[kind].includes(id) || (!!UT.ESSAI_TOYS && UT.ESSAI_TOYS.includes(id)); }, // ESSAI_TOYS : tout ce qui est débloqué sur l'ordinateur de développement
    canAfford(price, cur) { return this.admin() || (cur === 'coins' ? this.data.coins : this.data.gold) >= price; },
    pay(price, cur) {
      if (!this.canAfford(price, cur)) return false;
      if (this.admin()) return true;
      if (cur === 'coins') this.data.coins -= price; else this.data.gold -= price;
      this.save();
      return true;
    },
    give(reward) {
      if (reward.gold) this.data.gold += reward.gold;
      if (reward.coins) this.data.coins += reward.coins;
      this.save();
    },
    buy(kind, id, price, cur) {
      if (this.owns(kind, id)) return true;
      if (!this.pay(price, cur)) return false;
      this.data.owned[kind].push(id);
      this.save();
      return true;
    },
    // ---- Profil : jouer en local (pseudo) ; les comptes en ligne viendront plus tard ----
    needsProfile() { return !this.data.profile; },
    // pseudo propre : lettres, chiffres, espace, _ . - (rien qui puisse casser l'affichage), 14 max
    cleanName(raw) {
      return String(raw || '').replace(/[^\p{L}\p{N} _.\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);
    },
    validName(raw) { return this.cleanName(raw).length >= 3; },
    setLocalProfile(name) {
      if (!this.validName(name)) return false;
      this.data.name = this.cleanName(name);
      this.data.profile = 'local';
      this.save();
      return true;
    },
    // ---- Toys : un offert au choix, les autres au même prix ----
    // Toys qu'on peut acheter (pas les personnages cachés comme Toyran)
    TOY_PRICE,
    buyableToys() { return Object.keys(Catalog.legends).filter(id => !Catalog.legends[id].secret && (!Catalog.legends[id].bientot || this.owns('legends', id))); },
    bientot(id) { const L = Catalog.legends[id]; return !!(L && L.bientot && !this.owns('legends', id)); },
    ownedToyCount() { return this.buyableToys().filter(id => this.data.owned.legends.includes(id)).length; },
    // pas encore de Toy : il faut choisir celui qui est offert
    needsStarter() { return this.ownedToyCount() === 0; },
    // -1 : pas en vente. price : prix à part (Toys en Toy Coins)
    toyPrice(id) {
      const L = Catalog.legends[id];
      if (!L || L.secret) return -1;
      if (this.owns('legends', id)) return 0;
      return L.bientot ? -1 : L.price || TOY_PRICE;
    },
    chooseStarter(id) {
      if (!this.needsStarter() || !Catalog.legends[id] || Catalog.legends[id].secret || Catalog.legends[id].bientot) return false;
      this.data.owned.legends.push(id);
      this.data.starter = id;
      this.data.lastChar = id;
      this.save();
      return true;
    },
    // Toy du joueur : le dernier joué s'il le possède, sinon le premier qu'il possède
    mainToy() {
      const d = this.data;
      if (d.lastChar && this.owns('legends', d.lastChar)) return d.lastChar;
      return this.buyableToys().find(id => this.owns('legends', id)) || d.owned.legends[0] || 'elsaho';
    },
    level() { return Math.floor(this.data.xp / 500) + 1; },
    levelProgress() { return (this.data.xp % 500) / 500; },
    // Ajoute de l'xp, renvoie le nombre de niveaux gagnés
    addXp(n) {
      const before = this.level();
      this.data.xp += n;
      const gained = this.level() - before;
      if (gained > 0) this.data.gold += 150 * gained;
      this.save();
      return gained;
    },
    // les tenues du mode Histoire se gagnent, mais leurs dessins de combat n'existent pas encore : on ne peut pas les porter
    skinFor(charId) {
      const id = this.data.equip.skin[charId] || (charId + '_base');
      return Catalog.skins.find(s => s.id === id && !s.story) || Catalog.skins.find(s => s.id === charId + '_base') || { id: charId + '_base', char: charId }; // un invité de l'histoire n'a pas de tenue
    },
    today() {
      const d = new Date();
      return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    }
  };

  UT.Catalog = Catalog;
  UT.Save = Save;
})();
