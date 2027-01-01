// Mises à jour : l'appli compare ses fichiers à ceux du dépôt public du jeu, télécharge seulement ce qui a changé,
// et vérifie chaque fichier (empreinte git). principal.js le fait avant d'ouvrir le jeu. Sans Internet, elle joue avec ce qu'elle a.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const API = 'https://api.github.com/repos/ultimate-toy/ultimate-toy.github.io', BRUT = 'https://raw.githubusercontent.com/ultimate-toy/ultimate-toy.github.io/';
const DU_JEU = p => /^(index\.html|manifest\.json|(js|css|assets)\/.+)$/.test(p) && !/\/sources\/|^assets\/Toy\/[^/]+\/skins\/|\.md$/.test(p) && !p.includes('..');
const empreinte = b => crypto.createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex');
const lis = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } };

module.exports = function (JEU, dossier, cherche) {
  const base = lis(path.join(JEU, 'liste.json')) || { version: '', fichiers: null }, ETAT = path.join(dossier, 'etat.json'), F = path.join(dossier, 'fichiers');
  // mise à jour déjà reçue : elle ne vaut que pour cet installateur, et seulement si tous ses fichiers sont là
  let e = lis(ETAT); const neuf = (L) => Object.entries(L).filter(([p, s]) => !base.fichiers || base.fichiers[p] !== s);
  if (!e || e.base !== base.version || !neuf(e.fichiers).every(([, s]) => fs.existsSync(path.join(F, s)))) e = null;
  const actif = e ? e.fichiers : base.fichiers, version = e ? e.version : base.version;
  const M = {
    version,
    // où lire un fichier du jeu : dans l'installateur, ou dans la mise à jour
    chemin(p) { const s = actif && actif[p]; if (actif && !s) return null; return s && base.fichiers[p] !== s ? path.join(F, s) : path.join(JEU, p); },
    async verifie(avance) {
      if (!base.fichiers) return { etat: 'sans liste' };
      const json = async u => { const r = await cherche(u, { headers: { Accept: 'application/vnd.github+json' } }); if (!r.ok) throw new Error('réponse ' + r.status); return r.json(); };
      const c = await json(API + '/commits/main'); if (c.sha === version) return { etat: 'a jour' };
      const a = await json(API + '/git/trees/' + c.commit.tree.sha + '?recursive=1'); if (a.truncated) throw new Error('liste incomplète');
      const L = {}; for (const t of a.tree) if (t.type === 'blob' && DU_JEU(t.path)) L[t.path] = t.sha;
      if (!L['index.html'] || !L['js/main.js']) throw new Error('liste illisible');
      await fs.promises.mkdir(F, { recursive: true });
      const vus = new Set(), A = neuf(L).filter(([, s]) => !vus.has(s) && vus.add(s) && !fs.existsSync(path.join(F, s))); let fait = 0;
      const un = async ([p, s]) => {
        const r = await cherche(BRUT + c.sha + '/' + p.split('/').map(encodeURIComponent).join('/')); if (!r.ok) throw new Error(p + ' : ' + r.status);
        const b = Buffer.from(await r.arrayBuffer()); if (empreinte(b) !== s) throw new Error('fichier abîmé : ' + p);
        const tmp = path.join(F, s + '.tmp'); await fs.promises.writeFile(tmp, b); await fs.promises.rename(tmp, path.join(F, s)); if (avance) avance(++fait, A.length);
      };
      const file = [...A]; await Promise.all([1, 2, 3, 4].map(async () => { while (file.length) await un(file.shift()); }));
      await fs.promises.writeFile(ETAT + '.tmp', JSON.stringify({ base: base.version, version: c.sha, fichiers: L })); await fs.promises.rename(ETAT + '.tmp', ETAT);
      // ménage : les fichiers des mises à jour précédentes, sauf ceux de la partie en cours
      const garde = new Set([...Object.values(L), ...Object.values(actif)]); for (const f of await fs.promises.readdir(F)) if (!garde.has(f)) await fs.promises.unlink(path.join(F, f)).catch(() => { });
      return { etat: 'prete', recus: A.length, change: neuf(L).length, version: c.sha };
    }
  };
  return M;
};
