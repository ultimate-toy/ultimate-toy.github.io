# Plan de corrections des Toys

## Nouvel audit du 21/12/2026 (planches V2)

Les 13 Toys jouables ont maintenant leurs 17 planches V2 : Elsaho, Nasta, Banane Avion, Dadil, Branlyx, MTN Unity, Manoxlababy, Bena, Tyzus, Toumi, Yac6, Ngako et Nadire TKN. Ils sont tous pré-découpés.

### Vérifications et résultats

| Vérification | Résultat |
|---|---|
| Nombre d'images par animation | ✅ Identique pour les 13 : repos 8, marche 8, course 8, attaques légères 6, lourdes 6, aériennes 6, chaque spécial 6, projection 6, provocation 8, K.O. 6. |
| Attaques et spéciaux jouent toutes leurs images | ✅ Chaque coup parcourt sa planche du début à la fin. Le K.O. enchaîne touché → projeté → au sol. |
| Images coupées par le bord de leur case | ✅ 0 pixel sur le bord, sur toutes les planches. |
| Morceaux en trop (restes de fond, bout d'image voisine) | ✅ 119 morceaux séparés du corps, tous vérifiés à l'œil : ce sont des effets voulus (croissants, étincelles, poussière, ballon, pigeons, le chien de Branlyx…). |
| Taille des poses | ✅ Toutes les poses debout ont la taille du repos. Seul le Geyser de Lait de Nasta dépasse de 13 %, ce qui est normal : il est soulevé par le jet de lait. |
| Netteté | ✅ Les sprites sont stockés à deux fois leur taille d'affichage : plus de flou, Elsaho compris. |

### Points de l'audit du 20/12 (anciennes planches)

| Ancien problème | État |
|---|---|
| Spéciaux sur une seule image | ✅ Réglé par les planches V2 (6 images). |
| K.O. figé (MTN, Dadil, Bena, Tyzus) | ✅ Réglé (6 images). |
| Attaques lourdes saccadées | ✅ Réglé (6 images). |
| Dadil sans vraie pose « touché » | ✅ Réglé (planche touché / garde / accroupi). |
| Découpes : Bena, Yohan, Yac6, Nasta, Tyzus | ✅ Réglé : nouvelles planches, aucun bord touché. |
| Elsaho flou | ✅ Réglé (planches V2 en grand). |
| Nasta : spéciaux qui ne collent plus à son look | ✅ Refait le 21/12 : Brique de Lait, Poing Violet, Geyser de Lait, Mode Manga. |
| Dadil : énergie bleue alors que ses effets sont violets | ✅ Passé en violet le 21/12 (le « Rayon Azur » devient « Rayon Violet »). Son skin Océan garde une énergie bleue. |
| Fiche d'un Toy sur mobile : Toy coupé en bas | ✅ Corrigé le 21/12 : sur petit écran, la fiche tient dans la hauteur de l'écran, seule la colonne d'infos défile, et le bouton « Essayer » reste visible. |
| Skins de Nasta : yeux et dents légèrement teintés | 🟢 Pas revérifié. Détail mineur. |

### Reste à faire

- Toyran : ses 16 planches de forme transformée (`toyran-transfo-*`), puis les Soldats-Clés.
- La Tige : ses planches et ses illustrations.
- Petites attaques qui n'ont pas leur propre planche (attaques vers le haut ou le bas, aériennes haut/bas, glissade) : elles reprennent quelques images des autres planches au lieu de jouer une séquence complète. Ce n'est pas gênant en jeu, mais on pourrait les animer si un jour il y a des planches dédiées.
