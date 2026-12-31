// Écrit assets/Toy/<dossier>/PROMPT-SKIN.md et assets/Toy/LISEZ-MOI-SKINS.md (après main.js) : node Bande-annonce/outils/skins-modeles/messages.js
// Méthode : on modifie la vraie planche de poses (promt/_modeles), on ne décrit plus les poses en texte (poses.js garde ces textes).
const fs = require('fs'), P = 'promt/', B = JSON.parse(fs.readFileSync(P + '_reperes/bilan.json'));
const TETE = {
  elsaho: 'grosse coiffure afro noire, barbe noire', nasta: 'grosse coiffure afro noire, grand sourire, sans barbe', banane: 'longs cheveux bouclés bruns aux pointes blondes, fine moustache et petit bouc',
  dadil: 'bonnet gris foncé, lunettes de soleil noires, souvent la langue tirée', branlyx: 'cheveux noirs bouclés, côtés courts, lunettes transparentes, barbe noire', mtn: 'grande couronne dorée et rouge, cheveux bruns, barbe brune',
  yohan: 'gros cheveux bouclés bruns, lunettes fines, petite moustache', bena: 'longs cheveux bruns attachés en arrière, barbe courte', tyzus: 'cheveux noirs bleutés en bataille, lunettes rondes noires', toumi: 'masque rouge à toile noire et grands yeux blancs, qui couvre toute la tête',
  yac6: 'coiffure afro noire aux côtés courts, gros sourcils, fine moustache et bouc', ngako: 'grand bonnet blanc, petites tresses brunes, lunettes noires', tkn: 'cheveux bruns bouclés, lunettes fines, boucle d\'oreille, barbe courte'
};
const PLUS = { mtn: 'Sa cape fait partie de l\'ancienne tenue.', dadil: 'Son sac en bandoulière fait partie de l\'ancienne tenue.', toumi: 'Sa capuche fait partie de l\'ancienne tenue, pas de la tête.' };
const THEME = { run: 'course', light: 'coups rapides', heavy: 'coup puissant', air: 'attaque en l\'air', idle: 'repos', walk: 'marche', dash: 'élan', turn: 'demi-tour', jump: 'saut', fall: 'chute', land: 'atterrissage', crouch: 'accroupi', guard: 'garde', hurt: 'touché', sneutral: 'spé neutre', sside: 'spé côté', sup: 'spé haut', sdown: 'spé bas', throw: 'projection', ko: 'K.O.', taunt: 'provocation', mouv: 'Toy Mouv', duo: 'attaque en duo', charge: 'coup chargé' };
// dossier de chaque Toy dans assets/Toy
const D = { elsaho: 'Elsaho', nasta: 'sunday requiem', banane: 'banane avion', dadil: 'dadil', branlyx: 'branlyx', mtn: 'unity legendaire', yohan: 'manoxlababy', bena: 'bena', tyzus: 'tyzus', toumi: 'toumi', yac6: 'yac6', ngako: 'ngako', tkn: 'tkn' }, A = 'assets/Toy/';
const num = x => String(x).padStart(2, '0');
const garde = id => `Ce qui ne change PAS, dans chaque case :
- la tête, le visage et les cheveux (${TETE[id]})
- la peau, les mains et le geste : mêmes bras, mêmes jambes, même sens du regard
- la taille du personnage et sa place dans la case, pieds au même endroit
- les effets autour de lui (éclairs, poussière, objets)
- le nombre de poses et leur ordre : n'en ajoute pas, n'en enlève pas`;
const change = id => `Ce qui change : seulement la tenue, du cou jusqu'aux chaussures. Il ne doit rien rester de l'ancienne.${PLUS[id] ? ' ' + PLUS[id] : ''} Elle est identique dans toutes les cases (mêmes habits, mêmes couleurs, mêmes motifs) et elle suit les plis du corps. Une pose vue de dos montre le dos de la tenue. Simplifie les tout petits détails.`;
const FIN = `Style : exactement celui de la planche. Contours noirs épais, couleurs franches, ombres nettes en aplats. Pas de 3D, de flou, de halo ni de reflets brillants. Aucun texte, aucun logo de marque, aucun cadre.
Fond : magenta pur #FF00FF partout. N'utilise jamais ce magenta dans la tenue.
Image finale : 1536 x 1024, comme la planche.`;
const HABITS = 'Prends seulement les habits, les chaussures et les accessoires, pas la personne ni sa pose.';
let total = 0;
for (const [id, nom, n, pl] of B) {
  const R = JSON.parse(fs.readFileSync(P + '_reperes/' + id + '.json')).poses, pl2 = {};
  for (const p of R) (pl2[p[2]] = pl2[p[2]] || []).push(p[0]);
  const nums = Object.keys(pl2); total += nums.length;
  if (nums.length !== pl || nums.some(x => !fs.existsSync(P + '_modeles/' + nom + '/modele-' + num(x) + '.webp'))) throw Error('planches de ' + nom);
  if (!fs.existsSync(A + D[id])) throw Error('dossier ' + D[id]);
  fs.writeFileSync(A + D[id] + '/PROMPT-SKIN.md', `# ${nom} : faire un nouveau skin

**${pl} planches** (${n} poses). On part des vraies poses du jeu : seule la tenue change.
Choisis **Codex** ou **ChatGPT**, pas besoin des deux.

# Avec Codex

Dépôt \`ultimate-toy/ultimate-toy.github.io\`, branche **\`dev\`**. Remplace \`essai-1\` par le nom de ta tenue.

## Message 1 : la planche 01

Joins **seulement la photo de la tenue**.

\`\`\`text
Lis AGENTS.md, puis fais un skin pour ${nom} avec la tenue de l'image jointe. Nom de la tenue : essai-1.
Fais seulement la planche 01. Modifie promt/_modeles/${nom}/modele-01.webp : ne redessine pas les poses de mémoire. N'ouvre pas les autres planches.
${HABITS}

${garde(id)}

${change(id)}

Compare chaque pose à l'originale avec promt/_reperes/${id}.json et refais seulement celles qui sont ratées.
Range le résultat dans promt/${nom}/skins/essai-1/01.png, montre-le-moi et attends mon accord.
\`\`\`

## Message 2 : les planches suivantes

Quand la 01 est bonne. Change les deux numéros à chaque fois : 02 et 03, puis 04 et 05…

\`\`\`text
Continue le skin essai-1 de ${nom}, en suivant AGENTS.md. Fais les planches 02 et 03, l'une après l'autre, avec les mêmes règles.
Pour la tenue, regarde promt/${nom}/skins/essai-1/01.png : elle doit être exactement la même. N'ouvre que les planches modèles 02 et 03.
Vérifie chaque pose, refais seulement les ratées, puis montre-moi le résultat.
\`\`\`

# Avec ChatGPT

## Message 1 : la planche 01

Joins **2 images, dans cet ordre** :
1. \`promt/_modeles/${nom}/modele-01.webp\`
2. la photo de la tenue

\`\`\`text
Modifie l'image 1. C'est une planche de poses de ${nom}, un personnage de mon jeu de combat 2D.
L'image 2 montre sa NOUVELLE TENUE. ${HABITS}

Habille-le avec cette tenue dans toutes les cases. Garde la planche telle quelle pour tout le reste.

${garde(id)}

${change(id)}

${FIN}
\`\`\`

Enregistre sous \`01.png\`.

## Message 2 : toutes les autres planches

C'est toujours le même message. Joins **2 images, dans cet ordre** :
1. la planche modèle suivante : \`modele-02.webp\`, puis \`modele-03.webp\`…
2. ton \`01.png\` réussi

\`\`\`text
Modifie l'image 1. C'est une planche de poses de ${nom}, un personnage de mon jeu de combat 2D.
L'image 2 montre le même personnage avec sa NOUVELLE TENUE. Prends seulement la tenue, ne copie pas ses poses.

Habille-le avec cette tenue dans toutes les cases de l'image 1. Garde la planche telle quelle pour tout le reste.

${garde(id)}

${change(id)}

${FIN}
\`\`\`

# S'il y a une erreur

Joins la planche ratée et la même planche modèle. Écris les cases ratées à la place des points : on compte de gauche à droite, ligne par ligne, de 1 à 12.

\`\`\`text
L'image 1 est ma planche, l'image 2 est la planche d'origine de ${nom}.
Corrige seulement les cases … de l'image 1 : elles doivent avoir exactement la même pose, la même tête et la même taille que sur l'image 2, avec la tenue de l'image 1.
Ne touche pas aux autres cases. Image finale : 1536 x 1024, fond magenta pur #FF00FF.
\`\`\`

# Le tableau à cocher

| | Planche | Poses | Contenu |
|---|---|---|---|
${nums.map(x => `| ☐ | \`${num(x)}\` | ${pl2[x].length} | ${[...new Set(pl2[x].map(a => THEME[a]))].join(', ')} |`).join('\n')}

