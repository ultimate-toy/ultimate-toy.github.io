# Ultimate Toy : consignes pour Codex

Jeu de combat 2D dans le navigateur (JavaScript, canvas, sans outil de construction). Réponds en français, avec des mots simples.

## Ta mission : les skins

Fabriquer une nouvelle tenue pour un Toy **en gardant exactement les mêmes poses**. Rien d'autre dans le jeu ne doit changer.

Le créateur te donne le nom du Toy et une image de la tenue. S'il en manque une, demande-la. N'invente pas de tenue.

### Où sont les choses
- `assets/Toy/<dossier>/skins/modele-NN.webp` : les vraies poses du jeu. 1536 x 1024, 4 colonnes x 3 lignes, 12 poses par planche (parfois moins sur la dernière), fond magenta #FF00FF.
- Noms pour le vérificateur : `mtn` = Unity Legendary, `yohan` = Manoxlababy, `tkn` = Nadir TKN, `banane` = Banane Avion ; les autres ont leur nom en minuscules.
- Dossiers à part : Nadir TKN = `nadir-tkn`, Unity Legendary = `unity-legendary`, Banane Avion = `banane-avion` ; les autres ont leur nom en minuscules, sans espace.
- `assets/Toy/<dossier>/skins/PROMPT-SKIN.md` : les messages que le créateur copie. Tu n'as pas besoin de l'ouvrir.

### Comment faire, en consommant le moins possible
1. Prends la planche modèle **comme image à modifier** et la tenue comme exemple. Une seule création d'image par planche : les 12 poses d'un coup, jamais une par une.
2. Change seulement la tenue, du cou jusqu'aux chaussures. Il ne reste rien de l'ancienne. Elle est identique dans toutes les cases, suit les plis du corps, et montre son dos quand le Toy est de dos. Simplifie les tout petits détails.
3. Ne change pas : la tête, les cheveux, la peau, les mains, le geste, la taille, la place dans la case, les effets, le nombre et l'ordre des poses.
4. Lance `node promt/verifie.js <id> <numéro> <planche.png>` : il compare chaque pose à l'originale et donne les cases à revoir. N'écris pas un autre script. Une tenue très large peut donner une fausse alerte : dans ce cas seulement, regarde la case.
5. Regarde la planche finie **une seule fois**, pour la tête, les mains et la tenue.
6. S'il y a des cases ratées, corrige-les **toutes ensemble en une seule fois**. Si une tête a changé, recolle celle du modèle au lieu de recréer l'image. Après une correction, arrête-toi et dis ce qui reste.
7. La planche 01 d'abord, puis attends l'accord du créateur.

N'ouvre que ces images : la planche modèle demandée et la tenue (ou `01.png` du skin à partir de la 02). Ne parcours pas le reste du dépôt, le code du jeu ne sert à rien ici. Réponds court.

Style : cartoon chibi, contours noirs épais, aplats francs. Pas de 3D, de flou, de halo ni de reflets brillants. Pas de logo de vraie marque. Fond magenta pur #FF00FF, jamais dans la tenue. Image finale : PNG, 1536 x 1024.

Si tu ne peux pas créer ou modifier d'images ici, dis-le tout de suite. Ne dessine pas les skins avec du code.

### Où ranger
`assets/Toy/<dossier>/skins/<nom-de-la-tenue>/NN.png`, même taille et même numéro que la planche modèle. Pas de fichier en plus.

## Règles
- Travaille sur une branche à toi, partie de `dev`, et propose une demande de fusion vers `dev`. **Ne touche jamais à `main`** : c'est le jeu en ligne, chaque envoi le publie.
- Pour un skin, écris seulement dans `assets/Toy/<dossier>/skins/<nom-de-la-tenue>/`. Ne modifie pas `js/`, `css/`, `online-server.js` ni le reste de `assets/`, planches modèles comprises. L'ajout au jeu se fera ensuite.
- Ne redessine jamais les personnages : ils viennent des dessins du créateur.
- N'écris aucune clé, aucun mot de passe ni aucune adresse mail dans le dépôt.
- Pour lancer le jeu : `node server.js`, puis http://localhost:8080.
