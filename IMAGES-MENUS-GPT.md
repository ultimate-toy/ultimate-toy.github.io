# Images pour des menus plus visuels (à donner à ChatGPT)

Le style à demander pour **toutes** ces images, pour qu'elles aillent ensemble et fassent moins « IA » :
> Style BD / cartoon de jeu mobile, aplats de couleurs francs, ombrage en 2 tons (cel-shading), **contour noir épais**, pas de reflets brillants, pas de halo lumineux, pas d'éclairs ni de particules partout, pas de texte. Même style de dessin que les planches des Toys.

Toutes en **PNG à fond transparent** sauf indication contraire.
Les fonds des menus ne changent pas (on garde ceux d'avant, et pas d'arènes en fond d'écran).

---

## 1. Par Toy (11 Toys)

| # | Image | Taille | Fichier | Où elle sert |
|---|---|---|---|---|
| 1 | **Illustration en pied** : le Toy entier, pose héroïque de combat, regard vers le joueur | 1024 × 1536 (portrait) | `toy-splash.png` | Grand visuel de l'écran de sélection, fiche du Toy, Toy vedette de l'accueil, écran VS, écran de victoire |
| 2 | **Portrait buste** : tête et épaules, de face ou trois-quarts, expression qui colle à son caractère | 1024 × 1024 | `toy-portrait.png` | Cartes de sélection, défilé de l'écran de lancement, carte joueur, résultats |

Exemple : `assets/Toy/Elsaho/elsaho-splash.png` et `elsaho-portrait.png`.
Priorité : les 11 **illustrations en pied** d'abord. C'est ce qui manque le plus : aujourd'hui l'écran de sélection n'a que des petits sprites.
Les portraits pour tous les Toys donnent des cartes homogènes (certains sont aujourd'hui découpés dans leur planche, pas tous au même cadrage).

**Écran de sélection prévu avec ces images** : à gauche la grille des portraits, à droite la grande illustration en pied du Toy survolé, avec son nom, son titre et ses stats. Le petit sprite animé reste pour l'aperçu des skins.

---

## 2. Cartes de l'accueil (modes de jeu)

Une illustration par mode, **1024 × 1024**, l'objet ou la scène au centre, sans texte (le texte est ajouté par le jeu) :

| Fichier | Sujet proposé |
|---|---|
| `mode-combat-rapide.png` | Deux gants de boxe qui se cognent, étoiles d'impact BD |
| `mode-en-ligne.png` | Planète / globe avec des petits Toys connectés |
| `mode-hors-ligne.png` | Manette de jeu |
| `mode-salon.png` | Porte de vestiaire entrouverte avec une étoile |
| `mode-tournoi.png` | Grand trophée doré |
| `mode-entrainement.png` | Sac de frappe / mannequin d'entraînement |

Dossier : `assets/ui/`. Elles remplaceront les icônes dessinées en code sur les cartes.

---

## 3. Icônes de la barre du bas

**512 × 512**, l'objet seul, bien lisible en petit :

| Fichier | Sujet |
|---|---|
| `ic-toys.png` | Étoile ou silhouette de Toy |
| `ic-casier.png` | Casier / t-shirt |
| `ic-store.png` | Sac de courses |
| `ic-recompenses.png` | Cadeau avec ruban |
| `ic-amis.png` | Deux têtes |
| `ic-reglages.png` | Engrenage |

---

## 4. Monnaies, récompenses, progression

| Fichier | Taille | Sujet |
|---|---|---|
| `or.png` | 512 × 512 | Pièce d'or |
| `gemme.png` | 512 × 512 | Gemme violette |
| `coffre-ferme.png` / `coffre-ouvert.png` | 1024 × 1024 | Coffre de récompense (même coffre, fermé puis ouvert avec lumière douce) |
| `cadeau-quotidien.png` | 1024 × 1024 | Boîte cadeau du jour |
| `rang-bronze.png` → `rang-champion.png` | 512 × 512 | 5 badges de rang (bronze, argent, or, diamant, champion), même forme, couleur qui change |
| `podium.png` | 1536 × 1024 | Podium à 3 marches vide, pour l'écran de fin de partie |

---

## 5. Icône de l'application

| Fichier | Taille | Sujet |
|---|---|---|
| `icone-app.png` | 1024 × 1024, **fond plein** (pas transparent) | Le logo « TOY ULTIMATE » simplifié, ou la tête d'un Toy, sur fond violet. Lisible en tout petit (écran d'accueil du téléphone, onglet du navigateur) |

Aujourd'hui l'icône est encore l'ancienne « UT » dessinée en code.

---

## Ordre conseillé

1. Les 11 illustrations en pied
2. Les 11 portraits
3. Les 6 illustrations de modes
4. L'icône de l'application
5. Le reste (icônes, monnaies, coffres, rangs, podium)

Dépose-les dans les dossiers indiqués et dis-moi lesquelles sont arrivées : je les détoure si besoin et je les intègre dans les menus.
