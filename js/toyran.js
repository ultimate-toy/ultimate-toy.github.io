// ============================================================
//  ULTIMATE TOY - Toyran, le personnage caché (le méchant du jeu)
//  - absent de la liste des Toys tant qu'il n'est pas battu
//  - après une victoire hors ligne contre des bots, il peut débarquer : « Un nouveau challenger approche ! »
//  - codes secrets dans les menus : taper TOYRAN au clavier, ou ↑ ↑ ↓ ↓ ← → ← → (clavier ou manette)
//  - le battre le débloque (il rejoint les Toys) ; perdre = il repartira… et reviendra
// ============================================================
(function () {
  const ID = 'toyran';
  const LAIR = 'garde'; // son repaire : Notre-Dame de la Garde (on se bat toujours contre lui là-bas)
  const CHANCE = 0.2; // 1 victoire sur 5 environ
  const QUOTES = {
    intro: '« Vous m\'avez brisé dans vos rues ; maintenant, vous obéirez sur mon plateau. »',
    win: '« Un tour de clé, et Marseille retient son souffle. »',
    lose: '« Même un ressort finit par casser… »'
  };
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight'];
  const WORD = 'toyran';
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };

  const T = UT.Toyran = {
    seq: [], typed: '',
    unlocked() { return UT.Save.owns('legends', ID); },
    // une fois débloqué, il rejoint la liste des Toys (choix du Toy, boutique, salon, bots…)
    // et son repaire, Notre-Dame de la Garde, rejoint la liste des arènes
    sync() {
      if (!this.unlocked()) return;
      if (!UT.CHAR_ORDER.includes(ID)) UT.CHAR_ORDER.push(ID);
      if (UT.STAGES[LAIR] && !UT.STAGE_ORDER.includes(LAIR)) UT.STAGE_ORDER.push(LAIR);
    },

    // fin d'un combat : renvoie true si Toyran prend la main (sinon l'écran de résultats s'affiche normalement)
    afterMatch(res, cfg, won, showResults) {
      if (cfg.kind === 'toyran') {
        if (won && !this.unlocked()) { this.unlock(); this.unlockScreen(showResults); return true; }
        if (!won) UT.Menu.toast('Toyran s\'échappe… <b>il reviendra.</b>');
        return false;
      }
      if (!won || this.unlocked() || cfg.training) return false;
      if (cfg.kind !== 'custom' && cfg.kind !== 'play') return false;
      if (cfg.players.filter(p => p.kind === 'human').length !== 1) return false;
      if (Math.random() >= CHANCE) return false;
      this.challenge(showResults, cfg);
      return true;
    },

    // « Un nouveau challenger approche ! »
    challenge(later, prev) {
      if (UT.App.match) return;
      UT.Menu.clear();
      UT.App.menuBg.mode = 'none';
      UT.Audio.play('special');
      const s = el('div', 'screen toyran-defi');
      s.appendChild(el('div', 'td-stripes'));
      s.appendChild(el('div', 'td-lieu')); // la nef de Notre-Dame de la Garde, son repaire
      // forme normale : sa transformation (version à cornes) reste une surprise pendant le combat
      const art = el('img', 'td-art'); art.src = UT.CHARS[ID].splash; art.alt = 'Toyran'; art.draggable = false;
      s.appendChild(art);
      const box = el('div', 'td-box');
      box.appendChild(el('div', 'td-kicker', 'Attention !'));
      box.appendChild(el('h1', 'td-title', 'Un nouveau challenger approche&nbsp;!'));
      box.appendChild(el('div', 'td-name', '<b>Toyran</b><small>Le Tyran des Jouets</small>'));
      box.appendChild(el('p', 'td-quote', QUOTES.intro));
      box.appendChild(el('p', 'td-note', 'Il t\'attend dans son repaire : <b>Notre-Dame de la Garde</b>.'));
      const foot = el('div', 'td-foot');
      const go = el('button', 'btn huge go', 'Relever le défi !');
      go.dataset.launch = '1';
      go.addEventListener('click', () => { UT.Audio.play('select'); this.start(prev); });
      const no = el('button', 'btn ghost', 'Fuir');
      const flee = () => { UT.Audio.play('back'); later ? later() : UT.Menu.showMain(); };
      no.addEventListener('click', flee);
      foot.appendChild(no); foot.appendChild(go);
      box.appendChild(foot);
      s.appendChild(box);
      document.getElementById('ui').appendChild(s);
      UT.Menu.back = flee;
      UT.Menu.nav = null;
      // la manette / le clavier arrivent directement sur « Relever le défi »
      requestAnimationFrame(() => { if (go.isConnected && UT.App.inputMode !== 'mouse' && UT.App.inputMode !== 'touch') UT.App.setFocusEl(go); });
    },

    // combat contre Toyran : 2 vies, bot difficile, ton Toy du dernier combat
    start(prev) {
      const S = UT.Save.data;
      const mine = prev && prev.players.find(p => p.kind === 'human');
      const ch = mine ? mine.char : UT.Save.mainToy();
      const me = UT.Menu.humanPlayer(ch, mine ? mine.skin : UT.Save.skinFor(ch).id);
      const boss = UT.Menu.botPlayer(4, { char: ID, skin: ID + '_base', name: 'Toyran', emote: 'facile', ko: 'trounoir' });
      UT.Menu.launch({
        mode: 'ffa', stocks: 2, time: 0, stage: UT.STAGES[LAIR] ? LAIR : pick(UT.STAGE_ORDER), kind: 'toyran', rewardMul: 2,
        players: [me, boss], back: () => UT.Menu.showMain()
      });
    },

    unlock() {
      const d = UT.Save.data;
      if (!d.owned.legends.includes(ID)) d.owned.legends.push(ID);
      if (!d.owned.skins.includes(ID + '_base')) d.owned.skins.push(ID + '_base');
      UT.Save.save();
      this.sync();
    },

    // écran de déblocage, puis les résultats
    unlockScreen(next) {
      UT.Menu.clear();
      UT.App.menuBg.mode = 'none';
      UT.Audio.play('coin');
      const s = el('div', 'screen toyran-defi unlocked');
      s.appendChild(el('div', 'td-stripes'));
      // ses deux formes : la transformation derrière, la forme normale devant
      const tr = el('img', 'td-art td-art-t'); tr.src = UT.FORMS.toyran_t.splash; tr.alt = ''; tr.draggable = false;
      s.appendChild(tr);
      const art = el('img', 'td-art'); art.src = UT.CHARS[ID].splash; art.alt = 'Toyran'; art.draggable = false;
      s.appendChild(art);
      const box = el('div', 'td-box');
      box.appendChild(el('div', 'td-kicker', 'Nouveau Toy débloqué'));
      box.appendChild(el('h1', 'td-title', 'Toyran rejoint les Toys&nbsp;!'));
      box.appendChild(el('p', 'td-quote', QUOTES.lose));
      box.appendChild(el('p', 'td-note', 'Tu peux maintenant le choisir dans la liste des Toys. À mi-vie, il se transforme. Son repaire, <b>Notre-Dame de la Garde</b>, rejoint les arènes.'));
      const foot = el('div', 'td-foot');
      const ok = el('button', 'btn huge go', 'Continuer');
      ok.dataset.launch = '1';
      ok.addEventListener('click', () => { UT.Audio.play('select'); next ? next() : UT.Menu.showMain(); });
      foot.appendChild(ok);
      box.appendChild(foot);
      s.appendChild(box);
      document.getElementById('ui').appendChild(s);
      UT.Menu.back = () => ok.click();
      UT.Menu.nav = null;
      requestAnimationFrame(() => { if (ok.isConnected && UT.App.inputMode !== 'mouse' && UT.App.inputMode !== 'touch') UT.App.setFocusEl(ok); });
    },

    // codes secrets (seulement dans les menus)
    secret() {
      this.seq = []; this.typed = '';
      if (UT.App.match || document.querySelector('.toyran-defi')) return;
      if (this.unlocked()) { UT.Menu.toast('Toyran fait déjà partie des Toys… <b>pour l\'instant.</b>'); return; }
      this.challenge(null, null);
    },
    onKey(code) {
      if (UT.App.match) return;
      if (!code.startsWith('Arrow')) { this.seq = []; return; }
      this.seq.push(code);
      if (this.seq.length > KONAMI.length) this.seq.shift();
      if (this.seq.length === KONAMI.length && this.seq.every((c, i) => c === KONAMI[i])) this.secret();
    },
    onType(e) {
      if (UT.App.match || e.repeat || !e.key || e.key.length !== 1) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      this.typed = (this.typed + e.key.toLowerCase()).slice(-WORD.length);
      if (this.typed === WORD) this.secret();
    }
  };
  window.addEventListener('keydown', e => T.onType(e));
})();
