# Cahier des planches de sprites (à donner à ChatGPT)

But : des animations fluides, nettes (pas pixellisées) et faciles à découper automatiquement.
Si les planches respectent la grille ci-dessous, je les découpe et je les branche dans le jeu sans retouche à la main.

---

## 1. Le format (toujours le même)

ChatGPT sort des images de **1536 × 1024** (format paysage) : c'est la taille à demander.
Il y a 2 grilles possibles selon l'animation :

| Grille | Cases | Taille d'une case | Images | Pour quoi |
|---|---|---|---|---|
| **A — debout** | 4 colonnes × 2 lignes | 384 × 512 px | 8 | repos, marche, course, saut, provocation… |
| **B — attaque** | 3 colonnes × 2 lignes | 512 × 512 px | 6 | coups, spéciaux, chope, KO (bras/jambes tendus, effets) |

Dans chaque case :
- le Toy fait **environ 400 px de haut** (du haut de la tête aux pieds), **la même taille dans toutes les cases et toutes les planches** ;
- les **pieds sont posés sur la même ligne**, à 480 px du haut de la case (32 px de marge en bas) ;
- il est **centré** dans la case et **regarde vers la droite** ;
- **au moins 24 px de vide** tout autour : rien ne doit toucher le bord de la case (sinon c'est coupé dans le jeu) ;
- les effets (feu, éclair, lait, aura…) restent **dans sa case**.

Ordre de lecture : de gauche à droite, ligne du haut puis ligne du bas.

Pourquoi 400 px : en combat un Toy fait 150 à 200 px à l'écran, et jusqu'à 500 px dans les menus. Avec 400 px de départ, il reste net partout (aujourd'hui Elsaho fait 116 px, d'où le flou).

---

## 2. Les règles pour éviter les problèmes vus dans le jeu

1. **Fond transparent (PNG)**. Si ChatGPT n'y arrive pas : **fond vert uni #00FF00**, sans dégradé, sans ombre au sol, sans décor.
2. **Aucun texte** sur l'image : pas de titre, pas de nom d'animation, pas de numéro, pas de logo, pas de traits de grille, pas de cadre.
3. **Même personnage dans toutes les cases** : mêmes couleurs, mêmes habits, même coiffure, même épaisseur de contour.
4. **Vue de côté** (profil ou trois-quarts), caméra fixe : pas de zoom ni de changement d'angle entre les cases.
5. **Pas de flou de mouvement ni de traînées sombres** : elles ont fait les taches noires de Bena. Les traits de vitesse, c'est moi qui les ajoute dans le jeu.
6. **Les images s'enchaînent** : chaque case est un petit pas après la précédente. La dernière case revient vers la première pour les boucles (repos, marche, course).
7. **Pas de coupe** : cheveux, halo, aura et pieds entiers (problèmes actuels de Yac6, Tyzus et Nasta).
8. Enregistrer en **PNG** (pas en JPG) et nommer le fichier `toy-animation.png`, par exemple `elsaho-idle.png`, dans le dossier du Toy.

---

## 3. La liste des planches d'un Toy

| # | Fichier | Grille | Contenu (dans l'ordre) |
|---|---|---|---|
| 1 | `-idle` | A | Repos / garde qui respire : 8 images en boucle |
| 2 | `-walk` | A | Marche : 8 images en boucle |
| 3 | `-run` | A | Course : 8 images en boucle |
| 4 | `-dash-turn` | A | Ligne 1 : élan rapide (4) · Ligne 2 : demi-tour (4) |
| 5 | `-jump` | A | Impulsion (2) · montée (2) · chute (2) · atterrissage (2) |
| 6 | `-crouch-guard-hurt` | A | Accroupi (2) · garde/bouclier (3) · touché (3) |
| 7 | `-light` | B | Combo de 3 coups rapides : 2 images par coup |
| 8 | `-heavy` | B | Coup puissant : préparation (2) · coup (2) · retour (2) |
| 9 | `-air` | B | Attaque en l'air (6) |
| 10 | `-special-neutral` | B | Spécial neutre (6) |
| 11 | `-special-side` | B | Spécial côté (6) |
| 12 | `-special-up` | B | Spécial haut (6) |
| 13 | `-special-down` | B | Spécial bas (6) |
| 14 | `-throw` | B | Chope / lancer (6) |
| 15 | `-ko` | B | Éjecté / KO (6) |
| 16 | `-taunt` | A | Provocation / emote (8), aussi utilisée pour la victoire |
| 17 | `-fx` | libre | Effets seuls, sans le Toy (projectiles, impacts, aura), fond transparent |

Planche complète = 17 images. Les planches 10 à 13 sont les plus importantes : aujourd'hui **chaque spécial n'a qu'une seule image**, c'est ça qui rend les animations raides.

---

## 4. Ce qu'il faut pour chaque Toy (par priorité)

| Priorité | Toy (dossier) | À demander | Pourquoi |
|---|---|---|---|
| 1 | **Elsaho** (`Elsaho`) | Les 17 | Planche trop petite (116 px) : le plus pixellisé |
| 1 | **Yac6** (`yac6`) | Les 17 | Petit (129 px) et haut des cheveux coupé |
| 2 | **Bena** (`bena`) | 3, 7, 8, 10→13, 15 | Taches sombres sur coups et course, KO 1 image |
| 2 | **Dadil** (`dadil`) | 1, 5, 6, 10→13, 15 | Repos 3 images, saut 2, touché 1, KO 1 |
| 2 | **Nasta** (`sunday requiem`) | 5, 6, 10→13, 15, 17 | Spéciaux à refaire sur son thème (lait, hack X, manga, foot) |
| 2 | **Tyzus** (`tyzus`) | 4, 6, 10→13, 15 | Halo coupé (touché), pied coupé (élan), KO 1 |
| 3 | **MTN Unity** (`unity legendaire`) | 10→13, 15 | Spéciaux 1 à 2 images, KO 1 |
| 3 | **Manoxlababy / Yohan** (`manoxlababy`) | 10→13, 16 | Spéciaux 1 image, provocation 1 |
| 3 | **Banane Avion** (`banane avion`) | 10→13 | Spéciaux 1 image |
| 3 | **Branlyx** (`branlyx`) | 10→13 | Spéciaux 1 image |
| 4 | **Toumi** (`toumi`) | 15 | Déjà la meilleure planche |

Total minimum : environ 75 planches. Mieux vaut en faire peu mais bien : commence par les priorités 1 et 2.

---

## 5. Le message à coller dans ChatGPT

Toujours **joindre l'image de référence du Toy** (sa planche actuelle ou son portrait) avec le message.
Remplace ce qui est entre [crochets].

```
Planche de sprites pour un jeu de combat 2D, personnage : [NOM DU TOY] (image de référence jointe, garde exactement son apparence).

Format : image 1536 x 1024, fond transparent (sinon vert uni #00FF00, sans ombre ni décor).
Grille invisible de [4 colonnes x 2 lignes, cases de 384 x 512] / [3 colonnes x 2 lignes, cases de 512 x 512].
Animation : [NOM DE L'ANIMATION] en [8 / 6] images qui s'enchaînent de gauche à droite puis ligne du bas.
[Décris le mouvement image par image, ex. : 1-2 il arme le poing, 3-4 il frappe, 5-6 il revient en garde.]

Règles :
- le personnage fait 400 px de haut, même taille dans toutes les cases, pieds sur la même ligne en bas de chaque case ;
- il regarde vers la droite, centré, vue de côté, caméra fixe ;
- au moins 24 px de vide autour : rien ne touche le bord d'une case ; cheveux, pieds et effets entiers ;
- même style, mêmes couleurs, même contour noir épais que l'image de référence ;
- pas de texte, pas de numéros, pas de cadres, pas de traits de grille, pas de flou de mouvement ni de traînées sombres.
```

---

## 6. Quand c'est fait

Pose les PNG dans le dossier du Toy (`assets/Toy/...`) avec les noms ci-dessus et dis-moi lesquels sont arrivés.
Je les vérifie (taille, coupes, fond), je les découpe, je règle la vitesse de chaque animation et je les teste en combat et dans les menus.
