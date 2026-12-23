# Ultimate Toy

Jeu de combat en arène, gratuit, jouable sur PC et sur mobile. Le dernier Toy encore en vie gagne.

## Lancer le jeu

1. Double-clique sur **Lancer-le-jeu.bat**. Le jeu s'ouvre dans ton navigateur à l'adresse http://localhost:8080.
2. **Sur téléphone** : il faut que Node.js soit installé sur le PC. Le PC et le téléphone doivent être sur le même Wi-Fi.
   - La fenêtre du lanceur affiche une adresse du type `http://192.168.x.x:8080`.
   - Ouvre cette adresse sur ton téléphone.
   - Tourne le téléphone à l'horizontale.

Le jeu doit passer par le lanceur. Un double-clic sur index.html ne suffit pas, car les sprites ne peuvent pas être découpés depuis un fichier ouvert directement.

## Commandes PC (clavier AZERTY ou QWERTY)

| Action | Touche |
| --- | --- |
| Bouger | Z Q S D (ou W A S D selon le clavier) |
| Sauter | Espace (ou haut) |
| Attaque | J |
| Spéciale | K |
| Esquive | L |
| Garde / contre | I ou Maj gauche |
| Provocation | H |
| Pause | Échap ou P |

- **Joueur 2 au clavier** : les flèches pour bouger, et le pavé numérique pour les actions.
- **Manettes** : elles sont reconnues automatiquement.
- **Sur mobile** : un joystick à gauche, les boutons ATT, SPÉ, SAUT, ESQ et GARDE à droite.

## Les sprites

Les Toys sont tes planches de sprites, découpées automatiquement au lancement du jeu (un dossier par Toy dans `assets/Toy/`). Le découpage est réglé dans `js/sprites.js`, et on peut le modifier si tu changes une planche.
