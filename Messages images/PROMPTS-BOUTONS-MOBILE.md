# Prompts : boutons de combat sur mobile (+ images en option)

Pour Gemini ou ChatGPT : ils ne connaissent pas le jeu, donc chaque prompt contient tout ce qu'il faut savoir.

**Méthode**
1. Colle le bloc **Contexte** au début de chaque message, puis le prompt de la planche voulue.
2. **Une planche par message**, dans la même conversation. Pour les planches 2 et 3, joins la planche 1 validée pour garder le même style.
3. Recommence la planche 1 jusqu'à ce qu'elle te plaise vraiment : les autres la copient.
4. Fond **magenta uni #FF00FF**. C'est moi qui l'enlève : le contour noir épais de chaque bouton rend le détourage propre.

Dépose les images dans `assets/ui/combat/` avec les noms indiqués, puis dis-le-moi : je les découpe et je les branche dans le jeu.

---

## Ce qui existe aujourd'hui

| Bouton | Action | Aujourd'hui |
|---|---|---|
| ATT | attaque | rond rouge avec « ATT » |
| SPÉ | attaque spéciale | rond violet avec « SPÉ » |
| SAUT | saut | rond vert avec « SAUT » |
| GARDE | garde / contre / saisie | rond bleu avec « GARDE » |
| ESQ | esquive | rond gris avec « ESQ » |
| Provocation | taunt | petit rond avec 😎 |
| Pause | pause | carré avec « II » |
| Joystick | déplacement | cercle blanc transparent + rond blanc |

---

## Contexte (à coller au début de chaque message)

```
Tu crées des éléments d'interface pour "Ultimate Toy", un jeu de combat de plateforme en 2D (style Smash Bros / Brawlhalla) jouable sur téléphone en mode paysage. Les personnages sont des figurines cartoon chibi appelées les "Toys". Ces images sont les boutons tactiles affichés pendant le combat, sous les pouces du joueur.

Style graphique à respecter strictement :
- style BD / cartoon de jeu mobile, comme un autocollant : contour noir épais et régulier tout autour de chaque bouton
- couleurs franches en aplats, ombrage en 2 tons maximum (cel shading)
- PAS de rendu 3D, PAS de reflets brillants ou vitrés, PAS de halo lumineux, PAS de dégradé arc-en-ciel, PAS de particules, PAS d'étincelles autour
- chaque icône est très simple et se reconnaît à sa forme seule, même en tout petit (60 pixels) et même pour un daltonien
- AUCUN texte, aucune lettre, aucun chiffre (le jeu ajoute lui-même un petit nom sous le bouton)
- fond uni magenta pur #FF00FF partout autour des boutons, sans ombre portée, sans décor
- image de 1536 x 1024 pixels découpée en une grille invisible de 3 colonnes x 2 lignes (cases de 512 x 512) : un élément par case, centré, de la même taille dans chaque case (environ 400 pixels de diamètre), avec une marge de magenta tout autour. Aucun trait de grille visible.
```

---

## Planche 1 : les 6 boutons, état normal (le plus important)

Fichier : `assets/ui/combat/boutons.png`

```
Crée la planche des 6 boutons de combat, état normal (non appuyé). Chaque bouton est un disque épais avec un contour noir, une couleur de fond franche et une icône blanche simple au centre, elle aussi contournée de noir. Petit liseré plus clair en haut du disque pour donner du volume, sans brillance.

Ligne du haut, de gauche à droite :
1. ATTAQUE : disque rouge (#E0443E), icône d'un poing fermé vu de face qui frappe
2. SPÉCIAL : disque violet (#8A4DF0), icône d'une étoile à 4 branches qui éclate
3. SAUT : disque vert (#3DB35A), icône d'une grosse flèche épaisse vers le haut

Ligne du bas, de gauche à droite :
4. GARDE : disque bleu (#3C8CE6), icône d'un bouclier rond
5. ESQUIVE : disque gris anthracite (#4A4E5C), icône de deux flèches courbes qui tournent (pas de côté)
6. PROVOCATION : disque jaune (#F2C230), icône d'un visage rond avec des lunettes de soleil qui sourit

Les 6 boutons ont exactement la même taille et la même épaisseur de contour.
```

---

## Planche 2 : les 6 boutons, état appuyé

Joins la planche 1 validée.

Fichier : `assets/ui/combat/boutons-appuyes.png`

```
Recrée exactement la planche jointe, mêmes boutons aux mêmes places et à la même taille, mais dans l'état "appuyé" : chaque disque est un peu plus foncé, le liseré clair du haut disparaît, un léger ombrage intérieur en haut donne l'impression que le bouton est enfoncé, et l'icône blanche est décalée de quelques pixels vers le bas. Rien d'autre ne change.
```

---

## Planche 3 : joystick et pause

