# Prompts des Toy Mouv

Le **Toy Mouv** est l'attaque ultime d'un Toy : quand sa jauge est pleine, il peut la lancer à tout moment, au sol ou en l'air.

## Comment faire

Il y a **2 images par Toy**, une par message (3 pour Banane Avion, qui invoque une équipe) :

1. **Le Toy** qui lance son attaque (6 poses). Il lévite toujours : la même planche marche donc au sol et en l'air.
2. **Les effets** géants, sans le Toy (4 images). Je les agrandis et je les anime dans le jeu.

Pour chaque message : ouvre ChatGPT, **joins l'image indiquée**, colle le prompt, puis enregistre le résultat en PNG avec le nom indiqué. Si le visage ou les habits changent, redemande avant de passer à la suite.

Commence par **un seul Toy**. On le teste dans le jeu, et on corrige les prompts si besoin avant de faire les autres.

## Les 14 Toy Mouv

| Toy | Toy Mouv | Effet sur l'ennemi | Effet sur le terrain |
|---|---|---|---|
| Elsaho | **Erreur de Dev** | Commandes inversées pendant 3 s | Le décor bugue (carrés de pixels) pendant l'attaque |
| Nasta | **Milky Bang** | Ralentis pendant 4 s | Aucun |
| Banane Avion | **La Sully Squad** | Attaqué par 6 anciens de Sully (très peu de PV, ils partent au bout de 10 s) | Portail d'ombre ouvert pendant l'invocation |
| Dadil | **Parasite Mouv** | Sonnés 1 s, puis ralentis avec de petits dégâts réguliers | Tout le terrain devient fou pendant 6 s : il tangue, se déforme et change de couleur |
| Branlyx | **Dog Mouv Ultime** | Ennemis charmés : ils marchent vers lui pendant 2 s | Empreintes de pattes dorées au sol |
| Unity Legendary (MTN) | **L'Art du King of Pigeons** | Petits dégâts sur toute l'arène, puis grosse éjection autour de Bellingham | Une pluie de pigeons s'abat partout, le ciel s'assombrit |
| Manoxlababy | **Fimbu** | Gros dégâts, puis assommé pendant 2 s | Tout le public crie « Allez, Fimbu ! » |
| Bena | **Aky Lutteur** | Attrapé, puis 3 prises à la suite : les plus gros dégâts sur un seul ennemi | Onde de choc à la dernière prise : elle repousse les autres ennemis proches |
| Tyzus | **LE JETON EXISTE** | Tous aveuglés pendant 3 s, puis un rayon de dégâts sur chacun | Flash blanc sur toute l'arène, jeton géant dans le ciel |
| Toumi | **Le Masque Touminesque** | Mort de rire pendant 1 s, puis ligoté pendant 2 s, avec des dégâts quand la toile se resserre | Aucun |
| Yac6 | **Le Golem de Bois** | Onde de choc, puis il devient un golem plus fort pendant 10 s (prompts : PROMPTS-GOLEM.md) | Aucun |
| Ngako | **Sprint Final** | Aucun : beaucoup de dégâts et une grosse éjection | Traînée tricolore : il court plus vite dessus pendant 5 s |
| Nadir TKN | **La Picasso** | Grosse éjection, et TKN récupère un peu de PV | Traces de pneus en feu |
| Toyran (le boss) | **Un Tour de Clé** | Ennemis figés en figurines pendant 2 s, puis frappés | Cercle de runes géant sous le terrain |

Noms et idées validés le 22/12/2026. Les durées et les dégâts se règlent en testant.

## La jauge (proposition)

- Elle se remplit quand le Toy donne des coups, et un peu quand il en reçoit.
- Pleine, elle brille : le Toy Mouv est prêt et le reste jusqu'à ce qu'on l'utilise. Elle repart ensuite à zéro.
- Au lancement, le jeu se fige un court instant, avec le portrait du Toy et le nom de l'attaque.
- Le Toy est intouchable pendant qu'il lance l'attaque, mais on peut esquiver ses coups.

---

## Elsaho : Erreur de Dev

Il pirate le Toyverse : un mur d'écrans de code s'ouvre derrière lui et tire un rayon géant.

**Message 1, le Toy.** Joins `assets/Toy/elsaho/planches/elsaho-idle.webp`. Enregistre sous `elsaho-toymouv.png`.

```
Planche de sprites pour "Ultimate Toy", un jeu de combat 2D. Personnage : celui de la planche jointe (c'est le même personnage dessiné plusieurs fois). Garde EXACTEMENT son visage, sa coiffure, ses habits, ses couleurs et surtout ses proportions chibi : grosse tête, petit corps trapu. Ne recopie pas ses poses : dessine les nouvelles poses ci-dessous.

Animation : son attaque ultime "Erreur de Dev", en 6 images qui s'enchaînent.

Format : image paysage 1536 x 1024. Grille invisible de 3 colonnes x 2 lignes, soit 6 cases carrées de 512 x 512, lues de gauche à droite, ligne du haut puis ligne du bas.

1. il ferme les yeux et croise les bras devant lui, de petits carrés de pixels cyan tournent autour de ses poings
2. il ouvre grand les bras, les yeux cyan, un clavier holographique cyan flotte devant lui
3. il tape sur le clavier à toute vitesse, penché en avant, dents serrées
4. il pousse ses deux paumes ouvertes vers la droite, bras tendus, cheveux soufflés vers l'arrière
5. même pose, corps un peu plus reculé par la puissance, cheveux dans une autre position
6. il se redresse, bras croisés, petit sourire sûr de lui, le clavier a disparu

TRÈS IMPORTANT : le personnage LÉVITE dans les 6 images. Ses pieds ne touchent jamais un sol, car l'attaque se lance aussi bien au sol qu'en plein saut. Pas de poussière, pas de fissure, pas de cratère sous lui.
Les images 4 et 5 tournent en boucle pendant l'attaque : même position, seuls de petits détails bougent.

Règles :
- vue de côté ou de trois quarts, il est tourné vers la DROITE sauf si l'image demande autre chose ; caméra fixe, aucun zoom
- même taille dans les 6 cases, environ 400 px de haut s'il était debout, centré, à la même hauteur dans chaque case
- au moins 24 px de vide autour : cheveux, mains, pieds et effets restent entiers dans leur case
- ne dessine PAS la grande attaque ni l'adversaire : seulement le personnage et de petits effets près de son corps
- aucune traînée de mouvement
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni magenta pur #FF00FF, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

**Message 2, les effets.** Joins `assets/Toy/elsaho/planches/elsaho-fx.webp`. Enregistre sous `elsaho-toymouv-fx.png`.

```
Planche d'effets spéciaux pour "Ultimate Toy", un jeu de combat 2D. Ce sont les effets de l'attaque ultime "Erreur de Dev". L'image jointe montre le style à suivre. Ne dessine PAS le personnage : seulement les effets.

Format : image paysage 1536 x 1024. Grille invisible de 2 colonnes x 2 lignes, soit 4 grandes cases de 768 x 512.

1. En haut à gauche : rayon d'énergie horizontal énorme, cyan à cœur blanc, qui part de la gauche et file vers la droite, entouré de fenêtres d'écran cyan et de carrés de pixels
2. En haut à droite : le même rayon à pleine puissance, deux fois plus épais, avec des éclairs bleus et des fenêtres d'écran brisées
3. En bas à gauche : explosion de pixels cyan et blancs, avec des morceaux d'écrans qui volent
4. En bas à droite : effet « bugué » à poser sur un ennemi : anneau de carrés de pixels décalés cyan et bleus, avec deux petites flèches opposées

Règles :
- effets SPECTACULAIRES et très lisibles : dans le jeu, les cases 1 et 2 sont agrandies jusqu'à couvrir une grande partie de l'écran
- couleurs principales : bleu cyan, bleu électrique et blanc
- chaque effet remplit bien sa case, centré, mais garde au moins 24 px de vide autour : rien n'est coupé et rien ne déborde sur la case voisine
- formes pleines et opaques, bords nets, pas de transparence ni de fumée floue
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni magenta pur #FF00FF, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

