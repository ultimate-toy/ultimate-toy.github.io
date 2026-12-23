# Prompts Gemini : Toyran et les Soldats-Clés

Gemini ne connaît pas le jeu : chaque prompt contient tout ce qu'il faut savoir.

**Méthode (important pour que le personnage reste le même partout) :**
1. Fais d'abord la **fiche de référence** (étape 1). Recommence jusqu'à ce qu'elle te plaise vraiment : tout le reste en dépend.
2. Pour chaque image suivante, **joins la fiche de référence validée** au message, et reste dans la même conversation Gemini.
3. **Une seule image par message.**
4. Fond **magenta uni #FF00FF** (et pas vert) : Toyran est turquoise, le vert abîmerait ses lueurs au détourage. C'est moi qui enlève le fond.

Chaque fois, colle le bloc **Contexte** puis le prompt de l'image voulue.

---

## Contexte (à coller au début de chaque message)

```
Tu crées des images pour "Ultimate Toy", un jeu de combat de plateforme en 2D (style Smash Bros / Brawlhalla). Les habitants de Marseille ont été transformés en figurines articulées, les "Toys", par un méchant : Toyran, le Tyran des Jouets. Il maîtrise la "magie toyesque" : des runes et des cercles magiques turquoise et dorés qui font léviter les rochers.

Style graphique à respecter strictement (même style que l'image de référence jointe) :
- personnages chibi cartoon : grosse tête (environ 1/3 de la hauteur), corps trapu, poses de combat dynamiques
- contours noirs épais et réguliers, couleurs franches, ombrage en aplats (cel shading) avec 2 ou 3 tons
- pas de rendu 3D, pas de reflets brillants, pas de flou, pas de traînées de mouvement
- fond uni magenta pur #FF00FF, sans ombre au sol, sans décor
- aucun texte, aucune lettre, aucun chiffre, aucun logo, aucun cadre, aucun trait de grille
```

---

## ÉTAPE 1 : les fiches de référence

### 1a. Toyran en pied (le plus important)

Joins `assets/Toy/Elsaho/elsaho-splash.png` comme modèle de style et de proportions.

```
Crée l'illustration en pied de TOYRAN, le méchant du jeu, au même style et aux mêmes proportions chibi que l'image jointe (qui est un autre personnage du jeu : ne copie que le style, pas le personnage).

Format portrait 2:3 (1024 x 1536). Toyran debout, en entier de la tête aux pieds, centré, vu de trois-quarts face, pose de chef menaçante et calme : une main ouverte vers l'avant où flotte un petit anneau de runes turquoise, l'autre main tenant deux talismans.

Apparence (à garder identique dans toutes les images futures) :
- grande capuche sombre bleu nuit presque noire, profonde, qui cache les cheveux ; longue cape à capuche qui descend jusqu'aux mollets, bord de la cape déchiré en pointes
- MASQUE couvrant tout le visage, couleur ivoire, gravé de motifs dorés et de lignes turquoise, avec deux fentes pour les yeux d'où sortent des YEUX TURQUOISE LUMINEUX (aplat turquoise vif, sans flou)
- sous la cape : tunique bleu nuit avec bordures dorées et une ceinture dorée à boucle en forme de rune ronde
- gants sombres à manchettes dorées, bottes sombres à bouts dorés
- dans son dos, dépassant de la cape : une grande CLÉ DE REMONTOIR dorée, comme sur un jouet mécanique (son symbole)
- autour de lui, 3 ou 4 talismans (bandes de papier ivoire avec des symboles de runes, sans lettres) qui flottent
- une fine aura turquoise en aplat net qui suit le contour de sa silhouette

Il doit se reconnaître immédiatement en tout petit : silhouette sombre, masque clair, yeux turquoise, clé dorée.
```

### 1b. Toyran en buste (portrait des cartes et du combat)

Joins l'image 1a validée.

```
À partir de l'image jointe de Toyran (garde exactement la même apparence), crée son portrait en buste : format carré 1:1 (1024 x 1024), tête et épaules, de trois-quarts face, regard dirigé vers le spectateur, masque et yeux turquoise bien visibles, haut de la clé dorée visible derrière l'épaule. Le personnage remplit bien le cadre sans toucher les bords.
```

