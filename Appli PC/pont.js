// ajoute « Quitter le jeu » dans les Réglages : en plein écran, il n'y a pas de croix pour fermer
const { ipcRenderer } = require('electron');
addEventListener('DOMContentLoaded', () => {
  const pose = () => {
    for (const s of document.querySelectorAll('.setting')) {
      const t = s.querySelector('span'); if (!t || t.textContent.trim() !== 'Plein écran' || (s.nextSibling && s.nextSibling.classList && s.nextSibling.classList.contains('quitter-pc'))) continue;
      const d = document.createElement('div'); d.className = 'setting quitter-pc'; const n = document.createElement('span'); n.textContent = 'Fermer le jeu';
      const b = document.createElement('button'); b.className = 'btn blue'; b.textContent = 'Quitter'; b.addEventListener('click', () => ipcRenderer.send('quitter'));
      d.append(n, b); s.after(d);
    }
  };
  new MutationObserver(pose).observe(document.body, { childList: true, subtree: true });
});