---

## Nasta : Milky Bang

Il concentre une énorme boule de lait entre ses mains et la lance comme une boule de feu géante.

**Message 1, le Toy.** Joins `assets/Toy/nasta/planches/nasta-idle.webp`. Enregistre sous `nasta-toymouv.png`.

```
Planche de sprites pour "Ultimate Toy", un jeu de combat 2D. Personnage : celui de la planche jointe (c'est le même personnage dessiné plusieurs fois). Garde EXACTEMENT son visage, sa coiffure, ses habits, ses couleurs et surtout ses proportions chibi : grosse tête, petit corps trapu. Ne recopie pas ses poses : dessine les nouvelles poses ci-dessous.

Animation : son attaque ultime "Milky Bang", en 6 images qui s'enchaînent.

Format : image paysage 1536 x 1024. Grille invisible de 3 colonnes x 2 lignes, soit 6 cases carrées de 512 x 512, lues de gauche à droite, ligne du haut puis ligne du bas.

1. il boit sa brique de lait blanche d'un trait, tête en arrière
2. il jette la brique, les deux mains ramenées contre sa hanche gauche, une petite boule de lait se forme entre ses paumes, aura violette
3. même position, la boule de lait a la taille de sa tête, des gouttes tournent autour, yeux violets, sourire de fou
4. il pousse ses deux paumes ouvertes vers la droite, bras tendus, éclaboussures de lait autour des mains, la boule est déjà partie (ne la dessine pas)
5. même pose, corps un peu plus reculé par la puissance, bouche grande ouverte de rire, cheveux dans une autre position
6. il s'essuie la bouche avec l'avant-bras, sourire en coin

TRÈS IMPORTANT : le personnage LÉVITE dans les 6 images. Ses pieds ne touchent jamais un sol, car l'attaque se lance aussi bien au sol qu'en plein saut. Pas de poussière, pas de fissure, pas de cratère sous lui.
Les images 4 et 5 tournent en boucle pendant l'attaque : même position, seuls de petits détails bougent.

Règles :
- vue de côté ou de trois quarts, il est tourné vers la DROITE sauf si l'image demande autre chose ; caméra fixe, aucun zoom
- même taille dans les 6 cases, environ 400 px de haut s'il était debout, centré, à la même hauteur dans chaque case
- au moins 24 px de vide autour : cheveux, mains, pieds et effets restent entiers dans leur case
- ne dessine PAS la grande attaque ni l'adversaire : seulement le personnage et de petits effets près de son corps
- aucune traînée de mouvement
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni vert pur #00FF00, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

**Message 2, les effets.** Joins `assets/Toy/nasta/planches/nasta-fx.webp`. Enregistre sous `nasta-toymouv-fx.png`.

```
Planche d'effets spéciaux pour "Ultimate Toy", un jeu de combat 2D. Ce sont les effets de l'attaque ultime "Milky Bang". L'image jointe montre le style à suivre. Ne dessine PAS le personnage : seulement les effets.

Format : image paysage 1536 x 1024. Grille invisible de 2 colonnes x 2 lignes, soit 4 grandes cases de 768 x 512.

1. En haut à gauche : énorme boule de lait bien ronde qui fonce vers la droite comme une boule de feu, avec une traîne de flammes faites de lait vers la gauche et une aura violette
2. En haut à droite : la même boule à pleine puissance : flammes de lait plus longues et dans une autre position, éclairs violets, grosses gouttes autour
3. En bas à gauche : explosion de lait gigantesque en étoile, avec des éclats violets et des gouttes projetées partout
4. En bas à droite : lait épais et collant qui dégouline, en anneau ouvert au centre, à poser sur un ennemi ralenti

Règles :
- effets SPECTACULAIRES et très lisibles : dans le jeu, les cases 1 et 2 sont agrandies jusqu'à couvrir une grande partie de l'écran
- couleurs principales : blanc crème, gris clair pour les ombres, violet pour l'énergie
- chaque effet remplit bien sa case, centré, mais garde au moins 24 px de vide autour : rien n'est coupé et rien ne déborde sur la case voisine
- formes pleines et opaques, bords nets, pas de transparence ni de fumée floue
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni vert pur #00FF00, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

---

## Banane Avion : La Sully Squad

Il ouvre un portail d'ombre et appelle les anciens étudiants de Sully, qui viennent se battre à ses côtés. Ils ont très peu de vie, mais leur nombre lui permet de reprendre l'avantage.

**Message 1, le Toy.** Joins `assets/Toy/banane-avion/planches/banane-avion-idle.webp`. Enregistre sous `banane-avion-toymouv.png`.

```
Planche de sprites pour "Ultimate Toy", un jeu de combat 2D. Personnage : celui de la planche jointe (c'est le même personnage dessiné plusieurs fois). Garde EXACTEMENT son visage, sa coiffure, ses habits, ses couleurs et surtout ses proportions chibi : grosse tête, petit corps trapu. Ne recopie pas ses poses : dessine les nouvelles poses ci-dessous.

Animation : son attaque ultime "La Sully Squad", en 6 images qui s'enchaînent.

Format : image paysage 1536 x 1024. Grille invisible de 3 colonnes x 2 lignes, soit 6 cases carrées de 512 x 512, lues de gauche à droite, ligne du haut puis ligne du bas.

1. tête baissée, cheveux qui cachent son visage, bras croisés, très mystérieux, fines flammes violettes autour de lui
2. il relève la tête, yeux violets, un poing serré devant lui entouré d'ombre violette
3. il écarte les deux bras d'un coup comme pour déchirer l'air, cheveux soulevés, flammes violettes autour des mains
4. il pointe le bras vers la droite comme un chef qui envoie sa bande, bouche ouverte, il crie
5. même pose, l'autre poing levé, cheveux dans une autre position
6. il recroise les bras, petit sourire en coin, sûr de lui

TRÈS IMPORTANT : le personnage LÉVITE dans les 6 images. Ses pieds ne touchent jamais un sol, car l'attaque se lance aussi bien au sol qu'en plein saut. Pas de poussière, pas de fissure, pas de cratère sous lui.
Les images 4 et 5 tournent en boucle pendant l'attaque : même position, seuls de petits détails bougent.

Règles :
- vue de côté ou de trois quarts, il est tourné vers la DROITE sauf si l'image demande autre chose ; caméra fixe, aucun zoom
- même taille dans les 6 cases, environ 400 px de haut s'il était debout, centré, à la même hauteur dans chaque case
- au moins 24 px de vide autour : cheveux, mains, pieds et effets restent entiers dans leur case
- ne dessine PAS la grande attaque ni l'adversaire : seulement le personnage et de petits effets près de son corps
- aucune traînée de mouvement
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni vert pur #00FF00, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

**Message 2, les effets.** Joins `assets/Toy/banane-avion/planches/banane-avion-fx.webp`. Enregistre sous `banane-avion-toymouv-fx.png`.

```
Planche d'effets spéciaux pour "Ultimate Toy", un jeu de combat 2D. Ce sont les effets de l'attaque ultime "La Sully Squad". L'image jointe montre le style à suivre. Ne dessine PAS le personnage : seulement les effets.

Format : image paysage 1536 x 1024. Grille invisible de 2 colonnes x 2 lignes, soit 4 grandes cases de 768 x 512.

1. En haut à gauche : portail d'ombre qui s'ouvre : ovale vertical noir encore étroit, bordé de flammes violettes
2. En haut à droite : le même portail grand ouvert, très large, noir au centre, flammes violettes hautes et éclairs roses (portail vide, personne dedans)
3. En bas à gauche : explosion d'ombre violette et noire en étoile
4. En bas à droite : petit nuage de fumée d'ombre violette aux bords nets, pour l'apparition et la disparition d'un étudiant