Range tout dans \`promt/${nom}/skins/<nom de la tenue>/\`, puis dis-moi le nom de la tenue.
`);
}
fs.writeFileSync(A + 'LISEZ-MOI-SKINS.md', `# Faire un skin

La tête et les poses ne changent pas. Seule la tenue change, et elle peut être totalement différente.

1. Ouvre le dossier du Toy dans \`assets/Toy\`, puis \`PROMPT-SKIN.md\`.
2. Choisis Codex ou ChatGPT et copie le **message 1** pour faire la planche 01.
3. **Arrête-toi là et envoie-moi la planche 01** : je l'essaie dans le jeu.
4. Si elle est bonne, fais les autres avec le **message 2**.

Pour dépenser moins : ouvre une nouvelle discussion toutes les 2 ou 3 planches, et ne fais refaire que les cases ratées.

| Toy | Dossier | Planches par skin |
|---|---|---|
${B.map(b => `| ${b[1]} | \`${D[b[0]]}\` | ${b[3]} |`).join('\n')}

- **Le résultat change encore les poses :** ouvre une nouvelle discussion et recommence avec la planche modèle.
- **La tenue est rose ou magenta :** dis-le-moi avant, je te ferai un fond vert.
- **Yac6 :** son golem de bois n'est pas compris, il garde son apparence actuelle.

Les vraies poses sont dans \`promt/_modeles\`. Le dossier \`promt/_reperes\` sert à les vérifier : n'y touche pas.
`);
console.log('Toys', B.length, 'planches', total);