### 1c. Les 3 Soldats-Clés (fiche de groupe)

Joins l'image 1a validée.

```
Crée la fiche de référence des SOLDATS-CLÉS, les sbires de Toyran (image jointe : garde le même style et ses couleurs bleu nuit, or et turquoise).

Format paysage 3:2 (1536 x 1024). Trois soldats côte à côte, bien séparés, debout en entier, vus de trois-quarts, tous les trois à la même taille, pieds sur la même ligne.

Ce sont des petits soldats-jouets mécaniques, plus petits que Toyran (environ 3/4 de sa taille), en bois peint et en fer-blanc, avec des articulations rondes visibles aux coudes et aux genoux. Ils portent tous :
- un casque rond bleu nuit à visière, avec deux yeux turquoise lumineux à la place du visage (visage lisse et sombre, sans bouche)
- un uniforme bleu nuit à boutons dorés et une écharpe turquoise
- une CLÉ DE REMONTOIR dorée qui tourne dans leur dos
- un petit symbole de rune doré sur la poitrine

1) à gauche, le HALLEBARDIER : une longue hallebarde dorée à lame en croissant, plus grande que lui.
2) au centre, le GARDE : un grand bouclier rond bleu nuit cerclé d'or avec une rune turquoise, et une matraque courte.
3) à droite, le CANONNIER : un petit canon jouet doré porté sur l'épaule, qui tire des boulets de rune turquoise.
```

---

## ÉTAPE 2 : les planches d'animation de Toyran

Même format que les autres Toys du jeu, pour que je les découpe automatiquement.
Joins la fiche 1a validée à chaque fois.

### Le prompt type (remplace les [crochets])

```
Planche de sprites d'animation pour le jeu, personnage : TOYRAN (image de référence jointe : garde EXACTEMENT son apparence, ses couleurs et son style).

Format paysage 3:2 (1536 x 1024), fond uni magenta #FF00FF.
Grille invisible de [4 colonnes x 2 lignes = 8 cases hautes] / [3 colonnes x 2 lignes = 6 cases carrées].
Animation : [NOM] en [8 / 6] images qui s'enchaînent, lues de gauche à droite, ligne du haut puis ligne du bas.
[DESCRIPTION IMAGE PAR IMAGE]

Règles :
- vue de côté, le personnage regarde vers la DROITE, caméra fixe, aucun zoom entre les cases
- le personnage a exactement la même taille dans toutes les cases : il occupe environ 80 % de la hauteur d'une case
- les pieds sont posés sur la même ligne horizontale, près du bas de chaque case (sauf quand il saute ou lévite)
- il est centré dans sa case et RIEN ne touche le bord d'une case : capuche, cape, clé, talismans et effets restent entiers dans leur case
- chaque image est un petit pas après la précédente, pour une animation fluide
- pas de texte, pas de numéros, pas de cadres, pas de traits de grille, pas de flou ni de traînées de mouvement
```

### Les planches à demander (nom du fichier → ce qu'il faut écrire à la place de [DESCRIPTION])

