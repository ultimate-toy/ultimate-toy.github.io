// Écrit promt/<nom>/PROMPT.md et promt/LISEZ-MOI.md (après main.js) : node Bande-annonce/outils/skins-modeles/messages.js
const fs = require('fs'), P = 'promt/', B = JSON.parse(fs.readFileSync(P + '_reperes/bilan.json'));
const TETE = {
  elsaho: 'grosse coiffure afro noire, barbe noire', nasta: 'grosse coiffure afro noire, grand sourire, sans barbe', banane: 'longs cheveux bouclés bruns aux pointes blondes, fine moustache et petit bouc',
  dadil: 'bonnet gris foncé, lunettes de soleil noires, souvent la langue tirée', branlyx: 'cheveux noirs bouclés, côtés courts, lunettes transparentes, barbe noire', mtn: 'grande couronne dorée et rouge, cheveux bruns, barbe brune',
  yohan: 'gros cheveux bouclés bruns, lunettes fines, petite moustache', bena: 'longs cheveux bruns attachés en arrière, barbe courte', tyzus: 'cheveux noirs bleutés en bataille, lunettes rondes noires', toumi: 'masque rouge à toile noire et grands yeux blancs, qui couvre toute la tête',
  yac6: 'coiffure afro noire aux côtés courts, gros sourcils, fine moustache et bouc', ngako: 'grand bonnet blanc, petites tresses brunes, lunettes noires', tkn: 'cheveux bruns bouclés, lunettes fines, boucle d\'oreille, barbe courte'
};
const PLUS = { mtn: 'Sa cape fait partie de l\'ancienne tenue.', dadil: 'Son sac en bandoulière fait partie de l\'ancienne tenue.', toumi: 'Sa capuche fait partie de l\'ancienne tenue, pas de la tête.' };
const { C, T: TT } = require('./poses.js');
const FIN = `Style : cartoon chibi, exactement celui de l'image jointe. Contours noirs épais et réguliers, couleurs franches, ombres nettes en aplats. Pas de rendu 3D, pas de flou, pas de halo, pas de reflets brillants.
Fond : uni magenta pur #FF00FF partout, sans ombre au sol ni décor. N'utilise jamais ce magenta dans le dessin. Aucun texte, aucun numéro, aucun logo de marque, aucun cadre, aucun trait de grille.`;
const THEME = { run: 'course', light: 'coups rapides', heavy: 'coup puissant', air: 'attaque en l\'air', idle: 'repos', walk: 'marche', dash: 'élan', turn: 'demi-tour', jump: 'saut', fall: 'chute', land: 'atterrissage', crouch: 'accroupi', guard: 'garde', hurt: 'touché', sneutral: 'spé neutre', sside: 'spé côté', sup: 'spé haut', sdown: 'spé bas', throw: 'projection', ko: 'K.O.', taunt: 'provocation', mouv: 'Toy Mouv', duo: 'attaque en duo', charge: 'coup chargé' };
let total = 0; const manque = [];
for (const [id, nom, n, pl] of B) {
  const R = JSON.parse(fs.readFileSync(P + '_reperes/' + id + '.json')).poses, pl2 = {};
  const nb = {}; for (const p of R) nb[p[0]] = Math.max(nb[p[0]] || 0, p[1] + 1);
  for (const a in nb) { const L = (TT[id][a] || C[a] || '').split('|'); if (L.length !== nb[a]) manque.push(id + ' ' + a + ' ' + L.length + '/' + nb[a]); }
  for (const p of R) (pl2[p[2]] = pl2[p[2]] || []).push([p[0], (TT[id][p[0]] || C[p[0]]).split('|')[p[1]]]);
  let s = `# ${nom} : faire un nouveau skin

**${pl + 1} images à générer** : la fiche, puis ${pl} planches (${n} poses en tout).

## Image 0 : la fiche

Joins **2 images, dans cet ordre** :
1. \`reference.webp\` (dans ce dossier) : ${nom} aujourd'hui
2. **l'image de ta tenue**, de préférence en entier avec les chaussures

\`\`\`text
Deux images sont jointes.
- Image 1 : ${nom}, un personnage de mon jeu de combat 2D "Ultimate Toy".
- Image 2 : sa NOUVELLE TENUE. Prends seulement les habits, les chaussures et les accessoires. Ne prends ni le visage, ni les cheveux, ni la pose de la personne.

Dessine ${nom} avec sa nouvelle tenue.

Ce qui ne change pas : sa TÊTE, exactement comme sur l'image 1 (${TETE[id]}), sa couleur de peau, et ses proportions chibi : grosse tête, petit corps trapu.
Ce qui change : toute la tenue, du cou jusqu'aux chaussures. Il ne doit rien rester de l'ancienne.${PLUS[id] ? ' ' + PLUS[id] : ''} Simplifie les tout petits détails : elle sera redessinée dans plus de 100 poses.

Une seule image du personnage, en entier, debout en garde de combat, poings levés, vu de trois quarts, tourné vers la DROITE, pieds à plat. Beaucoup de vide autour de lui.

Format carré 1024 x 1024.
${FIN.replace("celui de l'image jointe", "celui de l'image 1")}
\`\`\`

Enregistre sous \`fiche.png\`. **Pour toutes les planches qui suivent, joins seulement cette fiche.**

## Le tableau à cocher

| | Planche | Contenu |
|---|---|---|
`;
  const nums = Object.keys(pl2), num = x => String(x).padStart(2, '0'), th = x => [...new Set(pl2[x].map(q => THEME[q[0]]))].join(', ');
  s += nums.map(x => `| ☐ | \`${num(x)}.png\` | ${th(x)} |`).join('\n') + '\n';
  for (const x of nums) {
    const L = pl2[x], v = 12 - L.length; total++;
    s += `
## Planche ${num(x)} : ${th(x)}

Joins \`fiche.png\`. Enregistre sous \`${num(x)}.png\`.

\`\`\`text
Planche de sprites pour "Ultimate Toy", un jeu de combat 2D. Personnage : ${nom}, celui de l'image jointe. Garde EXACTEMENT sa tête (${TETE[id]}), sa tenue, ses chaussures, ses couleurs et ses proportions chibi. Dessine-le dans les poses ci-dessous.

Format : image paysage 1536 x 1024. Grille invisible de 4 colonnes x 3 lignes, soit 12 cases de 384 x 341. Une seule pose par case, lues de gauche à droite, ligne du haut, puis du milieu, puis du bas.

${L.map((q, i) => (i + 1) + '. ' + q[1]).join('\n')}${v ? `

Il n'y a que ${L.length} poses : laisse les ${v} dernières cases vides, avec seulement le fond.` : ''}

Règles :
- vu de côté ou de trois quarts, il regarde vers la DROITE, sauf si la pose dit autre chose ; caméra fixe, aucun zoom
- MÊME TAILLE dans toutes les cases : debout, il mesure environ 280 px de haut. Il est plus bas quand il est accroupi ou allongé, jamais rétréci
- les pieds sont posés sur la même ligne, tout près du bas de la case. En l'air, il garde la même taille, un peu plus haut
- la tenue est identique dans toutes les cases : mêmes habits, mêmes couleurs, mêmes motifs, mêmes accessoires. Elle suit le corps, se plie et bouge avec lui
- chaque pose est entière dans sa case, avec au moins 10 px de vide autour, et ne touche jamais la voisine
- les poses qui se suivent forment une animation fluide : change seulement ce qui est décrit
- petits effets près du corps seulement, bien nets et opaques ; aucun adversaire
${FIN}
\`\`\`
`;
  }
  s += `
## Où ranger

Crée un dossier avec le nom du skin ici : \`promt/${nom}/<nom du skin>/\`. Mets dedans \`fiche.png\` et les planches \`01.png\` à \`${pl}.png\`. Ensuite, dis-moi le nom du skin.
`;
  fs.writeFileSync(P + nom + '/PROMPT.md', s);
}
fs.writeFileSync(P + 'LISEZ-MOI.md', `# Faire un skin avec peu d'images

La tête ne change pas, la tenue peut être totalement différente, et toutes les poses sont gardées.

1. Ouvre le dossier du Toy, puis \`PROMPT.md\`.
2. Fais la **fiche** : tu joins \`reference.webp\` et l'image de ta tenue.
3. Pour chaque planche, tu joins **seulement la fiche**. Le message décrit toutes les poses.
4. Fais d'abord **la fiche et la planche 01**, et envoie-les-moi : je les essaie dans le jeu avant que tu fasses le reste.

Fais environ 3 planches par discussion ChatGPT, puis ouvre-en une nouvelle et rejoins la fiche.

| Toy | Images par skin |
|---|---|
${B.map(b => `| ${b[1]} | ${b[3] + 1} |`).join('\n')}

## Si le résultat ne va pas

- **Il manque une pose, ou il y en a une en trop :** redemande, avec « exactement 12 poses, 4 colonnes x 3 lignes ».
- **Les tailles changent d'une case à l'autre :** redemande, avec « même taille dans toutes les cases ».
- **La tête ou la tenue change :** ouvre une nouvelle discussion et rejoins la fiche.
- **La tenue est rose ou magenta :** dis-le-moi avant, je te ferai un fond vert.

Le golem de bois de Yac6 n'est pas compris : il garde son apparence actuelle.

Les dossiers \`_modeles\` et \`_reperes\` sont pour moi : tu n'as rien à en faire.
`);
console.log('planches décrites', total, '| nombres de poses faux :', manque);
