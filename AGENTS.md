# Ultimate Toy : consignes pour Codex

Jeu de combat 2D dans le navigateur (JavaScript, canvas, sans outil de construction). Réponds en français, avec des mots simples.

## Ta mission : les skins

Fabriquer une nouvelle tenue pour un Toy **en gardant exactement les mêmes poses**. Rien d'autre dans le jeu ne doit changer.

Le créateur te donne le nom du Toy et une image de la tenue. S'il en manque une, demande-la. N'invente pas de tenue.

### Où sont les choses
- `promt/_modeles/<Toy>/modele-NN.webp` : les vraies poses du jeu. 1536 x 1024, 4 colonnes x 3 lignes, 12 poses par planche (parfois moins sur la dernière), fond magenta #FF00FF.
- `promt/_reperes/<id>.json` : la place exacte de chaque pose. `colonnes` donne le sens des nombres (`x, y, w, h` = le cadre de la pose sur la planche, `ax, ay` = le point au sol).
- `promt/<Toy>/reference.webp` : le Toy aujourd'hui.
- Noms : `mtn` = Unity Legendary, `yohan` = Manoxlababy, `tkn` = Nadir TKN, `banane` = Banane Avion ; les autres ont leur nom en minuscules.
- `assets/Toy/<dossier>/PROMPT-SKIN.md` : les messages que le créateur copie. Tu n'as pas besoin de l'ouvrir.

### Comment faire
1. Prends la planche modèle **comme image à modifier** et la tenue comme image d'exemple. Change seulement les habits, les chaussures et les accessoires.
2. Garde pour chaque pose : la tête, les cheveux, la peau, les mains, le geste, la taille, la place dans la case, les effets (éclairs, poussière) et le sens du regard.
3. N'ouvre que la planche modèle dont tu as besoin, pour ne pas consommer pour rien. Après la 01, prends `01.png` du skin comme exemple de la tenue.
4. Commence par **la planche 01 seulement**, montre-la au créateur et attends son accord avant les autres.
5. Vérifie chaque pose avec un script, en la comparant à l'originale grâce aux repères : même nombre de poses, même silhouette, même hauteur, pieds au même endroit, pas de membre en trop ou en moins. Regarde aussi le résultat à l'œil.
6. Si la tête a changé, recolle celle du modèle, sauf si une main ou un effet passe devant.
7. Refais seulement les poses ratées. Ne livre pas une planche avec des erreurs sans le dire.

Style : cartoon chibi, contours noirs épais, aplats francs. Pas de 3D, de flou, de halo ni de reflets brillants. Pas de logo de vraie marque. Pas de magenta dans la tenue.

Si tu ne peux pas créer ou modifier d'images ici, dis-le tout de suite. Ne dessine pas les skins avec du code.

### Où ranger
`promt/<Toy>/skins/<nom-de-la-tenue>/NN.png`, même taille et même numéro que la planche modèle, avec un `bilan.md` qui liste les poses à revoir.

## Règles
- Travaille sur une branche à toi, partie de `dev`, et propose une demande de fusion vers `dev`. **Ne touche jamais à `main`** : c'est le jeu en ligne, chaque envoi le publie.
- Ne modifie pas `js/`, `css/`, `assets/` ni `online-server.js` pour un skin. L'ajout au jeu se fera ensuite.
- Ne redessine jamais les personnages : ils viennent des dessins du créateur.
- N'écris aucune clé, aucun mot de passe ni aucune adresse mail dans le dépôt.
- Pour lancer le jeu : `node server.js`, puis http://localhost:8080.