| Fichier | Grille | Description à donner |
|---|---|---|
| `toyran-idle.png` | 8 hautes | Repos de combat : il flotte très légèrement, la cape ondule, les talismans tournent doucement autour de lui, les yeux pulsent. La dernière image revient à la première (boucle). |
| `toyran-walk.png` | 8 hautes | Marche lente et menaçante vers l'avant, cape qui suit le mouvement. Boucle. |
| `toyran-run.png` | 8 hautes | Il glisse vite au ras du sol en lévitation, penché en avant, cape tirée vers l'arrière. Boucle. |
| `toyran-dash-turn.png` | 8 hautes | Ligne du haut : 4 images d'élan rapide vers l'avant. Ligne du bas : 4 images de demi-tour sur place (de face à dos). |
| `toyran-jump.png` | 8 hautes | 2 impulsion (il se baisse) · 2 montée · 2 chute (cape gonflée vers le haut) · 2 atterrissage. |
| `toyran-crouch-guard-hurt.png` | 8 hautes | 2 accroupi · 3 garde : il lève un bouclier rond de runes turquoise devant lui · 3 touché : il recule, tête en arrière. |
| `toyran-light.png` | 6 carrées | Combo de 3 coups rapides, 2 images par coup : coup de paume, coup de talisman tranchant, coup de cape. |
| `toyran-heavy.png` | 6 carrées | Coup puissant : 2 il arme sa clé de remontoir dorée à deux mains comme une masse · 2 il frappe devant lui avec un éclat de runes · 2 il revient en garde. |
| `toyran-air.png` | 6 carrées | Attaque en l'air : il tourne sur lui-même en vrille, la cape ouverte en cercle avec des talismans tout autour. |
| `toyran-special-neutral.png` | 6 carrées | Tir de talismans : 2 il sort trois talismans entre ses doigts · 2 il les lance devant lui en éventail · 2 il revient en garde. |
| `toyran-special-side.png` | 6 carrées | Anneau runique : 2 il trace un anneau de runes turquoise et or devant lui · 2 il le pousse en avant, bras tendu · 2 retour en garde. |
| `toyran-special-up.png` | 6 carrées | Lévitation : un cercle magique apparaît sous ses pieds et le soulève très haut, avec des petits rochers qui montent autour de lui. |
| `toyran-special-down.png` | 6 carrées | Invocation : 2 il plante sa main au sol · 2 il tourne une grande clé dorée dans un cercle runique au sol · 2 le cercle brille fort (le soldat apparaîtra à côté, ne le dessine pas). |
| `toyran-throw.png` | 6 carrées | Chope : 2 des chaînes de runes sortent de sa main et attrapent devant lui · 2 il tire vers lui · 2 il projette vers l'avant. |
| `toyran-ko.png` | 6 carrées | Éjecté : il est projeté en arrière, le masque se fissure légèrement, la cape s'envole, il tourne sur lui-même. |
| `toyran-taunt.png` | 8 hautes | Provocation : il tourne lentement la clé de remontoir dans son dos, les yeux s'allument plus fort, puis il croise les bras. Aussi utilisée pour la victoire. |
| `toyran-intro.png` | 8 hautes | Entrée du boss : il surgit d'un cercle magique au sol (on ne voit d'abord que la capuche), monte, ouvre la cape, les yeux s'allument. |
| `toyran-phase.png` | 8 hautes | Changement de phase du boss : il se plie en deux de colère, puis se redresse avec une aura turquoise plus grande, la clé dans son dos tourne vite. |

### Les effets seuls (sans Toyran) : `toyran-fx.png`

```
Planche d'effets pour le jeu (style de l'image jointe), format paysage 3:2 (1536 x 1024), fond uni magenta #FF00FF, grille invisible de 3 colonnes x 2 lignes, un effet centré par case, sans personnage, rien ne touche le bord d'une case, pas de texte ni de traits de grille :
1) un talisman volant (bande de papier ivoire avec un symbole de rune, légèrement courbé, petite traînée turquoise nette)
2) un anneau de runes turquoise et or vu de profil (ovale), qui tourne
3) un cercle magique au sol vu en perspective (ellipse plate) avec des runes dorées
4) un bouclier rond de runes turquoise, vu de face
5) une petite explosion de runes (éclat turquoise et or)
6) un boulet de rune turquoise (projectile du canonnier), rond avec une petite traînée nette
```

---

## ÉTAPE 3 : les planches des Soldats-Clés

Joins la fiche 1c validée. Ils sont plus petits que Toyran : demande-leur **environ 60 % de la hauteur d'une case** (au lieu de 80 %), pieds sur la même ligne en bas de case.
Reprends le prompt type ci-dessus en remplaçant « TOYRAN » par le nom du soldat et « environ 80 % » par « environ 60 % ».

Pour **chacun des 3 soldats** (fichiers `hallebardier-…`, `garde-…`, `canonnier-…`) :

