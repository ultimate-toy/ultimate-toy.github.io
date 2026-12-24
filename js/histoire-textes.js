// ============================================================
//  ULTIMATE TOY - Mode Histoire « Un Tour de Clé » : le scénario
//  (les textes et les combats ; le fonctionnement est dans histoire.js)
//
//  Une réplique : [qui, 'texte', option]
//   qui    : id d'un Toy, 'copie:<id>' (copie sans âme) ou '' (le narrateur)
//   option : 'choc' (l'image tremble), 'prout' (pareil, avec le bruit), { img: '2d2' } (grande image derrière, img: null pour l'enlever)
//  Un combat : { id, titre, but, avant, apres, joue: [Toys au choix], allie, contre: [{ c, niv, copie }], vies }
//   cle : l'adversaire a une clé dans le dos pendant le combat
//   scene : couloir et cinématique joués avant le combat, à la place de « avant » (voir histoire-scenes.js)
//  Une étape a aussi un « pourquoi » : la raison d'aller à cet endroit, montrée au début du chapitre et à la fin de celui d'avant
//   joue à 2 Toys + allie: true : celui qu'on ne prend pas se bat avec nous
// ============================================================
window.UT = window.UT || {};

// personnages qui parlent mais ne se battent pas (image dans assets/histoire)
UT.PNJ = { aubin: { name: 'Aubin', pic: 'aubin', pal: { energy: '#8fb6e8' } }, pizza: { name: 'Pizzaïolo', pic: 'pnj', cadre: [645, 0, 178], pal: { energy: '#e8503a' } } }; // cadre : [x, y, taille] de sa tête dans l'image
UT.HISTOIRE = [
  // ---------------- PROLOGUE ----------------
  {
    id: 'prologue', num: 'Prologue', titre: 'Le premier homme', lieu: 'jade',
    pourquoi: 'Marseille s\'est arrêtée. Quelqu\'un a tourné une clé, et toute la ville est devenue une collection de figurines.',
    resume: 'Elsaho se réveille au milieu d\'une ville changée en figurines.',
    combats: [
      {
        id: 'p1', titre: 'Le réveil', but: 'Retrouve tes réflexes.', tuto: 'bases', joue: ['elsaho'], vies: 3,
        contre: [{ c: 'mtn', copie: true, mannequin: true }],
        scene: 'reveil', entree: 'arene',
        apres: [
          ['elsaho', 'Ça revient. Les jambes, les poings, tout est là.'],
          ['elsaho', 'Je connais cet endroit. Je le connais même trop bien.'],
          ['', 'Dans la brume, un ressort grince. Puis un autre.']
        ]
      },
      {
        id: 'p2', titre: 'La copie', but: 'Mets la copie K.O.', joue: ['elsaho'], vies: 1,
        contre: [{ c: 'branlyx', copie: true, niv: 1 }],
        avant: [
          ['copie:branlyx', 'INTRUS. ÉVEILLÉ. RETOURNE. EN. VITRINE.'],
          ['elsaho', 'Branlyx ? Non. Le vrai m\'aurait déjà harcelé.'],
          ['copie:branlyx', 'LE MAÎTRE. A TOURNÉ. TA CLÉ. TU DOIS. OBÉIR.'],
          ['elsaho', 'Le maître, hein. Tu lui diras que la clé, je l\'ai enlevée.']
        ],
        apres: [
          ['copie:branlyx', 'LE MAÎTRE… SAIT… QUE TU ES… RÉVEILLÉ…'],
          ['elsaho', 'Quelqu\'un fabrique des copies de mes potes. Alors où sont les vrais ?']
        ]
      },
      {
        id: 'p3', titre: 'Erreur Fatale', but: 'Ta jauge est pleine : lance ton Toy Mouv !', tuto: 'mouv', equipes: true, joue: ['elsaho'], vies: 2, jauge: true,
        contre: [{ c: 'toumi', copie: true, niv: 1 }, { c: 'ngako', copie: true, niv: 1 }],
        avant: [
          ['copie:toumi', 'CIBLE. TROUVÉE.'],
          ['copie:ngako', 'CIBLE. ENCERCLÉE.'],
          ['elsaho', 'Deux contre un ? Vous avez même pas l\'honneur en option.'],
          ['elsaho', 'Attends… C\'est quoi, cette chaleur dans mes mains ? Des lignes de code ?'],
          ['elsaho', 'Je me souviens. Ce truc-là, c\'est moi qui l\'ai écrit.', 'choc']
        ],
        apres: [
          ['elsaho', '« Erreur Fatale ». Comment je peux connaître le code de ce monde ?'],
          ['', 'Personne ne répond. Mais tout en haut de la ville, à Notre-Dame de la Garde, une lumière turquoise vient de s\'allumer.'],
          ['toyran', 'Tiens, tiens. Le premier homme est debout.'],
          ['toyran', 'Laissez-le marcher. Je veux qu\'il voie ce que sa ville est devenue.'],
          ['', 'Au fond du sanctuaire, on entend des petits bruits très rapides. Clic. Clic. Clic. Comme une manette.']
        ]
      }
    ]
  },

  // ---------------- CHAPITRE 1 ----------------
  {
    id: 'ch1', num: 'Chapitre 1', titre: 'Quatorze jours', lieu: 'jade', nuit: true, libere: 'tyzus', tenue: 'tyzus_quatorze',
    pourquoi: 'Les portes du sanctuaire viennent de se refermer : impossible de sortir. Mais une copie ne joue pas à la manette. Il y a donc quelqu\'un de vivant dans le temple.',
    resume: 'La nuit tombe sur le sanctuaire. Dans le temple, quelqu\'un joue sans jamais s\'arrêter.',
    combats: [
      {
        id: 'c1a', titre: 'Les rondes de nuit', but: 'Bats la patrouille.', joue: ['elsaho'], vies: 2,
        contre: [{ c: 'dadil', copie: true, niv: 1 }], soldats: ['h', 'g'],
        scene: 'jardins', entree: 'ronde',
        apres: [
          ['elsaho', 'Plus j\'avance vers le temple, plus il y a de gardes. Ils protègent quelque chose.'],
          ['', 'Clic. Clic. Clic. Le bruit de manette se rapproche.'],
          ['elsaho', 'Ou quelqu\'un.']
        ]
      },
      {
        id: 'c1b', titre: 'Le pont du temple', but: 'Ils sont deux et ils se couvrent.', equipes: true, joue: ['elsaho'], vies: 3,
        contre: [{ c: 'ngako', copie: true, niv: 1 }, { c: 'bena', copie: true, niv: 1 }],
        avant: [
          ['copie:ngako', 'LE PONT. EST. FERMÉ.'],
          ['copie:bena', 'LE PONT. EST. OUVERT.'],
          ['copie:ngako', '…'],
          ['copie:bena', '… FERMÉ.'],
          ['elsaho', 'Même sa copie est imprévisible. Impressionnant.']
        ],
        apres: [
          ['elsaho', 'Le pont est ouvert. Merci, les gars.'],
          ['', 'La porte du temple s\'ouvre. Clic. Clic. Clic. Ça vient de l\'intérieur.']
        ]
      },
      {
        id: 'c1c', titre: 'Le gardien du jeton', but: 'Bats Tyzus pour casser sa clé.', joue: ['elsaho'], vies: 2,
        contre: [{ c: 'tyzus', niv: 2 }], cle: true,
        scene: 'chambre', entree: 'duel',
        apres: [
          ['', 'La clé se fend, puis éclate en mille morceaux.', 'choc'],
          ['tyzus', 'Hein ? Quoi ? On est quel jour ?'],
          ['elsaho', 'Aucune idée. Toute la ville est arrêtée.'],
          ['tyzus', 'Et mon jeton ? Il est où, mon jeton ?!'],
          ['elsaho', 'Dans ta main, Ty.'],
          ['tyzus', 'Ah. Ouf.'],
          ['elsaho', 'Il s\'est passé quoi, ici ?'],
          ['tyzus', 'J\'ai tout vu, moi. Je dormais pas. Un type avec un masque est passé dans les rues, il a tourné une clé, et tout le monde s\'est figé. Après, il est venu ici, il a regardé mon jeton et il a dit…'],
          ['', '…'],
          ['elsaho', 'Il a dit quoi ?'],
          ['', 'Zzzzzz.'],
          ['elsaho', 'TYZUS !', 'choc'],
          ['tyzus', 'JE DORS PAS ! Il a dit que mon jeton faisait partie de la magie. Voilà. Je dormais pas.']
        ]
      },
      {
        id: 'c1d', titre: 'Deux contre deux', but: 'Choisis ton Toy. L\'autre se bat avec toi.', equipes: true, allie: true, joue: ['tyzus', 'elsaho'], vies: 2,
        contre: [{ c: 'tkn', copie: true, niv: 2 }, { c: 'yohan', copie: true, niv: 2 }],
        avant: [
          ['tyzus', 'Il s\'appelle Toyran. Il a figé toute la ville, et il la fait combattre pour s\'amuser.'],
          ['elsaho', 'Et nos potes ?'],
          ['tyzus', 'Un peu partout dans Marseille. Avec une clé dans le dos, comme moi. Ils savent même plus qui ils sont.'],
          ['copie:yohan', 'ALERTE. LE GARDIEN. A FAIT. UNE PAUSE.'],
          ['tyzus', 'UNE PAUSE ?! Retire ça tout de suite. RETIRE ÇA.'],
          ['copie:tkn', 'NOUS ALLONS. PLAIDER. AVEC NOS POINGS.'],
          ['elsaho', 'Prêt, Ty ?'],
          ['tyzus', 'Quatorze jours que j\'attends un vrai deux contre deux.']
        ],
        apres: [
          ['tyzus', 'Top 1.'],
          ['elsaho', 'Y avait que deux équipes.'],
          ['tyzus', 'Top 1 quand même.']
        ]
      },
      {
        id: 'c1e', titre: 'Le salut du Tyran', but: 'Bats les gardes d\'élite avant l\'aube.', equipes: true, allie: true, joue: ['elsaho', 'tyzus'], vies: 3, jauge: true,
        contre: [{ c: 'nasta', copie: true, niv: 3 }, { c: 'banane', copie: true, niv: 2 }], soldats: ['H', 'G'],
        avant: [
          ['', 'Le ciel devient turquoise. Une voix descend de la colline et remplit toute la ville.', 'choc'],
          ['toyran', 'Bonsoir, Elsaho.'],
          ['elsaho', 'Tu connais mon nom.'],
          ['toyran', 'Je connais mieux que ton nom. Je sais ce que tu as fait. Et je sais ce que tu n\'as PAS fait.'],
          ['elsaho', 'De quoi tu parles ?'],
          ['toyran', 'Tu ne t\'en souviens pas ? Comme c\'est pratique.'],
          ['toyran', 'Je t\'envoie un cadeau de bienvenue. Essaie de tenir jusqu\'à l\'aube.'],
          ['tyzus', 'Jusqu\'à l\'aube ? C\'est tout ? Il sait à qui il parle ?'],
          ['elsaho', 'Il a l\'air de bien me connaître. Moi, je l\'ai jamais vu de ma vie… Je crois.']
        ],
        apres: [
          ['', 'Le soleil se lève. Les deux copies tombent en poussière turquoise. Les portes du sanctuaire se rouvrent.'],
          ['tyzus', 'Bon. On fait quoi, maintenant ?'],
          ['elsaho', 'On va les chercher. Tous. Quartier par quartier. Et après, on monte là-haut.'],
          ['tyzus', 'Commence par l\'Urban. De ma fenêtre, j\'entends quelqu\'un hurler que tout le monde est en retard pour le foot en salle.'],
          ['elsaho', '… Manoxlababy.'],
          ['tyzus', 'Et un autre bruit, aussi. Plus grave. Comme un ballon qui se dégonfle.'],
          ['elsaho', '… Yac6.'],
          ['elsaho', 'Prends ton jeton. Si Toyran s\'y intéresse, il reste avec nous.'],
          ['tyzus', 'De toute façon, il me quitte jamais. On y va ? Je dormirai plus tard.']
        ]
      }
    ]
  },

  // ---------------- CHAPITRE 2 ----------------
  {
    id: 'ch2', num: 'Chapitre 2', titre: 'Le débat', lieu: 'urban', libere: ['yac6', 'yohan'], tenue: ['yac6_gardien', 'yohan_perdu'],
    pourquoi: 'De sa fenêtre, Tyzus entend Manoxlababy hurler que tout le monde est en retard pour le foot en salle. Yac6 est avec lui : ils attendent les autres depuis tout à l\'heure.',
    resume: 'Yac6 et Manoxlababy attendent les autres pour le foot en salle. Personne ne vient, et quelqu\'un pète.',
    combats: [
      {
        id: 'c2a', titre: 'En retard', but: 'Bats Yac6 pour casser sa clé.', joue: ['elsaho'], vies: 2,
        contre: [{ c: 'yac6', niv: 2 }], cle: true,
        scene: 'urban', entree: 'terrain',
        apres: [
          ['', 'La clé se fend, puis éclate en mille morceaux.', 'choc'],
          ['yac6', 'Ouh là. Ouh là là. J\'ai le dos bloqué. C\'est qui qui m\'a cogné comme ça ?'],
          ['elsaho', 'C\'est moi. Désolé, Yac.'],
          ['yac6', 'Elsaho ? Mon gars ! T\'as pas changé. Moi non plus, je suis toujours magnifique.'],
          ['yohan', 'C\'est fini, les câlins ? Je veux un VRAI match !'],
          ['elsaho', 'Lui, il a encore sa clé.'],
          ['yac6', 'Oh, tu sais, il crie pareil sans.']
        ]
      },
      {
        id: 'c2b', titre: 'L\'équipe d\'en face', but: 'Choisis ton Toy. L\'autre se bat avec toi.', equipes: true, allie: true, joue: ['yac6', 'elsaho'], vies: 2,
        contre: [{ c: 'ngako', copie: true, niv: 2 }, { c: 'dadil', copie: true, niv: 2 }],
        avant: [
          ['elsaho', 'Yac. T\'as vu celui qui t\'a mis cette clé dans le dos ?'],
          ['yac6', 'Pas son visage. Juste une capuche, et deux yeux turquoise dans le noir. Et là, il s\'est penché vers moi, et il a dit…'],
          ['', 'PROOOOUT.', 'prout'],
          ['yac6', 'Elsaho. Pas au moment important.'],
          ['elsaho', 'C\'ÉTAIT TOI !'],
          ['yohan', 'ENCORE LUI ?! Mais ouvrez une porte, quelqu\'un !'],
          ['yac6', '… il a dit : « Tu leur diras que c\'est Toyran. » Voilà. Sans le bruit, c\'était très impressionnant.'],
          ['elsaho', 'Encore lui. Mais qu\'est-ce qu\'on lui a fait ?'],
          ['yac6', 'Ça, personne le sait.'],
          ['copie:ngako', 'ÉQUIPE ADVERSE. EN PLACE.'],
          ['yohan', 'Ah, ben voilà ! Eux, au moins, ils sont à l\'heure !'],
          ['copie:dadil', 'ON VA. VOUS METTRE. DIX À ZÉRO. ESPÈCES DE FIONS.']
        ],
        apres: [
          ['yac6', 'Ha ! T\'as vu ça ? La technique, mon gars ! La TECHNIQUE !'],
          ['elsaho', 'T\'as surtout crié tout le combat.'],
          ['yohan', 'C\'était nul. Moi, je les aurais battus tout seul. Les yeux fermés.'],
          ['elsaho', 'Alors viens. Un contre un.'],
          ['yohan', 'D\'accord. Mais au plateau de débat. D\'abord je gagne avec les mots, après avec les poings.']
        ]
      },
      {
        id: 'c2c', titre: 'Le grand débat', but: 'Bats Manoxlababy.', joue: ['elsaho'], vies: 2,
        contre: [{ c: 'yohan', niv: 2 }], cle: true,
        scene: 'debat', entree: 'plateau',
        apres: [
          ['yohan', 'J\'ai pas perdu.', { img: '2d2' }],
          ['elsaho', 'Manox. T\'es allongé par terre.'],
          ['yohan', 'Je me repose. C\'est une stratégie.'],
          ['elsaho', 'T\'as plus de vies.'],
          ['yohan', 'Et alors ? Tu sais qui d\'autre est toujours allongé ? Les rois. Dans les tableaux.'],
          ['', 'Dans son dos, la clé s\'est fendue. Mais elle tourne encore.', { img: null }],
          ['yohan', 'DEUXIÈME MANCHE !', 'choc']
        ]
      },
      {
        id: 'c2d', titre: 'La deuxième manche', but: 'Bats Manoxlababy. Encore.', joue: ['elsaho'], vies: 2,
        contre: [{ c: 'yohan', niv: 3 }], cle: true,
        avant: [
          ['yac6', 'Je fais l\'arbitre. À vos marques… Prêts…'],
          ['', 'PROOOOUT.', 'prout'],
          ['yac6', 'Voilà. C\'était le coup d\'envoi.'],
          ['yohan', 'ELSAHO, ARRÊTE DE PÉTER !'],
          ['elsaho', 'Mais il vient de le DIRE !']
        ],
        apres: [
          ['', 'Cette fois, la clé éclate pour de bon.', 'choc'],
          ['yohan', '… Attends. Il est quelle heure ?'],
          ['elsaho', 'Toute la ville est arrêtée, Manox. Les autres étaient figés.'],
          ['yohan', 'Donc… personne était en retard ?'],
          ['elsaho', 'Personne.'],
          ['yohan', 'Je leur crie dessus depuis trois jours.'],
          ['yac6', 'Eux, ils t\'ont pas entendu. Moi, si.'],
          ['elsaho', 'Et du coup, t\'as perdu, ou pas ?'],
          ['yohan', 'J\'ai… pas gagné.'],
          ['elsaho', 'Je prends.']
        ]
      },
      {
        id: 'c2e', titre: 'La convocation', but: 'Choisis ton Toy et bats les gardes de l\'avocat.', equipes: true, allie: true, joue: ['yohan', 'yac6', 'elsaho'], vies: 3, jauge: true,
        contre: [{ c: 'branlyx', copie: true, niv: 3 }, { c: 'mtn', copie: true, niv: 2 }], soldats: ['g', 'c'],
        avant: [
          ['', 'La porte de la salle s\'ouvre. Quelqu\'un entre avec un énorme dossier sous le bras.'],
          ['tkn', 'Excusez-moi de vous déranger. Monsieur Elsaho, c\'est bien vous ?'],
          ['elsaho', 'Nadir ?!'],
          ['tkn', 'Maître Nadir, avocat du Maître. Vous êtes accusé d\'être sorti de votre vitrine sans autorisation.'],
          ['yohan', 'OBJECTION !', 'choc'],
          ['tkn', 'Votre procès a lieu à la Cité Air Bel. Merci de ne pas être en retard.'],
          ['yohan', 'Ah ! LUI, il comprend !'],
          ['tkn', 'En attendant, mes collègues vont vous tenir compagnie. Bonne journée à tous.'],
          ['copie:branlyx', 'T\'AS VU. MES MESSAGES ? T\'AS VU ? T\'AS VU ?'],
          ['elsaho', 'Même sa copie harcèle les gens.']
        ],
        apres: [
          ['yac6', 'Vous avez vu son dossier ? J\'ai lu par-dessus son épaule. C\'est la liste de tous les Toys figés. Avec les adresses.'],
          ['elsaho', 'Avec ça, on peut tous les retrouver. On va à Air Bel.'],
          ['yohan', 'Et cette fois, PERSONNE est en retard.'],
          ['tyzus', 'Hein ? Quoi ? C\'est fini ? On a gagné ?'],
          ['', 'PROOOOUT.', 'prout'],
          ['yac6', 'Elsaho…'],
          ['yohan', 'ELSAHO !'],
          ['elsaho', '… J\'abandonne.']
        ]
      }
    ]
  },

  // ---------------- CHAPITRE 3 ----------------
  // combat.lieu : arène faite pour l'histoire (images à charger), fond : image derrière les dialogues, bosses : dos d'âne pendant le combat
  {
    id: 'ch3', num: 'Chapitre 3', titre: 'L\'avocat', lieu: 'cite', libere: 'tkn', tenue: 'tkn_maitre',
    pourquoi: 'Yac6 a vu passer l\'avocat du Tyran avec un gros dossier : la liste de tous les Toys figés. Pour retrouver les autres, il faut ce dossier, et il est à Air Bel.',
    resume: 'Nadir a monté un tribunal au pied des immeubles. Elsaho est accusé de tout. Surtout du pet.',
    combats: [
      {
        id: 'c3a', titre: 'Les témoins', but: 'Fais taire les deux faux témoins.', equipes: true, allie: true, joue: ['elsaho', 'yac6'], vies: 2,
        contre: [{ c: 'toumi', copie: true, niv: 2 }, { c: 'bena', copie: true, niv: 2 }],
        scene: 'airbel', entree: 'audience',
        apres: [
          ['tkn', 'Les témoins sont… indisposés. Le tribunal en prend note.'],
          ['yac6', 'Bien joué, mon gars. Moi, je les ai fatigués avec mon regard.'],
          ['yohan', 'STOP ! J\'ai une question. Qui défend Elsaho ?'],
          ['tkn', 'Personne. Il n\'a pas rempli le formulaire.'],
          ['yohan', 'Alors c\'est MOI. OBJECTION !', 'choc'],
          ['elsaho', 'Oh non.']
        ]
      },
      {
        id: 'c3b', titre: 'Objection !', but: 'Bats la copie de Manoxlababy.', joue: ['yohan'], vies: 2, jauge: true,
        contre: [{ c: 'yohan', copie: true, niv: 3 }],
        avant: [
          ['yohan', 'Mon client est coupable. MAIS il a pas perdu. Et moi non plus, j\'ai jamais perdu.'],
          ['elsaho', 'C\'est ça, ma défense ?'],
          ['tkn', 'Jamais perdu ? Intéressant. J\'appelle à la barre… vous-même.'],
          ['copie:yohan', 'J\'AI DÉJÀ PERDU. PLUSIEURS FOIS.'],
          ['yohan', 'JAMAIS J\'AI DIT ÇA !', 'choc'],
          ['elsaho', 'Techniquement, tout à l\'heure, à l\'Urban…'],
          ['yohan', 'TAIS-TOI ! T\'ES MON CLIENT !']
        ],
        apres: [
          ['yohan', 'Voilà. Le témoin retire ses paroles.'],
          ['tkn', 'Le tribunal est impressionné.'],
          ['elsaho', 'Donc je suis libre ?'],
          ['tkn', 'Non. Vous êtes condamné à retourner dans votre vitrine. Pour toujours.'],
          ['yohan', 'J\'ai pas perdu. C\'est LUI qui a perdu.'],
          ['elsaho', 'Merci, Maître.']
        ]
      },
      {
        id: 'c3c', titre: 'Le verdict', but: 'Bats Nadir pour casser sa clé.', joue: ['elsaho'], vies: 2,
        contre: [{ c: 'tkn', niv: 3 }], cle: true,
        avant: [
          ['tkn', 'La sentence est exécutée tout de suite. Par moi.'],
          ['elsaho', 'Nadir, c\'est moi. On a fait mille tours dans ta Picasso !'],
          ['tkn', 'La… Picasso ?'],
          ['', 'Dans son dos, la clé ralentit. Puis elle repart de plus belle.', 'choc'],
          ['tkn', 'OBJECTION REJETÉE !']
        ],
        apres: [
          ['', 'La clé de Nadir se brise net.', 'choc'],
          ['tkn', '… Attends. Je défendais QUI, là ?'],
          ['elsaho', 'Toyran.'],
          ['tkn', 'MOI ?! Mais je me bats pour le pouvoir de l\'amitié ! Toute ma carrière !'],
          ['elsaho', 'Tu viens de me condamner à vie.'],
          ['tkn', 'Je fais appel. Tout de suite. Acquitté ! Tout le monde est acquitté !'],
          ['yac6', 'Même Elsaho, pour le pet ?'],
          ['tkn', 'Ah, non. Ça, c\'est un autre dossier.'],
          ['elsaho', 'Justement, le dossier. Il y a tous les Toys, dedans ?'],
          ['tkn', 'Tous. Remontés de force, un par un. Sauf un. Lui, il a signé. De son plein gré.'],
          ['tkn', 'Unity.'],
          ['elsaho', 'Unity ? Impossible.'],
          ['tkn', 'Il est à la Terrasse du Port. Montez. J\'ai la Picasso.']
        ]
      },
      {
        id: 'c3d', titre: 'Le toit de la Picasso', but: 'Ne tombe pas de la voiture ! Saute quand Nadir crie « Dos d\'âne ».', joue: ['elsaho'], vies: 3,
        contre: [{ c: 'banane', copie: true, niv: 3 }],
        lieu: '_picasso', images: ['3f', '3-picasso', '3d2'], fond: '3f', bosses: true, entree: 'toit',
        apres: [
          ['elsaho', 'Retour à l\'expéditeur.'],
          ['tkn', 'Tout va bien, là-haut ?'],
          ['elsaho', 'Regarde la ROUTE, Nadir !']
        ]
      },
      {
        id: 'c3e', titre: 'Dernière ligne droite', but: 'Choisis ton Toy et vide le toit.', equipes: true, allie: true, joue: ['elsaho', 'yohan'], vies: 3, jauge: true,
        contre: [{ c: 'ngako', copie: true, niv: 3 }, { c: 'dadil', copie: true, niv: 2 }],
        lieu: '_picasso', images: ['3f', '3-picasso'], fond: '3f', bosses: true,
        avant: [
          ['copie:ngako', 'CONTRÔLE ROUTIER. DESCENDEZ.'],
          ['copie:dadil', 'VOUS ROULEZ COMME DES FIONS.'],
          ['tkn', 'Alors ça, c\'est de la diffamation !'],
          ['yohan', 'Pousse-toi, Elsaho, je monte ! S\'ils nous arrêtent, on sera EN RETARD !'],
          ['elsaho', 'En retard à QUOI ? On a pas de rendez-vous !'],
          ['yohan', 'ENCORE PIRE !']
        ],
        apres: [
          ['tkn', 'Terminus ! La Terrasse du Port. Et on est à l\'heure.'],
          ['yohan', '… Enfin quelqu\'un de sérieux.'],
          ['tyzus', 'On est où ? C\'est le matin ?'],
          ['tkn', 'Regardez. Le contrat d\'Unity. Pas de clé forcée, pas de menace. Juste une signature, et une promesse de Toyran.'],
          ['elsaho', 'Une promesse de quoi ?'],
          ['tkn', 'C\'est écrit en tout petit. « Le Maître lui rendra ce qu\'il a perdu. »'],
          ['elsaho', 'Alors on va lui demander.'],
          ['', 'PROOOOUT.', 'prout'],
          ['tkn', 'PAS DANS LA PICASSO !'],
          ['yac6', 'Elsaho… Dans la voiture de Nadir…'],
          ['elsaho', 'Je suis TOUJOURS sur le toit.']
        ]
      }
    ]
  },

  // ---------------- CHAPITRE 4 ----------------
  // Unity n'a pas de clé dans le dos : il a signé. Il n'y a donc rien à casser, il faut le convaincre
  {
    id: 'ch4', num: 'Chapitre 4', titre: 'Le pacte du roi', lieu: 'port', libere: 'mtn', tenue: 'mtn_sansreine',
    pourquoi: 'Dans le dossier de Nadir, un seul contrat est signé de plein gré : celui d\'Unity. Direction la Terrasse du Port en Picasso, pour comprendre pourquoi il a fait ça.',
    resume: 'Le King of Pigeons règne sur un port vide, à côté d\'un trône où personne ne s\'assoit.',
    combats: [
      {
        id: 'c4a', titre: 'La garde royale', but: 'Bats les deux gardes du roi.', equipes: true, allie: true, joue: ['elsaho', 'tkn'], vies: 2,
        contre: [{ c: 'branlyx', copie: true, niv: 2 }, { c: 'nasta', copie: true, niv: 2 }], soldats: ['g', 'v', 'h', 'c'],
        scene: 'port', entree: 'gardes',
        apres: [
          ['tkn', 'Deux gardes à terre. Je note : légitime défense.'],
          ['elsaho', 'C\'est nous qui avons attaqué.'],
          ['tkn', 'Je note : TRÈS légitime défense.'],
          ['yohan', 'Et Tyzus ? Il est OÙ, Tyzus ?!'],
          ['yac6', 'Il dort dans la voiture, le petit. Avec son jeton dans les bras. C\'est mignon.'],
          ['elsaho', 'Vous l\'avez laissé TOUT SEUL avec le jeton ?!', 'choc']
        ]
      },
      {
        id: 'c4b', titre: 'Le faux Elsaho', but: 'Protège le jeton. Bats la copie d\'Elsaho.', joue: ['tyzus'], vies: 2, jauge: true,
        contre: [{ c: 'elsaho', copie: true, niv: 3 }],
        avant: [
          ['', 'Pendant ce temps, sur le quai, à côté de la Picasso.'],
          ['tyzus', 'Zzz… Encore deux minutes… Je suis dans la zone…'],
          ['copie:elsaho', 'TYZUS. C\'EST MOI. ELSAHO. DONNE LE JETON.'],
          ['tyzus', 'Hmm ? Elsaho ? T\'es tout bleu. T\'as froid ?'],
          ['copie:elsaho', 'OUI. DONNE LE JETON.'],
          ['tyzus', 'Attends. Le vrai Elsaho m\'a pas demandé mon jeton. Il m\'a demandé si j\'avais MANGÉ.'],
          ['copie:elsaho', 'TU AS MANGÉ ? DONNE LE JETON.'],
          ['tyzus', 'Ok. Là, tu m\'as réveillé pour de bon.', 'choc']
        ],
        apres: [
          ['elsaho', 'Tyzus ! Le jeton ?!'],
          ['tyzus', 'Il est là. Je t\'ai cassé la figure, désolé.'],
          ['elsaho', 'À MOI ?'],
          ['tyzus', 'À un toi. Plus bleu.'],
          ['tkn', 'Une copie envoyée exprès pour le jeton. Donc Toyran en a besoin.'],
          ['elsaho', 'Il ne quitte plus notre vue. Et maintenant, le roi.']
        ]
      },
      {
        id: 'c4c', titre: 'Le King of Pigeons', but: 'Bats Unity. Le vrai, cette fois.', joue: ['elsaho'], vies: 2,
        contre: [{ c: 'mtn', niv: 3 }],
        scene: 'trone', entree: 'roi',
        apres: [
          ['mtn', 'Vas-y. Casse ma clé. Libère-moi, comme les autres.'],
          ['elsaho', 'T\'en as pas, Unity. Personne te contrôle.'],
          ['mtn', '… Je sais. C\'est ça, le pire.'],
          ['mtn', 'Il est venu une nuit. Il m\'a montré son portrait. Celui de Fatima.', { img: '4d2' }],
          ['mtn', 'Il m\'a dit : « Signe, et je te rendrai ce que tu as perdu. » Alors j\'ai signé. Sans lire.', { img: '4d2' }],
          ['tkn', 'SANS LIRE ?!', 'choc'],
          ['mtn', 'Toyran ! J\'ai gardé ton port ! J\'ai tenu ma parole ! Rends-moi ce que j\'ai perdu !', { img: null }],
          ['toyran', 'Mais bien sûr. Un contrat est un contrat.'],
          ['toyran', 'À huit ans, tu as perdu ton premier pigeon. Le voilà.'],
          ['', 'Un vieux pigeon gris se pose sur l\'épaule d\'Unity.'],
          ['mtn', '… Bellingham ?'],
          ['elsaho', 'Attends. Un fan du Barça… avec un pigeon qui s\'appelle Bellingham ?'],
          ['mtn', 'J\'avais huit ans. On fait tous des erreurs.'],
          ['toyran', 'Tu n\'as jamais perdu Fatima, Majesté. On ne perd pas ce qu\'on n\'a jamais eu.', 'choc'],
          ['tkn', 'Clause vicieuse. Légale, mais vicieuse.'],
          ['mtn', 'Il s\'est moqué de moi. Et de BELLINGHAM.'],
          ['toyran', 'Je n\'ai plus besoin d\'un roi. J\'en ai déjà un autre.']
        ]
      },
      {
        id: 'c4d', titre: 'Deux couronnes', but: 'Bats la copie d\'Unity avec le vrai.', joue: ['mtn'], vies: 2, jauge: true,
        contre: [{ c: 'mtn', copie: true, niv: 3 }],
        avant: [
          ['copie:mtn', 'JE SUIS LE ROI.'],
          ['mtn', 'Elle est droite, sa couronne. La mienne est de travers.'],
          ['elsaho', 'C\'est à ça qu\'on voit que t\'es le vrai.'],
          ['mtn', 'Reculez tous. Un port, un roi.'],
          ['yac6', 'Vas-y, mon gars. Et tiens bien Bellingham.']
        ],
        apres: [
          ['mtn', 'Le roi est tombé. Vive le roi.'],
          ['yohan', 'Bien ! On y va ? ON EST EN RETARD !'],
          ['tyzus', 'Euh… C\'est normal, les deux qui arrivent en courant ?']
        ]
      },
      {
        id: 'c4e', titre: 'Le port est à nous', but: 'Choisis ton Toy et reprends le port.', equipes: true, allie: true, joue: ['mtn', 'elsaho'], vies: 2, jauge: true,
        contre: [{ c: 'dadil', copie: true, niv: 3 }, { c: 'banane', copie: true, niv: 3 }],
        avant: [
          ['copie:dadil', 'CONTRAT ROMPU. EXPULSION. ESPÈCE DE FION.'],
          ['copie:banane', 'LIVRAISON : UNE DÉFAITE. SIGNEZ ICI.'],
          ['mtn', 'Ah non. Je signe plus RIEN.'],
          ['elsaho', 'Prêt, Majesté ?'],
          ['mtn', 'Les pigeons, avec moi !', 'choc']
        ],
        apres: [
          ['', 'Une aile bouge. Puis dix. Puis mille. Sur tout le port, les pigeons s\'envolent.', { img: '4a' }],
          ['elsaho', 'Ça va aller, toi ?'],
          ['mtn', 'J\'ai gardé un trône vide pendant des semaines. Je crois que je me parlais surtout à moi.'],
          ['elsaho', 'On est là, nous. On est cinq. Et un pigeon.'],
          ['mtn', '… Merci. Je vous dois un secret.', { img: null }],
          ['mtn', 'Toyran vit à Notre-Dame de la Garde. Mais la porte s\'ouvre avec une seule chose : le jeton de Tyzus.'],
          ['tyzus', 'JE SAVAIS que tout le monde voulait mon jeton !', 'choc'],
          ['mtn', 'Et il y a pire. Il a un espion aux Caillols, dans la bande à Ngako. Je ne sais pas qui.'],
          ['elsaho', 'Alors on fonce les prévenir.'],
          ['', 'PROOOOUT.', 'prout'],
          ['mtn', 'Elsaho… Devant BELLINGHAM ?'],
          ['elsaho', 'Lui, il me connaît depuis deux minutes, et il m\'accuse DÉJÀ.'],
          ['yac6', 'Les gens voient clair, mon gars.']
        ]
      }
    ]
  },

  // ---------------- CHAPITRE 5 ----------------
  // girouette : pendant le combat, l'adversaire n°1 change de camp toutes les 11 secondes
  {
    id: 'ch5', num: 'Chapitre 5', titre: 'La bande des Caillols', lieu: 'caillols', libere: ['ngako', 'bena', 'branlyx'], tenue: ['ngako_defile', 'bena_imprevisible', 'branlyx_granddog'],
    pourquoi: 'Unity avoue : seul le jeton de Tyzus ouvre la porte de Notre-Dame de la Garde, et Toyran a un espion dans la bande des Caillols. Il faut les prévenir avant lui.',
    resume: 'Ngako court, Bena change d\'avis, Branlyx envoie des messages. Et l\'un d\'eux est un espion.',
    combats: [
      {
        id: 'c5a', titre: 'Bienvenue aux Caillols', but: 'Bats les deux copies avec Unity.', equipes: true, allie: true, joue: ['elsaho', 'mtn'], vies: 2,
        contre: [{ c: 'ngako', copie: true, niv: 2 }, { c: 'bena', copie: true, niv: 2 }],
        scene: 'caillols', entree: 'place',
        apres: [
          ['toumi', 'Incroyable ! Vous êtes trop forts ! Heureusement que je suis avec vous !'],
          ['mtn', 'T\'étais caché derrière un arbre, Toumi.'],
          ['toumi', 'Je surveillais l\'arbre.'],
          ['elsaho', 'Ils sont où, les vrais ?'],
          ['toumi', 'Ngako est au Stade de la Pomme. Il court depuis trois jours. Il s\'arrête pas.'],
          ['toumi', 'Et sinon, le jeton de Tyzus… il est bien rangé ?'],
          ['tyzus', 'Pourquoi tu demandes ça ?'],
          ['toumi', 'Pour rien. Comme ça. Par amitié.'],
          ['yac6', 'Hmm. Je trouve ça louche. Mais j\'ai faim, aussi.']
        ]
      },
      {
        id: 'c5b', titre: 'Plus rien ne l\'arrête', but: 'Bats Ngako pour casser sa clé.', joue: ['elsaho'], vies: 2,
        contre: [{ c: 'ngako', niv: 3 }], cle: true, scene: 'course', lieu: 'pomme', images: ['5f'], fond: '5f',
        apres: [
          ['', 'La clé de Ngako se brise net.', 'choc'],
          ['ngako', '… Attends. Y a de la poussière sur ma veste ?'],
          ['elsaho', 'Ngako ! T\'es libre !'],
          ['ngako', 'Trois jours que je cours. TROIS JOURS. Avec la MÊME tenue.'],
          ['elsaho', 'C\'est ça qui te choque ?'],
          ['ngako', 'Tout le monde m\'a vu, Elsaho. Tout le monde.'],
          ['elsaho', 'Il y a un espion dans ta bande. T\'as une idée ?'],
          ['ngako', 'Bena. Personne sait jamais ce qu\'il pense. Même lui, il sait pas.']
        ]
      },
      {
        id: 'c5c', titre: 'Avec toi ou contre toi ?', but: 'Attention : Bena change de camp sans prévenir !', equipes: true, joue: ['elsaho'], vies: 3,
        contre: [{ c: 'bena', niv: 3 }, { c: 'tkn', copie: true, niv: 2 }], cle: true, girouette: true, images: ['5d2'],
        avant: [
          ['bena', 'Ah, Elsaho. Je t\'attendais. Ou pas.'],
          ['ngako', 'T\'es avec nous ou contre nous ?', { img: '5d2' }],
          ['bena', 'Oui.', { img: '5d2' }],
          ['elsaho', 'C\'était pas une question à oui ou non.', { img: '5d2' }],
          ['bena', 'Je sais. Attention derrière toi. Ou devant.', { img: null }],
          ['copie:tkn', 'LE TRIBUNAL. VOUS CONDAMNE.'],
          ['bena', 'Bon. On verra bien.']
        ],
        apres: [
          ['', 'La clé de Bena se brise. Il la regarde tomber, sans la moindre réaction.', 'choc'],
          ['bena', 'Je le savais.'],
          ['elsaho', 'Tu savais que t\'avais une clé ?'],
          ['bena', 'Non. Mais je savais que j\'allais dire ça.'],
          ['ngako', 'C\'est lui, l\'espion ! Je vous l\'avais dit !'],
          ['bena', 'Un espion, ça a UN camp secret. Moi, j\'en ai quatre.'],
          ['elsaho', '… C\'est idiot, mais ça se tient.'],
          ['bena', 'Allez voir Branlyx. Il m\'a envoyé 214 messages ce matin. Il sait forcément un truc.']
        ]
      },
      {
        id: 'c5d', titre: '214 messages', but: 'Bats Branlyx avec Bena, avant le 215e message.', joue: ['bena'], vies: 2, jauge: true,
        contre: [{ c: 'branlyx', niv: 3 }], cle: true, scene: 'repaire',
        apres: [
          ['', 'La clé de Branlyx se brise. Son téléphone vibre une dernière fois.', 'choc'],
          ['branlyx', 'LES GARS ! Vous êtes là ! Pourquoi vous répondiez pas ?!'],
          ['ngako', 'On était FIGÉS, Branlyx.'],
          ['branlyx', 'C\'est pas une raison. J\'ai mis des points d\'interrogation, en plus.'],
          ['elsaho', 'Branlyx. L\'espion de Toyran. Tu sais qui c\'est ?'],
          ['branlyx', 'Bah oui, je vous l\'ai écrit ! Message 87 !'],
          ['bena', 'Personne a lu le message 87.'],
          ['branlyx', 'Vous lisez PAS mes messages ?!', 'choc'],
          ['copie:tyzus', 'INTRUS REPÉRÉS. TOUTES LES UNITÉS.'],
          ['elsaho', 'Tu nous diras ça après. Ils arrivent !']
        ]
      },
      {
        id: 'c5e', titre: 'Le message 87', but: 'Choisis ton Toy et défends la place.', equipes: true, allie: true, joue: ['ngako', 'bena'], vies: 2, jauge: true,
        contre: [{ c: 'tyzus', copie: true, niv: 2 }, { c: 'mtn', copie: true, niv: 2 }],
        avant: [
          ['toumi', 'Tyzus ! Tu vas pas te battre avec le jeton dans les mains ! Passe, je le garde.'],
          ['tyzus', 'Personne touche à mon jeton.'],
          ['toumi', 'C\'est MOI. C\'est Toumi. On se connaît depuis toujours.'],
          ['tyzus', '… Deux minutes. Et tu mets pas de traces de doigts.'],
          ['ngako', 'Allez, on finit ça vite. Je dois me changer.']
        ],
        apres: [
          ['ngako', 'Terminé. Et pas une tache.'],
          ['tyzus', 'Toumi ! C\'est bon, tu peux me le rendre !'],
          ['tyzus', '… Toumi ?'],
          ['branlyx', 'Message 87 : « Les gars, Toumi a une clé dans le dos. »'],
          ['elsaho', 'TOUMI !', { img: '5d3' }],
          ['toumi', 'Désolé, les gars. Vraiment. J\'ai pas le choix !', { img: '5d3' }],
          ['', 'Sur le mur, son ombre porte une énorme clé.', { img: '5d3' }],
          ['tyzus', 'MON JETON !', { img: null }],
          ['elsaho', 'Il avait dit qu\'il avait mal au dos.'],
          ['yac6', 'Et moi, j\'avais dit que c\'était louche. Personne m\'écoute.'],
          ['branlyx', 'Il est parti vers La Valentine. Je lui ai envoyé 12 messages. Il a mis « vu ».'],
          ['ngako', 'Il m\'a pris pour un figurant, dans MON quartier. On y va.'],
          ['', 'PROOOOUT.', 'prout'],
          ['bena', 'C\'est Elsaho.'],
          ['elsaho', 'Même TOI, Bena ?!'],
          ['bena', 'Ou pas.']
        ]
      }
    ]
  },

  // ---------------- CHAPITRE 6 ----------------
  // reflets : l'adversaire n°1 est le vrai, les autres sont des reflets qui reviennent toujours et échangent leur place avec lui
  {
    id: 'ch6', num: 'Chapitre 6', titre: 'Le masque', lieu: 'valentine', libere: 'toumi', tenue: 'toumi_sansmasque',
    pourquoi: 'Toumi a volé le jeton et s\'est enfui vers La Valentine. Sans jeton, pas de porte. Sans porte, pas de Toyran.',
    resume: 'Un centre commercial désert, des vitrines pleines de masques, et un ami qui ment depuis le début.',
    combats: [
      {
        id: 'c6a', titre: 'Fermeture exceptionnelle', but: 'Bats les deux copies avec Ngako.', equipes: true, allie: true, joue: ['elsaho', 'ngako'], vies: 2,
        contre: [{ c: 'toumi', copie: true, niv: 2 }, { c: 'branlyx', copie: true, niv: 2 }],
        scene: 'galerie', entree: 'verriere',
        apres: [
          ['ngako', 'Une copie de Branlyx. Au moins, celle-là, elle envoie pas de messages.'],
          ['branlyx', 'Je suis juste derrière toi, Ngako.'],
          ['ngako', '… Je sais.'],
          ['tyzus', 'On perd du temps ! Mon jeton est tout seul, dans le noir, avec un VOLEUR !'],
          ['elsaho', 'C\'est Toumi, Tyzus. C\'est notre pote.'],
          ['tyzus', 'Un pote, ça rend les jetons.'],
          ['bena', 'Il est parti par la galerie des masques. Ou pas.']
        ]
      },
      {
        id: 'c6b', titre: 'La galerie des masques', but: 'Tyzus veut son jeton. Bats les deux masques.', equipes: true, joue: ['tyzus'], vies: 3, jauge: true,
        contre: [{ c: 'toumi', copie: true, niv: 2 }, { c: 'toumi', copie: true, niv: 1 }], scene: 'masques',
        apres: [
          ['tyzus', 'Et de deux. Il en reste combien, des Toumi ?'],
          ['toumi', 'Laissez-moi tranquille ! S\'il vous plaît !'],
          ['elsaho', 'Là-haut ! Sur la nacelle !'],
          ['ngako', 'Il se balance, avec sa toile. Et moi, je dois courir. ENCORE.']
        ]
      },
      {
        id: 'c6c', titre: 'Trois Toumi, une seule clé', but: 'Frappe celui qui a une clé dans le dos : c\'est le vrai !', equipes: true, reflets: true, joue: ['elsaho'], vies: 3,
        contre: [{ c: 'toumi', niv: 2 }, { c: 'toumi', niv: 1 }, { c: 'toumi', niv: 1 }], cle: true, scene: 'toiles',
        apres: [
          ['', 'La clé se brise. Un masque blanc tombe de sa veste et se fend en deux.', 'choc'],
          ['toumi', 'C\'est bon… J\'arrête. Tiens, Tyzus. Ton jeton.', { img: '6d2' }],
          ['elsaho', 'Pourquoi, Toumi ?', { img: '6d2' }],
          ['toumi', 'Toyran m\'a réveillé avant vous. Il m\'a dit : « Tu m\'obéis, ou je les casse tous. »', { img: '6d2' }],
          ['toumi', 'Alors j\'ai mis un masque de plus. Celui du pote qui va bien. C\'était le plus lourd.', { img: '6d2' }],
          ['ngako', 'T\'aurais pu nous le dire.', { img: '6d2' }],
          ['toumi', 'J\'ai essayé. J\'ai dit que j\'avais mal au dos.', { img: '6d2' }],
          ['elsaho', '… C\'était ÇA, le message ?', { img: null }],
          ['elsaho', 'Et le masque rouge ? Tu l\'enlèves aussi ?'],
          ['toumi', 'Non. Celui-là, c\'est mon vrai visage.'],
          ['toumi', 'Elsaho… Toyran parle de toi. Tout le temps. Il te connaît depuis longtemps.'],
          ['elsaho', 'Moi ? Je l\'ai jamais vu de ma vie.'],
          ['toumi', 'Lui, il dit le contraire.'],
          ['copie:yohan', 'JETON LOCALISÉ. RÉCUPÉRATION. EN RETARD.']
        ]
      },
      {
        id: 'c6d', titre: 'À visage découvert', but: 'Défends le jeton avec Toumi. Le vrai.', equipes: true, allie: true, joue: ['toumi', 'elsaho'], vies: 2, jauge: true,
        contre: [{ c: 'yohan', copie: true, niv: 3 }, { c: 'dadil', copie: true, niv: 3 }],
        avant: [
          ['toumi', 'Ils viennent pour le jeton. C\'est ma faute. Je m\'en occupe.'],
          ['elsaho', 'On s\'en occupe. À deux.'],
          ['copie:dadil', 'RENDEZ LE JETON. ESPÈCES DE FIONS.']
        ],
        apres: [
          ['toumi', 'Ça fait du bien de se battre du bon côté.'],
          ['', 'PROOOOUT.', 'prout'],
          ['yac6', 'C\'est Elsaho. Et cette fois, j\'ai un témoin.'],
          ['toumi', 'J\'ai rien vu.'],
          ['elsaho', 'Toumi ! Tu recommences !'],
          ['tyzus', 'Silence ! Le jeton va parler. Jeton… montre-leur ta puissance !'],
          ['', 'Le jeton ne fait rien. Pas une lumière. Pas un bruit.'],
          ['tyzus', 'Il est… VIDE ?!', 'choc'],
          ['toumi', 'C\'est Nasta. Je l\'ai croisé en route. Il a pris toute l\'énergie, pour le grand tournoi du Vélodrome.'],
          ['toumi', 'Il riait. Mais bizarrement.'],
          ['ngako', 'Bizarrement comment ?'],
          ['toumi', 'Comme quelqu\'un qui veut pas qu\'on lui demande si ça va. Je connais bien.'],
          ['elsaho', '… On y va. Maintenant.']
        ]
      }
    ]
  },

  // ---------------- CHAPITRE 7 ----------------
  // melee : tout le monde contre tout le monde ; pluie : des briques de lait tombent du ciel
  // retenir : on ne bat pas Nasta, on le retient. Sa clé tourne toute seule, chaque coup la fait revenir en arrière
  {
    id: 'ch7', num: 'Chapitre 7', titre: 'Le détraqué', lieu: 'velodrome', libere: 'nasta', tenue: 'nasta_evade',
    pourquoi: 'Le jeton est récupéré, mais il est vide : son énergie alimente le grand tournoi du Vélodrome. Là-bas, Nasta rit tout seul. Sauf que cette fois, son rire sonne faux.',
    resume: 'Nasta rit tout seul dans un stade vide. Et si, cette fois, ce n\'était pas drôle ?',
    combats: [
      {
        id: 'c7a', titre: 'Le grand tournoi', but: 'Tout le monde contre tout le monde : reste le dernier debout !', melee: true, joue: ['elsaho', 'toumi'], vies: 3,
        contre: [{ c: 'bena', copie: true, niv: 1 }, { c: 'tkn', copie: true, niv: 1 }, { c: 'banane', copie: true, niv: 1 }],
        scene: ['huveaune', 'tunnel'], entree: 'pelouse',
        apres: [
          ['copie:tyzus', 'VAINQUEUR. ELSAHO. RÉCOMPENSE : UNE BRIQUE DE LAIT.'],
          ['elsaho', 'C\'est tout ? Et l\'énergie du jeton ?'],
          ['copie:tyzus', 'VOIR AVEC. L\'ORGANISATEUR. IL EST AUX VESTIAIRES. IL RIT.'],
          ['toumi', 'Elsaho… Vas-y doucement avec lui, d\'accord ?'],
          ['elsaho', 'Pourquoi ?'],
          ['toumi', 'Parce que moi aussi, je disais que tout allait bien.']
        ]
      },
      {
        id: 'c7b', titre: 'Le roi du lait', but: 'Bats Nasta. Regarde les ombres au sol : les briques tombent !', joue: ['elsaho'], vies: 2, pluie: true,
        contre: [{ c: 'nasta', niv: 2 }], scene: 'vestiaire',
        apres: [
          ['nasta', 'HAHAHA ! Encore ! Frappe encore !'],
          ['elsaho', 'Non.'],
          ['nasta', 'Allez ! C\'est drôle ! … C\'est drôle, non ?'],
          ['', 'Le rire s\'arrête. D\'un coup.', 'choc'],
          ['nasta', 'On peut plus rien faire pour moi. Je suis comme ça. Et personne peut me sauver.'],
          ['elsaho', 'Qui t\'a dit ça ?'],
          ['nasta', 'Personne. À force de rire tout seul, on finit par le croire.'],
          ['', 'Il ramasse une clé dorée dans l\'herbe et la pose dans son dos.'],
          ['nasta', 'Un tour complet, et je redeviens une figurine. Une figurine, ça a plus besoin de faire semblant.'],
          ['elsaho', 'Nasta. Lâche cette clé.'],
          ['nasta', 'Laisse-moi.'],
          ['elsaho', 'Non. Ça, jamais.']
        ]
      },
      {
        id: 'c7c', titre: 'Je te laisse pas tout seul', but: 'Retiens Nasta : chaque coup fait reculer sa clé. Ne la laisse pas faire un tour complet !', equipes: true, retenir: true, joue: ['elsaho'], vies: 3,
        contre: [{ c: 'nasta', niv: 2 }], cle: true,
        avant: [
          ['tyzus', 'On est là aussi, Nasta.'],
          ['yohan', 'Je suis même à l\'heure. C\'est dire si c\'est important.']
        ],
        apres: [
          ['', 'La clé tombe dans l\'herbe. Elle ne tourne plus.', 'choc'],
          ['nasta', 'Pourquoi vous êtes restés ?', { img: '7d2' }],
          ['elsaho', 'Parce que c\'est toi.', { img: '7d2' }],
          ['tyzus', 'T\'as pas besoin d\'être drôle pour qu\'on vienne.', { img: '7d2' }],
          ['nasta', 'Et si demain, ça va pas mieux ?', { img: '7d2' }],
          ['elsaho', 'Alors demain, on sera là aussi. Tu changes à ton rythme. Mais tu le fais plus tout seul.', { img: '7d2' }],
          ['elsaho', 'Et quand ça va pas, tu nous le dis. Même à trois heures du matin.', { img: '7d2' }],
          ['nasta', 'Même à Branlyx ?', { img: null }],
          ['branlyx', 'SURTOUT à moi ! Je réponds en deux secondes !'],
          ['nasta', '… Ha.'],
          ['nasta', 'Je promets rien. Mais je veux bien venir avec vous.'],
          ['elsaho', 'C\'est tout ce qu\'on te demande.'],
          ['copie:mtn', 'TOURNOI. NON TERMINÉ. FIGURINE. À RÉCUPÉRER.'],
          ['yohan', 'Lui, il a vraiment pas choisi son moment.']
        ]
      },
      {
        id: 'c7d', titre: 'Plus jamais tout seul', but: 'Personne ne récupère Nasta. Bats les deux gardes.', equipes: true, allie: true, joue: ['nasta', 'elsaho'], vies: 2, jauge: true,
        contre: [{ c: 'mtn', copie: true, niv: 3 }, { c: 'ngako', copie: true, niv: 2 }], soldats: ['G', 'H', 'C'],
        apres: [
          ['elsaho', 'Ça va ?'],
          ['nasta', 'Non. Mais un peu plus que tout à l\'heure.'],
          ['tyzus', 'Et… l\'énergie de mon jeton ?'],
          ['nasta', 'Ah. Ça. … Je l\'ai échangée.'],
          ['tyzus', 'Contre QUOI ?'],
          ['nasta', 'Une brique de lait.'],
          ['tyzus', 'UNE ?!', 'choc'],
          ['nasta', 'Elle était très bonne.'],
          ['', 'Tout le monde éclate de rire. Nasta aussi. Et cette fois, c\'est un vrai rire.'],
          ['', 'PROOOOUT.', 'prout'],
          ['yac6', 'C\'est Elsaho.'],
          ['nasta', 'Non, Yac. C\'est toi. Je t\'ai vu.'],
          ['elsaho', 'MERCI ! ENFIN !'],
          ['yac6', '… Bon. Moi, je dois y aller.'],
          ['elsaho', 'Nasta. L\'énergie, tu l\'as échangée à qui ?'],
          ['nasta', 'À deux anciens de Sully. Ils mangent toujours au même endroit : le Crous Canebière.']
        ]
      }
    ]
  },

  // ---------------- CHAPITRE 8 ----------------
  // dispute : Dadil et Banane se tapent dessus de temps en temps ; aubin : il sépare les deux combattants
  // chariots : des chariots de cantine traversent l'arène
  {
    id: 'ch8', num: 'Chapitre 8', titre: 'Les anciens de Sully', lieu: 'canebiere', libere: ['dadil', 'banane'], tenue: ['dadil_insupportable', 'banane_vraivisage'],
    pourquoi: 'Nasta avait échangé l\'énergie du jeton contre une brique de lait, à deux anciens de Sully. Ils mangent toujours au même endroit : le Crous Canebière.',
    resume: 'Deux amis qui se disputent, un souvenir d\'école, et un vote que personne ne voulait perdre.',
    combats: [
      {
        id: 'c8a', titre: 'La rue sans bruit', but: 'Bats les deux copies avec Nasta.', equipes: true, allie: true, joue: ['elsaho', 'nasta'], vies: 2,
        contre: [{ c: 'yac6', copie: true, niv: 2 }, { c: 'yohan', copie: true, niv: 2 }],
        scene: ['quai', 'metro', 'noailles', 'avenue'], entree: 'terrasse',
        apres: [
          ['', 'Une odeur horrible remonte la rue.'],
          ['elsaho', 'Yac. Franchement.'],
          ['yac6', 'Ah non. Pour une fois, c\'est VRAIMENT pas moi.'],
          ['nasta', 'Ça vient du Crous.'],
          ['elsaho', 'Alors Dadil est en train de manger.']
        ]
      },
      {
        id: 'c8b', titre: 'La table du fond', but: 'Quand ils se disputent, ils se tapent dessus : profites-en !', equipes: true, dispute: true, joue: ['elsaho'], vies: 3,
        contre: [{ c: 'dadil', niv: 2 }, { c: 'banane', niv: 1 }], cle: 2, scene: 'crous',
        apres: [
          ['', 'La clé de Banane se brise. Celle de Dadil se bloque : il se fige, le sourire aux lèvres.', 'choc'],
          ['banane', 'Elsaho ? … Dis-moi que j\'ai pas mangé son truc.'],
          ['elsaho', 'Non. T\'as tenu bon.'],
          ['banane', 'Il est insupportable. Il l\'a TOUJOURS été.'],
          ['elsaho', 'Alors pourquoi tu manges avec lui tous les jours ?'],
          ['banane', '…'],
          ['banane', 'Parce qu\'à Sully, on était trois.']
        ]
      },
      {
        id: 'c8c', titre: 'Un souvenir de Sully', but: 'C\'est un souvenir : joue Banane et règle la dispute.', aubin: true, joue: ['banane'], vies: 2,
        contre: [{ c: 'dadil', niv: 2 }], lieu: '_sully', images: ['8f', 'aubin'], fond: '8f', scene: 'sully',
        apres: [
          ['aubin', 'Bon. Vous avez fini ? Asseyez-vous.'],
          ['aubin', 'Dadil. Un secret, c\'est un secret.'],
          ['dadil', '… Pardon. Espèce de fion.'],
          ['aubin', 'Banane. Tu joues les mystérieux, mais celui qui rigole devant les dessins animés, c\'est lui, ton vrai visage. Et c\'est lui, notre pote.'],
          ['banane', '… Vous le dites à personne.'],
          ['', 'Le souvenir s\'efface. Après Sully, chacun est parti de son côté.', { fond: '8b' }],
          ['banane', 'C\'était lui, l\'équilibre. Sans Aubin, avec Dadil, on sait plus s\'arrêter.', { fond: '8b' }],
          ['elsaho', 'Euh… Cheveux blancs ? Pull sur les épaules ?', { fond: '8b' }],
          ['banane', 'Oui. Pourquoi ?', { fond: '8b' }],
          ['elsaho', 'Retourne-toi.', { fond: '8b' }]
        ]
      },
      {
        id: 'c8d', titre: 'Le vote', but: 'Réveille Dadil. Et saute par-dessus les chariots !', chariots: true, joue: ['banane', 'elsaho'], vies: 2,
        contre: [{ c: 'dadil', niv: 2 }], cle: true, fond: '8b',
        avant: [
          ['', 'À la table d\'à côté, une figurine aux cheveux blancs. Elle était là depuis le début.'],
          ['banane', 'AUBIN ?!', 'choc'],
          ['', 'Banane tourne la clé à l\'envers. Clac.'],
          ['aubin', 'Vous avez fini ? Parce que j\'ai TOUT entendu. Le poisson. La raclette. Tout.'],
          ['banane', 'Tu nous as manqué, toi.'],
          ['aubin', 'Si vous vous détestiez, vous auriez changé de table depuis longtemps.'],
          ['banane', '… Je déteste quand il a raison.'],
          ['aubin', 'Et Dadil ? Il est où ?'],
          ['elsaho', 'On l\'a sorti. Justement, il faut qu\'on en parle. On vote.', { img: '8d3' }],
          ['elsaho', 'Qui veut le laisser comme ça ?', { img: '8d3' }],
          ['nasta', 'MOI !', { img: '8d3' }],
          ['yac6', 'Je regarde pas. Mais moi aussi.', { img: '8d3' }],
          ['elsaho', 'Et moi. Trois voix. C\'est réglé.', { img: '8d3' }],
          ['banane', 'Contre. C\'est MON insupportable.', { img: null }],
          ['tyzus', 'Contre. Lui, au moins, il m\'a jamais réveillé.'],
          ['aubin', 'Contre. Et comme je suis l\'équilibre, ma voix compte double.'],
          ['elsaho', 'On a PERDU ?!', 'choc'],
          ['', 'La clé de Dadil repart d\'un coup.'],
          ['dadil', 'QUI A VOTÉ CONTRE MOI ?! BANDE DE FIONS !', 'choc']
        ],
        apres: [
          ['', 'La clé vole en éclats.', 'choc'],
          ['dadil', 'Vous avez vraiment voté ?'],
          ['nasta', 'C\'était très serré.'],
          ['dadil', 'Espèces de fions. … Merci d\'avoir perdu.'],
          ['banane', 'Dadil. Le truc des dessins animés. Vas-y, dis-le.'],
          ['dadil', 'Devant tout le monde ?!'],
          ['banane', 'Je regarde des dessins animés. Et je rigole. Fort. Voilà.'],
          ['elsaho', 'Banane… on le savait tous.'],
          ['copie:toumi', 'ÉNERGIE DU JETON. DÉTECTÉE. DANS LES FRITES.'],
          ['tyzus', 'DANS LES FRITES ?!', 'choc'],
          ['dadil', 'Ben quoi ? Ça les garde chaudes.']
        ]
      },
      {
        id: 'c8e', titre: 'La Sully Squad', but: 'Dadil et Banane, ensemble. Gardez l\'énergie du jeton !', equipes: true, allie: true, joue: ['dadil', 'banane'], vies: 2, jauge: true,
        contre: [{ c: 'toumi', copie: true, niv: 3 }, { c: 'branlyx', copie: true, niv: 2 }],
        avant: [
          ['copie:branlyx', 'DONNEZ. LES FRITES. DONNEZ. DONNEZ. DONNEZ.'],
          ['dadil', 'PERSONNE touche à mes frites. T\'es prêt, vieux gamin ?'],
          ['banane', 'Derrière toi, espèce de fion.'],
          ['dadil', 'Eh ! C\'est MA phrase !']
        ],
        apres: [
          ['', 'L\'énergie retourne dans le jeton de Tyzus. Il se rallume d\'un coup.', 'choc'],
          ['tyzus', 'Il marche ! … Il sent la frite.'],
          ['dadil', 'De rien.'],
          ['aubin', 'Vous avez gagné ensemble. Sans vous disputer.'],
          ['banane', 'Il m\'a traité de fion pendant tout le combat.'],
          ['aubin', 'C\'est affectueux.'],
          ['', 'PROOOOUT.', 'prout'],
          ['yac6', 'C\'est Elsaho.'],
          ['elsaho', 'Aubin ! Toi qui es juste ! Dis-leur !'],
          ['aubin', 'Je reste neutre.'],
          ['', 'Le jeton projette une lumière turquoise. Des lignes de code défilent, puis une adresse : La Pomme.', 'choc'],
          ['tyzus', 'C\'est écrit dedans. Depuis le début.'],
          ['elsaho', 'Attends. Remonte un peu. Ce code…'],
          ['nasta', 'Tu sais le lire ?'],
          ['elsaho', '… Non. C\'est juste que… j\'ai l\'impression de le reconnaître.']
        ]
      }
    ]
  },

  // ---------------- CHAPITRE 9 ----------------
  // regles : Toyran change les règles du monde en plein combat ; perdu : combat perdu d'avance (perdre fait avancer l'histoire)
  // allies : les Toys qui se battent avec nous ; nuit : seulement ce combat-là se passe la nuit
  {
    id: 'ch9', num: 'Chapitre 9', titre: 'Le secret', lieu: 'pomme',
    pourquoi: 'Le jeton se rallume et affiche une adresse : La Pomme. C\'est écrit dans son code. Un code qu\'Elsaho a l\'impression de reconnaître.',
    resume: 'Une petite place trop calme. Le Tyran descend enfin de sa colline, et il a quelque chose à montrer.',
    combats: [
      {
        id: 'c9a', titre: 'Une place trop normale', but: 'Bats les deux copies avec Yac6.', equipes: true, allie: true, joue: ['elsaho', 'yac6'], vies: 2,
        contre: [{ c: 'ngako', copie: true, niv: 3 }, { c: 'tkn', copie: true, niv: 2 }],
        scene: ['tramdedans', 'tram', 'pomme'], entree: 'parking',
        apres: [
          ['copie:ngako', 'BON RETOUR. CRÉATEUR.'],
          ['yac6', 'Il te parle, là ?'],
          ['elsaho', 'Il est cassé. Ils disent n\'importe quoi quand ils sont cassés.'],
          ['nasta', 'Elsaho. T\'es tout blanc.'],
          ['elsaho', 'Tout à l\'heure, je savais ce qu\'il y avait au coin de la rue. Avant de tourner.'],
          ['toyran', 'Alors on va vérifier autre chose. Est-ce que tu te souviens des RÈGLES ?', 'choc']
        ]
      },
      {
        id: 'c9b', titre: 'Les règles changent', but: 'Toyran change les règles du monde. Adapte-toi !', regles: true, joue: ['elsaho'], vies: 2,
        contre: [{ c: 'toumi', copie: true, niv: 3 }],
        avant: [
          ['copie:toumi', 'NOUVELLE RÈGLE. CHARGÉE.'],
          ['elsaho', 'Mes pieds touchent plus le sol. C\'est quoi, ce délire ?'],
          ['toyran', 'Un petit chiffre, dans un petit coin du code. Je le baisse, et tout le monde s\'envole. C\'est amusant, non ?']
        ],
        apres: [
          ['toyran', 'Bravo. Tu t\'es vite habitué.'],
          ['elsaho', 'J\'ai eu de la chance.'],
          ['toyran', 'Non. Tu as sauté AVANT que je change la gravité.'],
          ['elsaho', '…'],
          ['toyran', 'Ne bouge pas. Je descends.', 'choc']
        ]
      },
      {
        id: 'c9c', titre: 'Le Tyran des Jouets', but: 'C\'est Toyran. Tiens le plus longtemps possible !', perdu: true, equipes: true, allies: ['nasta', 'yac6'], joue: ['elsaho'], vies: 1, jauge: true,
        contre: [{ c: 'toyran', niv: 4 }], entree: 'apparition',
        apres: [
          ['', 'Un seul tour de clé, et toute l\'équipe est à terre.', { img: '9d1' }],
          ['toyran', 'Un tour de clé, et Marseille retient son souffle.', { img: '9d1' }],
          ['yac6', 'On l\'a même pas décoiffé.', { img: '9d1' }],
          ['nasta', 'Il a une capuche, Yac.', { img: '9d1' }],
          ['elsaho', 'Toi aussi… t\'as une clé dans le dos.', { img: '9d1' }],
          ['toyran', 'Oui. Mais la mienne, personne n\'est venu la tourner. J\'ai appris à le faire tout seul.', { img: '9d1' }],
          ['toyran', 'Vous vous battez avec des règles. Demandez-lui donc qui les a écrites.', { img: '9d1' }],
          ['nasta', 'De quoi il parle, Elsaho ?', { img: '9d1' }],
          ['elsaho', 'Je… je sais pas.', { img: '9d1' }],
          ['toyran', 'Suis les écrans. Tu avais perdu tes souvenirs. Moi, je les ai tous gardés.', { img: '9d1' }]
        ]
      },
      {
        id: 'c9d', titre: 'La colère du roi', but: 'Unity ne t\'écoute plus. Tiens bon.', joue: ['elsaho'], vies: 2,
        contre: [{ c: 'mtn', niv: 2 }], scene: 'ecrans', fond: '9b',
        apres: [
          ['mtn', 'T\'as retenu tes coups.'],
          ['elsaho', 'Les tiens, je les méritais.'],
          ['branlyx', 'Moi, je t\'ai envoyé quatre mille messages. T\'as jamais répondu. Je croyais que c\'était parce que je suis lourd.'],
          ['branlyx', 'Mais lui, il en avait envoyé UN.'],
          ['elsaho', 'Je sais.'],
          ['dadil', 'J\'ai même pas envie de te traiter de fion. C\'est dire.'],
          ['tkn', 'Objection ! L\'accusé a avoué tout seul. Ça compte.'],
          ['mtn', 'Rejetée. Je m\'en vais.'],
          ['', 'Unity s\'éloigne. Dadil le suit, puis Branlyx, Manoxlababy, Ngako et Toumi. Personne ne se retourne.'],
          ['bena', 'Je pars. … Non, je reste. … Non. Je pars.'],
          ['aubin', 'Personne n\'a tort. C\'est bien ça, le problème.'],
          ['nasta', 'Moi, je reste. T\'es resté, toi.'],
          ['', 'Prout.', 'prout'],
          ['yac6', '… Puisqu\'on dit la vérité : c\'était moi. Depuis l\'Urban.'],
          ['elsaho', 'Je sais, Yac. Merci.'],
          ['yac6', 'Demain, je nierai tout.']
        ]
      },
      {
        id: 'c9e', titre: 'Dans son dos', but: 'Elsaho est parti seul. Bats ceux qui le suivent !', nuit: true, equipes: true, allie: true, joue: ['nasta', 'tyzus'], vies: 2, jauge: true,
        contre: [{ c: 'yohan', copie: true, niv: 3 }, { c: 'dadil', copie: true, niv: 2 }], soldats: ['H', 'V', 'C', 'G'], fond: '9b',
        avant: [
          ['', 'La nuit tombe. Ceux qui sont restés dorment sur la place. Elsaho se lève sans faire de bruit.'],
          ['tyzus', 'Zzzz… Prends-le. Zzzz…'],
          ['', 'Les yeux fermés, Tyzus tend son jeton.'],
          ['elsaho', 'Tu dors pas, Ty.'],
          ['tyzus', 'Si. Et quand je dors, je vois personne partir. … Tu me le ramènes.'],
          ['elsaho', 'Il m\'a posé une question, il y a longtemps. C\'est à moi d\'aller lui répondre. Tout seul.'],
          ['', 'Elsaho disparaît au bout de la rue. Derrière lui, quatre yeux turquoise s\'allument dans le noir.', 'choc'],
          ['copie:yohan', 'INTERCEPTER. LE CRÉATEUR.'],
          ['nasta', 'Ty. Tu dors ?'],
          ['tyzus', 'Plus maintenant.'],
          ['nasta', 'Il les a pas vus.'],
          ['tyzus', 'Alors il les verra jamais.']
        ],
        apres: [
          ['nasta', 'Il s\'est même pas retourné.'],
          ['tyzus', 'Tant mieux. Il croit qu\'il est tout seul.'],
          ['nasta', 'Je sais ce que ça fait, de croire ça. Faut aller chercher les autres. Tous.'],
          ['tyzus', 'Même Branlyx ?'],
          ['nasta', 'SURTOUT Branlyx. S\'il leur écrit à tous en même temps, ils craquent en dix minutes.'],
          ['', 'Tout en haut de la ville, à Notre-Dame de la Garde, une lumière turquoise attend.'],
          ['elsaho', 'J\'arrive. Avec beaucoup de retard. Mais j\'arrive.']
        ]
      }
    ]
  },

  // ---------------- FINALE ----------------
  // renforts : les potes traversent l'arène un par un pour nous aider ; tour : la clé géante, il faut sauter ; sansTransfo : Toyran garde sa forme normale
  // transfo : il se transforme dès le début ; code : Elsaho réécrit les règles que Toyran change ; doux : pas de K.O. à la fin, le combat s'arrête
  // boss : le nombre de vies de Toyran
  // debloque : Toyran rejoint les Toys (avec son arène) ; bonus : monnaie violette en plus ; cachee : la scène cachée, en difficulté Tyran
  {
    id: 'ch10', num: 'Finale', titre: 'Un tour de clé', lieu: 'garde', tenue: 'elsaho_createur', libere: 'toyran', debloque: true, bonus: 40,
    pourquoi: 'L\'équipe est coupée en deux. Elsaho prend le jeton, saute dans le train de La Pomme et part seul vers Notre-Dame de la Garde.',
    resume: 'Tout en haut de Marseille, quelqu\'un attend une réponse depuis très longtemps.',
    combats: [
      {
        id: 'c10a', titre: 'La garde royale', but: 'Bats les deux gardes devant la basilique.', equipes: true, joue: ['elsaho'], vies: 3,
        contre: [{ c: 'mtn', copie: true, niv: 2 }, { c: 'bena', copie: true, niv: 1 }], soldats: ['G', 'V', 'H', 'C'], lieu: '_parvis', images: ['10a'], fond: '10a',
        scene: ['stcharles', 'vieuxport', 'montee'], entree: 'parvis',
        apres: [
          ['copie:mtn', 'LE CRÉATEUR. PEUT. ENTRER.'],
          ['elsaho', 'Fallait commencer par là.'],
          ['', 'PROOOOUT.', 'prout'],
          ['elsaho', '… C\'était pas moi. Et y a personne d\'autre.'],
          ['', 'Derrière un pot de fleurs, quelqu\'un chuchote : « Chut, Yac ! »'],
          ['elsaho', 'Le vent. C\'est sûrement le vent.']
        ]
      },
      {
        id: 'c10b', titre: 'Tout seul ?', but: 'Trois copies contre toi. Tiens bon !', renforts: true, equipes: true, joue: ['elsaho'], vies: 3,
        contre: [{ c: 'nasta', copie: true, niv: 2 }, { c: 'tyzus', copie: true, niv: 2 }, { c: 'yac6', copie: true, niv: 1 }], fond: '10b',
        scene: 'atelier', entree: 'nef',
        apres: [
          ['elsaho', 'Vous étiez partis. Je vous ai menti, et vous êtes revenus.'],
          ['mtn', 'Tu m\'as dit un jour qu\'un roi peut se tromper. Un créateur aussi.'],
          ['branlyx', 'J\'ai écrit six cents messages à tout le monde. Ils ont craqué en huit minutes.'],
          ['nasta', 'J\'avais dit dix.'],
          ['dadil', 'On est venus pour que ça s\'arrête, espèce de fion ! … Le téléphone. Pas toi.'],
          ['yohan', 'Et on est À L\'HEURE. Que quelqu\'un le note.'],
          ['tkn', 'C\'est noté.'],
          ['aubin', 'Moi, je ne me bats pas. Mais j\'ai apporté de l\'eau.'],
          ['elsaho', 'Il est là-bas, au fond. Je veux pas le casser. Je veux lui répondre.'],
          ['nasta', 'Alors on t\'accompagne jusqu\'à lui.']
        ]
      },
      {
        id: 'c10c', titre: 'Le Tyran des Jouets', but: 'Quand Toyran tourne sa clé, saute !', tour: true, boss: 3, sansTransfo: true, equipes: true, allies: ['nasta', 'yac6'], joue: ['elsaho'], vies: 2, jauge: true,
        contre: [{ c: 'toyran', niv: 5 }], fond: '10b',
        avant: [
          ['toyran', 'Tu es venu.', { img: '10d1' }],
          ['toyran', 'Et tu n\'es même pas venu seul. Moi, sur cette colline, il n\'y a jamais eu personne d\'autre que moi.', { img: '10d1' }],
          ['elsaho', 'Je suis venu te répondre.', { img: '10d1' }],
          ['toyran', 'Trop tard. J\'ai arrêté d\'attendre. J\'ai arrêté TOUT LE MONDE.', { img: '10d1' }],
          ['yac6', 'On est encore trois contre un.', { img: null }],
          ['toyran', 'La dernière fois, ça vous avait aidés ?', 'choc']
        ],
        apres: [
          ['toyran', 'Vous vous relevez. Encore. Pourquoi vous vous relevez ?'],
          ['nasta', 'Parce qu\'il y en a toujours un qui tend la main à l\'autre. C\'est ça, le truc.'],
          ['toyran', '…'],
          ['toyran', 'Alors je vais arracher ça aussi.'],
          ['', 'Toute la basilique se met à trembler. Des centaines de clés tournent en même temps.', 'choc']
        ]
      },
      {
        id: 'c10d', titre: 'Le code du monde', but: 'Toyran change les règles. Elsaho sait les réécrire !', transfo: true, boss: 3, regles: true, code: true, equipes: true, allie: true, joue: ['elsaho', 'mtn'], vies: 2, jauge: true,
        contre: [{ c: 'toyran', niv: 5 }], fond: '10b',
        avant: [
          ['toyran', 'Votre ville. Vos règles. Votre amitié. Je vais TOUT remonter à l\'envers !', 'choc'],
          ['mtn', 'Elsaho. Ce monde, tu l\'as écrit. Alors écris.'],
          ['elsaho', 'Tu m\'en veux plus ?'],
          ['mtn', 'Si. Mais je t\'en veux d\'à côté de toi. C\'est ça, la différence.'],
          ['elsaho', 'Il change une ligne, je la corrige. On y va ensemble.']
        ],
        apres: [
          ['', 'Les cornes de Toyran se brisent. Autour de lui, les clés s\'arrêtent une par une.', 'choc'],
          ['mtn', 'C\'est fini. Il tient à peine debout.'],
          ['toyran', 'Pas… encore. Il me reste… UN tour.'],
          ['elsaho', 'Reculez, tous. Celui-là, c\'est entre lui et moi.'],
          ['branlyx', 'T\'es sûr ?'],
          ['elsaho', 'C\'est à moi qu\'il a écrit.']
        ]
      },
      {
        id: 'c10e', titre: 'Un tour de clé', but: 'Un contre un. Va lui répondre.', doux: true, sansTransfo: true, joue: ['elsaho'], vies: 1, jauge: true,
        contre: [{ c: 'toyran', niv: 3 }], fond: '10b',
        avant: [
          ['toyran', 'Tu connais ta moitié de l\'histoire. Tu n\'as jamais demandé la mienne.'],
          ['toyran', 'Ce soir-là, il pleuvait.', { film: 'toyran', musique: 'emotion', img: '10d2', vu: 'Voilà. Maintenant, tu sais tout.' }],
          ['toyran', 'Je voyais ta fenêtre allumée. Tu construisais un monde pour tout le monde.', { img: '10d2' }],
          ['toyran', 'J\'ai juste demandé si tu étais là.', { img: '10d2' }],
          ['elsaho', 'J\'avais mon casque. J\'ai vu ton nom s\'afficher. Et j\'ai continué à coder.', { img: '10d2' }],
          ['toyran', 'Alors je suis entré tout seul. Et j\'ai cassé la serrure.', { img: '10d2' }],
          ['elsaho', 'Viens. On finit ça. Et après, on parle.', { img: null }]
        ],
        apres: [
          ['', 'La clé dans son dos ralentit. Puis elle s\'arrête.', { img: '10d3' }],
          ['toyran', 'Même un ressort finit par casser…', { img: '10d3' }],
          ['elsaho', 'Regarde ton téléphone.', { img: '10d3' }],
          ['', 'Bzzz. Un message, sous celui qui attendait depuis des années : « Oui, je suis là. Pardon pour le retard. »', { img: '10d3' }],
          ['toyran', '…', { img: '10d3' }],
          ['toyran', 'Tu as mis du temps.', { img: '10d3' }],
          ['yohan', 'C\'est LUI, le plus en retard de toute l\'histoire ! LUI ! PAS MOI !', { img: '10d3' }],
          ['toyran', 'J\'ai figé ta ville. J\'ai enfermé tes amis. Et toi, tu me tends la main ?', { img: '10d3' }],
          ['elsaho', 'C\'est ce que j\'aurais dû faire le premier soir. Debout.', { img: '10d3' }],
          ['toyran', 'Ma clé… Si elle ne tourne plus, je m\'éteins.', { img: '10d3' }],
          ['tyzus', 'Personne la tournait à ta place, c\'est ça ? Pousse-toi, Elsaho. On le fait tous.', { img: '10d3' }],
          ['', 'Quatorze mains sur la même clé. Un tour. Un seul. Dans le bon sens.', { img: '10d3' }],
          ['', 'Et Marseille se réveille.', { img: '10d4' }],
          ['', 'Les bateaux repartent. Les mouettes s\'envolent. Quelque part en bas, quelqu\'un klaxonne déjà.', { img: '10d4' }],
          ['mtn', 'Bellingham ! Il vole ! MON PIGEON VOLE !', { img: '10d4' }],
          ['ngako', 'Personne bouge. La lumière est parfaite sur ma veste.', { img: '10d4' }],
          ['tkn', 'L\'affaire est classée. Verdict : tout le monde rentre en Picasso.', { img: '10d4' }],
          ['elsaho', 'Y a CINQ places, Nadir.', { img: '10d4' }],
          ['banane', 'Moi, je rentre à pied. … Il y a un épisode ce soir. Voilà. Je l\'ai dit.', { img: '10d4' }],
          ['toumi', 'Tiens, Ty. Ton jeton. J\'ai rien volé, cette fois. Je l\'ai juste… recompté.', { img: '10d4' }],
          ['bena', 'Le nouveau, je l\'aime bien. … Non. … Si. Définitif.', { img: '10d4' }],
          ['toyran', 'Je ne sais pas comment on fait. Être avec des gens.', { img: '10d4' }],
          ['nasta', 'Personne sait. On apprend en le faisant.', { img: '10d4' }],
          ['', 'PROOOOUT.', 'prout'],
          ['yac6', 'C\'est Elsaho.'],
          ['toyran', '… Non. Cette fois, c\'était moi.'],
          ['yac6', 'Bienvenue dans l\'équipe, mon gars.', 'choc']
        ],
        cachee: [
          ['', '…', { noir: true }],
          ['', 'La nuit est tombée sur Notre-Dame de la Garde. L\'atelier est vide. Tout est éteint.', { noir: true }],
          ['', 'Clic.', { noir: true }],
          ['', 'Clic. Clic.', { noir: true }],
          ['', 'Sur l\'établi, une clé tourne. Toute seule.', { noir: true }]
        ]
      }
    ]
  }
];
