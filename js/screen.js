// ============================================================
//  ULTIMATE TOY - Écran : paysage forcé sur téléphone / tablette
//  1) on tente le vrai verrouillage (plein écran + orientation paysage, Android)
//  2) sinon, si le téléphone / la tablette est tenu en portrait, tout le jeu est tourné de 90°
// ============================================================
(function () {
  const UT = window.UT = window.UT || {};
  const root = document.documentElement;
  // téléphone OU tablette (iPad, Android, Kindle…), même avec un clavier / trackpad / stylet branché.
  // Les PC à écran tactile (Windows) restent des PC.
  const ua = navigator.userAgent || '';
  const iPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1; // iPad qui se présente comme un Mac
  const touchUA = iPadOS || /Android|iPhone|iPad|iPod|Mobile|Tablet|Silk|Kindle|PlayBook|Opera Mini|IEMobile/i.test(ua);
  const mobile = () => matchMedia('(hover: none) and (pointer: coarse)').matches || (touchUA && navigator.maxTouchPoints > 0);

  const Scr = { rot: false, w: innerWidth, h: innerHeight, mobile: mobile() };
  function update() {
    const pw = innerWidth, ph = innerHeight;
    Scr.mobile = mobile();
    root.classList.toggle('mob', Scr.mobile);
    const rot = Scr.mobile && ph > pw;
    Scr.rot = rot;
    Scr.w = rot ? ph : pw;
    Scr.h = rot ? pw : ph;
    root.classList.toggle('rot', rot);
    root.classList.toggle('compact', Scr.w <= 760 || Scr.h <= 500);
    // pas de mise en page verticale : le jeu est toujours disposé à l'horizontale
    const s = root.style;
    s.setProperty('--pw', pw + 'px');
    s.setProperty('--ph', ph + 'px');
    s.setProperty('--vw', Scr.w / 100 + 'px');
    s.setProperty('--vh', Scr.h / 100 + 'px');
  }
  // coordonnées d'un doigt / clic -> repère du jeu (tient compte de la rotation)
  Scr.pt = (x, y) => Scr.rot ? { x: y, y: innerWidth - x } : { x, y };
  Scr.update = update;

  // vrai verrouillage en paysage : demande le plein écran au premier appui
  let tried = false;
  Scr.lock = function () {
    if (!mobile()) return;
    const d = document.documentElement, req = d.requestFullscreen || d.webkitRequestFullscreen;
    const lock = () => { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').then(update).catch(() => { }); };
    if (!document.fullscreenElement && !document.webkitFullscreenElement && req) {
      try { const p = req.call(d, { navigationUI: 'hide' }); if (p && p.then) p.then(lock).catch(() => { }); else lock(); } catch (e) { }
    } else lock();
  };
  const first = () => { if (tried) return; tried = true; Scr.lock(); };
  addEventListener('pointerup', first);
  addEventListener('touchend', first);

  addEventListener('resize', update);
  addEventListener('orientationchange', () => setTimeout(update, 60));
  if (screen.orientation) screen.orientation.addEventListener('change', () => setTimeout(update, 60));
  update();
  UT.Screen = Scr;
})();