| Fichier | Grille | Description |
|---|---|---|
| `-idle.png` | 8 hautes | Garde au repos, raide comme un jouet, la clé dans le dos tourne. Boucle. |
| `-walk.png` | 8 hautes | Marche mécanique de soldat de plomb, jambes raides. Boucle. |
| `-attack.png` | 6 carrées | **Hallebardier** : 2 il arme la hallebarde · 2 grand coup horizontal · 2 retour. **Garde** : 2 il avance bouclier devant · 2 coup de matraque par-dessus le bouclier · 2 retour. **Canonnier** : 2 il vise · 2 il tire (petit éclat turquoise au bout du canon, sans le boulet) · 2 recul puis retour. |
| `-hurt-ko.png` | 6 carrées | 2 touché (il recule) · 4 KO : il saute en l'air, des ressorts et un engrenage s'échappent, la clé tourne dans le vide, puis il retombe à plat. |
| `-spawn.png` | 6 carrées | Apparition : il sort d'un cercle magique au sol, de la tête aux pieds, puis se met au garde-à-vous. |

---

## ÉTAPE 4 : la TRANSFORMATION de Toyran (forme à cornes)

En combat, quand Toyran a perdu la moitié de ses PV, il se transforme en cette version. Elle a déjà son illustration ; il lui faut maintenant les mêmes planches que la forme normale.

