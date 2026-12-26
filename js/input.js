// ============================================================
//  ULTIMATE TOY - Entrées : clavier, manettes, tactile
// ============================================================
UT.Input = (function () {
  const keys = {};
  const ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'special', 'dodge', 'guard', 'taunt', 'mouv'];

  // Codes physiques (e.code) : sur un clavier AZERTY, KeyW = Z, KeyA = Q.
  const KB1 = {
    left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'],
    jump: ['Space'], attack: ['KeyJ'], special: ['KeyK'], dodge: ['KeyL'],
    guard: ['KeyI', 'ShiftLeft'], taunt: ['KeyH'], mouv: ['KeyU']
  };
  const KB2 = {
    left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'],
    jump: ['Numpad0', 'Enter'], attack: ['Numpad1', 'Comma'], special: ['Numpad2', 'Period'],
    dodge: ['Numpad3', 'Slash'], guard: ['Numpad5', 'ShiftRight'], taunt: ['Numpad6', 'Quote'],
    mouv: ['Numpad4', 'Semicolon']
  };

  // Manette (boutons standard) : 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 Select, 9 Start, 12-15 croix
  const PAD = {
    left: [14], right: [15], up: [12], down: [13],
    jump: [0, 3], attack: [2], special: [1], dodge: [5, 7], guard: [4, 6], taunt: [8], mouv: [11]
  };
  const DEFAULTS = { kb1: KB1, kb2: KB2, pad: PAD };
  // Touches réservées : Échap / P = pause au clavier, Start = pause à la manette
  const RESERVED_KEYS = ['Escape', 'KeyP'], RESERVED_PAD = [9];
  // noms des boutons selon la marque de la manette (même position physique, nom différent)
  const DPAD = ['Croix ↑', 'Croix ↓', 'Croix ←', 'Croix →'];
  const PAD_NAMES = {
    xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3', ...DPAD, 'Xbox'],
    ps: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3', ...DPAD, 'PS'],
    switch: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', 'L3', 'R3', ...DPAD, 'Home']
  };
  const padLabel = i => (PAD_NAMES[padKind()] || PAD_NAMES.xbox)[i] || ('Bouton ' + i);

  // touches choisies par le joueur (sauvegardées), sinon celles par défaut
  const maps = { kb1: null, kb2: null, pad: null };
  const copyMap = m => { const o = {}; for (const a of ACTIONS) o[a] = (m[a] || []).slice(); return o; };
  function loadBinds() {
    const saved = (UT.Save && UT.Save.data && UT.Save.data.settings.binds) || {};
    for (const k in DEFAULTS) {
      const m = copyMap(DEFAULTS[k]);
      if (saved[k]) for (const a of ACTIONS) if (Array.isArray(saved[k][a])) m[a] = saved[k][a].slice(0, 2);
      // action ajoutée depuis la sauvegarde : sa touche de base, sauf si le joueur l'utilise déjà ailleurs
      if (saved[k] && !Array.isArray(saved[k].mouv)) m.mouv = m.mouv.filter(v => !ACTIONS.some(a => a !== 'mouv' && m[a].includes(v)));
      maps[k] = m;
    }
  }
  function saveBinds() {
    const st = UT.Save.data.settings;
    st.binds = { kb1: copyMap(maps.kb1), kb2: copyMap(maps.kb2), pad: copyMap(maps.pad) };
    UT.Save.save();
  }
  function getMap(k) { if (!maps[k]) loadBinds(); return maps[k]; }
  // place une touche sur une action (emplacement 0 ou 1) ; l'enlève des autres actions pour éviter les doublons
  function setBind(k, action, slot, value) {
    const m = getMap(k);
    if (value !== null) for (const a of ACTIONS) m[a] = m[a].filter(v => v !== value);
    const cur = m[action].slice();
    if (value === null) cur.splice(slot, 1);
    else if (slot < cur.length) cur[slot] = value;
    else cur.push(value);
    m[action] = cur.slice(0, 2);
    saveBinds();
  }
  function resetBinds(k) { maps[k] = copyMap(DEFAULTS[k]); saveBinds(); }

  // capture de la prochaine touche / du prochain bouton (écran de réglage des touches)
  let keyCapture = null, padCapture = null, lastCapture = 0;
  function captureKey(fn, alive) { keyCapture = fn; keyCapture.alive = alive; }
  function capturePad(fn, cancel, alive) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const before = [];
    for (const p of pads) if (p) before[p.index] = p.buttons.map(b => b.pressed || b.value > 0.5);
    padCapture = { fn, cancel, before, alive };
    const tick = () => {
      if (!padCapture) return;
      if (padCapture.alive && !padCapture.alive()) { padCapture = null; return; }
      const ps = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const p of ps) {
        if (!p) continue;
        const was = padCapture.before[p.index] || [];
        for (let i = 0; i < p.buttons.length; i++) {
          const on = p.buttons[i].pressed || p.buttons[i].value > 0.5;
          if (on && !was[i]) { const f = padCapture.fn; padCapture = null; lastCapture = performance.now(); f(i); return; }
          was[i] = on;
        }
        padCapture.before[p.index] = was;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  function stopCapture() {
    keyCapture = null;
    if (padCapture) { const c = padCapture.cancel; padCapture = null; c && c(); }
  }

  let layoutMap = null;
  if (navigator.keyboard && navigator.keyboard.getLayoutMap) {
    navigator.keyboard.getLayoutMap().then(m => { layoutMap = m; }).catch(() => { });
  }
  const isFr = (navigator.language || '').toLowerCase().startsWith('fr');
  const AZERTY = { KeyA: 'Q', KeyW: 'Z', KeyQ: 'A', KeyZ: 'W', KeyM: ',', Semicolon: 'M' };

  function keyLabel(code) {
    const special = { Space: 'Espace', ShiftLeft: 'Maj', ShiftRight: 'Maj D', Enter: 'Entrée', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Escape: 'Échap', ControlLeft: 'Ctrl', ControlRight: 'Ctrl D', AltLeft: 'Alt', AltRight: 'Alt Gr', Tab: 'Tab', Backspace: 'Retour', CapsLock: 'Verr Maj', Backquote: '²' };
    if (code.startsWith('Digit')) return code.slice(5);
    if (special[code]) return special[code];
    if (code.startsWith('Numpad')) return 'Pavé ' + code.slice(6);
    if (layoutMap && layoutMap.get(code)) return layoutMap.get(code).toUpperCase();
    if (isFr && AZERTY[code]) return AZERTY[code];
    if (code.startsWith('Key')) return code.slice(3);
    return code;
  }

  const listeners = [];
  window.addEventListener('keydown', e => {
    if (keyCapture && keyCapture.alive && !keyCapture.alive()) keyCapture = null;
    if (keyCapture) { e.preventDefault(); e.stopPropagation(); const f = keyCapture; keyCapture = null; f(e.code); return; }
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
    keys[e.code] = true;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
    listeners.forEach(fn => fn(e.code, e));
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  function readMap(map, out) {
    for (const a of ACTIONS) {
      if (map[a] && map[a].some(c => keys[c])) out[a] = true;
    }
  }

  // ---------------- Manettes ----------------
  // Réglages manette (Paramètres > Touches > Manette), avec leurs valeurs de base
  const PAD_SET = { padDead: 0.25, padRumble: true, padRStick: true };
  const padSet = k => { const s = UT.Save && UT.Save.data && UT.Save.data.settings; return s && s[k] !== undefined ? s[k] : PAD_SET[k]; };

  // Les manettes sont numérotées dans l'ordre où elles se sont connectées :
  // la 1re manette branchée est toujours « Manette 1 » (joueur 1), même si le navigateur lui donne l'index 2.
  const order = [];
  const rawPads = () => { try { return navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch (e) { return []; } };
  function syncPads() {
    const live = rawPads().filter(p => p && p.connected !== false);
    for (let i = order.length - 1; i >= 0; i--) if (!live.some(p => p.index === order[i])) order.splice(i, 1);
    for (const p of live) if (!order.includes(p.index)) order.push(p.index);
    return live;
  }
  function padAt(slot) {
    const live = syncPads();
    const idx = order[slot];
    return idx === undefined ? null : live.find(p => p.index === idx) || null;
  }
  function padCount() { syncPads(); return order.length; }
  // type de manette d'après son nom (Xbox / PlayStation / Switch), pour nommer les boutons
  function kindOf(p) {
    const id = ((p && p.id) || '').toLowerCase();
    if (/xbox|xinput|045e/.test(id)) return 'xbox'; // « Xbox Wireless Controller » : à tester avant PlayStation
    if (/054c|playstation|dualshock|dualsense|wireless controller/.test(id)) return 'ps';
    if (/057e|nintendo|switch|joy-con|pro controller/.test(id)) return 'switch';
    return 'xbox';
  }
  function padKind(slot) { return kindOf(padAt(slot || 0)); }
  function padName(p) {
    if (!p) return '';
    const k = kindOf(p), id = p.id || '';
    if (k === 'ps') return /dualsense|0ce6/i.test(id) ? 'Manette PS5' : 'Manette PlayStation';
    if (k === 'switch') return 'Manette Switch';
    if (/xbox|xinput|045e/i.test(id)) return 'Manette Xbox';
    const n = id.replace(/\(.*?\)/g, '').replace(/[0-9a-f]{4}-[0-9a-f]{4}-/i, '').trim();
    return n ? n.slice(0, 32) : 'Manette';
  }
  function padList() { return order.map((idx, slot) => { const p = padAt(slot); return p ? { slot, name: padName(p), kind: kindOf(p), standard: p.mapping === 'standard', rumble: !!(p.vibrationActuator) } : null; }).filter(Boolean); }

  // branchement / débranchement : petit message + vibration de bienvenue
  const padListeners = [];
  window.addEventListener('gamepadconnected', e => {
    if (!order.includes(e.gamepad.index)) order.push(e.gamepad.index); // celle qui arrive prend la place suivante
    syncPads();
    const slot = order.indexOf(e.gamepad.index);
    rumbleSlot(slot, 0.5, 0.5, 160, true);
    padListeners.forEach(fn => fn('on', slot, padName(e.gamepad)));
  });
  window.addEventListener('gamepaddisconnected', e => {
    const slot = order.indexOf(e.gamepad.index);
    syncPads();
    padListeners.forEach(fn => fn('off', slot, padName(e.gamepad)));
  });

  // stick avec zone morte « radiale » (le petit jeu du stick au repos ne fait pas bouger le Toy)
  function stick(x, y) {
    const dead = padSet('padDead'), len = Math.hypot(x, y);
    if (len < dead) return [0, 0];
    const k = Math.min(1, (len - dead) / (1 - dead)) / len;
    return [x * k, y * k];
  }
  const btn = (p, i) => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5));
  const rs = [{}, {}, {}, {}]; // état du stick droit, par manette

  function readPad(slot, out) {
    const p = padAt(slot);
    if (!p) return false;
    // stick gauche (et croix, via les touches choisies) : déplacement
    const [ax, ay] = stick(p.axes[0] || 0, p.axes[1] || 0);
    if (ax < -0.3) out.left = true;
    if (ax > 0.3) out.right = true;
    if (ay < -0.5) out.up = true;
    if (ay > 0.55) out.down = true;
    const m = getMap('pad');
    for (const a of ACTIONS) if (m[a].some(i => btn(p, i))) out[a] = true;
    // stick droit : attaque dans la direction poussée (un coup par poussée, comme un « C-stick »)
    if (padSet('padRStick') && p.axes.length >= 4) {
      const r = rs[slot] || (rs[slot] = {});
      const [rx, ry] = stick(p.axes[2] || 0, p.axes[3] || 0);
      const far = Math.hypot(rx, ry) > 0.55;
      if (far && !r.armed) { r.armed = true; r.t = 5; r.dir = Math.abs(rx) > Math.abs(ry) ? (rx < 0 ? 'left' : 'right') : (ry < 0 ? 'up' : 'down'); }
      if (!far && Math.hypot(rx, ry) < 0.3) r.armed = false;
      if (r.t > 0) { r.t--; out.attack = true; out[r.dir] = true; }
    }
    out.pause = btn(p, 9);
    return true;
  }

  // vibration de la manette (si elle sait vibrer et si le réglage est activé)
  function rumbleSlot(slot, strong, weak, ms, force) {
    if (slot < 0 || (!force && !padSet('padRumble'))) return;
    const p = padAt(slot), va = p && p.vibrationActuator;
    if (!va || !va.playEffect) return;
    try { va.playEffect(va.type === 'vibration' ? 'vibration' : 'dual-rumble', { duration: ms, strongMagnitude: Math.min(1, strong), weakMagnitude: Math.min(1, weak) }).catch(() => { }); } catch (e) { }
  }
  // vibre la manette d'un contrôleur de combat (joueur 1 = manette 1, « pad2 » = manette 3…)
  function rumble(ctrl, strong, weak, ms) {
    if (!ctrl || !ctrl.type) return;
    const slot = ctrl.type === 'p1' ? 0 : ctrl.type.startsWith('pad') ? +ctrl.type.slice(3) : -1;
    rumbleSlot(slot, strong, weak, ms);
  }

  // ---------- les manettes pilotent aussi les menus ----------
  // stick gauche / croix = flèches, A = valider, B = retour, Start = valider (hors combat)
  const menuHeld = {};
  function pollMenu(inGame) {
    const now = {};
    for (let s = 0; s < order.length; s++) {
      const p = padAt(s);
      if (!p) continue;
      if (inGame && !s && UT.App.inputMode !== 'pad' && p.buttons.some((b, i) => btn(p, i))) UT.App.setInputMode('pad'); // en combat aussi : les consignes montrent les boutons de la manette
      const [ax, ay] = stick(p.axes[0] || 0, p.axes[1] || 0);
      if (btn(p, 12) || ay < -0.55) now.ArrowUp = 1;
      if (btn(p, 13) || ay > 0.55) now.ArrowDown = 1;
      if (btn(p, 14) || ax < -0.55) now.ArrowLeft = 1;
      if (btn(p, 15) || ax > 0.55) now.ArrowRight = 1;
      if (btn(p, 0)) now.Enter = 1;
      if (btn(p, 1)) now.Escape = 1;
      if (btn(p, 9)) now.Start = 1;
      if (btn(p, 4)) now.TabL = 1;
      if (btn(p, 5)) now.TabR = 1;
    }
    for (const c of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape', 'Start', 'TabL', 'TabR']) {
      if (!now[c]) { menuHeld[c] = 0; continue; }
      const t = ++menuHeld[c];
      // 1er appui, puis répétition des flèches si on garde le stick poussé
      const fire = t === 1 || (c.startsWith('Arrow') && t > 22 && (t - 22) % 6 === 0);
      if (!fire || inGame) continue;
      if (c === 'Start') { if (!UT.App || !UT.App.match) emitPad('Start'); continue; } // menus : Start = bouton principal (« Combattre ! ») ; en combat = pause (géré à part)
      emitPad(c);
    }
  }
  function emitPad(code) {
    if (keyCapture || padCapture || performance.now() - lastCapture < 300) return; // le bouton qu'on vient d'assigner ne valide pas le menu
    UT.Audio && UT.Audio.parManette();
    listeners.forEach(fn => fn(code, { pad: true }));
  }

  // ---------------- Tactile ----------------
  const touch = { held: {}, active: false, stick: null };
  function setupTouch() {
    const root = document.getElementById('touch');
    if (!root) return;
    const stickZone = root.querySelector('.stick-zone');
    const base = root.querySelector('.stick-base');
    const knob = root.querySelector('.stick-knob');
    let R = 60, SZ = 1; // rayon de course du stick (suit la taille choisie dans les paramètres)
    applyTouchLayout(root);
    // images des boutons chargées d'avance (sinon elles arrivent au 1er combat, quand les commandes s'affichent)
    if (isTouchDevice()) for (const n of ['attaque', 'special', 'saut', 'garde', 'esquive', 'provoc', 'mouv']) new Image().src = 'assets/ui/combat/bx-' + n + '.svg';

    function stickMove(t) {
      const s = touch.stick;
      const p = UT.Screen.pt(t.clientX, t.clientY);
      let dx = p.x - s.x, dy = p.y - s.y;
      const len = Math.hypot(dx, dy);
      if (len > R) { dx = dx / len * R; dy = dy / len * R; }
      knob.style.transform = `translate(${dx / SZ}px, ${dy / SZ}px)`; // la base est agrandie / réduite : on compense
      const nx = dx / R, ny = dy / R;
      touch.held.left = nx < -0.38;
      touch.held.right = nx > 0.38;
      touch.held.up = ny < -0.55;
      touch.held.down = ny > 0.55;
    }
    stickZone.addEventListener('touchstart', e => {
      e.preventDefault();
      UT.Audio.resume();
      const t = e.changedTouches[0];
      const p = UT.Screen.pt(t.clientX, t.clientY);
      SZ = touchSize(); R = 60 * SZ;
      touch.stick = { id: t.identifier, x: p.x, y: p.y };
      base.style.left = p.x + 'px';
      base.style.top = p.y + 'px';
      base.classList.add('on');
      stickMove(t);
    }, { passive: false });
    stickZone.addEventListener('touchmove', e => {
      e.preventDefault();
      for (const t of e.changedTouches) if (touch.stick && t.identifier === touch.stick.id) stickMove(t);
    }, { passive: false });
    const endStick = e => {
      for (const t of e.changedTouches) if (touch.stick && t.identifier === touch.stick.id) {
        touch.stick = null;
        base.classList.remove('on');
        base.style.left = base.style.top = ''; // retour à sa place en bas à gauche
        knob.style.transform = '';
        touch.held.left = touch.held.right = touch.held.up = touch.held.down = false;
      }
    };
    stickZone.addEventListener('touchend', endStick);
    stickZone.addEventListener('touchcancel', endStick);

    // Boutons d'action : chaque doigt appuie sur le bouton le plus proche (zone plus large que le dessin),
    // et on peut glisser le pouce d'un bouton à l'autre sans le lever (ATT -> SAUT…)
    const btns = [...root.querySelectorAll('.tbtns [data-act]')];
    const zone = document.createElement('div'); zone.className = 'btn-zone';
    root.insertBefore(zone, root.querySelector('.tbtns'));
    const fingers = new Map(); // id du doigt -> bouton
    const refresh = () => {
      for (const b of btns) b.classList.toggle('on', [...fingers.values()].includes(b));
      for (const b of btns) touch.held[b.dataset.act] = b.classList.contains('on');
    };
    function nearest(x, y) {
      let best = null, bd = Infinity;
      for (const b of btns) {
        const r = b.getBoundingClientRect();
        const d = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2) / (r.width / 2);
        if (d < bd) { bd = d; best = b; }
      }
      return bd < 1.45 ? best : null; // jusqu'à ~45 % au-delà du bord du bouton
    }
    const buzz = () => { if (navigator.vibrate && UT.Save.data.settings.vibrate !== false && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(8); } catch (e) { } };
    const onTouch = e => {
      if (e.target.closest('.stick-zone, .tb-pause')) return;
      e.preventDefault();
      UT.Audio.resume();
      let pressed = false;
      for (const t of e.changedTouches) {
        if (e.type === 'touchend' || e.type === 'touchcancel') { fingers.delete(t.identifier); continue; }
        const b = nearest(t.clientX, t.clientY);
        const old = fingers.get(t.identifier);
        if (b === old) continue;
        if (b) { fingers.set(t.identifier, b); if (![...fingers.entries()].some(([id, x]) => x === b && id !== t.identifier)) pressed = true; }
        else if (e.type === 'touchstart') continue;
        else fingers.delete(t.identifier);
      }
      if (pressed) buzz();
      refresh();
    };
    for (const ev of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) root.addEventListener(ev, onTouch, { passive: false });
    // pause : bouton seul
    const pz = root.querySelector('.tb-pause');
    if (pz) pz.addEventListener('touchstart', e => { e.preventDefault(); UT.App && UT.App.togglePause(); }, { passive: false });
    // souris aussi (pour tester sur PC)
    root.querySelectorAll('[data-act]').forEach(btn => {
      const act = btn.dataset.act;
      btn.addEventListener('mousedown', () => { if (act === 'pause') { UT.App && UT.App.togglePause(); return; } touch.held[act] = true; btn.classList.add('on'); });
      const up = () => { if (act !== 'pause') { touch.held[act] = false; btn.classList.remove('on'); } };
      btn.addEventListener('mouseup', up);
      btn.addEventListener('mouseleave', up);
    });
    // quand le jeu cache les commandes (fin de combat, pause…), on relâche tout
    touch.release = () => { fingers.clear(); refresh(); };
  }

  // Taille et placement des commandes tactiles (Paramètres > Boutons tactiles)
  // settings.touchSize : 0.7 à 1.3 ; settings.touchLayout : null (placement de base) ou
  // { attack: [x, y], …, stick: [x, y] } = centre de chaque élément en % de la largeur / hauteur de l'écran
  const touchSize = () => Math.min(1.3, Math.max(0.7, +(UT.Save.data.settings.touchSize || 1)));
  // opacité du joystick au repos (settings.stickAlpha, 0.15 à 0.65) : bas par défaut pour bien voir l'arène
  const stickAlpha = () => { const a = UT.Save.data.settings.stickAlpha; return a === undefined ? 0.35 : Math.min(0.65, Math.max(0.15, +a)); };
  // bouton ajouté après coup : sa place dans un placement libre déjà enregistré
  const MOUV_POS = [66, 40];
  function applyTouchLayout(root, layout, size, alpha) {
    if (!root) return;
    const st = UT.Save.data.settings;
    const L = layout !== undefined ? layout : st.touchLayout, s = size || touchSize();
    root.style.setProperty('--tsize', s);
    root.style.setProperty('--stick-a', alpha !== undefined ? alpha : stickAlpha());
    root.classList.toggle('custom', !!L);
    for (const b of root.querySelectorAll('.tbtns [data-act]')) {
      const p = L && (L[b.dataset.act] || (b.dataset.act === 'mouv' && MOUV_POS));
      b.style.left = p ? `calc(var(--vw) * ${p[0]})` : '';
      b.style.top = p ? `calc(var(--vh) * ${p[1]})` : '';
    }
    const k = L && L.stick;
    root.style.setProperty('--stick-x', k ? `calc(var(--vw) * ${k[0]})` : '');
    root.style.setProperty('--stick-y', k ? `calc(var(--vh) * ${k[1]})` : '');
    if (!k) { root.style.removeProperty('--stick-x'); root.style.removeProperty('--stick-y'); }
  }

  function isTouchDevice() {
    return ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  }

  // ---------------- Contrôleurs ----------------
  // type : 'p1' (clavier 1 + tactile + manette 1), 'kb2', 'pad0'..'pad3'
  class Controller {
    constructor(type) { this.type = type; this.tapJump = UT.Save.data.settings.tapJump; }
    get() {
      const out = {};
      const t = this.type;
      if (t === 'p1') {
        readMap(getMap('kb1'), out);
        readPad(0, out);
        for (const a of ACTIONS) if (touch.held[a]) out[a] = true;
      } else if (t === 'kb1') {
        readMap(getMap('kb1'), out);
      } else if (t === 'kb2') {
        readMap(getMap('kb2'), out);
      } else if (t.startsWith('pad')) {
        readPad(+t.slice(3), out);
      }
      return out;
    }
    // Le "saut avec haut" est désactivé pour le joystick tactile (il y a un bouton Saut)
    usesTapJump() {
      if (!this.tapJump) return false;
      if (this.type === 'p1' && touch.stick) return false;
      return true;
    }
  }

  function anyPausePressed() {
    for (const p of rawPads()) if (p && btn(p, 9)) return true;
    return false;
  }

  return {
    keys, KB1, KB2, PAD, ACTIONS, Controller, keyLabel, padLabel, setupTouch, isTouchDevice, padCount, anyPausePressed,
    padAt, padList, padName, padKind, padSet, PAD_SET, stick, rumble, rumbleSlot, pollMenu, onPad(fn) { padListeners.push(fn); },
    getMap, setBind, resetBinds, loadBinds, captureKey, capturePad, stopCapture, RESERVED_KEYS, RESERVED_PAD,
    onKey(fn) { listeners.push(fn); },
    MOUV_POS, touch, touchSize, stickAlpha, applyTouchLayout
  };
})();
