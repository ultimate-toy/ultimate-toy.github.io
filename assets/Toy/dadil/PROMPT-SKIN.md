# Dadil : faire un nouveau skin

**11 planches** (126 poses). On part des vraies poses du jeu : seule la tenue change.
Choisis **Codex** ou **ChatGPT**, pas besoin des deux.

# Avec Codex

Dépôt `ultimate-toy/ultimate-toy.github.io`, branche **`dev`**. Remplace `essai-1` par le nom de ta tenue.

## Message 1 : la planche 01

Joins **seulement la photo de la tenue**.

```text
Lis AGENTS.md, puis fais un skin pour Dadil avec la tenue de l'image jointe. Nom de la tenue : essai-1.
Fais seulement la planche 01. Modifie promt/_modeles/Dadil/modele-01.webp : ne redessine pas les poses de mémoire. N'ouvre pas les autres planches.
Prends seulement les habits, les chaussures et les accessoires, pas la personne ni sa pose.

Ce qui ne change PAS, dans chaque case :
- la tête, le visage et les cheveux (bonnet gris foncé, lunettes de soleil noires, souvent la langue tirée)
- la peau, les mains et le geste : mêmes bras, mêmes jambes, même sens du regard
- la taille du personnage et sa place dans la case, pieds au même endroit
- les effets autour de lui (éclairs, poussière, objets)
- le nombre de poses et leur ordre : n'en ajoute pas, n'en enlève pas

Ce qui change : seulement la tenue, du cou jusqu'aux chaussures. Il ne doit rien rester de l'ancienne. Son sac en bandoulière fait partie de l'ancienne tenue. Elle est identique dans toutes les cases (mêmes habits, mêmes couleurs, mêmes motifs) et elle suit les plis du corps. Une pose vue de dos montre le dos de la tenue. Simplifie les tout petits détails.

Compare chaque pose à l'originale avec promt/_reperes/dadil.json et refais seulement celles qui sont ratées.
Range le résultat dans promt/Dadil/skins/essai-1/01.png, montre-le-moi et attends mon accord.
```

## Message 2 : les planches suivantes

Quand la 01 est bonne. Change les deux numéros à chaque fois : 02 et 03, puis 04 et 05…

```text
Continue le skin essai-1 de Dadil, en suivant AGENTS.md. Fais les planches 02 et 03, l'une après l'autre, avec les mêmes règles.
Pour la tenue, regarde promt/Dadil/skins/essai-1/01.png : elle doit être exactement la même. N'ouvre que les planches modèles 02 et 03.
Vérifie chaque pose, refais seulement les ratées, puis montre-moi le résultat.
```

# Avec ChatGPT

## Message 1 : la planche 01

Joins **2 images, dans cet ordre** :
1. `promt/_modeles/Dadil/modele-01.webp`
2. la photo de la tenue

```text
Modifie l'image 1. C'est une planche de poses de Dadil, un personnage de mon jeu de combat 2D.
L'image 2 montre sa NOUVELLE TENUE. Prends seulement les habits, les chaussures et les accessoires, pas la personne ni sa pose.

Habille-le avec cette tenue dans toutes les cases. Garde la planche telle quelle pour tout le reste.

Ce qui ne change PAS, dans chaque case :
- la tête, le visage et les cheveux (bonnet gris foncé, lunettes de soleil noires, souvent la langue tirée)
- la peau, les mains et le geste : mêmes bras, mêmes jambes, même sens du regard
- la taille du personnage et sa place dans la case, pieds au même endroit
- les effets autour de lui (éclairs, poussière, objets)
- le nombre de poses et leur ordre : n'en ajoute pas, n'en enlève pas

Ce qui change : seulement la tenue, du cou jusqu'aux chaussures. Il ne doit rien rester de l'ancienne. Son sac en bandoulière fait partie de l'ancienne tenue. Elle est identique dans toutes les cases (mêmes habits, mêmes couleurs, mêmes motifs) et elle suit les plis du corps. Une pose vue de dos montre le dos de la tenue. Simplifie les tout petits détails.

Style : exactement celui de la planche. Contours noirs épais, couleurs franches, ombres nettes en aplats. Pas de 3D, de flou, de halo ni de reflets brillants. Aucun texte, aucun logo de marque, aucun cadre.
Fond : magenta pur #FF00FF partout. N'utilise jamais ce magenta dans la tenue.
Image finale : 1536 x 1024, comme la planche.
```

