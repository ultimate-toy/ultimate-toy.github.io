// essai automatique (jamais mis dans l'appli finale) : lit une commande dans UT_CMD et écrit le résultat
const fs = require('fs'), path = require('path');
module.exports = fen => {
  const D = process.env.UT_ESSAI, J = [], W = fen.webContents;
  W.on('console-message', e => { if (e.level === 'error' || e.level === 'warning') J.push(e.level + ' ' + e.message.slice(0, 300)); });
  W.once('did-finish-load', async () => {
    const R = {}; let n = 0; const p = ms => new Promise(r => setTimeout(r, ms));
    for (const [nom, code, att] of JSON.parse(fs.readFileSync(process.env.UT_CMD, 'utf8'))) { try { R[nom] = await W.executeJavaScript(code, true); } catch (e) { R[nom] = 'ERREUR ' + e; } await p(att || 300); fs.writeFileSync(path.join(D, n++ + '-' + nom + '.png'), (await W.capturePage()).toPNG()); }
    fs.writeFileSync(path.join(D, 'resultat.json'), JSON.stringify({ R, J }, null, 1)); require('electron').app.quit();
  });
};
