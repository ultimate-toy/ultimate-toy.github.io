# Ultimate Toy — Jouer en ligne

## Comment ça marche

- Un joueur **crée un salon** : il reçoit un code de 4 caractères (ex. `G89P`).
- Ses amis choisissent **Rejoindre** et tapent ce code. Un salon accueille jusqu'à 4 joueurs, 8 en **Mêlée générale** et 32 en **Tournoi**.
- **Mêlée générale** : grande arène, chacun pour soi ou 2 à 4 équipes. L'hôte touche le nom de l'équipe d'un joueur pour changer son camp. L'hôte règle chaque bot : camp, difficulté, ou « Aucun » pour l'enlever.
- **Gains** : 100 % entre vrais joueurs, jusqu'à 30 % si tous les autres sont des bots. Le salon affiche le pourcentage.
- **Tournoi** : tableau de 8, 16 ou 32 places (16es de finale au maximum), complété par des bots. Tous les duels d'un tour se jouent en même temps. Les éliminés regardent les combats en direct. Si l'hôte part, le tournoi continue.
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

## 2. Mettre le jeu sur Internet (gratuit)

Le jeu utilise deux adresses :

- **GitHub Pages** distribue le jeu : `https://ultimate-toy.github.io/`. **C'est le lien à partager**, sur PC comme sur téléphone.
- **Render** relaie seulement les combats en ligne : `https://ultimate-toy.onrender.com`.

Pourquoi deux ? L'offre gratuite de Render n'envoie que 5 Go par mois, et chaque nouveau joueur télécharge environ 40 Mo : elle serait vide après 125 joueurs. GitHub Pages permet environ 100 Go par mois, soit autour de 2 500 nouveaux joueurs.

1. **GitHub Pages** : dans le dépôt, *Settings → Pages → Deploy from a branch*, puis `main` et `/ (root)`, et *Save*.
2. **Render** : compte créé avec GitHub, puis *New → Blueprint* et le dépôt `ultimate-toy.github.io`. Render lit `render.yaml` tout seul.

**Mettre à jour le jeu :** envoie les changements sur GitHub. Le site se met à jour tout seul en quelques minutes.

**Mettre à jour le serveur des combats :** seulement si `server.js` ou `online-server.js` change. Sur le tableau de bord Render : *Manual Deploy → Deploy latest commit*.

## Limites des offres gratuites

- **Le dépôt GitHub doit rester public** : avec un compte gratuit, le passer en privé coupe le site.
- **Le serveur des combats s'endort après 15 minutes sans joueur.** Au réveil, le premier joueur attend environ 1 minute (« Le serveur se réveille… »). Le reste du jeu marche sans attendre.
- Un combat en ligne consomme environ 1,4 Mo par minute et par invité : les 5 Go de Render font autour de 60 heures de duel par mois. Le tableau de bord Render (Billing) montre ce qui est consommé.

## Si l'adresse Render change

Dans `js/net.js`, corrige l'adresse sur la ligne `const SERVER = …`.

## Fichiers du jeu en ligne

| Fichier | Rôle |
|---|---|
| `online-server.js` | Serveur des salons : codes, relais des touches et de l'état des combats. Aucune installation nécessaire. |
| `server.js` | Sert le jeu sur le PC (sur Render : seulement les combats) et branche le jeu en ligne sur l'adresse `/ws`. `/health` indique si le serveur tourne. |
| `js/net.js` | Côté jeu : connexion, écran du salon, synchro des combats. |
| `render.yaml`, `package.json` | Réglages pour Render. |

## Sécurité

Le serveur des combats n'accepte que les joueurs venant de https://ultimate-toy.github.io.
Si l'adresse du jeu change un jour, il faut la mettre à jour dans `SITES` (online-server.js), dans `SERVER` (js/net.js) et dans la ligne « Content-Security-Policy » de index.html.