Enregistre sous `01.png`.

## Message 2 : toutes les autres planches

C'est toujours le même message. Joins **2 images, dans cet ordre** :
1. la planche modèle suivante : `modele-02.webp`, puis `modele-03.webp`…
2. ton `01.png` réussi

```text
Modifie l'image 1. C'est une planche de poses de Dadil, un personnage de mon jeu de combat 2D.
L'image 2 montre le même personnage avec sa NOUVELLE TENUE. Prends seulement la tenue, ne copie pas ses poses.

Habille-le avec cette tenue dans toutes les cases de l'image 1. Garde la planche telle quelle pour tout le reste.

Ce qui ne change PAS, dans chaque case :
- la tête, le visage et les cheveux (bonnet gris foncé, lunettes de soleil noires, souvent la langue tirée)
- la peau, les mains et le geste : mêmes bras, mêmes jambes, même sens du regard
- la taille du personnage et sa place dans la case, pieds au même endroit
- les effets autour de lui (éclairs, poussière, objets)
- le nombre de poses et leur ordre : n'en ajoute pas, n'en enlève pas

Ce qui change : seulement la tenue, du cou jusqu'aux chaussures. Il ne doit rien rester de l'ancienne. Son sac en bandoulière fait partie de l'ancienne tenue. Elle est identique dans toutes les cases (mêmes habits, mêmes couleurs, mêmes motifs) et elle suit les plis du corps. Une pose vue de dos montre le dos de la tenue. Simplifie les tout petits détails.

Style : exactement celui de la planche. Contours noirs épais, couleurs franches, ombres nettes en aplats. Pas de 3D, de flou, de halo ni de reflets brillants. Aucun texte, aucun logo de marque, aucun cadre.
Fond : magenta pur #FF00FF partout. N'utilise jamais ce magenta dans la tenue.
Image finale : 1536 x 1024, comme la planche.
```

# S'il y a une erreur

Joins la planche ratée et la même planche modèle. Écris les cases ratées à la place des points : on compte de gauche à droite, ligne par ligne, de 1 à 12.

```text
L'image 1 est ma planche, l'image 2 est la planche d'origine de Dadil.
Corrige seulement les cases … de l'image 1 : elles doivent avoir exactement la même pose, la même tête et la même taille que sur l'image 2, avec la tenue de l'image 1.
Ne touche pas aux autres cases. Image finale : 1536 x 1024, fond magenta pur #FF00FF.
```

# Le tableau à cocher

| | Planche | Poses | Contenu |
|---|---|---|---|
| ☐ | `01` | 12 | course, coups rapides |
| ☐ | `02` | 12 | coups rapides, coup puissant, attaque en l'air |
| ☐ | `03` | 12 | attaque en l'air, repos, marche |
| ☐ | `04` | 12 | marche, élan, demi-tour |
| ☐ | `05` | 12 | demi-tour, saut, chute, atterrissage, accroupi, garde |
| ☐ | `06` | 12 | garde, touché, spé neutre, spé côté |
| ☐ | `07` | 12 | spé côté, spé haut, spé bas |
| ☐ | `08` | 12 | spé bas, projection, K.O. |
| ☐ | `09` | 12 | K.O., provocation |
| ☐ | `10` | 12 | provocation, Toy Mouv, attaque en duo, coup chargé |
| ☐ | `11` | 6 | coup chargé |

Range tout dans `promt/Dadil/skins/<nom de la tenue>/`, puis dis-moi le nom de la tenue.