**À joindre à chaque message :**
- `assets/Toy/Toyran/sources/toyran-transfo-original.webp`, son illustration (la référence d'apparence) ;
- `assets/Toy/Toyran/sources/toyran-transfo-planche6-original.webp`, ses 6 poses déjà faites (la référence de taille et de style dans une planche).

Reste dans une conversation Gemini à part, pour qu'il ne mélange pas avec la forme normale (masque ivoire).

### Contexte de la transformation (à coller au début de chaque message, à la place du Contexte du haut)

```
Tu crées des images pour "Ultimate Toy", un jeu de combat de plateforme en 2D (style Smash Bros / Brawlhalla). Le méchant du jeu, Toyran, le Tyran des Jouets, a une forme TRANSFORMÉE, plus puissante, qu'il prend au milieu du combat. C'est cette forme que tu dessines : celle des images jointes.

Apparence de Toyran transformé (à garder IDENTIQUE dans toutes les images, comme sur les images jointes) :
- grande capuche bleu canard / turquoise foncé avec des motifs dorés, et DEUX CORNES sombres recourbées qui sortent de la capuche, avec des pompons dorés qui pendent
- MASQUE turquoise qui couvre tout le visage, avec des filigranes dorés et un joyau turquoise sur le front, YEUX TURQUOISE très lumineux
- longue robe turquoise foncé à col montant, brodée d'or, fermée par des brandebourgs dorés, ceinture dorée à boucle carrée
- pantalon bouffant sombre, chaussures sombres à bouts dorés, mains gantées sombres
- autour de lui : des flammes d'énergie turquoise en aplat net, des talismans turquoise qui flottent, et des ENGRENAGES dorés gravés de runes (sa magie de jouet mécanique)

Style graphique à respecter strictement (le même que les images jointes) :
- personnage chibi cartoon : grosse tête (environ 1/3 de la hauteur), corps trapu, poses de combat dynamiques
- contours noirs épais et réguliers, couleurs franches, ombrage en aplats (cel shading) avec 2 ou 3 tons
- pas de rendu 3D, pas de reflets brillants, pas de flou, pas de traînées de mouvement
- fond uni magenta pur #FF00FF, sans ombre au sol, sans décor
- aucun texte, aucune lettre, aucun chiffre, aucun logo, aucun cadre, aucun trait de grille
```

### Le prompt type de la transformation (remplace les [crochets])

```
Planche de sprites d'animation pour le jeu, personnage : TOYRAN TRANSFORMÉ (images de référence jointes : garde EXACTEMENT son apparence, avec les cornes, le masque turquoise, la robe turquoise brodée d'or, ses couleurs et son style).

Format paysage 3:2 (1536 x 1024), fond uni magenta #FF00FF.
Grille invisible de [4 colonnes x 2 lignes = 8 cases hautes] / [3 colonnes x 2 lignes = 6 cases carrées].
Animation : [NOM] en [8 / 6] images qui s'enchaînent, lues de gauche à droite, ligne du haut puis ligne du bas.
[DESCRIPTION IMAGE PAR IMAGE]

Règles :
- vue de côté, le personnage regarde vers la DROITE, caméra fixe, aucun zoom entre les cases
- le personnage a exactement la même taille dans toutes les cases : il occupe environ 80 % de la hauteur d'une case
- les pieds sont posés sur la même ligne horizontale, près du bas de chaque case (sauf quand il saute ou lévite)
- il est centré dans sa case et RIEN ne touche le bord d'une case : cornes, pompons, robe, engrenages, flammes et talismans restent entiers dans leur case
- garde les flammes et engrenages PETITS et proches de lui, pour qu'ils ne débordent pas de la case
- chaque image est un petit pas après la précédente, pour une animation fluide
- pas de texte, pas de numéros, pas de cadres, pas de traits de grille, pas de flou ni de traînées de mouvement
```

### Les planches à demander (nom du fichier → ce qu'il faut écrire à la place de [DESCRIPTION])

Même liste que la forme normale, avec le préfixe `toyran-transfo-`. Ses attaques sont les mêmes, mais en plus violent : flammes turquoise et engrenages dorés.

| Fichier | Grille | Description à donner |
|---|---|---|
| `toyran-transfo-idle.png` | 8 hautes | Repos de combat, plus menaçant que sa forme normale : il flotte légèrement, épaules voûtées, les flammes turquoise ondulent autour de ses mains, les pompons des cornes se balancent, les yeux pulsent. La dernière image revient à la première (boucle). |
| `toyran-transfo-walk.png` | 8 hautes | Marche lente et lourde vers l'avant, la robe suit le mouvement, des flammes turquoise traînent au sol à chaque pas. Boucle. |
| `toyran-transfo-run.png` | 8 hautes | Il fonce en lévitation au ras du sol, penché en avant, cornes en avant comme un taureau, robe tirée vers l'arrière. Boucle. |
| `toyran-transfo-dash-turn.png` | 8 hautes | Ligne du haut : 4 images d'élan rapide vers l'avant. Ligne du bas : 4 images de demi-tour sur place (de face, puis de dos : on voit la capuche, les cornes et la robe de dos). |
| `toyran-transfo-jump.png` | 8 hautes | 2 impulsion (il se baisse) · 2 montée · 2 chute (robe gonflée vers le haut) · 2 atterrissage. |
| `toyran-transfo-crouch-guard-hurt.png` | 8 hautes | 2 accroupi · 3 garde : un grand ENGRENAGE doré gravé de runes tourne devant lui comme un bouclier · 3 touché : il recule, tête en arrière, une fissure apparaît sur le masque. |
| `toyran-transfo-light.png` | 6 carrées | Combo de 3 coups rapides, 2 images par coup : griffe de flammes turquoise, coup de corne (coup de tête en avant), coup de paume avec un talisman. |
| `toyran-transfo-heavy.png` | 6 carrées | Coup puissant : 2 il rassemble un gros engrenage doré entre ses mains · 2 il l'écrase devant lui avec une explosion de flammes turquoise · 2 il revient en garde. |
| `toyran-transfo-air.png` | 6 carrées | Attaque en l'air : il tourne sur lui-même en vrille, la robe ouverte en cercle, entouré d'un anneau de flammes turquoise et de talismans. |
| `toyran-transfo-special-neutral.png` | 6 carrées | Tir de talismans enflammés : 2 il fait apparaître des talismans entourés de flammes turquoise dans sa main · 2 il les lance devant lui en éventail · 2 il revient en garde. |
| `toyran-transfo-special-side.png` | 6 carrées | Engrenages runiques : 2 deux grands engrenages dorés apparaissent et se mettent à tourner devant lui · 2 il les pousse en avant, bras tendu · 2 retour en garde. |
| `toyran-transfo-special-up.png` | 6 carrées | Lévitation : un cercle magique turquoise apparaît sous ses pieds et le propulse très haut dans une colonne de flammes turquoise, bras écartés. |
| `toyran-transfo-special-down.png` | 6 carrées | Tourbillon : 2 il lève les deux mains · 2 un tourbillon de flammes turquoise et d'engrenages tourne tout autour de lui au sol · 2 l'énergie éclate puis retombe. |
| `toyran-transfo-throw.png` | 6 carrées | Chope : 2 une main de flammes turquoise sort de sa paume et attrape devant lui · 2 il tire vers lui · 2 il projette vers l'avant avec une explosion. |
| `toyran-transfo-ko.png` | 6 carrées | Éjecté : il est projeté en arrière en tournant, le masque se fissure, les flammes s'éteignent, il s'écrase au sol et reste allongé. |
| `toyran-transfo-taunt.png` | 8 hautes | Provocation : il écarte les bras, des engrenages dorés tournent autour de lui, les flammes grandissent, ses yeux brillent très fort, puis il rit (épaules qui tremblent). Aussi utilisée pour la victoire. |

### Les effets de la transformation (sans Toyran) : `toyran-transfo-fx.png`

Facultatif : je ne l'utiliserai que si c'est plus beau que les effets de la forme normale.

```
Planche d'effets pour le jeu (style des images jointes), format paysage 3:2 (1536 x 1024), fond uni magenta #FF00FF, grille invisible de 3 colonnes x 2 lignes, un effet centré par case, sans personnage, rien ne touche le bord d'une case, pas de texte ni de traits de grille :
1) un talisman turquoise entouré de flammes turquoise, qui vole vers la droite (petite traînée de flamme nette à gauche)
2) un engrenage doré gravé de runes turquoise, vu de face, avec quelques étincelles
3) un cercle magique turquoise au sol vu en perspective (ellipse plate) avec des runes dorées
4) une colonne de flammes turquoise qui monte du sol
5) une explosion de flammes turquoise avec des éclats dorés
6) une main faite de flammes turquoise, ouverte, tournée vers la droite
```

### Bonus : la séquence de transformation `toyran-transfo-transformation.png`

Facultatif. Si tu la fais, je la jouerai au moment où il se transforme en combat.

```
Planche de sprites d'animation pour le jeu (images jointes : la forme normale de Toyran, avec le masque ivoire et la clé dorée, ET sa forme transformée, avec les cornes et le masque turquoise).
Format paysage 3:2 (1536 x 1024), fond uni magenta #FF00FF. Grille invisible de 4 colonnes x 2 lignes = 8 cases hautes, lues de gauche à droite puis ligne du bas.
Animation : TRANSFORMATION en 8 images, vue de côté, il regarde vers la droite, même taille dans toutes les cases (80 % de la hauteur), pieds sur la même ligne.
1-2 : Toyran en forme normale (masque ivoire, capuche bleu nuit, clé dorée dans le dos) se plie en deux, des fissures turquoise lumineuses apparaissent sur son masque ivoire.
3-4 : la clé dans son dos tourne très vite, des flammes turquoise l'enveloppent, la capuche se gonfle.
5-6 : les cornes sortent de la capuche, le masque devient turquoise et doré, la robe devient turquoise brodée d'or.
7-8 : il se redresse en forme transformée (exactement comme l'image jointe à cornes), bras écartés, engrenages dorés et flammes autour de lui.
Rien ne touche le bord d'une case. Pas de texte, pas de traits de grille, pas de flou.
```

---

## Où déposer les images

Pose tout dans `assets/Toy/Toyran/` (PNG ou WebP, peu importe le nom : je les renomme et je les range) :
- forme normale : `toyran-….png`
- transformation : `toyran-transfo-….png`
- Soldats-Clés : `hallebardier-….png`, `garde-….png`, `canonnier-….png`

Commence par l'étape 1 et montre-moi le résultat avant de lancer les planches : si le design change, mieux vaut le savoir avant d'en avoir fait 18.