Règles :
- effets SPECTACULAIRES et très lisibles : dans le jeu, les cases 1 et 2 sont agrandies jusqu'à couvrir une grande partie de l'écran
- couleurs principales : violet, noir et rose pâle pour les reflets
- chaque effet remplit bien sa case, centré, mais garde au moins 24 px de vide autour : rien n'est coupé et rien ne déborde sur la case voisine
- formes pleines et opaques, bords nets, pas de transparence ni de fumée floue
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni vert pur #00FF00, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

**Message 3, la squad (en plus).** Joins `assets/Toy/banane-avion/planches/banane-avion-idle.webp`. Enregistre sous `banane-avion-toymouv-squad.png`.

```
Planche de sprites pour "Ultimate Toy", un jeu de combat 2D. La planche jointe montre un autre personnage du jeu : copie seulement son STYLE et ses proportions chibi (grosse tête, petit corps trapu), pas son apparence.

Sujet : la "Sully Squad", trois anciens étudiants invoqués depuis un portail d'ombre pour se battre. Personnages inventés, qui ne ressemblent à aucune personne réelle.

Format : image paysage 1536 x 1024. Grille invisible de 4 colonnes x 3 lignes, soit 12 cases de 384 x 341.

Une ligne par étudiant, le même personnage exactement identique dans les 4 cases de sa ligne :
- Ligne 1 : étudiant grand et mince, sweat à capuche gris foncé, sac à dos. Il frappe avec son sac.
- Ligne 2 : étudiante aux cheveux attachés, veste en jean sombre, gros classeur à la main. Elle frappe avec son classeur.
- Ligne 3 : étudiant costaud, doudoune noire sans manches, écouteurs autour du cou. Il frappe du poing.

Les 4 colonnes, dans l'ordre :
1. il court vers la droite, jambe gauche devant
2. il court vers la droite, jambe droite devant
3. il frappe vers la droite, bras tendu
4. il est touché, projeté en arrière, grimace de dessin animé

Tous les trois ont un contour d'ombre violet, net et épais, et des yeux violets : ils sortent du portail.

Règles :
- vue de côté, tournés vers la DROITE, caméra fixe
- même taille dans les 12 cases, environ 270 px de haut, pieds sur la même ligne en bas de chaque case
- au moins 16 px de vide autour : rien n'est coupé et rien ne déborde sur la case voisine
- aucune traînée de mouvement
- Aucun texte, numéro, cadre ni trait de grille. Aucun logo sur les habits.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni vert pur #00FF00, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

---

## Dadil : Parasite Mouv

Il est tellement insupportable qu'il parasite tout le terrain : pendant 6 secondes, le décor devient fou et personne ne peut lui échapper.

**Message 1, le Toy.** Joins `assets/Toy/dadil/planches/dadil-idle.webp`. Enregistre sous `dadil-toymouv.png`.

```
Planche de sprites pour "Ultimate Toy", un jeu de combat 2D. Personnage : celui de la planche jointe (c'est le même personnage dessiné plusieurs fois). Garde EXACTEMENT son visage, sa coiffure, ses habits, ses couleurs et surtout ses proportions chibi : grosse tête, petit corps trapu. Ne recopie pas ses poses : dessine les nouvelles poses ci-dessous.

Animation : son attaque ultime "Parasite Mouv", en 6 images qui s'enchaînent.

Format : image paysage 1536 x 1024. Grille invisible de 3 colonnes x 2 lignes, soit 6 cases carrées de 512 x 512, lues de gauche à droite, ligne du haut puis ligne du bas.

1. il remonte ses lunettes de soleil d'un doigt, petit sourire provocateur
2. il pose deux doigts sur sa tempe, une aura violette et dorée monte, de petites ondes sortent de sa tête
3. il écarte les bras et prend une énorme inspiration, joues gonflées, tenue soulevée par l'énergie
4. il se déchaîne : bras levés, langue tirée, il danse n'importe comment, ondes violettes et dorées autour de lui
5. même danse, bras et jambes inversés, tête penchée de l'autre côté, encore plus agaçant
6. il fait un petit signe de la main, content de lui

TRÈS IMPORTANT : le personnage LÉVITE dans les 6 images. Ses pieds ne touchent jamais un sol, car l'attaque se lance aussi bien au sol qu'en plein saut. Pas de poussière, pas de fissure, pas de cratère sous lui.
Les images 4 et 5 tournent en boucle pendant l'attaque : même position, seuls de petits détails bougent.

Règles :
- vue de côté ou de trois quarts, il est tourné vers la DROITE sauf si l'image demande autre chose ; caméra fixe, aucun zoom
- même taille dans les 6 cases, environ 400 px de haut s'il était debout, centré, à la même hauteur dans chaque case
- au moins 24 px de vide autour : cheveux, mains, pieds et effets restent entiers dans leur case
- ne dessine PAS la grande attaque ni l'adversaire : seulement le personnage et de petits effets près de son corps
- aucune traînée de mouvement
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni vert pur #00FF00, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

**Message 2, les effets.** Joins `assets/Toy/dadil/planches/dadil-fx.webp`. Enregistre sous `dadil-toymouv-fx.png`.

```
Planche d'effets spéciaux pour "Ultimate Toy", un jeu de combat 2D. Ce sont les effets de l'attaque ultime "Parasite Mouv". L'image jointe montre le style à suivre. Ne dessine PAS le personnage : seulement les effets.

Format : image paysage 1536 x 1024. Grille invisible de 2 colonnes x 2 lignes, soit 4 grandes cases de 768 x 512.

1. En haut à gauche : onde parasite géante vue de face : grands anneaux violets et dorés tordus en zigzag qui s'élargissent depuis le centre, comme une télévision brouillée
2. En haut à droite : la même onde à pleine puissance : anneaux plus larges et décalés, spirales, éclairs dorés et petits visages simples qui tirent la langue
3. En bas à gauche : petite créature parasite rigolote, ronde et violette, avec des antennes dorées, de grands yeux fous et la langue tirée
4. En bas à droite : couronne d'étoiles, de spirales et de petites ondes violettes et dorées, à poser au-dessus de la tête d'un ennemi sonné

Règles :
- effets SPECTACULAIRES et très lisibles : dans le jeu, les cases 1 et 2 sont agrandies jusqu'à couvrir une grande partie de l'écran
- couleurs principales : violet et doré
- chaque effet remplit bien sa case, centré, mais garde au moins 24 px de vide autour : rien n'est coupé et rien ne déborde sur la case voisine
- formes pleines et opaques, bords nets, pas de transparence ni de fumée floue
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni vert pur #00FF00, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

---

## Branlyx : Dog Mouv Ultime

L'art ancestral du Dog Mouv à son maximum : il siffle, crie « Gabriella, j'arrive ! », une meute déboule, puis un chien doré géant croque tout. (Le cri s'affiche dans une bulle ajoutée par le jeu, pas dans l'image.)

**Message 1, le Toy.** Joins `assets/Toy/branlyx/planches/branlyx-idle.webp`. Enregistre sous `branlyx-toymouv.png`.

```
Planche de sprites pour "Ultimate Toy", un jeu de combat 2D. Personnage : celui de la planche jointe (c'est le même personnage dessiné plusieurs fois). Garde EXACTEMENT son visage, sa coiffure, ses habits, ses couleurs et surtout ses proportions chibi : grosse tête, petit corps trapu. Ne recopie pas ses poses : dessine les nouvelles poses ci-dessous.

Animation : son attaque ultime "Dog Mouv Ultime", en 6 images qui s'enchaînent.

Format : image paysage 1536 x 1024. Grille invisible de 3 colonnes x 2 lignes, soit 6 cases carrées de 512 x 512, lues de gauche à droite, ligne du haut puis ligne du bas.

1. il remet ses lunettes en place, sourire charmeur, une étincelle dorée sur le verre
2. il siffle avec deux doigts dans la bouche, aura dorée autour de lui
3. une main en porte-voix près de la bouche grande ouverte, il crie de tout son cœur, amoureux et héroïque, l'autre poing levé vers le ciel, une empreinte de patte dorée brille au-dessus
4. il s'élance, penché vers la droite, bras tendu devant lui pour lancer la meute, bouche grande ouverte, il crie
5. même pose, capuche et cordons dans une autre position, l'autre poing serré
6. il fait un clin d'œil, pouce levé

TRÈS IMPORTANT : le personnage LÉVITE dans les 6 images. Ses pieds ne touchent jamais un sol, car l'attaque se lance aussi bien au sol qu'en plein saut. Pas de poussière, pas de fissure, pas de cratère sous lui.
Les images 4 et 5 tournent en boucle pendant l'attaque : même position, seuls de petits détails bougent.

Règles :
- vue de côté ou de trois quarts, il est tourné vers la DROITE sauf si l'image demande autre chose ; caméra fixe, aucun zoom
- même taille dans les 6 cases, environ 400 px de haut s'il était debout, centré, à la même hauteur dans chaque case
- au moins 24 px de vide autour : cheveux, mains, pieds et effets restent entiers dans leur case
- ne dessine PAS la grande attaque ni l'adversaire : seulement le personnage et de petits effets près de son corps
- aucune traînée de mouvement
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni vert pur #00FF00, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

**Message 2, les effets.** Joins `assets/Toy/branlyx/planches/branlyx-fx.webp`. Enregistre sous `branlyx-toymouv-fx.png`.

```
Planche d'effets spéciaux pour "Ultimate Toy", un jeu de combat 2D. Ce sont les effets de l'attaque ultime "Dog Mouv Ultime". L'image jointe montre le style à suivre. Ne dessine PAS le personnage : seulement les effets.

Format : image paysage 1536 x 1024. Grille invisible de 2 colonnes x 2 lignes, soit 4 grandes cases de 768 x 512.

1. En haut à gauche : meute de huit chiots marron et blancs à collier rouge qui courent vers la droite dans un nuage de poussière
2. En haut à droite : tête et pattes avant d'un chien géant fait d'énergie dorée qui bondit vers la droite, gueule ouverte, air héroïque
3. En bas à gauche : explosion dorée en forme d'empreinte de patte
4. En bas à droite : cercle de petits cœurs roses et d'empreintes dorées, à poser autour d'un ennemi charmé

Règles :
- effets SPECTACULAIRES et très lisibles : dans le jeu, les cases 1 et 2 sont agrandies jusqu'à couvrir une grande partie de l'écran
- couleurs principales : doré, marron clair et rose
- chaque effet remplit bien sa case, centré, mais garde au moins 24 px de vide autour : rien n'est coupé et rien ne déborde sur la case voisine
- formes pleines et opaques, bords nets, pas de transparence ni de fumée floue
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni vert pur #00FF00, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

---

## Unity Legendary (MTN) : L'Art du King of Pigeons

Il crie « Je suis le King of Pigeons ! ». Une pluie de pigeons s'abat sur l'arène, puis Bellingham, le pigeon royal, plonge et en finit.

Les poses de Unity existent déjà (`mtn-unity-toymouv`). Il manque un seul message.

**Les effets.** Joins `assets/Toy/unity-legendary/planches/mtn-unity-fx.webp`. Enregistre sous `mtn-unity-pigeons-fx.png`.

```
Planche d'effets spéciaux pour "Ultimate Toy", un jeu de combat 2D. L'image jointe montre le style et le pigeon à suivre : garde la même espèce (gris, cou vert, œil jaune, bec orange). Il n'y a AUCUN personnage humain sur cette planche.

Format : image paysage 1536 x 1024. Grille invisible de 2 colonnes x 2 lignes, soit 4 grandes cases de 768 x 512.

1. En haut à gauche : Bellingham, le pigeon royal GÉANT, qui plonge en piqué vers le bas à droite (environ 60 degrés), vu de profil : bec en avant, ailes repliées vers l'arrière, regard furieux. Il porte une couronne dorée à pierres rouges et bleues, et une petite cape royale bordeaux bordée de fourrure blanche à taches noires, tirée vers l'arrière par la vitesse
2. En haut à droite : le même Bellingham, exactement le même pigeon avec la même couronne et la même cape, qui vient d'atterrir : vu de face, torse gonflé, ailes grandes ouvertes qui remplissent toute la largeur de la case, bec ouvert qui crie, pattes bien plantées
3. En bas à gauche : impact géant au sol, doré et orange, en étoile, avec des blocs de pierre et beaucoup de plumes grises et blanches projetés partout ; le bas de l'effet est plat, posé sur une ligne de sol
4. En bas à droite : UN SEUL pigeon normal (sans couronne ni cape) qui plonge en piqué vers le bas à droite (environ 60 degrés), vu de profil, bec en avant, ailes repliées, air déterminé

Règles :
- très lisible : dans le jeu, les cases 1 et 2 sont affichées en géant, la case 4 en petit et en de nombreux exemplaires
- couleurs principales : gris pigeon, cou vert, doré et bordeaux
- chaque dessin remplit bien sa case, centré, mais garde au moins 24 px de vide autour : rien n'est coupé et rien ne déborde sur la case voisine
- aucune traînée de vitesse : le jeu l'ajoute
- formes pleines et opaques, bords nets, pas de transparence ni de fumée floue
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni magenta pur #FF00FF, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucune ombre au sol.
```

---

## Manoxlababy : Fimbu

Il assomme son adversaire d'un énorme coup de fouet d'énergie, puis fête ça avec une petite danse congolaise pendant que tout le terrain crie « Allez, Fimbu ! ». (Le cri est ajouté par le jeu, pas dans l'image.)

**Message 1, le Toy.** Joins `assets/Toy/manoxlababy/planches/manoxlababy-idle.webp`. Enregistre sous `manoxlababy-toymouv.png`.

```
Planche de sprites pour "Ultimate Toy", un jeu de combat 2D. Personnage : celui de la planche jointe (c'est le même personnage dessiné plusieurs fois). Garde EXACTEMENT son visage, sa coiffure, ses habits, ses couleurs et surtout ses proportions chibi : grosse tête, petit corps trapu. Ne recopie pas ses poses : dessine les nouvelles poses ci-dessous.

Animation : son attaque ultime "Fimbu", en 6 images qui s'enchaînent.

Format : image paysage 1536 x 1024. Grille invisible de 3 colonnes x 2 lignes, soit 6 cases carrées de 512 x 512, lues de gauche à droite, ligne du haut puis ligne du bas.

1. il lève un bras très haut au-dessus de sa tête, poing fermé, regard fier, énergie bleue autour du poing
2. il arme son coup, buste tourné vers l'arrière, un court fouet d'énergie bleue enroulé autour de sa main
3. il abat le bras vers la droite de toutes ses forces, corps penché en avant, bouche ouverte (le grand fouet est ajouté par le jeu, ne le dessine pas)
4. il danse, joyeux : genoux fléchis, hanches poussées d'un côté, un bras levé qui fait tourner le poing au-dessus de sa tête, grand sourire
5. même danse, hanches de l'autre côté, bras inversés, cheveux dans une autre position
6. il finit sa danse bras croisés, menton levé, très fier

TRÈS IMPORTANT : le personnage LÉVITE dans les 6 images. Ses pieds ne touchent jamais un sol, car l'attaque se lance aussi bien au sol qu'en plein saut. Pas de poussière, pas de fissure, pas de cratère sous lui.
Les images 4 et 5 tournent en boucle pendant l'attaque : même position, seuls de petits détails bougent.

Règles :
- vue de côté ou de trois quarts, il est tourné vers la DROITE sauf si l'image demande autre chose ; caméra fixe, aucun zoom
- même taille dans les 6 cases, environ 400 px de haut s'il était debout, centré, à la même hauteur dans chaque case
- au moins 24 px de vide autour : cheveux, mains, pieds et effets restent entiers dans leur case
- ne dessine PAS la grande attaque ni l'adversaire : seulement le personnage et de petits effets près de son corps
- aucune traînée de mouvement
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni vert pur #00FF00, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

**Message 2, les effets.** Joins `assets/Toy/manoxlababy/planches/manoxlababy-fx.webp`. Enregistre sous `manoxlababy-toymouv-fx.png`.

```
Planche d'effets spéciaux pour "Ultimate Toy", un jeu de combat 2D. Ce sont les effets de l'attaque ultime "Fimbu". L'image jointe montre le style à suivre. Ne dessine PAS le personnage : seulement les effets.

Format : image paysage 1536 x 1024. Grille invisible de 2 colonnes x 2 lignes, soit 4 grandes cases de 768 x 512.

1. En haut à gauche : fouet d'énergie géant, bleu ciel à cœur blanc avec des éclairs jaunes, encore courbé en grand arc au-dessus, prêt à claquer vers la droite
2. En haut à droite : le même fouet complètement déployé vers la droite, qui claque avec un éclat jaune et rouge à son extrémité
3. En bas à gauche : impact énorme en étoile bleu, jaune et rouge, avec des ondes de choc
4. En bas à droite : foule de supporters de dessin animé vue de dos, en silhouettes bleu foncé, bras levés, avec des écharpes et des drapeaux unis bleus, jaunes et rouges, en bande large et basse

Règles :
- effets SPECTACULAIRES et très lisibles : dans le jeu, les cases 1 et 2 sont agrandies jusqu'à couvrir une grande partie de l'écran
- couleurs principales : bleu ciel électrique, jaune et rouge
- chaque effet remplit bien sa case, centré, mais garde au moins 24 px de vide autour : rien n'est coupé et rien ne déborde sur la case voisine
- formes pleines et opaques, bords nets, pas de transparence ni de fumée floue
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni vert pur #00FF00, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

---

## Bena : Aky Lutteur

Il attrape son adversaire et lui donne une véritable leçon de lutte : trois prises à la suite, et la dernière l'écrase au sol.

**Message 1, le Toy.** Joins `assets/Toy/bena/planches/bena-idle.webp`. Enregistre sous `bena-toymouv.png`.

```
Planche de sprites pour "Ultimate Toy", un jeu de combat 2D. Personnage : celui de la planche jointe (c'est le même personnage dessiné plusieurs fois). Garde EXACTEMENT son visage, sa coiffure, ses habits, ses couleurs et surtout ses proportions chibi : grosse tête, petit corps trapu. Ne recopie pas ses poses : dessine les nouvelles poses ci-dessous.

Animation : son attaque ultime "Aky Lutteur", en 6 images qui s'enchaînent.

Format : image paysage 1536 x 1024. Grille invisible de 3 colonnes x 2 lignes, soit 6 cases carrées de 512 x 512, lues de gauche à droite, ligne du haut puis ligne du bas.

1. garde de lutteur : genoux fléchis, buste penché vers la droite, mains ouvertes devant lui, regard concentré, fine aura dorée
2. il attrape : il plonge vers la droite, les deux bras refermés devant lui à hauteur de taille, comme une ceinture de lutte
3. il soulève : debout, bien droit, les deux bras tendus au-dessus de sa tête, mains ouvertes vers le haut, comme s'il portait quelqu'un, dents serrées
4. suplex : corps cambré en pont vers l'arrière, tête en bas, bras refermés derrière sa tête, flammes dorées autour de lui
5. écrasement final : il plonge vers le bas, coude en avant, corps à l'horizontale, enveloppé de flammes dorées, il crie
6. il se frotte les mains, menton levé, comme un professeur qui a fini sa leçon

TRÈS IMPORTANT : le personnage LÉVITE dans les 6 images. Ses pieds ne touchent jamais un sol, car l'attaque se lance aussi bien au sol qu'en plein saut. Pas de poussière, pas de fissure, pas de cratère sous lui.
Chaque image est une étape différente de l'enchaînement de lutte. Le jeu place lui-même l'adversaire dans ses bras : laisse ses mains et ses bras refermés sur du vide, comme s'il tenait quelqu'un.

Règles :
- vue de côté ou de trois quarts, il est tourné vers la DROITE sauf si l'image demande autre chose ; caméra fixe, aucun zoom
- même taille dans les 6 cases, environ 400 px de haut s'il était debout, centré, à la même hauteur dans chaque case
- au moins 24 px de vide autour : cheveux, mains, pieds et effets restent entiers dans leur case
- ne dessine PAS la grande attaque ni l'adversaire : seulement le personnage et de petits effets près de son corps
- aucune traînée de mouvement
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni vert pur #00FF00, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

**Message 2, les effets.** Joins `assets/Toy/bena/planches/bena-special-side.webp`. Enregistre sous `bena-toymouv-fx.png`.

```
Planche d'effets spéciaux pour "Ultimate Toy", un jeu de combat 2D. Ce sont les effets de l'attaque ultime "Aky Lutteur". L'image jointe montre le style à suivre. Ne dessine PAS le personnage : seulement les effets.

Format : image paysage 1536 x 1024. Grille invisible de 2 colonnes x 2 lignes, soit 4 grandes cases de 768 x 512.

1. En haut à gauche : tourbillon doré géant en anneau, vu de face, ouvert au centre, qui entoure les deux lutteurs pendant les prises (ne dessine aucun personnage)
2. En haut à droite : explosion dorée énorme en dôme, avec une onde de choc ronde et des morceaux de roche projetés
3. En bas à gauche : impact de prise en étoile, doré et blanc, avec de gros traits de choc orange
4. En bas à droite : fissures dorées lumineuses en cercle de ring, larges et plates, posées au sol, vues de côté

Règles :
- effets SPECTACULAIRES et très lisibles : dans le jeu, les cases 1 et 2 sont agrandies jusqu'à couvrir une grande partie de l'écran
- couleurs principales : doré, blanc et orange
- chaque effet remplit bien sa case, centré, mais garde au moins 24 px de vide autour : rien n'est coupé et rien ne déborde sur la case voisine
- formes pleines et opaques, bords nets, pas de transparence ni de fumée floue
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni vert pur #00FF00, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

---

## Tyzus : LE JETON EXISTE

Il brandit son jeton et prouve son existence à toute l'arène : le jeton devient géant dans le ciel, aveugle tout le monde, puis un rayon frappe chaque ennemi. (Le cri « LE JETON EXISTE ! » est ajouté par le jeu, pas dans l'image.)

**Message 1, le Toy.** Joins `assets/Toy/tyzus/planches/tyzus-idle.webp`. Enregistre sous `tyzus-toymouv.png`.

```
Planche de sprites pour "Ultimate Toy", un jeu de combat 2D. Personnage : celui de la planche jointe (c'est le même personnage dessiné plusieurs fois). Garde EXACTEMENT son visage, sa coiffure, ses habits, ses couleurs et surtout ses proportions chibi : grosse tête, petit corps trapu. Ne recopie pas ses poses : dessine les nouvelles poses ci-dessous.

Animation : son attaque ultime "LE JETON EXISTE", en 6 images qui s'enchaînent.

Format : image paysage 1536 x 1024. Grille invisible de 3 colonnes x 2 lignes, soit 6 cases carrées de 512 x 512, lues de gauche à droite, ligne du haut puis ligne du bas.

1. tête baissée, il serre son jeton bleu dans son poing contre son cœur, lumière bleue entre ses doigts
2. il relève la tête, yeux brillants d'émotion derrière ses lunettes, il ouvre la main et regarde son jeton qui brille
3. il commence à lever le jeton au-dessus de lui, l'autre poing serré, aura bleue et violette, cheveux soulevés
4. il brandit le jeton tout en haut, bras tendu vers le ciel, bouche grande ouverte, il hurle sa vérité, rayons bleus aux bords nets autour du jeton
5. même pose, rayons et cheveux dans une autre position, il crie encore plus fort
6. il embrasse son jeton, yeux fermés, apaisé

TRÈS IMPORTANT : le personnage LÉVITE dans les 6 images. Ses pieds ne touchent jamais un sol, car l'attaque se lance aussi bien au sol qu'en plein saut. Pas de poussière, pas de fissure, pas de cratère sous lui.
Les images 4 et 5 tournent en boucle pendant l'attaque : même position, seuls de petits détails bougent.

Règles :
- vue de côté ou de trois quarts, il est tourné vers la DROITE sauf si l'image demande autre chose ; caméra fixe, aucun zoom
- même taille dans les 6 cases, environ 400 px de haut s'il était debout, centré, à la même hauteur dans chaque case
- au moins 24 px de vide autour : cheveux, mains, pieds et effets restent entiers dans leur case
- ne dessine PAS la grande attaque ni l'adversaire : seulement le personnage et de petits effets près de son corps
- aucune traînée de mouvement
- Aucun texte, numéro, cadre ni trait de grille (seule exception : la lettre V du jeton, comme sur l'image jointe).
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni vert pur #00FF00, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

**Message 2, les effets.** Joins `assets/Toy/tyzus/planches/tyzus-fx.webp`. Enregistre sous `tyzus-toymouv-fx.png`.

```
Planche d'effets spéciaux pour "Ultimate Toy", un jeu de combat 2D. Ce sont les effets de l'attaque ultime "LE JETON EXISTE". L'image jointe montre le style à suivre. Ne dessine PAS le personnage : seulement les effets.

Format : image paysage 1536 x 1024. Grille invisible de 2 colonnes x 2 lignes, soit 4 grandes cases de 768 x 512.

1. En haut à gauche : jeton bleu géant vu de face, avec sa lettre V, bordure violette et argentée, comme un soleil : larges rayons bleus et blancs aux bords nets tout autour
2. En haut à droite : le même jeton, exactement identique, à pleine puissance : cœur blanc éblouissant autour de la lettre V, rayons deux fois plus longs
3. En bas à gauche : grand rayon de lumière vertical bleu et blanc qui tombe du haut de la case et explose en bas en étoile violette
4. En bas à droite : signe d'aveuglement à poser sur la tête d'un ennemi : deux yeux simples en spirale, avec des étoiles blanches et bleues autour

Règles :
- effets SPECTACULAIRES et très lisibles : dans le jeu, les cases 1 et 2 sont agrandies jusqu'à couvrir une grande partie de l'écran
- couleurs principales : bleu, violet, cyan et blanc
- chaque effet remplit bien sa case, centré, mais garde au moins 24 px de vide autour : rien n'est coupé et rien ne déborde sur la case voisine
- formes pleines et opaques, bords nets, pas de transparence ni de fumée floue
- Aucun texte, numéro, cadre ni trait de grille (seule exception : la lettre V du jeton, comme sur l'image jointe).
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni vert pur #00FF00, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

---

## Toumi : Le Masque Touminesque

Il déstabilise son adversaire avec son humour : l'ennemi est plié de rire, et Toumi en profite pour le ligoter avec ses toiles.

**Message 1, le Toy.** Joins `assets/Toy/toumi/planches/spider-toumi-idle.webp`. Enregistre sous `spider-toumi-toymouv.png`.

```
Planche de sprites pour "Ultimate Toy", un jeu de combat 2D. Personnage : celui de la planche jointe (c'est le même personnage dessiné plusieurs fois). Garde EXACTEMENT son visage, sa coiffure, ses habits, ses couleurs et surtout ses proportions chibi : grosse tête, petit corps trapu. Ne recopie pas ses poses : dessine les nouvelles poses ci-dessous.

Animation : son attaque ultime "Le Masque Touminesque", en 6 images qui s'enchaînent.

Format : image paysage 1536 x 1024. Grille invisible de 3 colonnes x 2 lignes, soit 6 cases carrées de 512 x 512, lues de gauche à droite, ligne du haut puis ligne du bas.

1. une main devant la bouche de son masque, épaules relevées, il pouffe déjà de rire à sa propre blague
2. il fait le clown : penché vers la droite, les deux mains ouvertes de chaque côté de la tête, doigts écartés, une jambe levée, les yeux du masque tout ronds
3. il se tient le ventre d'une main et pointe la droite de l'autre, tête en arrière, plié de rire, les yeux du masque plissés
4. il redevient sérieux d'un coup : il tend les deux mains vers la droite et tire des fils de toile blanche avec ses poignets
5. il tire les fils de toile vers lui de toutes ses forces, bras repliés, corps penché en arrière, une jambe tendue
6. il se frotte les mains, tête penchée sur le côté, clin d'œil du masque

TRÈS IMPORTANT : le personnage LÉVITE dans les 6 images. Ses pieds ne touchent jamais un sol, car l'attaque se lance aussi bien au sol qu'en plein saut. Pas de poussière, pas de fissure, pas de cratère sous lui.
Chaque image est une étape différente de l'attaque : d'abord la blague, ensuite les toiles.

Règles :
- vue de côté ou de trois quarts, il est tourné vers la DROITE sauf si l'image demande autre chose ; caméra fixe, aucun zoom
- même taille dans les 6 cases, environ 400 px de haut s'il était debout, centré, à la même hauteur dans chaque case
- au moins 24 px de vide autour : cheveux, mains, pieds et effets restent entiers dans leur case
- ne dessine PAS la grande attaque ni l'adversaire : seulement le personnage et de petits effets près de son corps
- aucune traînée de mouvement
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni magenta pur #FF00FF, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

**Message 2, les effets.** Joins `assets/Toy/toumi/planches/spider-toumi-fx.webp`. Enregistre sous `spider-toumi-toymouv-fx.png`.

```
Planche d'effets spéciaux pour "Ultimate Toy", un jeu de combat 2D. Ce sont les effets de l'attaque ultime "Le Masque Touminesque". L'image jointe montre le style à suivre. Ne dessine PAS le personnage : seulement les effets.

Format : image paysage 1536 x 1024. Grille invisible de 2 colonnes x 2 lignes, soit 4 grandes cases de 768 x 512.

1. En haut à gauche : grand masque de comédie rouge à motif de toile, yeux blancs plissés et immense sourire moqueur, entouré de traits jaunes de rire
2. En haut à droite : grande toile blanche épaisse, tendue, vue de face, avec de longs fils qui partent vers la gauche
3. En bas à gauche : impact rouge et blanc en étoile avec des morceaux de toile
4. En bas à droite : cocon de cordes de toile blanche enroulées en bandes serrées, ouvert en haut, à poser sur le corps d'un ennemi ligoté

Règles :
- effets SPECTACULAIRES et très lisibles : dans le jeu, les cases 1 et 2 sont agrandies jusqu'à couvrir une grande partie de l'écran
- couleurs principales : rouge, blanc et noir, avec du jaune pour les rires
- chaque effet remplit bien sa case, centré, mais garde au moins 24 px de vide autour : rien n'est coupé et rien ne déborde sur la case voisine
- formes pleines et opaques, bords nets, pas de transparence ni de fumée floue
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni magenta pur #FF00FF, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

---

## Yac6 : Le Pet de Trop (ancien Toy Mouv, devenu l'attaque chargée : SPÉ maintenue)

L'Ancien médite, tout le monde le respecte… puis il lâche le pet le plus puissant du Toyverse, micro ouvert.

**Message 1, le Toy.** Joins `assets/Toy/yac6/planches/yac6-idle.webp`. Enregistre sous `yac6-toymouv.png`.

```
Planche de sprites pour "Ultimate Toy", un jeu de combat 2D. Personnage : celui de la planche jointe (c'est le même personnage dessiné plusieurs fois). Garde EXACTEMENT son visage, sa coiffure, ses habits, ses couleurs et surtout ses proportions chibi : grosse tête, petit corps trapu. Ne recopie pas ses poses : dessine les nouvelles poses ci-dessous.

Animation : son attaque ultime "Le Pet de Trop", en 6 images qui s'enchaînent.

Format : image paysage 1536 x 1024. Grille invisible de 3 colonnes x 2 lignes, soit 6 cases carrées de 512 x 512, lues de gauche à droite, ligne du haut puis ligne du bas.

1. il médite en lévitation, jambes croisées, yeux fermés, mains jointes, aura bleue calme : un vieux sage
2. il ouvre un œil, sourire en coin, goutte de sueur sur la joue
3. il se retourne, fesses vers la droite, visage tourné vers nous, joues gonflées, il se retient
4. il lâche tout, fesses vers la droite, visage soulagé et hilare, corps poussé vers la gauche, petits nuages verts derrière lui
5. même pose, bras dans une autre position, il rit encore plus fort
6. il reprend sa pose de vieux sage, yeux fermés, mains jointes, comme si de rien n'était

TRÈS IMPORTANT : le personnage LÉVITE dans les 6 images. Ses pieds ne touchent jamais un sol, car l'attaque se lance aussi bien au sol qu'en plein saut. Pas de poussière, pas de fissure, pas de cratère sous lui.
Les images 4 et 5 tournent en boucle pendant l'attaque : même position, seuls de petits détails bougent.

Règles :
- vue de côté ou de trois quarts, il est tourné vers la DROITE sauf si l'image demande autre chose ; caméra fixe, aucun zoom
- même taille dans les 6 cases, environ 400 px de haut s'il était debout, centré, à la même hauteur dans chaque case
- au moins 24 px de vide autour : cheveux, mains, pieds et effets restent entiers dans leur case
- ne dessine PAS la grande attaque ni l'adversaire : seulement le personnage et de petits effets près de son corps
- aucune traînée de mouvement
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni magenta pur #FF00FF, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

**Message 2, les effets.** Joins `assets/Toy/yac6/planches/yac6-special-neutral.webp`. Enregistre sous `yac6-toymouv-fx.png`.

```
Planche d'effets spéciaux pour "Ultimate Toy", un jeu de combat 2D. Ce sont les effets de l'attaque ultime "Le Pet de Trop". L'image jointe montre le style à suivre. Ne dessine PAS le personnage : seulement les effets.

Format : image paysage 1536 x 1024. Grille invisible de 2 colonnes x 2 lignes, soit 4 grandes cases de 768 x 512.

1. En haut à gauche : souffle géant de gaz vert de dessin animé qui part de la gauche et s'élargit vers la droite, avec des volutes jaune-vert
2. En haut à droite : le même souffle au maximum, énorme, avec des éclairs orange et des ondes sonores
3. En bas à gauche : explosion de nuage vert en champignon de dessin animé, avec des petites étoiles jaunes
4. En bas à droite : nuage toxique vert, large et bas, avec des bulles et de petites têtes de mort rigolotes

Règles :
- effets SPECTACULAIRES et très lisibles : dans le jeu, les cases 1 et 2 sont agrandies jusqu'à couvrir une grande partie de l'écran
- couleurs principales : vert, jaune-vert et un peu d'orange
- chaque effet remplit bien sa case, centré, mais garde au moins 24 px de vide autour : rien n'est coupé et rien ne déborde sur la case voisine
- formes pleines et opaques, bords nets, pas de transparence ni de fumée floue
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni magenta pur #FF00FF, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

---

## Ngako : Sprint Final

Il soigne son outfit, puis part si vite qu'il traverse l'écran plusieurs fois comme une comète tricolore.

**Message 1, le Toy.** Joins `assets/Toy/ngako/planches/ngako-idle.webp`. Enregistre sous `ngako-toymouv.png`.

```
Planche de sprites pour "Ultimate Toy", un jeu de combat 2D. Personnage : celui de la planche jointe (c'est le même personnage dessiné plusieurs fois). Garde EXACTEMENT son visage, sa coiffure, ses habits, ses couleurs et surtout ses proportions chibi : grosse tête, petit corps trapu. Ne recopie pas ses poses : dessine les nouvelles poses ci-dessous.

Animation : son attaque ultime "Sprint Final", en 6 images qui s'enchaînent.

Format : image paysage 1536 x 1024. Grille invisible de 3 colonnes x 2 lignes, soit 6 cases carrées de 512 x 512, lues de gauche à droite, ligne du haut puis ligne du bas.

1. il ajuste son bonnet et son col, très classe, une étincelle sur ses lunettes
2. il se met en position de départ de sprint, penché en avant, aura rouge, jaune et verte
3. il pousse sur ses jambes, corps étiré vers la droite, dents serrées, flammes tricolores aux chaussures
4. sprint à pleine vitesse vers la droite, épaule en avant, corps presque à l'horizontale
5. même sprint, jambes et bras inversés, dreads tirées vers l'arrière
6. il s'arrête net, secoue la poussière de sa veste, regard cool vers nous

TRÈS IMPORTANT : le personnage LÉVITE dans les 6 images. Ses pieds ne touchent jamais un sol, car l'attaque se lance aussi bien au sol qu'en plein saut. Pas de poussière, pas de fissure, pas de cratère sous lui.
Les images 4 et 5 tournent en boucle pendant l'attaque : même position, seuls de petits détails bougent.

Règles :
- vue de côté ou de trois quarts, il est tourné vers la DROITE sauf si l'image demande autre chose ; caméra fixe, aucun zoom
- même taille dans les 6 cases, environ 400 px de haut s'il était debout, centré, à la même hauteur dans chaque case
- au moins 24 px de vide autour : cheveux, mains, pieds et effets restent entiers dans leur case
- ne dessine PAS la grande attaque ni l'adversaire : seulement le personnage et de petits effets près de son corps
- aucune traînée de mouvement
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni bleu pur #0000FF, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

**Message 2, les effets.** Joins `assets/Toy/ngako/planches/ngako-fx.webp`. Enregistre sous `ngako-toymouv-fx.png`.

```
Planche d'effets spéciaux pour "Ultimate Toy", un jeu de combat 2D. Ce sont les effets de l'attaque ultime "Sprint Final". L'image jointe montre le style à suivre. Ne dessine PAS le personnage : seulement les effets.

Format : image paysage 1536 x 1024. Grille invisible de 2 colonnes x 2 lignes, soit 4 grandes cases de 768 x 512.

1. En haut à gauche : comète rouge, jaune et verte qui fonce vers la droite, cœur blanc, pointe arrondie
2. En haut à droite : plusieurs comètes tricolores qui se croisent en zigzag dans toute la case
3. En bas à gauche : explosion rouge, jaune et verte en étoile avec des roches projetées
4. En bas à droite : traînée de flammes tricolores basse et très large, posée au sol, vue de côté

Règles :
- effets SPECTACULAIRES et très lisibles : dans le jeu, les cases 1 et 2 sont agrandies jusqu'à couvrir une grande partie de l'écran
- couleurs principales : rouge, jaune et vert
- chaque effet remplit bien sa case, centré, mais garde au moins 24 px de vide autour : rien n'est coupé et rien ne déborde sur la case voisine
- formes pleines et opaques, bords nets, pas de transparence ni de fumée floue
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni bleu pur #0000FF, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

---

## Nadir TKN : La Picasso

Au nom du pouvoir de l'amitié, il appelle sa Picasso : elle déboule de nulle part, même en plein ciel, et percute tout le monde.

**Message 1, le Toy.** Joins `assets/Toy/nadir-tkn/planches/tkn-idle.webp`. Enregistre sous `tkn-toymouv.png`.

```
Planche de sprites pour "Ultimate Toy", un jeu de combat 2D. Personnage : celui de la planche jointe (c'est le même personnage dessiné plusieurs fois). Garde EXACTEMENT son visage, sa coiffure, ses habits, ses couleurs et surtout ses proportions chibi : grosse tête, petit corps trapu. Ne recopie pas ses poses : dessine les nouvelles poses ci-dessous.

Animation : son attaque ultime "La Picasso", en 6 images qui s'enchaînent.

Format : image paysage 1536 x 1024. Grille invisible de 3 colonnes x 2 lignes, soit 6 cases carrées de 512 x 512, lues de gauche à droite, ligne du haut puis ligne du bas.

1. il sort des clés de voiture de sa sacoche, sourire en coin
2. il lève les clés vers le ciel, elles brillent, aura orange et dorée autour de lui
3. poing sur le cœur, yeux fermés, un anneau de lumière dorée l'entoure : le pouvoir de l'amitié
4. il tend le bras vers la droite, doigt pointé, il crie pour lancer la voiture
5. même pose, cheveux et sacoche dans une autre position, l'autre poing serré
6. il fait le signe « appelle-moi » avec la main, grand sourire

TRÈS IMPORTANT : le personnage LÉVITE dans les 6 images. Ses pieds ne touchent jamais un sol, car l'attaque se lance aussi bien au sol qu'en plein saut. Pas de poussière, pas de fissure, pas de cratère sous lui.
Les images 4 et 5 tournent en boucle pendant l'attaque : même position, seuls de petits détails bougent.

Règles :
- vue de côté ou de trois quarts, il est tourné vers la DROITE sauf si l'image demande autre chose ; caméra fixe, aucun zoom
- même taille dans les 6 cases, environ 400 px de haut s'il était debout, centré, à la même hauteur dans chaque case
- au moins 24 px de vide autour : cheveux, mains, pieds et effets restent entiers dans leur case
- ne dessine PAS la grande attaque ni l'adversaire : seulement le personnage et de petits effets près de son corps
- aucune traînée de mouvement
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni vert pur #00FF00, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

**Message 2, les effets.** Joins `assets/Toy/nadir-tkn/planches/tkn-fx.webp`. Enregistre sous `tkn-toymouv-fx.png`.

```
Planche d'effets spéciaux pour "Ultimate Toy", un jeu de combat 2D. Ce sont les effets de l'attaque ultime "La Picasso". L'image jointe montre le style à suivre. Ne dessine PAS le personnage : seulement les effets.

Format : image paysage 1536 x 1024. Grille invisible de 2 colonnes x 2 lignes, soit 4 grandes cases de 768 x 512.

1. En haut à gauche : voiture familiale monospace compacte des années 2000, ronde, orange, vue de côté, qui fonce vers la droite, phares allumés, style cartoon, sans marque ni logo ni plaque écrite
2. En haut à droite : la même voiture, exactement identique, entourée de flammes dorées, roues avant levées, à pleine puissance
3. En bas à gauche : explosion orange et dorée avec des étoiles et des boulons qui volent
4. En bas à droite : deux traces de pneus en flammes orange, longues et plates, posées au sol, vues de côté

Règles :
- effets SPECTACULAIRES et très lisibles : dans le jeu, les cases 1 et 2 sont agrandies jusqu'à couvrir une grande partie de l'écran
- couleurs principales : orange, doré et blanc
- chaque effet remplit bien sa case, centré, mais garde au moins 24 px de vide autour : rien n'est coupé et rien ne déborde sur la case voisine
- formes pleines et opaques, bords nets, pas de transparence ni de fumée floue
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni vert pur #00FF00, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

---

## Toyran (le boss) : Un Tour de Clé

Une clé géante se plante dans le ciel et tourne : le temps s'arrête et tout le monde redevient un jouet figé.

**Message 1, le Toy.** Joins `assets/Toy/toyran/planches/toyran-idle.webp`. Enregistre sous `toyran-toymouv.png`.

```
Planche de sprites pour "Ultimate Toy", un jeu de combat 2D. Personnage : celui de la planche jointe (c'est le même personnage dessiné plusieurs fois). Garde EXACTEMENT son visage, sa coiffure, ses habits, ses couleurs et surtout ses proportions chibi : grosse tête, petit corps trapu. Ne recopie pas ses poses : dessine les nouvelles poses ci-dessous.

Animation : son attaque ultime "Un Tour de Clé", en 6 images qui s'enchaînent.

Format : image paysage 1536 x 1024. Grille invisible de 3 colonnes x 2 lignes, soit 6 cases carrées de 512 x 512, lues de gauche à droite, ligne du haut puis ligne du bas.

1. immobile, tête baissée, cape fermée, seuls ses yeux turquoise brillent
2. il ouvre sa cape d'un coup, des talismans tournent autour de lui, aura turquoise
3. il lève une main vers le ciel, une clé de remontoir dorée apparaît au-dessus de sa paume
4. il tourne le poignet comme pour tourner une clé géante, l'autre bras écarté, cape soulevée
5. même pose, poignet tourné de l'autre côté, cape et talismans dans une autre position
6. il referme sa cape, tête haute, les yeux brillent moins fort

TRÈS IMPORTANT : le personnage LÉVITE dans les 6 images. Ses pieds ne touchent jamais un sol, car l'attaque se lance aussi bien au sol qu'en plein saut. Pas de poussière, pas de fissure, pas de cratère sous lui.
Les images 4 et 5 tournent en boucle pendant l'attaque : même position, seuls de petits détails bougent.

Règles :
- vue de côté ou de trois quarts, il est tourné vers la DROITE sauf si l'image demande autre chose ; caméra fixe, aucun zoom
- même taille dans les 6 cases, environ 400 px de haut s'il était debout, centré, à la même hauteur dans chaque case
- au moins 24 px de vide autour : cheveux, mains, pieds et effets restent entiers dans leur case
- ne dessine PAS la grande attaque ni l'adversaire : seulement le personnage et de petits effets près de son corps
- aucune traînée de mouvement
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni magenta pur #FF00FF, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

**Message 2, les effets.** Joins `assets/Toy/toyran/planches/toyran-fx.webp`. Enregistre sous `toyran-toymouv-fx.png`.

```
Planche d'effets spéciaux pour "Ultimate Toy", un jeu de combat 2D. Ce sont les effets de l'attaque ultime "Un Tour de Clé". L'image jointe montre le style à suivre. Ne dessine PAS le personnage : seulement les effets.

Format : image paysage 1536 x 1024. Grille invisible de 2 colonnes x 2 lignes, soit 4 grandes cases de 768 x 512.

1. En haut à gauche : clé de remontoir dorée géante, verticale, plantée dans un cercle de runes turquoise
2. En haut à droite : la même clé tournée d'un quart de tour, cercle de runes plus grand, engrenages dorés et éclairs turquoise
3. En bas à gauche : explosion turquoise et dorée avec des engrenages, des ressorts et des talismans
4. En bas à droite : socle rond de figurine, bleu nuit cerclé d'or, avec une petite clé dorée sur le côté, à poser sous un ennemi figé

Règles :
- effets SPECTACULAIRES et très lisibles : dans le jeu, les cases 1 et 2 sont agrandies jusqu'à couvrir une grande partie de l'écran
- couleurs principales : turquoise, doré et bleu nuit
- chaque effet remplit bien sa case, centré, mais garde au moins 24 px de vide autour : rien n'est coupé et rien ne déborde sur la case voisine
- formes pleines et opaques, bords nets, pas de transparence ni de fumée floue
- Aucun texte, numéro, cadre ni trait de grille.
Style : jeu de combat 2D cartoon, contours noirs épais et réguliers, couleurs franches, ombres en aplats (cel shading, 2 ou 3 tons). Pas de rendu 3D, pas de flou, pas de reflets brillants, pas de halo flou.
Fond : transparent (PNG). Si ce n'est pas possible : fond uni magenta pur #FF00FF, sans dégradé, et n'utilise cette couleur nulle part ailleurs. Aucun décor, aucun sol, aucune ombre au sol.
```

**Forme transformée (en plus).** Renvoie le message 1 en joignant `assets/Toy/toyran/planches/toyran-transfo-idle.webp`, et enregistre sous `toyran-transfo-toymouv.png`. Les effets sont les mêmes.

---

## Quand tu as les images

Pose les PNG dans le dossier `planches` du Toy et dis-moi lesquels sont arrivés. Je m'occupe du détourage, du découpage, de la jauge, des dégâts et des effets.
