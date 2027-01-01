// liste des fichiers du jeu avec leur empreinte git (sert aux mises à jour) ; argument : la version (commit), sinon la dernière
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const git = (...a) => execFileSync('git', a, { cwd: R, maxBuffer: 1e8 }).toString(), v = git('rev-parse', process.argv[2] || 'HEAD').trim(), L = {};
for (const l of git('ls-tree', '-r', '-z', v).split('\0')) { const m = /^\d+ blob (\w+)\t(.+)$/.exec(l); if (m && /^(index\.html|manifest\.json|(js|css|assets)\/.+)$/.test(m[2]) && !/\/sources\/|^assets\/Toy\/[^/]+\/skins\/|\.md$/.test(m[2])) L[m[2]] = m[1]; }
fs.writeFileSync(path.join(__dirname, 'jeu', 'liste.json'), JSON.stringify({ version: v, fichiers: L })); console.log(v.slice(0, 7), Object.keys(L).length, 'fichiers');
