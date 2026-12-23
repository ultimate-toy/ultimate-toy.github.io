# Ultimate Toy — Jouer en ligne

## Comment ça marche

- Un joueur **crée un salon** : il reçoit un code de 4 caractères (ex. `G89P`).
- Ses amis choisissent **Rejoindre** et tapent ce code. Un salon accueille jusqu'à 4 joueurs.
- Celui qui a créé le salon est l'**hôte** :
  - il choisit les règles et l'arène ;
  - il lance le combat ;
  - c'est son jeu qui fait tourner le combat. Les autres envoient leurs touches et voient le combat en direct.
- Si un joueur part en plein combat, un bot prend sa place.
- Si l'hôte part, le salon se ferme pour tout le monde.
- Plusieurs salons peuvent tourner en même temps sur le même serveur.

## 1. Tester chez toi (même Wi-Fi)

1. Lance le serveur sur le PC :
   ```
   node server.js
   ```
2. Ouvre l'adresse affichée sur le PC, et l'adresse « Sur ton téléphone » sur le téléphone.
3. Sur l'un : **En ligne → Créer un salon**. Sur l'autre : **En ligne → Rejoindre**, puis le code.

## 2. Mettre le jeu sur Internet (gratuit, avec Render)

Render fait tourner `server.js` tel quel : il sert le jeu **et** le jeu en ligne, à la même adresse.

1. **GitHub** (pour envoyer le dossier du jeu à Render) :
   - crée un compte sur github.com ;
   - installe **GitHub Desktop** (plus simple que les commandes) ;
   - dans GitHub Desktop : *File → Add local repository* → choisis le dossier `Ultimate Toy` → *create a repository* ;
   - fais un premier *Commit*, puis *Publish repository*. Le dépôt peut rester privé.
2. **Render** :
   - crée un compte sur render.com en te connectant avec GitHub ;
   - clique *New → Blueprint* et choisis ton dépôt `Ultimate Toy`.

   Render lit le fichier `render.yaml` tout seul : offre gratuite, serveur à Francfort, démarrage avec `node server.js`.
3. Attends la fin du déploiement. Render te donne une adresse du type `https://ultimate-toy.onrender.com`. C'est le lien à partager à tes amis, sur PC comme sur téléphone.

**Mettre à jour le jeu :** dans GitHub Desktop, fais *Commit* puis *Push*. Render redéploie tout seul.

## Limites de l'offre gratuite de Render

- **Le serveur s'endort après 15 minutes sans joueur.**
  - Au réveil, le premier joueur attend environ 1 minute.
  - Pendant ce temps, le jeu affiche « Le serveur se réveille… ».
- 750 heures par mois, de quoi tourner en continu.
- La bande passante mensuelle est limitée : le tableau de bord Render (Billing) montre ce qui est consommé.
  - Chaque nouveau joueur télécharge environ 40 Mo d'images au premier lancement.
- Pour une dizaine de joueurs à la fois, c'est largement suffisant.

## Si le jeu est hébergé ailleurs

Si le site du jeu est sur un autre hébergeur (ex. Cloudflare Pages), le jeu doit savoir où est le serveur en ligne :

1. Ouvre `js/net.js`.
2. Remplis la ligne `const SERVER = '';` avec l'adresse Render :
   ```js
   const SERVER = 'wss://ultimate-toy.onrender.com/ws';
   ```

## Fichiers du jeu en ligne

| Fichier | Rôle |
|---|---|
| `online-server.js` | Serveur des salons : codes, relais des touches et de l'état des combats. Aucune installation nécessaire. |
| `server.js` | Sert le jeu et branche le jeu en ligne sur l'adresse `/ws`. `/health` indique si le serveur tourne. |
| `js/net.js` | Côté jeu : connexion, écran du salon, synchro des combats. |
| `render.yaml`, `package.json` | Réglages pour Render. |
