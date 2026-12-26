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
UT.PNJ = { parrot: { name: 'Parrot', pic: 'parrot-chibi', cadre: [1128, 422, 236], pal: { energy: '#5d7f78' } }, aubin: { name: 'Aubin', pic: 'aubin', pal: { energy: '#8fb6e8' } }, tiktokeur: { name: 'Le TikTokeur', pic: 'tiktokeur', cadre: [484, 0, 172], pal: { energy: '#d8718c' } }, marchande: { name: 'La Marchande', pic: 'marchande', cadre: [238, 4, 150], pal: { energy: '#6fae62' } }, wattman: { name: 'Le Conducteur', pic: 'wattman', cadre: [236, 2, 140], pal: { energy: '#7f9bd6' } }, skateuse: { name: 'La Skateuse', pic: 'skateuse', cadre: [232, 2, 134], pal: { energy: '#f0b53a' } }, supporter: { name: 'Le Supporter', pic: 'supporter', cadre: [254, 2, 152], pal: { energy: '#7cc0ec' } }, voisine: { name: 'La Voisine', pic: 'voisine', cadre: [250, 2, 146], pal: { energy: '#e58ab0' } }, sey: { name: 'Sey le Crampo', pic: 'sey', cadre: [392, 6, 178], pal: { energy: '#ff6a3d' } }, carbos: { name: 'Les Carbos', pic: 'carbos', cadre: [776, 4, 184], pal: { energy: '#a9b2c4' } }, ibtissem: { name: 'Ibtissam', pic: 'ibtissem', cadre: [232, 4, 152], pal: { energy: '#f0b87a' } }, hassan: { name: 'Hassan', pic: 'hassan', cadre: [232, 2, 154], pal: { energy: '#9fb4c8' } }, soprano: { name: 'Soprano', pic: 'soprano', cadre: [262, 4, 180], corps: [1158, 8, 198, 348], pal: { energy: '#7fb0c4' } }, aicha: { name: 'Aïcha', pic: 'aicha', cadre: [262, 4, 172], pal: { energy: '#a9c79f' } },
  iduna: { name: 'Femme d\'Iduna', pic: 'iduna', cadre: [44, 4, 152], corps: [8, 8, 227, 316], pal: { energy: '#d8a08a' } },
  bass: { name: 'Bass', pic: 'bassgo', cadre: [574, 6, 148], corps: [577, 8, 140, 340], pal: { energy: '#8f9be0' } }, go: { name: 'Go', pic: 'bassgo', cadre: [394, 4, 156], corps: [385, 7, 164, 341], pal: { energy: '#f06a9c' } },
  doumbe: { name: 'Cédric Doumbé', pic: 'doumbe', cadre: [40, 8, 130], corps: [8, 8, 194, 309], pal: { energy: '#ffb52e' }, poses: { parle: [218, 8, 209, 314], matelas: [443, 8, 232, 315], peur: [969, 8, 190, 306], bras: [1175, 8, 232, 314] } } }; // cadre : [x, y, taille] de sa tête dans l'image ; corps : la pose montrée dans les dialogues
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
          ['elsaho', 'Branlyx ? Non. Le vrai aurait déjà fait exprès de m\'énerver.'],
          ['copie:branlyx', 'LE MAÎTRE. A TOURNÉ. TA CLÉ. TU DOIS. OBÉIR.'],
          ['elsaho', 'Le maître, hein. Tu lui diras que la clé, elle est cassée.']
        ],
        apres: [
          ['copie:branlyx', 'LE MAÎTRE… SAIT… QUE TU ES… RÉVEILLÉ…'],
          ['elsaho', 'Quelqu\'un fabrique des copies de mes potes. Alors où sont les vrais ?']
        ]
      },
      {
        id: 'p3', titre: 'Erreur de Dev', but: 'Ta jauge est pleine : lance ton Toy Mouv !', tuto: 'mouv', equipes: true, joue: ['elsaho'], vies: 2, jauge: true,
        contre: [{ c: 'toumi', copie: true, niv: 1 }, { c: 'ngako', copie: true, niv: 1 }],
        avant: [
          ['copie:toumi', 'CIBLE. TROUVÉE.'],
          ['copie:ngako', 'CIBLE. ENCERCLÉE.'],
          ['elsaho', 'Deux contre un ? Vous avez même pas l\'honneur en option.'],
          ['elsaho', 'WOW ! C\'est quoi, cette chaleur dans mes mains ? Des lignes de code ?'],
          ['elsaho', 'Je me souviens. Ce truc-là, c\'est moi qui l\'ai écrit.', 'choc']
        ],
        apres: [
          ['elsaho', '« Erreur de Dev ». Comment je peux connaître le code de ce monde ?'],
          ['', 'Personne ne répond. Mais tout en haut de la ville, à Notre-Dame de la Garde, une lumière turquoise vient de s\'allumer.'],
          ['toyran', 'Tiens, tiens. Le premier homme est debout.'],
          ['toyran', 'Sa clé s\'est cassée quand il est tombé. Ça, je ne l\'avais pas prévu.'],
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
    resume: 'La nuit tombe sur le sanctuaire. Quelqu\'un est enfermé dans le temple, et il joue sans jamais s\'arrêter.',
    combats: [
      {
        id: 'c1a', titre: 'Les rondes de nuit', but: 'Bats la patrouille.', joue: ['elsaho'], vies: 2,
        contre: [{ c: 'dadil', copie: true, niv: 1 }], soldats: ['h', 'g'],
        scene: 'jardins', entree: 'ronde',
        apres: [
          ['elsaho', 'Plus j\'avance vers le temple, plus il y a de gardes. Ils surveillent quelque chose.'],
          ['', 'Clic. Clic. Clic. Le bruit de manette se rapproche.'],
          ['elsaho', 'Ou quelqu\'un.']
        ]
      },
      {
        id: 'c1b', titre: 'Le pont du temple', but: 'Ils sont deux et ils se couvrent.', equipes: true, joue: ['elsaho'], vies: 3,
        contre: [{ c: 'ngako', copie: true, niv: 1 }, { c: 'bena', copie: true, niv: 1 }],
        avant: [
          ['copie:ngako', 'LE PONT. EST. FERMÉ.'],
          ['copie:bena', 'RAPPEL. TA VESTE. TROIS JOURS. QUE TU LA PORTES.'],
          ['copie:ngako', '…'],
          ['copie:bena', 'ET LE PONT. EST. FERMÉ.'],
          ['elsaho', 'WOW. Même sa copie clashe les gens.']
        ],
        apres: [
          ['elsaho', 'Le pont est ouvert. Merci, les gars.'],
          ['', 'La porte du temple s\'ouvre. Clic. Clic. Clic. Ça vient de l\'intérieur.']
        ]
      },
      {
        id: 'c1c', titre: 'Le prisonnier du temple', but: 'Bats Tyzus pour casser sa clé.', joue: ['elsaho'], vies: 2,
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
          ['tyzus', 'J\'ai tout vu, moi ! Y a un type avec un masque, il est passé dans la rue, il a tourné une clé, et plus personne bougeait. Après, il m\'a enfermé ici. Il voulait mon jeton Fortnite. Parce que mon jeton, il ouvre…'],
          ['', '…'],
          ['elsaho', 'Il ouvre quoi ?'],
          ['', 'Zzzzzz.'],
          ['elsaho', 'TYZUS !', 'choc'],
          ['tyzus', 'JE DORS PAS ! Notre-Dame ! Il ouvre Notre-Dame de la Garde ! Y a que lui qui marche. Et le type, il s\'est installé là-haut.'],
          ['elsaho', 'Donc sans ton jeton, personne monte.'],
          ['tyzus', 'Voilà. Quatorze jours qu\'il me casse la tête avec ça. J\'ai rien lâché. … Et je dormais pas, hein.']
        ]
      },
      {
        id: 'c1d', titre: 'Deux contre deux', but: 'Choisis ton Toy. L\'autre se bat avec toi.', equipes: true, allie: true, joue: ['tyzus', 'elsaho'], vies: 2,
        contre: [{ c: 'tkn', copie: true, niv: 2 }, { c: 'yohan', copie: true, niv: 2 }],
        avant: [
          ['tyzus', 'Il s\'appelle Toyran. Il a figé toute la ville, et il la fait combattre pour s\'amuser.'],
          ['elsaho', 'Et nos potes ?'],
          ['tyzus', 'Un peu partout dans Marseille. Avec une clé dans le dos, comme moi. Ils savent même plus qui ils sont.'],
          ['copie:yohan', 'ALERTE. LE PRISONNIER. A FAIT. UNE PAUSE.'],
          ['tyzus', 'UNE PAUSE ?! Retire ça tout de suite. RETIRE ÇA.'],
          ['copie:tkn', 'NOUS ALLONS. PLAIDER. AVEC NOS POINGS.'],
          ['elsaho', 'Prêt, Ty ?'],
          ['tyzus', 'Quatorze jours que j\'attends un vrai deux contre deux.']
        ],
        apres: [
          ['tyzus', 'Top 1.'],
          ['elsaho', 'Y avait que deux équipes.'],
          ['tyzus', 'Et alors ? Top 1 quand même. Dehka !']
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
          ['toyran', 'Et toi, Tyzus. Quatorze jours enfermé, et tu ne m\'as toujours pas donné ce jeton. Tu finiras par le lâcher.'],
          ['tyzus', 'Bah viens le chercher, alors.'],
          ['toyran', 'Je vous envoie un cadeau. Essayez de tenir jusqu\'à l\'aube.'],
          ['tyzus', 'Jusqu\'à l\'aube ? C\'est dehka, ça ! Il sait à qui il parle ?'],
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
          ['elsaho', 'Et oublie pas ton jeton. Sinon, à Notre-Dame, on reste devant la porte.'],
          ['tyzus', 'T\'es fou, je l\'ai même pas posé pour manger. Allez, viens. Je dormirai plus tard.']
        ]
      }
    ]
  },

  // ---------------- CHAPITRE 2 ----------------
  {
    id: 'ch2', num: 'Chapitre 2', titre: 'Le débat', lieu: 'urban', libere: ['yac6', 'yohan'], tenue: ['yac6_gardien', 'yohan_perdu'],
    pourquoi: 'De sa fenêtre, Tyzus entend Manoxlababy hurler que tout le monde est en retard pour le foot en salle. Yac6 est avec lui : ils attendent les autres depuis tout à l\'heure.',
    resume: 'Yac6 et Manoxlababy attendent les autres pour le foot en salle. Quelqu\'un pète, Elsaho est accusé, et Manoxlababy se venge.',
    combats: [
      {
        id: 'c2a', titre: 'En retard', but: 'Bats Yac6 pour casser sa clé.', joue: ['elsaho'], vies: 2,
        contre: [{ c: 'yac6', niv: 2 }], cle: true,
        scene: 'urban', entree: 'terrain',
        apres: [
          ['', 'La clé se fend, puis éclate en mille morceaux.', 'choc'],
          ['yac6', 'Ouh là. Ouh là là. J\'ai le dos bloqué. C\'est qui qui m\'a cogné comme ça ?'],
          ['elsaho', 'C\'est moi. Désolé, Yac.'],
          ['yac6', 'Elsaho ? OH LE TOB ! T\'as pas changé, mon gars. Moi non plus, je suis toujours magnifique.'],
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
          ['elsaho', 'C\'ÉTAIT TOI !'],
          ['yac6', 'QUOI ?!'],
          ['yohan', 'ENCORE LUI ?! Mais ouvrez une porte, quelqu\'un !'],
          ['yac6', '… il a dit : « Tu leur diras que c\'est Toyran. » Voilà. Sans le bruit, c\'était très impressionnant.'],
          ['elsaho', 'Encore lui. Mais qu\'est-ce qu\'on lui a fait ?'],
          ['yac6', 'Ça, personne le sait.'],
          ['copie:ngako', 'ÉQUIPE ADVERSE. EN PLACE.'],
          ['yohan', 'Ah, ben voilà ! Eux, au moins, ils sont à l\'heure !'],
          ['copie:dadil', 'ON VA. VOUS METTRE. DIX À ZÉRO. ESPÈCES DE FIONS.']
        ],
        apres: [
          ['yac6', 'OH LE TOB ! T\'as vu ça ? La technique, mon gars ! La TECHNIQUE !'],
          ['elsaho', 'T\'as surtout crié tout le combat.'],
          ['yohan', 'C\'était nul. Moi, je les aurais battus tout seul. Les yeux fermés.'],
          ['elsaho', 'Alors viens. Un contre un.'],
          ['yohan', 'D\'accord. Mais au plateau de débat. D\'abord je gagne avec les mots, après avec les poings.']
        ]
      },
      {
        id: 'c2c', titre: 'La frappe surpuissante', but: 'Bats Manoxlababy.', joue: ['elsaho'], vies: 2,
        contre: [{ c: 'yohan', niv: 2 }], cle: true,
        scene: 'debat', entree: 'plateau',
        apres: [
          ['yohan', 'J\'ai pas perdu.', { img: '2d2' }],
          ['elsaho', 'Manox. T\'es allongé par terre.'],
          ['yohan', 'Je me repose. C\'est une stratégie.'],
          ['elsaho', 'T\'as plus de vies.'],
          ['yohan', 'Et alors ? Tu sais qui d\'autre est toujours allongé ? Les rois. Dans les tableaux.'],
          ['', 'Dans son dos, la clé s\'est fendue. Mais elle tourne encore.', { img: null }],
          ['yohan', 'DEUXIÈME MANCHE ! Je vais te FIMBU !', 'choc']
        ]
      },
      {
        id: 'c2d', titre: 'La deuxième manche', but: 'Bats Manoxlababy. Encore.', joue: ['elsaho'], vies: 2,
        contre: [{ c: 'yohan', niv: 3 }], cle: true, scene: 'tirs',
        avant: [
          ['yac6', 'Je fais l\'arbitre. À vos marques… Prêts…'],
          ['', 'PROOOOUT.', 'prout'],
          ['yac6', 'Voilà. C\'était le coup d\'envoi.'],
          ['yohan', 'ELSAHO, ARRÊTE DE PÉTER !'],
          ['elsaho', 'Mais il vient de le DIRE !'],
          ['yac6', 'QUOI ?!']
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
          ['copie:branlyx', 'T\'ES ÉNERVÉ. LÀ ? ET LÀ ? ET LÀ ?'],
          ['elsaho', 'Même sa copie, elle fait exprès.']
        ],
        apres: [
          ['yac6', 'Vous avez vu son dossier ? J\'ai lu par-dessus son épaule. C\'est la liste de tous les Toys figés. Avec les adresses.'],
          ['elsaho', 'Avec ça, on peut tous les retrouver. On va à Air Bel.'],
          ['yohan', 'Et cette fois, PERSONNE est en retard.'],
          ['tyzus', 'Hein ? Quoi ? C\'est fini ? On a gagné ?'],
          ['', 'PROOOOUT.', 'prout'],
          ['yac6', 'Elsaho…'],
          ['yohan', 'ELSAHO !'],
          ['elsaho', '… Et voilà, c\'était sûr.']
        ]
      },
      {
        // combat perdu d'avance : le vrai Cédric Doumbé, invité du jeu (js/invites.js), dans la salle Fitness Park, et son matelas (x : où il est posé)
        id: 'c2f', titre: 'K.O. premier round', but: 'Manoxlababy défie Cédric Doumbé. Tiens le plus longtemps possible !', perdu: true, matelas: 40, joue: ['yohan'], vies: 1, jauge: true,
        contre: [{ c: 'doumbe', niv: 4 }], entree: 'cage', lieu: '_ring', images: ['fitness', 'fitness-cordes'], fond: 'fitness',
        apres: [
          ['', 'Manoxlababy dort. Sur le matelas. Pile au milieu.'],
          ['yac6', 'Je compte ? Un… deux… Ah non. Il ronfle.'],
          ['yohan', '… Hein ? C\'est bon ? J\'ai gagné ?'],
          ['doumbe', 'Alors ? Je t\'avais dit quoi ?', { pose: 'bras' }],
          ['yohan', 'J\'ai pas perdu. J\'ai DORMI.'],
          ['elsaho', 'Au premier round, Manox.'],
          ['yohan', 'J\'étais fatigué ! Ça fait trois jours que je vous attends !'],
          ['doumbe', 'T\'as du cœur, poto. D\'habitude, ils reculent. Toi, t\'es venu.', { pose: 'parle' }],
          ['elsaho', 'Et toi, comment ça se fait que tu bouges ? Toute la ville est figée.'],
          ['doumbe', 'Un type avec une capuche a voulu tourner la clé dans mon dos. J\'ai déroulé le matelas. Il est reparti.', { pose: 'matelas' }],
          ['yac6', 'OH LE TOB ! Viens avec nous, mon gars ! Avec toi, c\'est plié !'],
          ['doumbe', 'Non, ça, c\'est votre combat. Moi, je m\'entraîne. Mais allez-y sans peur. Y a personne qui peut vous tester non plus.', { pose: 'parle' }],
          ['yohan', 'La prochaine fois, je vais te FIMBU.'],
          ['doumbe', 'Quand tu veux. Garde le matelas.', { pose: 'matelas' }],
          ['yohan', '… Attends. Il est quelle heure ? LE PROCÈS ! ON EST EN RETARD !'],
          ['elsaho', 'À cause de QUI, Manox ?']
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
          ['yac6', 'Oh le tob ! Bien joué, mon gars. Moi, je les ai fatigués avec mon regard.'],
          ['yohan', 'STOP ! J\'ai une question. Qui défend Elsaho ?'],
          ['tkn', 'Personne. Il n\'a pas rempli le formulaire.'],
          ['yohan', 'Alors c\'est MOI. OBJECTION !', 'choc'],
          ['elsaho', 'Et voilà, c\'était sûr.']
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
          ['yohan', 'JAMAIS J\'AI DIT ÇA ! Toi, JE VAIS TE FIMBU !', 'choc'],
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
          ['tkn', 'MOI ?! Wesh, c\'est une dinguerie ! Je me bats pour le pouvoir de l\'amitié ! Toute ma carrière !'],
          ['elsaho', 'Tu viens de me condamner à vie.'],
          ['tkn', 'Je fais appel. Tout de suite. Acquitté ! Tout le monde est acquitté !'],
          ['yac6', 'Même Elsaho, pour le pet ?'],
          ['tkn', 'Haha ! En vrai, c\'est pas pour faire l\'avocat du diable, mais… ça, c\'est un autre dossier.'],
          ['elsaho', 'Justement, le dossier. Pourquoi y en a qui bougent encore, et d\'autres qui sont figés ?'],
          ['tkn', 'C\'est sa clé. Un tour, et toute la ville s\'arrête. Après, il choisit.'],
          ['tkn', 'Les Toys utiles et pas rebelles, il les débloque. Exprès. Ils se battent pour lui, et ils posent pas de questions. Les rebelles, il les laisse figés.'],
          ['tkn', 'Regarde. Deux cases à cocher : « Utile » et « Rebelle ».'],
          ['elsaho', 'Et toi, t\'as quoi ?'],
          ['tkn', '« Utile : parle beaucoup. Rebelle : non. » … Wesh. C\'est vexant.'],
          ['elsaho', 'Et moi ?'],
          ['tkn', '« Rebelle : OUI. Clé cassée à l\'atterrissage. PAS PRÉVU. » C\'est souligné trois fois.'],
          ['yac6', 'Et depuis, t\'en as cassé quatre autres. C\'était pas prévu non plus, mon gars.'],
          ['elsaho', 'Et tous les autres Toys, ils sont dedans ?'],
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
        lieu: '_picasso', images: ['3f', '3-picasso'], fond: '3f', bosses: true, scene: 'picasso', // la course contre la camionnette, puis le combat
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
          ['tkn', 'En vrai, c\'est pas pour faire l\'avocat du diable, mais… ils étaient sur notre chemin. Haha ! Je note : TRÈS légitime défense.'],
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
          ['tyzus', 'À un toi, mais tout bleu. C\'était dehka.'],
          ['tkn', 'Une copie envoyée exprès pour le jeton. Donc Toyran n\'a pas abandonné.'],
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
          ['tkn', 'SANS LIRE ?! Wesh, c\'est une dinguerie !', 'choc'],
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
          ['mtn', 'Reculez tous. … Ok, t\'as la couronne. Mais est-ce que t\'as Bellingham Boost ?'],
          ['yac6', 'Vas-y, mon gars. Et tiens bien Bellingham.']
        ],
        apres: [
          ['mtn', 'Le roi est tombé. Vive le roi.'],
          ['elsaho', 'Au fait. J\'ai croisé un autre toi, au foot en salle. Dans une chaussure.'],
          ['mtn', '… Une chaussure ?'],
          ['elsaho', 'Un crampon. Il dit que c\'est lui, le plus beau des deux.'],
          ['mtn', 'N\'importe quoi. … Il était beau comment ?'],
          ['yohan', 'Bien ! On y va ? ON EST EN RETARD !'],
          ['tyzus', 'Euh… C\'est normal, les deux qui arrivent en courant ?']
        ]
      },
      {
        id: 'c4e', titre: 'Le port est à nous', but: 'Choisis ton Toy et reprends le port.', equipes: true, allie: true, joue: ['mtn', 'elsaho'], vies: 2, jauge: true,
        contre: [{ c: 'dadil', copie: true, niv: 3 }, { c: 'banane', copie: true, niv: 3 }], scene: 'gabiangeant',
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
          ['mtn', 'Toyran a peur d\'une seule chose : que le jeton de Tyzus arrive jusqu\'à la porte de Notre-Dame de la Garde.'],
          ['tyzus', 'JE VOUS L\'AVAIS DIT, que tout le monde voulait mon jeton !', 'choc'],
          ['mtn', 'Et il y a pire. Pour l\'avoir, il a un espion aux Caillols, dans la bande à Ngako. Je ne sais pas qui.'],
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
  // girouette : l'adversaire n°1 lutte contre sa clé, il change de camp toutes les 11 secondes ; clash : ils s'envoient des piques pendant le combat
  {
    id: 'ch5', num: 'Chapitre 5', titre: 'La bande des Caillols', lieu: 'caillols', libere: ['ngako', 'bena', 'branlyx'], tenue: ['ngako_defile', 'bena_imprevisible', 'branlyx_granddog'],
    pourquoi: 'Unity avoue : pour mettre la main sur le jeton de Tyzus, Toyran a un espion dans la bande des Caillols. En route, premier arrêt au Stade de la Pomme : Ngako y court depuis trois jours.',
    resume: 'Bena fait des rappels, Branlyx fait exprès de l\'énerver, et Ngako essaie de calmer tout ça. Et il y a un espion.',
    combats: [
      {
        id: 'c5b', titre: 'Plus rien ne l\'arrête', but: 'Bats Ngako pour casser sa clé.', joue: ['elsaho'], vies: 2,
        contre: [{ c: 'ngako', niv: 3 }], cle: true, scene: 'course', lieu: 'pomme', images: ['5f'], fond: '5f',
        apres: [
          ['', 'La clé de Ngako se brise net.', 'choc'],
          ['ngako', 'Je m\'arrête… JE M\'ARRÊTE ! … Attends. Y a de la poussière sur ma veste ?'],
          ['elsaho', 'Ngako ! T\'es libre !'],
          ['ngako', 'Trois jours que je cours. TROIS JOURS. Avec la MÊME tenue.'],
          ['elsaho', 'C\'est ça qui te choque ?'],
          ['ngako', 'Tout le monde m\'a vu, Elsaho. Tout le monde.'],
          ['elsaho', 'Il y a un espion dans ta bande. T\'as une idée ?'],
          ['ngako', 'Non. Mais Bena et Branlyx, ils sont ensemble, là-bas. Et ça, c\'est pas bon.'],
          ['elsaho', 'Pourquoi ?'],
          ['ngako', 'Bena, il fait des rappels. Branlyx, il fait EXPRÈS de l\'énerver avec ses histoires de filles. Voilà.'],
          ['ngako', 'On y va. Mais en MARCHANT.']
        ]
      },
      {
        id: 'c5a', titre: 'Bienvenue aux Caillols', but: 'Bats les deux copies avec Unity.', equipes: true, allie: true, joue: ['elsaho', 'mtn'], vies: 2,
        contre: [{ c: 'ngako', copie: true, niv: 2 }, { c: 'bena', copie: true, niv: 2 }],
        scene: ['booth', 'caillols'], entree: 'place',
        apres: [
          ['ngako', 'C\'était MOI, ça ? Avec le col comme ça ? Et personne lui a rien dit ?!'],
          ['toumi', 'Ah ouais, là, vous m\'avez HYPÉ ! Vous êtes trop forts ! Heureusement que je suis avec vous !'],
          ['mtn', 'T\'étais caché derrière un arbre, Toumi.'],
          ['toumi', 'Je surveillais l\'arbre.'],
          ['toumi', 'Vous faites ça tous les jours, vous ? Vous battre, vous chambrer, tout ça ? … La chance.'],
          ['elsaho', 'Ils sont où, les vrais ?'],
          ['toumi', 'Bena, il est juste là-bas. Il fait un rappel à un arrêt de tram. Au POTEAU.'],
          ['toumi', 'Et sinon, le jeton de Tyzus… il est bien rangé ?'],
          ['tyzus', 'Pourquoi tu demandes ça ?'],
          ['toumi', 'Pour rien ! Je suis juste hypé par ton jeton. … Par l\'amitié. Je voulais dire l\'amitié.'],
          ['yac6', 'Hmm. Je trouve ça louche. Mais j\'ai faim, aussi.']
        ]
      },
      {
        id: 'c5c', titre: 'Le rappel', but: 'Bena lutte contre sa clé : par moments, il se bat avec toi !', equipes: true, joue: ['elsaho'], vies: 3,
        contre: [{ c: 'bena', niv: 3 }, { c: 'tkn', copie: true, niv: 2 }], cle: true, girouette: true, images: ['5d2'],
        avant: [
          ['bena', 'Elsaho. T\'as fait ta prière, aujourd\'hui ?'],
          ['elsaho', 'Bena, toute la ville est figée, là.'],
          ['bena', 'Justement. Tu vois comment ça peut s\'arrêter d\'un coup ? C\'est un rappel.'],
          ['elsaho', '… Il a raison, en plus.'],
          ['ngako', 'Bena. T\'as une clé dans le dos.', { img: '5d2' }],
          ['bena', 'Je sais. Je lutte. Reculez, tous les deux.', { img: '5d2' }],
          ['copie:tkn', 'LE TRIBUNAL. VOUS JUGE.', { img: null }],
          ['bena', 'Toi, tu juges personne. Y a que Dieu qui juge.']
        ],
        apres: [
          ['', 'La clé de Bena se brise.', 'choc'],
          ['bena', 'Hamdoulillah. C\'est bon, je suis là.'],
          ['elsaho', 'WOW ! T\'as lutté contre la clé ? Personne arrive à faire ça !'],
          ['bena', 'Faut de la patience, frère.'],
          ['elsaho', 'Y a un espion dans votre bande. Tu sais qui c\'est ?'],
          ['bena', 'Non. Demande à Branlyx, il a toujours un truc à dire. Depuis mardi, il fait exprès de m\'énerver.'],
          ['elsaho', 'Et il a parlé d\'un espion ?'],
          ['bena', 'Il a parlé de FILLES. J\'ai arrêté d\'écouter à la troisième.'],
          ['ngako', 'Bon, on va le chercher. Mais tu restes calme, hein, Bena ?'],
          ['bena', 'Je suis TOUJOURS calme.']
        ]
      },
      {
        id: 'c5d', titre: 'Gros chameau', but: 'Bena, tout seul contre Branlyx et Ngako. Et ça continue de clasher !', equipes: true, clash: true, joue: ['bena'], vies: 3, jauge: true,
        contre: [{ c: 'branlyx', niv: 2 }, { c: 'ngako', niv: 1 }], cle: true, scene: 'repaire',
        apres: [
          ['', 'Dans la bagarre, la clé de Branlyx se casse en deux.', 'choc'],
          ['ngako', 'Attends… T\'avais une clé, toi ?'],
          ['branlyx', 'Ah bon ? J\'ai senti aucune différence.'],
          ['bena', 'Nous non plus.'],
          ['elsaho', 'OH ! Vous faites QUOI, là ?!', 'choc'],
          ['ngako', 'C\'est lui ! Il a insulté mon bonnet !'],
          ['branlyx', 'Et moi, j\'ai même plus le droit de parler d\'une fille !'],
          ['bena', 'J\'ai rien fait, moi. J\'ai fait des rappels.'],
          ['elsaho', 'C\'est bon, on se calme ! Vous êtes potes, non ? On a besoin de vous, là. Des trois.'],
          ['ngako', 'Pour quoi faire ?'],
          ['elsaho', 'Pour battre un certain Toyran. C\'est lui qui a mis des clés à tout le monde. Tout seuls, on y arrivera pas.'],
          ['bena', 'Et ça va, tu vois, je rigole avec ces zouaves ! Bon, il est où, Toytruc ?'],
          ['elsaho', 'Toyran.'],
          ['bena', 'Ouais, voilà. Toytruc.'],
          ['ngako', 'Et mon bonnet, alors ?'],
          ['bena', 'Il est bien, ton bonnet, frère. … Pour l\'hiver.'],
          ['ngako', 'Il veut pas lâcher, ça !'],
          ['elsaho', 'BENA. … Bon. Toyran a un espion chez vous. Vous savez qui c\'est ?'],
          ['branlyx', 'Bah oui, je vous l\'ai DIT ! Mardi !'],
          ['bena', 'Tu dis que des trucs pour nous énerver, frère.'],
          ['branlyx', 'Oui, mais pas CELUI-LÀ !', 'choc'],
          ['copie:tyzus', 'INTRUS REPÉRÉS. TOUTES LES UNITÉS.'],
          ['elsaho', 'Tu nous diras ça après. Ils arrivent !']
        ]
      },
      {
        id: 'c5e', titre: 'Il l\'avait dit', but: 'Choisis ton Toy et défends la place.', equipes: true, allie: true, joue: ['ngako', 'bena'], vies: 2, jauge: true,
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
          ['branlyx', 'Mardi, j\'ai dit : « Toumi, il a une clé dans le dos. » Et vous : « Arrête tes blagues, Branlyx. »'],
          ['elsaho', 'TOUMI !', { img: '5d3' }],
          ['toumi', 'Désolé, les gars ! Il m\'a promis un truc de FOU ! Attrapez-moi si vous pouvez !', { img: '5d3' }],
          ['', 'Sur le mur, son ombre porte une énorme clé.', { img: '5d3' }],
          ['tyzus', 'MON JETON !', { img: null }],
          ['elsaho', 'Et voilà, c\'était sûr. Il avait dit qu\'il avait mal au dos.'],
          ['yac6', 'Et moi, j\'avais dit que c\'était louche. Personne m\'écoute.'],
          ['branlyx', 'Il est parti vers La Valentine, ce fucking dog. Je vous aurais bien emmenés, mais ma fucking car est au mécano.'],
          ['elsaho', 'Depuis quand ?'],
          ['branlyx', 'Depuis que je l\'ai.'],
          ['ngako', 'Il m\'a pris pour un figurant, dans MON quartier. On y va.'],
          ['', 'PROOOOUT.', 'prout'],
          ['bena', 'C\'est Elsaho.'],
          ['elsaho', 'Même TOI, Bena ?!'],
          ['bena', 'Faut assumer, frère. C\'est un rappel.']
        ]
      }
    ]
  },

  // ---------------- CHAPITRE 6 ----------------
  // reflets : l'adversaire n°1 est le vrai, les autres sont des reflets qui reviennent toujours et échangent leur place avec lui
  {
    id: 'ch6', num: 'Chapitre 6', titre: 'Le masque', lieu: 'valentine', libere: 'toumi', tenue: 'toumi_sansmasque',
    pourquoi: 'Toumi a volé le jeton et s\'est enfui vers La Valentine. Sans jeton, pas de porte. Sans porte, pas de Toyran.',
    resume: 'Un centre commercial désert, des vitrines pleines de masques, et un pote qui croit que c\'est un jeu.',
    combats: [
      {
        id: 'c6a', titre: 'Fermeture exceptionnelle', but: 'Bats les deux copies avec Ngako.', equipes: true, allie: true, joue: ['elsaho', 'ngako'], vies: 2,
        contre: [{ c: 'toumi', copie: true, niv: 2 }, { c: 'branlyx', copie: true, niv: 2 }],
        scene: 'galerie', entree: 'verriere',
        apres: [
          ['ngako', 'Une copie de Branlyx. Au moins, celle-là, elle s\'arrête quand on la tape.'],
          ['branlyx', 'Je suis juste derrière toi, fucking dog.'],
          ['ngako', '… Je sais.'],
          ['tyzus', 'On perd du temps ! Mon jeton est tout seul, dans le noir, avec un VOLEUR !'],
          ['elsaho', 'C\'est Toumi, Tyzus. C\'est notre pote.'],
          ['tyzus', 'Un pote, ça se barre pas avec ton jeton.'],
          ['bena', 'Il est parti par l\'allée centrale. Vite. … Branlyx, arrête de SIFFLER.']
        ]
      },
      {
        id: 'c6b', titre: 'La galerie des masques', but: 'Tyzus veut son jeton. Bats les deux masques.', equipes: true, joue: ['tyzus'], vies: 3, jauge: true,
        contre: [{ c: 'toumi', copie: true, niv: 2 }, { c: 'toumi', copie: true, niv: 1 }], scene: ['plateau', 'jeu:bassgo', 'masques'],
        apres: [
          ['tyzus', 'Et de deux. Il en reste combien, des Toumi ?'],
          ['toumi', 'Raté ! Je suis même pas là ! Allez, je vous laisse dix secondes d\'avance !'],
          ['elsaho', 'Là-haut ! Sur la nacelle !'],
          ['ngako', 'Il veut pas lâcher, ça ! Il se balance, avec sa toile, et moi, je dois courir. ENCORE.']
        ]
      },
      {
        id: 'c6c', titre: 'Trois Toumi, une seule clé', but: 'Frappe celui qui a une clé dans le dos : c\'est le vrai !', equipes: true, reflets: true, joue: ['elsaho'], vies: 3,
        contre: [{ c: 'toumi', niv: 2 }, { c: 'toumi', niv: 1 }, { c: 'toumi', niv: 1 }], cle: true, scene: 'toiles',
        apres: [
          ['', 'La clé se brise. Un masque blanc tombe de sa veste et se fend en deux.', 'choc'],
          ['toumi', 'C\'est bon, c\'est bon… j\'arrête. Tiens, Ty. Ton jeton. J\'ai même pas mis de traces de doigts.', { img: '6d2' }],
          ['elsaho', 'Mais qu\'est-ce qui t\'a pris, Toumi ?', { img: '6d2' }],
          ['toumi', 'C\'est Toyran. Il m\'a dit : « Passe-moi le jeton, et t\'auras plein d\'amis pour t\'amuser. »', { img: '6d2' }],
          ['tyzus', 'Attends. T\'as pris MON jeton… pour ça ?', { img: '6d2' }],
          ['toumi', 'Mais je m\'en fous, moi, du jeton ! Je sais même pas à quoi il sert ! J\'ai voulu m\'acheter un kebab avec, ça marche pas !', { img: '6d2' }],
          ['toumi', 'Moi, je veux juste m\'AMUSER ! Vous, vous partez à l\'aventure, vous vous chambrez toute la journée… et moi, je surveille un ARBRE !', { img: null }],
          ['ngako', 'Mais fallait le dire, frère !'],
          ['toumi', 'J\'ai dit que j\'avais mal au dos.'],
          ['elsaho', '… C\'était ÇA, le message ?'],
          ['toumi', 'Bah oui ! C\'était un indice !'],
          ['ngako', 'On t\'a couru après dans tout le centre commercial. J\'ai SUÉ, Toumi. Dans CETTE veste. Tu crois que je fais ça pour tout le monde ?'],
          ['toumi', 'Avoue, la poursuite, c\'était trop bien.'],
          ['ngako', '… La nacelle, ouais. Un peu.'],
          ['elsaho', 'Et là, depuis ce matin, on fait quoi, à ton avis ? T\'es déjà dedans, frère.'],
          ['toumi', 'Même après le coup du jeton ? De TON jeton, Ty ?'],
          ['tyzus', 'Arrête avec « ton jeton ». Ce jeton, c\'est le nôtre.', { img: null }],
          ['tyzus', '… Mais c\'est moi qui le porte.'],
          ['elsaho', 'Et le masque rouge ? Tu l\'enlèves aussi ?'],
          ['toumi', 'Non. Celui-là, c\'est mon vrai visage. Et avoue, il me va trop bien.'],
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
          ['toumi', 'C\'est moi qui les ai ramenés, ceux-là. Laissez, je m\'en occupe.'],
          ['elsaho', 'Tout seul ? T\'as rien compris, toi. On y va à deux.'],
          ['toumi', 'À deux ? … Ah ouais, là, tu m\'as HYPÉ !'],
          ['copie:dadil', 'RENDEZ LE JETON. ESPÈCES DE FIONS.']
        ],
        apres: [
          ['toumi', 'LÀ, je suis HYPÉ ! On en refait une ? Allez, la dernière ! … L\'avant-dernière !'],
          ['elsaho', 'T\'inquiète. Vu comment ça part, y en a encore plein. Tu viens avec nous.'],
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
          ['toumi', 'Moi, quand je rigole, c\'est que je m\'amuse. Lui, il s\'amusait pas du tout.'],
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
    pourquoi: 'Le jeton est récupéré, mais il est vide : Nasta a pris toute son énergie pour le grand tournoi du Vélodrome. Tout le monde dit que Nasta est fou. Personne lui a jamais demandé ce qu\'il avait dans la tête. Même pas ses potes.',
    resume: 'Il a fait des erreurs, et tout le monde l\'a rangé dans la case « détraqué ». Même ses potes.',
    combats: [
      {
        id: 'c7a', titre: 'Le grand tournoi', but: 'Tout le monde contre tout le monde : reste le dernier debout !', melee: true, joue: ['elsaho', 'toumi'], vies: 3,
        contre: [{ c: 'bena', copie: true, niv: 1 }, { c: 'tkn', copie: true, niv: 1 }, { c: 'banane', copie: true, niv: 1 }],
        scene: ['huveaune', 'vol', 'tunnel'], entree: 'pelouse',
        apres: [
          ['copie:tyzus', 'VAINQUEUR. ELSAHO. RÉCOMPENSE : UNE BRIQUE DE LAIT.'],
          ['elsaho', 'C\'est tout ? Et l\'énergie du jeton ?'],
          ['copie:tyzus', 'VOIR AVEC. L\'ORGANISATEUR. IL EST AUX VESTIAIRES. IL RIT.'],
          ['toumi', 'Elsaho… Vas-y doucement avec lui, d\'accord ?'],
          ['elsaho', 'Pourquoi ?'],
          ['toumi', 'Un tournoi, normalement, je suis hypé. Là, j\'ai pas du tout envie de rigoler.']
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
          ['nasta', 'Tu vois ? Même toi, tu rigoles pas.', { pose: 'nasta-doute' }],
          ['elsaho', 'T\'as rempli une piscine de lait, Nasta. T\'as collé des bancs au plafond.'],
          ['nasta', 'Et t\'as même pas regardé. T\'as vu un mec qui a pété un câble. Comme tout le monde.'],
          ['nasta', 'J\'ai des trucs dans la tête, faut que ça sorte. Et des fois, ça sort de travers.'],
          ['elsaho', '… Des fois, t\'as été loin.'],
          ['nasta', 'Je SAIS. Tu crois que je dors bien, moi ?'],
          ['nasta', 'Y a des trucs, si je pouvais revenir en arrière… Bref.'],
          ['elsaho', 'Pourquoi tu nous as rien dit ?'],
          ['nasta', 'Je vous l\'ai dit. Vous avez cru que c\'était encore une blague.'],
          ['elsaho', '…'],
          ['elsaho', 'C\'est pour ça que t\'as suivi Toyran ?'],
          ['nasta', 'Il m\'a pas traité de fou, lui. Il m\'a dit qu\'à côté de lui, tout ça, ce serait fini.', { film: 'nasta', musique: 'emotion', vu: 'Voilà. Lui, il m\'a pas traité de fou.' }],
          ['nasta', 'Il m\'a donné un stade entier. Il m\'a dit : « Vas-y. Montre ton art. » MON ART, Elsaho. Personne avait jamais appelé ça comme ça.'],
          ['nasta', 'Et après, il allait faire un monde où personne se moque de personne. Où chacun peut être qui il veut vraiment.'],
          ['elsaho', 'Et il est où, ce monde ? Y a que toi, ici.'],
          ['nasta', '… Ouais. Un stade entier, et personne est venu voir.'],
          ['nasta', 'Laisse tomber. On peut plus rien faire pour moi. Je suis comme ça. Personne peut me sauver.'],
          ['', 'Il ramasse une clé dorée dans l\'herbe et la pose dans son dos.'],
          ['nasta', 'Un tour complet, et je redeviens une figurine. Une figurine, au moins, ça se plante plus.', { pose: 'nasta-cle' }],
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
          ['nasta', 'Pourquoi vous êtes pas partis ?', { img: '7d2' }],
          ['elsaho', 'Bah… parce que c\'est toi.', { img: '7d2' }],
          ['tyzus', 'Moi, la piscine de lait, c\'était DEHKA, je te jure ! J\'ai failli sauter dedans.', { img: '7d2' }],
          ['nasta', '… C\'est vrai ?', { img: '7d2' }],
          ['elsaho', 'Moi, je comprends pas tout ce que tu fais, je vais pas te mentir. Et y a des trucs, fallait pas les faire.', { img: '7d2' }],
          ['nasta', 'Je sais.', { img: '7d2' }],
          ['elsaho', 'Mais on t\'a tous appelé « le détraqué », et y en a pas un qui t\'a demandé ce qui se passait. Même pas moi. Désolé, frère.', { img: '7d2' }],
          ['nasta', 'Au début, ça me faisait rire. Après, moins.', { img: '7d2' }],
          ['nasta', 'Et ce que j\'ai fait, ça s\'efface pas.', { img: '7d2' }],
          ['elsaho', 'Non. Mais t\'es pas obligé de refaire pareil demain.', { img: '7d2' }],
          ['nasta', 'Et si je me replante ?', { img: '7d2' }],
          ['elsaho', 'Bah demain, on sera là aussi. Et on te le dira en face. Pas dans ton dos.', { img: '7d2' }],
          ['elsaho', 'Et si ça va pas, t\'appelles. Même à trois heures du mat\'.', { img: '7d2' }],
          ['nasta', 'Même Branlyx, je peux l\'appeler ?', { img: null, pose: 'nasta-doute' }],
          ['branlyx', 'SURTOUT moi ! Je viens te chercher direct ! … Enfin, à pied. Ma fucking car est au mécano.'],
          ['nasta', '… Ha.', { pose: null }],
          ['nasta', 'Je promets rien, hein. Mais je viens avec vous.'],
          ['elsaho', 'Ça me va.'],
          ['copie:mtn', 'TOURNOI. NON TERMINÉ. FIGURINE. À RÉCUPÉRER.'],
          ['yohan', 'Lui, il a vraiment pas choisi son moment. Je vais te FIMBU, toi !']
        ]
      },
      {
        id: 'c7d', titre: 'Plus jamais tout seul', but: 'Personne ne récupère Nasta. Bats les deux gardes.', equipes: true, allie: true, joue: ['nasta', 'elsaho'], vies: 2, jauge: true,
        contre: [{ c: 'mtn', copie: true, niv: 3 }, { c: 'ngako', copie: true, niv: 2 }], soldats: ['G', 'H', 'C'],
        apres: [
          ['elsaho', 'Ça va ?'],
          ['nasta', 'Bof. Mais mieux que tout à l\'heure.', { pose: 'nasta-doute' }],
          ['elsaho', 'Au fait… les bancs au plafond. Ça veut dire quoi ?'],
          ['nasta', '… Tu veux vraiment savoir ?'],
          ['elsaho', 'Bah oui.'],
          ['nasta', 'C\'est pour ceux qui savent jamais où s\'asseoir.'],
          ['elsaho', '… Ah ouais.'],
          ['tyzus', 'Mais fallait le DIRE, frère ! C\'est trop bien !'],
          ['nasta', 'Personne avait demandé.'],
          ['soprano', 'Moi, je demande.'],
          ['toumi', 'SOPRANO !'],
          ['soprano', 'J\'en ai fait, des concerts, ici. Les bancs au plafond, j\'y avais jamais pensé. C\'est toi, l\'artiste ?'],
          ['nasta', '… Vous vous moquez ?'],
          ['soprano', 'Non. Quand la ville se réveille, je refais ma scène. J\'ai besoin de quelqu\'un qui a des idées.'],
          ['nasta', 'Avec du lait ?'],
          ['soprano', '… On va commencer par les bancs.'],
          ['nasta', 'La perf.'],
          ['tyzus', 'Et l\'énergie de notre jeton, du coup ?'],
          ['nasta', 'Ah. Ça. Je devais la donner à Toyran. … Je l\'ai échangée.'],
          ['tyzus', 'Contre QUOI ?'],
          ['nasta', 'Une brique de lait.'],
          ['tyzus', 'UNE ?! C\'est dehka, là, hein ? … Hein ?', 'choc'],
          ['nasta', 'Elle était très bonne. La perf.', { pose: null }],
          ['', 'Tout le monde éclate de rire. Nasta aussi. Et pour une fois, personne ne rit de lui. Ils rient avec lui.'],
          ['', 'PROOOOUT.', 'prout'],
          ['yac6', 'C\'est Elsaho.'],
          ['nasta', 'Non, Yac. C\'est toi. Je t\'ai vu.'],
          ['yac6', 'QUOI ?!'],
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
    resume: 'Dadil rend Banane fou toute la journée. Mais à Sully, avant, ils étaient trois.',
    combats: [
      {
        id: 'c8a', titre: 'La rue sans bruit', but: 'Bats les deux copies avec Nasta.', equipes: true, allie: true, joue: ['elsaho', 'nasta'], vies: 2,
        contre: [{ c: 'yac6', copie: true, niv: 2 }, { c: 'yohan', copie: true, niv: 2 }],
        scene: ['quai', 'metro', 'noailles', 'avenue'], entree: 'terrasse',
        apres: [
          ['', 'Une odeur horrible remonte la rue.'],
          ['elsaho', 'Yac. Franchement.'],
          ['yac6', 'QUOI ?! Ah non. Pour une fois, c\'est VRAIMENT pas moi.'],
          ['nasta', 'Ça vient du Crous.'],
          ['elsaho', 'Alors Dadil est en train de manger.']
        ]
      },
      {
        id: 'c8b', titre: 'La table du fond', but: 'Quand ils se disputent, ils se tapent dessus : profites-en !', equipes: true, dispute: true, joue: ['elsaho'], vies: 3,
        contre: [{ c: 'dadil', niv: 2 }, { c: 'banane', niv: 1 }], cle: 2, scene: 'crous',
        apres: [
          ['', 'La clé de Banane se brise. Celle de Dadil se bloque : il se fige, le sourire aux lèvres.', 'choc'],
          ['banane', 'Oh le toy ! Elsaho ! … Dis-moi que j\'ai pas mangé son truc.'],
          ['elsaho', 'Non. T\'as tenu bon.'],
          ['banane', 'Je te jure, il me rend fou. Toute la journée. Pour des trucs de merde.'],
          ['banane', 'On peut aller nulle part. Au ciné, il raconte la fin. Au resto, il pique dans l\'assiette des gens. La HONTE.'],
          ['elsaho', 'Et tu manges quand même avec lui tous les jours.'],
          ['banane', '…'],
          ['banane', 'Ouais, bah… À Sully, on était trois. Ça passait mieux.'],
          ['elsaho', 'Et l\'histoire du métro, c\'était quoi ?'],
          ['banane', 'Ah, ça… Assieds-toi.']
        ]
      },
      {
        id: 'c8c', titre: 'Un souvenir de Sully', but: 'C\'est un souvenir : joue Banane et règle la dispute.', aubin: true, joue: ['banane'], vies: 2,
        contre: [{ c: 'dadil', niv: 2 }], lieu: '_sully', images: ['8f', 'aubin'], fond: '8f', scene: ['correspondance', 'sully'],
        apres: [
          ['aubin', 'C\'est bon, vous avez fini ? Asseyez-vous, allez.'],
          ['aubin', 'Dadil. T\'as raté deux heures de cours pour une fille qui t\'a même pas vu.'],
          ['dadil', 'ELLE A PEUT-ÊTRE VU ! … De loin.'],
          ['aubin', 'Et ta chanson, tu nous la gardes pour ce soir. S\'il te plaît.'],
          ['dadil', '… Ok. Désolé. Espèce de fion.'],
          ['aubin', 'Et toi, Banane, arrête de faire le mec mystérieux. On t\'a vu rigoler devant tes dessins animés. C\'est comme ça qu\'on t\'aime bien.'],
          ['banane', '… Vous le dites à personne.'],
          ['aubin', 'Promis. Par contre, Dadil…'],
          ['dadil', 'QUOI ENCORE ?!'],
          ['aubin', 'T\'es insupportable, quand même.'],
          ['', 'Aubin explose de rire. Banane aussi.'],
          ['dadil', 'EH ! C\'EST PAS DRÔLE ! … Bon. Un peu.'],
          ['', 'Le souvenir s\'efface. Après Sully, chacun est parti de son côté.', { fond: '8b' }],
          ['banane', 'C\'était lui qui nous calmait. Depuis qu\'il est plus là, Dadil et moi, on sait plus s\'arrêter.', { fond: '8b' }],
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
          ['banane', 'OH LE TOY ! AUBIN ?!', 'choc'],
          ['', 'Banane tourne la clé à l\'envers. Clac.'],
          ['aubin', 'Vous avez fini ? Parce que j\'ai TOUT entendu, moi. Le bloc de earth. Le métro. Tout.'],
          ['banane', 'Tu nous as manqué, toi.'],
          ['aubin', 'Vous vous engueulez tous les jours, et y en a pas un qui a changé de table.'],
          ['banane', '… Commence pas.'],
          ['aubin', 'Et Dadil ? Il est où ?'],
          ['elsaho', 'On l\'a sorti. Justement, il faut qu\'on en parle. On vote.', { img: '8d3' }],
          ['elsaho', 'Qui veut le laisser comme ça ?', { img: '8d3' }],
          ['nasta', 'MOI !', { img: '8d3' }],
          ['yac6', 'Je regarde pas. Mais moi aussi.', { img: '8d3' }],
          ['elsaho', 'Et moi. Trois voix. C\'est réglé.', { img: '8d3' }],
          ['banane', 'Contre. C\'est MON insupportable.', { img: null }],
          ['tyzus', 'Contre. Lui, au moins, il m\'a jamais réveillé.'],
          ['aubin', 'Contre. Et moi, je compte double.'],
          ['elsaho', 'Depuis QUAND ?! … Attends. On a PERDU ?!', 'choc'],
          ['', 'La clé de Dadil repart d\'un coup.'],
          ['dadil', 'QUI A VOTÉ CONTRE MOI ?! BANDE DE FIONS !', 'choc']
        ],
        apres: [
          ['', 'La clé vole en éclats.', 'choc'],
          ['dadil', 'VOUS AVEZ VRAIMENT VOTÉ ?!'],
          ['yac6', 'Mon gars, pourquoi tu cries ? On est à côté de toi.'],
          ['dadil', 'JE CRIE PAS ! JE PARLE NORMAL !'],
          ['nasta', 'C\'était très serré.'],
          ['dadil', 'Espèces de fions. … Merci d\'avoir perdu.'],
          ['aubin', 'Salut, Dadil. T\'es toujours aussi insupportable, hein.'],
          ['', 'Il est mort de rire.'],
          ['dadil', 'AUBIN ?! AUBIIIIN ! T\'ÉTAIS LÀ ?! VIENS LÀ, ESPÈCE DE FION !'],
          ['aubin', 'Mon oreille, Dadil.'],
          ['aubin', 'Et maintenant, tu lui dis quoi, à Banane ?'],
          ['dadil', '… Désolé pour la chanson.'],
          ['banane', 'Et pour les dessins animés ?'],
          ['dadil', 'J\'AI RIEN DIT, LÀ ! J\'AI PROMIS ! … Mais demandez-moi. Allez. Demandez-moi.'],
          ['banane', 'Je regarde des dessins animés. Et je rigole. Fort. Voilà.'],
          ['elsaho', 'Banane… on le savait tous.'],
          ['copie:toumi', 'ÉNERGIE DU JETON. DÉTECTÉE. DANS LES FRITES.'],
          ['tyzus', 'DANS LES FRITES ?!', 'choc'],
          ['dadil', 'BEN QUOI ?! Ça les garde chaudes !']
        ]
      },
      {
        id: 'c8e', titre: 'La Sully Squad', but: 'Dadil et Banane, ensemble. Gardez l\'énergie du jeton !', equipes: true, allie: true, joue: ['dadil', 'banane'], vies: 2, jauge: true,
        contre: [{ c: 'toumi', copie: true, niv: 3 }, { c: 'branlyx', copie: true, niv: 2 }], scene: 'bouffe',
        avant: [
          ['copie:branlyx', 'DONNEZ. LES FRITES. DONNEZ. DONNEZ. DONNEZ.'],
          ['dadil', 'PERSONNE TOUCHE À MES FRITES ! T\'ES PRÊT, VIEUX GAMIN ?!'],
          ['banane', 'Je suis à DEUX MÈTRES, Dadil.'],
          ['banane', 'Allez, je te suis. Espèce de fion.'],
          ['dadil', 'EH ! C\'EST MA PHRASE !']
        ],
        apres: [
          ['', 'L\'énergie retourne dans le jeton de Tyzus. Il se rallume d\'un coup.', 'choc'],
          ['tyzus', 'Il marche ! … Il sent la frite. Dehka.'],
          ['dadil', 'DE RIEN ! Vous pouvez me remercier ! Allez-y ! J\'attends !'],
          ['aubin', 'Bah voilà ! Quand vous voulez !'],
          ['banane', 'Il m\'a traité de fion pendant tout le combat.'],
          ['aubin', 'C\'est affectueux, ça.'],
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
        scene: ['tournage', 'tramdedans', 'tram', 'lombard', 'pomme'], entree: 'parking',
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
          ['toyran', 'Je n\'avais débloqué que les Toys utiles. Ceux qui obéissent. Les rebelles, je les laissais figés. J\'avais pensé à tout.', { img: '9d1' }],
          ['toyran', 'Sauf à ta chute. Une seule clé cassée. Et derrière, tu as cassé toutes les autres.', { img: '9d1' }],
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
          ['branlyx', 'Moi, je t\'énerve tous les jours. Exprès, pour rigoler. Et à chaque fois, tu me réponds.'],
          ['branlyx', 'Lui, il t\'a écrit UNE fois.'],
          ['elsaho', 'Je sais.'],
          ['dadil', 'J\'ai même pas envie de crier. C\'est dire.'],
          ['tkn', 'Objection ! L\'accusé a avoué tout seul. Ça compte.'],
          ['mtn', 'Rejetée. Je m\'en vais.'],
          ['', 'Unity s\'éloigne. Dadil le suit, puis Branlyx, Manoxlababy, Ngako et Toumi. Personne ne se retourne.'],
          ['bena', 'Fallait nous le dire, frère. … Je vais marcher un peu.'],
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
          ['', 'Les yeux fermés, Tyzus tend le jeton.'],
          ['elsaho', 'Tu dors pas, Ty.'],
          ['tyzus', 'Si. Et quand je dors, je vois personne partir. … Tu nous le ramènes, hein.'],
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
          ['nasta', 'SURTOUT Branlyx. S\'il va les énerver un par un, ils craquent en dix minutes.'],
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
        contre: [{ c: 'nasta', copie: true, niv: 2 }, { c: 'tyzus', copie: true, niv: 2 }, { c: 'yac6', copie: true, niv: 1 }], fond: '10b', images: ['parrot-chibi', 'branlyx-vol'],
        scene: 'atelier', entree: 'nef',
        apres: [
          ['elsaho', 'Vous étiez partis. Je vous ai menti, et vous êtes revenus.'],
          ['mtn', 'Tu m\'as dit un jour qu\'un roi peut se tromper. Un créateur aussi.'],
          ['branlyx', 'Je suis allé les énerver un par un. Ils ont craqué en huit minutes.'],
          ['nasta', 'J\'avais dit dix.'],
          ['mtn', 'Euh… C\'est quoi, ce pigeon géant ?', { img: '10-parrot' }],
          ['branlyx', 'Eh, parle bien de lui ! C\'est Parrot. Mon fucking parrot.', { img: '10-parrot' }],
          ['parrot', 'KRAAAA !', { img: '10-parrot-2' }],
          ['elsaho', 'WOW ! Le perroquet géant… c\'était VRAI ?!', { img: '10-parrot' }],
          ['branlyx', 'Je vous l\'ai dit DIX FOIS ! Je l\'insultais, et lui, il répétait TOUT. Il m\'a rendu FOU. J\'ai dit : toi, j\'aime bien ton ragebait, t\'es bon.', { img: '10-parrot' }],
          ['branlyx', 'Franchement, je sais pas qui je préfère, entre mon fucking parrot et Gabriella.', { img: '10-parrot' }],
          ['nasta', 'Elle le sait, Gabriella ?', { img: '10-parrot' }],
          ['branlyx', 'Je lui ai dit. Elle m\'a raccroché au nez.', { img: '10-parrot' }],
          ['parrot', 'AU NEZ ! KRAA !', { img: '10-parrot-2' }],
          ['branlyx', 'Tu vois ? Il est trop bon.', { img: '10-parrot' }],
          ['elsaho', 'Et ta voiture ?', { img: '10-parrot' }],
          ['branlyx', 'Toujours au mécano. Je m\'en fous, maintenant, je VOLE.', { img: '10-parrot' }],
          ['dadil', 'ON EST VENUS POUR QUE ÇA S\'ARRÊTE, ESPÈCE DE FION ! … C\'est à Branlyx que je parle. Pas à toi.', { img: null }],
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
          ['branlyx', 'Alors, le Tyran ? T\'as plus rien à dire, fucking dog ?'],
          ['toyran', 'Toujours aussi bruyants, là-dedans. … De toute façon, le Zoo est fermé.'],
          ['', 'Elsaho se fige.', 'choc'],
          ['elsaho', 'Qu\'est-ce que t\'as dit ?'],
          ['toyran', '…'],
          ['elsaho', '« Le Zoo est de retour. » On disait ça tous les soirs, quand on se retrouvait. Y a que nous qui disions ça.', { img: 'zoo' }],
          ['aubin', 'C\'est quoi, le Zoo ?', { img: 'zoo' }],
          ['elsaho', 'La bande. La première. Avant tout ça.', { img: 'zoo' }],
          ['', 'Certains baissent les yeux. Eux aussi, ils viennent de comprendre.', { img: null }],
          ['elsaho', 'Attends… Amir ? C\'est TOI, Amir ? Mais t\'as disparu du jour au lendemain !'],
          ['toyran', 'Amir… Ça fait des années que personne ne m\'a appelé comme ça.'],
          ['yohan', 'C\'est qui, Amir ?'],
          ['yac6', 'Aucune idée. Moi, je suis arrivé après, mon gars.'],
          ['toyran', 'Du jour au lendemain ? Ça a pris des années. Tu n\'as juste pas regardé.'],
          ['toyran', 'Et quand je suis parti, personne n\'a pris de mes nouvelles. Personne. J\'étais tellement déçu.'],
          ['elsaho', 'Alors raconte. Depuis le début.'],
          ['toyran', '… Assieds-toi. C\'est long.']
        ]
      },
      {
        id: 'c10m', titre: 'Le masque d\'ivoire', but: 'Tu es Toyran. Le masque te montre tes pires souvenirs : fais-les taire.', nuit: true, equipes: true, joue: ['toyran'], vies: 3, fragiles: true, jauge: true,
        contre: [{ c: 'branlyx', copie: true, niv: 2 }, { c: 'tkn', copie: true, niv: 1 }, { c: 'dadil', copie: true, niv: 1 }], lieu: 'pomme', images: [], scene: 'ivoire', entree: 'rires',
        apres: [
          ['', 'Les rires s\'arrêtent. Et le silence lui fait du bien.'],
          ['elsaho', 'On a jamais dit ça. Aucun de nous.'],
          ['toyran', 'Non. Mais c\'est ce que j\'entendais.'],
          ['toyran', 'Je suis rentré à Marseille avec le masque. Et j\'ai trouvé la porte de ton monde.', { film: 'toyran-monde', musique: 'emotion', vu: 'Voilà ce que j\'ai fait de ton monde.' }],
          ['toyran', 'Les anciens, les nouveaux, toute la ville. Tous dans la même boîte. Le monde dont je rêvais.'],
          ['toyran', 'Les tribunaux, les vocs, les foots… Je pouvais tout recommencer. Et cette fois, personne ne s\'en irait.'],
          ['elsaho', 'Avec des copies ? Des gens à qui t\'as mis une clé dans le dos ?'],
          ['elsaho', 'T\'as fait un monde où personne peut partir.'],
          ['toyran', 'Exactement.'],
          ['elsaho', 'Et où personne rigole.'],
          ['toyran', '…']
        ]
      },
      {
        id: 'c10e', titre: 'Un tour de clé', but: 'Un contre un. Va lui répondre.', doux: true, sansTransfo: true, joue: ['elsaho'], vies: 1, jauge: true,
        contre: [{ c: 'toyran', niv: 3 }], fond: '10b',
        avant: [
['toyran', 'Au Zoo, on faisait des tribunaux pour n\'importe quoi. On s\'envoyait des vocs de pingnouf. On se vannait jusqu\'à pas d\'heure.', { img: 'zoo' }],
          ['toyran', 'Les « kaistu ». Les foots à La Pomme. C\'est tout ce que je voulais refaire. Juste ces moments-là. Tout ça me manquait.', { img: 'zoo' }],
          ['toyran', 'Et puis il y a eu d\'autres têtes. D\'autres vannes. Vous avez ri aux leurs, et la magie est partie.', { img: null }],
          ['toyran', 'Alors j\'ai appris à humilier les gens. Ça, au moins, personne ne peut faire semblant de ne pas l\'entendre.'],
          ['elsaho', 'Une vanne, ça marche quand l\'autre rigole aussi.'],
          ['toyran', 'Le soir où je suis parti, je voyais ta fenêtre allumée. Je t\'ai écrit. « T\'es là ? »', { img: '10d2' }],
          ['elsaho', 'J\'avais mon casque. J\'ai vu ton nom s\'afficher. Et j\'ai continué à coder.', { img: '10d2' }],
          ['toyran', 'Tu construisais un monde pour tes amis. J\'ai cherché mon nom dedans. Il n\'y était pas.', { img: '10d2' }],
          ['elsaho', 'T\'as mal cherché.', { img: null }],
          ['toyran', '… Quoi ?'],
          ['elsaho', 'Viens. On finit ça. Et après, je te montre.']
        ],
        apres: [
          ['', 'La clé dans son dos ralentit. Puis elle s\'arrête.', { img: '10d3' }],
          ['toyran', 'Même un ressort finit par casser…', { img: '10d3' }],
['elsaho', 'Regarde. La toute première ligne de mon code.', { img: '10d3' }],
          ['', 'Le jeton s\'allume dans sa main. Une ligne s\'affiche : « PROJET : LE ZOO ».', { img: '10d3' }],
          ['toyran', '…', { img: '10d3' }],
          ['elsaho', 'Le Toyverse, j\'ai trouvé le nom après. Toi, t\'es pas dans la liste. T\'es dans le TITRE. J\'ai commencé tout ça pour qu\'on se retrouve.', { img: '10d3' }],
          ['toyran', 'Tu mens. Tu ne m\'as même pas répondu.', { img: '10d3' }],
          ['elsaho', 'Regarde ton téléphone, Amir.', { img: '10d3' }],
          ['', 'Bzzz. Un message, sous celui qui attendait depuis des années : « Oui, je suis là. Pardon pour le retard. »', { img: '10d3' }],
          ['yohan', 'C\'est LUI, le plus en retard de toute l\'histoire ! LUI ! PAS MOI !', { img: '10d3' }],
          ['toyran', 'Vous m\'aviez remplacé. Y a des gens, là, je ne les ai jamais vus de ma vie.', { img: '10d3' }],
          ['yac6', 'Normal, on se connaît pas. Yac6. Enchanté, mon gars.', { img: '10d3' }],
          ['elsaho', 'Non. La bande a grandi. Mais t\'as disparu, et personne a pris de tes nouvelles. Ça, c\'est pas ta faute. C\'est la nôtre.', { img: '10d3' }],
          ['nasta', 'Moi aussi, j\'ai cru qu\'il fallait faire peur pour qu\'on me regarde. Ça marche. Mais après, tout le monde te regarde, et t\'es tout seul.', { img: '10d3' }],
          ['branlyx', 'Et franchement ? Ta copie de Dadil qui répète « espèce de fion » en boucle… Moi, j\'étais MORT de rire.', { img: '10d3' }],
          ['dadil', 'C\'est MA phrase, espèce de fion !', { img: '10d3' }],
          ['toyran', '… Elle était bien, celle-là, hein ?', { img: '10d3' }],
          ['toumi', 'Ah ouais, là, tu m\'as hypé !', { img: '10d3' }],
          ['elsaho', 'Tu vois ? T\'es toujours drôle. Les tribunaux, les vocs, les foots, on peut tout refaire. Mais ça marche que si les gens ont envie d\'être là.', { img: '10d3' }],
          ['toyran', 'Et si j\'enlève le masque, et que vous repartez ?', { img: '10d3' }],
          ['tyzus', 'On habite tous à dix minutes, frère. Tu veux qu\'on aille où ?', { img: '10d3' }],
          ['', 'Toyran lève les mains. Et pour la première fois depuis des années, il enlève le masque d\'ivoire.', { img: null }],
          ['toyran', 'J\'arrête. Les clés, les copies, le Tyran. J\'abandonne tout.', { pose: 'amir', nom: 'Amir' }],
          ['', 'Le costume du Tyran s\'efface. Dessous, il porte encore son maillot des foots à La Pomme.'],
          ['toyran', 'Mais ma clé… Je l\'ai tournée tout seul trop longtemps. Elle ne repart plus.', { pose: 'amir-fin' }],
          ['tyzus', 'Personne la tournait à ta place, c\'est ça ? Pousse-toi, Elsaho. On le fait tous.'],
          ['', 'Quatorze mains sur la même clé. Un tour. Un seul. Dans le bon sens.'],
          ['', 'Et Marseille se réveille. Les bateaux repartent. Les mouettes s\'envolent.', { film: 'reveil', musique: 'emotion', vu: 'Quelque part en bas, quelqu\'un klaxonne déjà.', img: 'reveil' }],
          ['wattman', 'C\'est moi, ça ! Un quart d\'heure de retard ! En voiture, tout le monde !', { img: 'reveil' }],
          ['voisine', 'Mon café ! Il est FROID ! … ENFIN !', { img: 'reveil' }],
          ['skateuse', 'J\'ai réussi mon kickflip ! Quelqu\'un a filmé ?', { img: 'reveil' }],
          ['tiktokeur', 'Plus de batterie.', { img: 'reveil' }],
          ['supporter', 'La radio remarche ! … On perd deux-zéro. C\'est bon, tout est normal.', { img: 'reveil' }],
          ['carbos', 'Nous, on était même pas figés. On faisait semblant.', { img: 'reveil' }],
          ['marchande', 'Menthe gratuite pour tout le monde ! … Jusqu\'à midi.', { img: 'reveil' }],
          ['', 'Et du côté du Vélodrome, une voix dans un micro : « MARSEILLE ! FAITES DU BRUIT ! »', { img: '10d4' }],
          ['', 'Cette fois, toute la ville répond.', { img: '10d4' }],
          ['nasta', 'C\'est ma scène, ça ! Vous entendez ? C\'est MES bancs !', { img: '10d4' }],
          ['', 'Et sur le Vieux-Port, une autre voix, dans un mégaphone : « AL\'AYR ROY\'LAN ! »', { img: '10d4' }],
          ['', 'Là, personne répond.', { img: '10d4' }],
          ['bena', 'ENCORE ELLE ?!', { img: '10d4' }],
          ['ngako', 'Bena. Non.', { img: '10d4' }],
          ['mtn', 'Bellingham ! Il vole ! MON PIGEON VOLE !', { img: '10d4' }],
          ['branlyx', 'Le mien, il vole plus haut. Désolé.', { img: '10d4' }],
          ['mtn', 'Ok, mais est-ce que t\'as Bellingham Boost ?', { img: '10d4' }],
          ['branlyx', '… Non. Fucking dog.', { img: '10d4' }],
          ['mtn', 'Voilà.', { img: '10d4' }],
          ['ngako', 'Personne bouge. La lumière est parfaite sur ma veste.', { img: '10d4' }],
          ['tkn', 'L\'affaire est classée. Verdict : tout le monde rentre en Picasso.', { img: '10d4' }],
          ['elsaho', 'Y a CINQ places, Nadir.', { img: '10d4' }],
          ['tkn', 'En vrai, c\'est pas pour faire l\'avocat du diable, mais… t\'étais bien, sur le toit. Haha !', { img: '10d4' }],
          ['elsaho', 'Et voilà, c\'était sûr.', { img: '10d4' }],
          ['banane', 'Moi, je rentre à pied. … Il y a un épisode ce soir. Voilà. Je l\'ai dit.', { img: '10d4' }],
          ['toumi', 'Tiens, Ty. Notre jeton. Je l\'ai pas volé, cette fois. Je l\'ai juste… gardé au chaud.', { img: '10d4' }],
          ['bena', 'Toytruc, on lui pardonne. C\'est un rappel. … Par contre, la cape, il fait 40 degrés.', { img: '10d4' }],
          ['ngako', 'Il veut pas lâcher, ça !', { img: '10d4' }],
          ['tyzus', 'Dehka !', { img: '10d4' }],
          ['', '', { img: 'amir-mer', seul: true }],
          ['', 'Amir s\'est mis à l\'écart. Il a posé le masque par terre. Dans son dos, il n\'y a plus de clé.', { img: 'amir-mer' }],
['nasta', 'Ton monde où personne se moque, là… Moi, j\'y ai cru, tu sais.', { img: 'amir-mer' }],
          ['toyran', 'Moi aussi. Je voulais que ce soit comme avant.', { img: 'amir-mer' }],
          ['nasta', 'Ça sera pas comme avant. Ça sera autre chose. Mais sans les clés.', { img: 'amir-mer' }],
          ['toyran', 'Je ne sais plus comment on fait. Être avec des gens.', { img: 'amir-mer' }],
          ['nasta', 'Personne sait. Viens, tu verras.', { img: 'amir-mer' }],
          ['elsaho', 'Demain, foot à La Pomme. Et celui qui perd passe au tribunal.', { img: 'amir-mer' }],
          ['tkn', 'Je prends la défense de l\'accusé. Wesh, c\'est une dinguerie, ce dossier !', { img: 'amir-mer' }],
          ['elsaho', 'Alors ? Il est toujours fermé, le Zoo ?', { img: 'amir-mer' }],
          ['toyran', '… Le Zoo est de retour.', { img: 'amir-mer' }],
          ['', 'PROOOOUT.', 'prout'],
          ['yac6', 'C\'est Elsaho.'],
          ['toyran', '… Non. Cette fois, c\'était moi.', { pose: 'amir' }],
          ['yac6', 'OH LE TOB ! On se connaît depuis dix minutes, et je t\'aime déjà, mon gars.', 'choc']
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