Joins la planche 1 validée.

Fichier : `assets/ui/combat/joystick-pause.png`

```
Même style que la planche jointe. Crée sur une grille de 3 colonnes x 2 lignes :

Ligne du haut :
1. BASE DU JOYSTICK : grand anneau épais gris-bleu foncé (#2A3350) avec contour noir, l'intérieur légèrement plus clair, et 4 petits triangles blancs discrets aux points cardinaux (haut, bas, gauche, droite). Il occupe toute la case.
2. MANETTE DU JOYSTICK : petit disque blanc cassé (#F2F2F6) avec contour noir et un ombrage gris en bas, comme le dessus d'un stick de manette, environ la moitié du diamètre de la base.
3. PAUSE : disque gris anthracite (#4A4E5C) avec contour noir et deux barres verticales blanches épaisses au centre.

Ligne du bas : les trois mêmes éléments dans l'état "appuyé" (plus foncés, sans liseré clair, icône décalée de quelques pixels vers le bas). Pour la base du joystick, l'état "appuyé" a ses 4 triangles en jaune (#F2C230).
```

---

# En option : images qui amélioreraient le visuel en combat

Même méthode : bloc **Contexte** (en adaptant « boutons » à l'élément demandé), fond magenta, une planche par message.

## Option A : lettrages du combat

Aujourd'hui le compte à rebours, le « COMBAT ! » et la fin de partie sont du texte simple dessiné par le code.

Fichier : `assets/ui/combat/lettrages.png`

```
Crée une planche de lettrages de jeu vidéo en style BD, sur une grille de 3 colonnes x 2 lignes (cases de 512 x 512), un lettrage par case, centré. Lettres très épaisses, légèrement penchées, remplissage jaune-orangé (#FFC23A vers #FF8A1F en 2 aplats), gros contour noir, petite ombre portée noire décalée en bas à droite. Pas de halo, pas d'étincelles.

Ligne du haut : "3", "2", "1"
Ligne du bas : "COMBAT !", "K.O. !", "FIN !"

Écris exactement ces mots, en français, avec les accents et la ponctuation indiqués.
```

⚠️ Les IA d'images se trompent parfois de lettres : vérifie l'orthographe avant de me l'envoyer.

## Option B : cadre de carte joueur (bas de l'écran)

Pour encadrer le portrait, le nom et la barre de PV de chaque joueur.

Fichier : `assets/ui/combat/carte-joueur.png`

```
Crée sur une grille de 2 colonnes x 2 lignes (image 1536 x 1024, cases de 768 x 512) 4 cadres de carte joueur identiques, un par case, en style BD avec contour noir épais. Chaque cadre est un rectangle horizontal aux coins arrondis (environ 680 x 260 pixels), légèrement incliné, avec à gauche un grand rond vide pour le portrait (intérieur magenta #FF00FF, le jeu y mettra le visage) et à droite une zone vide pour le nom et une barre de vie vide (intérieur magenta aussi). Seule la couleur du bandeau change selon la case : rouge (#E0443E), bleu (#3C8CE6), vert (#3DB35A), jaune (#F2C230). Aucun texte.
```

## Option C : flèches de joueur au-dessus des Toys

Aujourd'hui il y a un petit triangle de couleur au-dessus de chaque Toy.

Fichier : `assets/ui/combat/fleches-joueurs.png`

```
Crée sur une grille de 4 colonnes x 2 lignes (image 1536 x 1024, cases de 384 x 512) :
Ligne du haut : 4 flèches épaisses pointant vers le bas, style BD avec contour noir, en rouge (#E0443E), bleu (#3C8CE6), vert (#3DB35A), jaune (#F2C230).
Ligne du bas : 4 bulles rondes vides avec une petite pointe, mêmes couleurs, intérieur magenta (#FF00FF) : elles servent à montrer un Toy sorti de l'écran (le jeu met son visage dedans).
Aucun texte.
```

## Option D : emblème « VS »

Pour l'écran juste avant le combat.

Fichier : `assets/ui/combat/vs.png`

```
Crée un emblème "VS" de jeu de combat en style BD, image carrée 1024 x 1024, centré : deux lettres V et S énormes, très épaisses, légèrement penchées, remplissage rouge (#E0443E) pour le V et bleu (#3C8CE6) pour le S, contour noir épais, une étoile d'impact jaune (#FFC23A) avec contour noir derrière les lettres. Pas de halo, pas de particules, fond magenta uni #FF00FF.
```

---

## Ordre conseillé

1. Planche 1 (boutons normaux), puis la planche 2 (appuyés), puis la planche 3 (joystick et pause) : c'est le plus visible sur mobile.
2. Option A (lettrages) : gros gain d'ambiance au début et à la fin de chaque combat.
3. Options B, C et D selon l'envie.
