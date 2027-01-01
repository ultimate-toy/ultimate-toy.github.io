// ============================================================
//  ULTIMATE TOY - Bruitages (assets/sons), musiques (assets/musique), sons synthétisés en secours
// ============================================================
UT.Audio = (function () {
  let ctx = null, master, sfxG, sfxD, musG, musD, voixG, noiseBuf;
  let musicTrack = null, synth = null, nextNoteTime = 0, step = 0, schedTimer = null;

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = tel() ? new AC({ latencyHint: 'balanced' }) : new AC(); // téléphone : un peu plus d'avance, sinon le son saute quand le jeu est chargé
    let sortie = ctx.destination;
    if (tel() && ctx.createDynamicsCompressor) { // téléphone : la voix et les coups ensemble ne doivent jamais dépasser le maximum (sinon le son craque ou se coupe)
      sortie = ctx.createDynamicsCompressor(); sortie.threshold.value = -4; sortie.knee.value = 0; sortie.ratio.value = 20; sortie.attack.value = 0.002; sortie.release.value = 0.12; sortie.connect(ctx.destination);
    }
    master = ctx.createGain();
    sfxG = ctx.createGain();
    musG = ctx.createGain();
    voixG = ctx.createGain();
    musD = ctx.createGain(); sfxD = ctx.createGain(); // la musique et les bruitages baissent ici pendant une voix
    sfxG.connect(sfxD); sfxD.connect(master); voixG.connect(sortie); musG.connect(musD); musD.connect(master); master.connect(sortie);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyVolumes(); chargeBruits(); chargeVoix(); cuisine(); if (aCharger) { enregistre(aCharger); aCharger = null; } choisitSortie();
  }

  // Une manette PS4 / PS5 branchée devient la sortie audio de Windows : le jeu paraît muet.
  // Si c'est le cas, le son part vers les haut-parleurs (possible dans l'appli PC ; un site n'a pas le droit de lire le nom des sorties).
  const MANETTE = /dualsense|dualshock|wireless controller/i;
  let sortieId = '', dansManette = false;
  async function choisitSortie() {
    const M = navigator.mediaDevices;
    if (!ctx || !ctx.setSinkId || !M || !M.enumerateDevices) return;
    try {
      const L = (await M.enumerateDevices()).filter(d => d.kind === 'audiooutput'), vrai = L.filter(d => d.deviceId !== 'default' && d.deviceId !== 'communications');
      const def = L.find(d => d.deviceId === 'default');
      dansManette = !!def && MANETTE.test(def.label);
      const autre = dansManette && !UT.Save.data.settings.sonManette && vrai.find(d => d.label && !MANETTE.test(d.label));
      const id = autre ? autre.deviceId : '';
      if (id !== sortieId) { await ctx.setSinkId(id); sortieId = id; }
    } catch (e) { console.warn('sortie du son', e); }
  }
  if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) navigator.mediaDevices.addEventListener('devicechange', choisitSortie);
  // Un navigateur garde le son coupé tant qu'on n'a ni cliqué ni touché le clavier : la manette ne compte pas, on le dit au joueur.
  let prevenu = false;
  function parManette() {
    resume();
    if (prevenu || !ctx) return;
    prevenu = true;
    setTimeout(() => { if (ctx.state === 'suspended' && !document.hidden) UT.Menu.toast('🔇 Pour avoir le son, <b>clique une fois</b> dans le jeu ou appuie sur une touche du clavier'); }, 900);
  }

  const tel = () => !!(UT.Screen && UT.Screen.mobile); // un PC à écran tactile reste un PC
  function applyVolumes() {
    if (!ctx) return;
    const s = UT.Save.data.settings;
    master.gain.value = s.master;
    sfxG.gain.value = s.sfx;
    voixG.gain.value = (tel() ? 0.92 : 0.45) * Math.min(1, s.master / 0.8) * Math.min(1, s.sfx / 0.9); // à fond sur téléphone (vite trop faible), deux fois moins sur PC
    musG.gain.value = s.music * 0.9;
  }

  function resume() {
    const first = !ctx;
    init();
    if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => { }); // « interrupted » sur iPhone : appel, Siri, écran verrouillé
    if (first && ctx && musicTrack) { const m = musicTrack; musicTrack = null; music(m); }
  }

  function tone(freq, dur, type, vol, slideTo, dest, when) {
    if (!ctx) return;
    const t = when || ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || sfxG);
    o.start(t); o.stop(t + dur + 0.02);
  }

  function noise(dur, vol, freq, dest, when, type) {
    if (!ctx) return;
    const t = when || ctx.currentTime;
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type || 'lowpass';
    f.frequency.value = freq || 2000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || sfxG);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }

  const sfx = {
    hit(p) { // p entre 0 et 1 : puissance
      noise(0.07 + p * 0.12, 0.35 + p * 0.4, 900 + p * 2500);
      tone(220 - p * 90, 0.1 + p * 0.12, 'square', 0.12 + p * 0.1, 50);
    },
    whiff() { noise(0.08, 0.12, 3000, null, null, 'bandpass'); },
    jump() { tone(300, 0.12, 'triangle', 0.15, 600); },
    airjump() { tone(450, 0.14, 'triangle', 0.13, 900); },
    land() { noise(0.06, 0.15, 600); },
    splash() { noise(0.5, 0.4, 1400); noise(0.35, 0.25, 3500, null, null, 'bandpass'); tone(380, 0.25, 'sine', 0.12, 120); },
    dash() { noise(0.14, 0.2, 1800, null, null, 'bandpass'); },
    guard() { tone(900, 0.08, 'sine', 0.15, 700); noise(0.05, 0.1, 4000); },
    parry() { tone(1200, 0.25, 'sine', 0.25, 2400); tone(600, 0.2, 'triangle', 0.15, 1200); },
    proj() { tone(500, 0.25, 'sawtooth', 0.08, 120); noise(0.2, 0.1, 1500); },
    mouv() { tone(196, 0.55, 'sawtooth', 0.12, 784); tone(98, 0.6, 'square', 0.1, 392); noise(0.45, 0.2, 2600, null, null, 'bandpass'); },
    beam() { noise(1.1, 0.5, 1500); tone(95, 1.1, 'sawtooth', 0.22, 48); tone(740, 0.9, 'square', 0.05, 260); },
    roar() { tone(120, 0.7, 'sawtooth', 0.26, 62); tone(181, 0.6, 'square', 0.08, 80); noise(0.6, 0.35, 700); },
    gallop() { noise(0.09, 0.3, 320); tone(75, 0.1, 'sine', 0.25, 45); },
    whip() { noise(0.12, 0.6, 2600, null, null, 'highpass'); tone(1900, 0.12, 'sawtooth', 0.14, 160); noise(0.35, 0.3, 900); },
    cheer() { noise(1, 0.3, 1100, null, null, 'bandpass'); const t = ctx ? ctx.currentTime : 0; [392, 392, 523, 659].forEach((f, i) => tone(f, 0.15, 'square', 0.07, null, null, t + i * 0.15)); },
    rail() { tone(92, 0.07, 'square', 0.1, 50); noise(0.05, 0.12, 900); }, // roues sur les rails
    crisse() { tone(2100, 0.55, 'sawtooth', 0.05, 1500); tone(2700, 0.5, 'sawtooth', 0.035, 1900); noise(0.5, 0.07, 5200); }, // frein d'urgence
    drum(low) { tone(low ? 120 : 210, 0.14, 'sine', 0.32, low ? 55 : 130); noise(0.04, 0.12, 1800); },
    klaxon() { const t = ctx ? ctx.currentTime : 0; for (const q of [0, 0.17]) for (const f of [415, 523]) tone(f, q ? 0.32 : 0.11, 'square', 0.11, f, null, t + q); },
    laugh() { const t = ctx ? ctx.currentTime : 0; for (let i = 0; i < 6; i++) tone(430 - i * 28, 0.09, 'triangle', 0.3, 300 - i * 20, null, t + i * 0.12); },
    glou() { tone(210, 0.1, 'sine', 0.3, 420); tone(160, 0.08, 'sine', 0.2, 300, null, ctx ? ctx.currentTime + 0.09 : 0); }, // il boit
    fart() { const t = ctx ? ctx.currentTime : 0; for (let i = 0; i < 9; i++) tone(96 + Math.sin(i * 1.9) * 22 - i * 3, 0.13, 'sawtooth', 0.3, 58 + (i % 3) * 9, null, t + i * 0.085); noise(0.85, 0.22, 420); },
    whistle() { tone(1500, 0.16, 'sine', 0.16, 2300); tone(2300, 0.3, 'sine', 0.16, 1500, null, ctx ? ctx.currentTime + 0.18 : 0); },
    bark(big) { const t = ctx ? ctx.currentTime : 0, f = big ? 190 : 520, n = big ? 2 : 4; for (let i = 0; i < n; i++) tone(f * (1 + (i % 2) * 0.2), big ? 0.22 : 0.09, 'sawtooth', big ? 0.2 : 0.09, f * 0.45, null, t + i * (big ? 0.2 : 0.11)); },
    special() { tone(160, 0.3, 'sawtooth', 0.1, 420); },
    ko() {
      noise(0.9, 0.6, 1200);
      tone(140, 0.8, 'sawtooth', 0.3, 30);
      tone(70, 0.9, 'sine', 0.4, 25);
    },
    select() { tone(660, 0.06, 'square', 0.08); tone(990, 0.08, 'square', 0.06, null, null, ctx ? ctx.currentTime + 0.05 : 0); },
    back() { tone(440, 0.08, 'square', 0.07, 300); },
    coeur(p) { const t = ctx ? ctx.currentTime : 0, v = 0.3 + 0.35 * p; for (const [d, k] of [[0, 1], [0.15 - 0.04 * p, 0.7]]) { tone(78, 0.16, 'sine', v * k, 40, null, t + d); tone(150, 0.07, 'triangle', v * k * 0.35, 70, null, t + d); } }, // un battement de cœur
    cloche() { const t = ctx ? ctx.currentTime : 0; for (let i = 0; i < 5; i++) { tone([2093, 2637, 2349, 3136, 2637][i], 0.7, 'sine', 0.1, null, null, t + i * 0.07); tone([2093, 2637, 2349, 3136, 2637][i] * 2.76, 0.25, 'sine', 0.03, null, null, t + i * 0.07); } },
    alerte() { const t = ctx ? ctx.currentTime : 0; for (const f of [311, 330, 466, 494]) tone(f, 0.55, 'sawtooth', 0.05, f * 1.06, null, t); noise(0.3, 0.12, 3200, null, t, 'bandpass'); }, // la lanterne l'a vu
    souffle() { noise(0.45, 0.16, 900, null, null, 'bandpass'); }, // il retient son souffle
    hover() { tone(1200, 0.03, 'sine', 0.04); },
    coin() { tone(988, 0.08, 'square', 0.08); tone(1319, 0.2, 'square', 0.08, null, null, ctx ? ctx.currentTime + 0.08 : 0); },
    count() { tone(523, 0.15, 'square', 0.12); },
    go() { tone(784, 0.4, 'square', 0.14); tone(1046, 0.4, 'square', 0.1); },
    victory() {
      if (!ctx) return;
      const t = ctx.currentTime;
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'square', 0.1, null, null, t + i * 0.12));
    }
  };

  // ---------------- Bruitages ----------------
  // Un seul fichier ; pour chaque son, ses variantes : [début, durée] en secondes.
  // Un bip au début du fichier (à 0,1 s) sert à recaler ces temps : les navigateurs ne coupent pas tous le MP3 au même endroit.
  const BRUITS = {
    coup1: [[0.3, 0.254], [0.6144, 0.289], [0.9638, 0.264], [1.2882, 0.19]],
    coup2: [[1.5377, 0.329], [1.927, 0.309], [2.2963, 0.374], [2.7304, 0.309]],
    coup3: [[3.0997, 0.374], [3.5339, 0.269], [3.8633, 0.394], [4.3174, 0.429]],
    vide: [[4.8064, 0.095], [4.9612, 0.105], [5.1259, 0.11], [5.2957, 0.11]], dash: [[5.4654, 0.22], [5.7449, 0.22]], saut: [[6.0244, 0.21]],
    saut2: [[6.294, 0.18]], sol: [[6.5336, 0.15], [6.7436, 0.15]], plouf: [[6.9536, 1.267], [8.2807, 0.843]],
    garde: [[9.1838, 0.175], [9.4184, 0.249], [9.7278, 0.215]], parade: [[10.0023, 0.888], [10.9503, 0.629]],
    tir: [[11.6389, 0.205], [11.9034, 0.205]], mouv: [[12.1679, 1.068]], rayon: [[13.2955, 1.098], [14.453, 1.2]],
    rugir: [[15.713, 0.898], [16.671, 0.938]], galop: [[17.6688, 0.16], [17.8888, 0.16], [18.1088, 0.16]], fouet: [[18.3288, 0.424]],
    bravo: [[18.813, 2.6]], rire: [[21.473, 2.33]], pet: [[23.8627, 0.654], [24.5762, 0.893], [25.5292, 0.95], [26.5392, 0.768]],
    ouaf: [[27.3674, 0.405]], ouafgros: [[27.832, 0.824]], special: [[28.7161, 0.599]], ko: [[29.3748, 0.778], [30.213, 1.3], [31.573, 1.3]],
    ok: [[32.933, 0.18]], retour: [[33.1726, 0.153]], survol: [[33.386, 0.03]], piece: [[33.4759, 0.3], [33.8359, 0.3]], gong: [[34.1959, 1.068]],
    v3: [[35.3235, 0.798]], v2: [[36.1817, 0.639]], v1: [[36.8802, 0.753]], fight: [[37.6935, 0.654]], gagne: [[38.407, 1.043]],
    perdu: [[39.5097, 1.142]]
  };
  let bruits = null, cale = 0;
  const derniers = {}, quand = {};
  function chargeBruits() {
    fetch('assets/sons/bruits.mp3').then(q => { if (!q.ok) throw new Error(q.status); return q.arrayBuffer(); })
      .then(b => new Promise((ok, ko) => ctx.decodeAudioData(b, ok, ko))).then(b => {
        const d = b.getChannelData(0), n = Math.floor(b.sampleRate * 0.25);
        let i = 0; while (i < n && Math.abs(d[i]) < 0.35) i++;
        if (i < n) { cale = i / b.sampleRate - 0.1; bruits = b; }
      }).catch(() => { }); // sans le fichier, les sons synthétisés restent
  }
  // vol : volume ; fixe : jamais modifié (voix, menus) ; dans : attente en secondes
  function bruit(nom, vol, fixe, dans, vite) {
    const V = BRUITS[nom], t = ctx.currentTime + (dans || 0);
    if (t - (quand[nom] || -1) < 0.025) return true; // le même son au même instant : une fois suffit
    quand[nom] = t;
    let k = Math.floor(Math.random() * V.length);
    if (V.length > 1 && k === derniers[nom]) k = (k + 1) % V.length;
    derniers[nom] = k;
    const s = ctx.createBufferSource(), g = ctx.createGain(), v = (fixe ? 1 : 0.94 + Math.random() * 0.12) * (vite || 1);
    s.buffer = bruits; s.playbackRate.value = v; g.gain.value = vol || 1;
    s.connect(g); g.connect(sfxG); s.start(t, Math.max(0, V[k][0] + cale), V[k][1] + 0.02);
    return true;
  }
  // nom du jeu -> bruitage (renvoie false : son synthétisé). Tambour, klaxon et sifflet restent synthétisés.
  const VRAIS = {
    hit: p => bruit(p > 0.54 ? 'coup3' : p > 0.25 ? 'coup2' : 'coup1', p <= 0.05 ? 0.45 : 0.8 + p * 0.3),
    whiff: () => bruit('vide'), dash: () => bruit('dash'), jump: () => bruit('saut'), airjump: () => bruit('saut2'), land: () => bruit('sol'),
    splash: () => bruit('plouf'), guard: () => bruit('garde'), parry: () => bruit('parade'), proj: () => bruit('tir'),
    mouv: () => bruit('mouv', 1, true), beam: () => bruit('rayon'), special: () => bruit('special'), ko: () => bruit('ko'),
    roar: () => bruit('rugir'), gallop: () => bruit('galop'), whip: () => bruit('fouet'), cheer: () => bruit('bravo', 1, true),
    laugh: () => bruit('rire'), fart: p => bruit('pet', p === undefined ? 1 : 0.55 + 0.65 * p, false, 0, p === undefined ? 1 : 1.5 - 0.7 * p), bark: p => bruit(p ? 'ouafgros' : 'ouaf'),
    select: () => bruit('ok', 1, true), back: () => bruit('retour', 1, true), hover: () => bruit('survol', 1, true), coin: () => bruit('piece'),
    // l'arbitre : count(3, 2, 1) et go(1) au début d'un combat ; sans nombre, pas de voix
    count: p => p >= 1 && p <= 3 && bruit('v' + p, 1, true),
    go: p => bruit('gong', p ? 0.6 : 1, true) && (!p || bruit('fight', 1, true)),
    victory: p => p === 1 && bruit('perdu', 1, true),
    voix: () => bruit('gagne', 1, true, 0.25)
  };

  // ---------------- Voix des Toy Mouv ----------------
  // un fichier par Toy : assets/sons/voix-<id>.mp3. Pour en ajouter une : le fichier, puis l'id dans cette liste.
  // Fichier changé : augmenter le ?v= plus bas, sinon les téléphones gardent l'ancien un moment.
  const VOIX = ['tkn', 'tkn2', 'tkn3', 'nasta', 'dadil', 'hac3ne', 'chanson'], voix = {}; // chanson : l'air que Dadil chante dans l'histoire
  const M4A = new Set(['tige', 'dadil', 'hac3ne', 'tkn', 'tkn2', 'tkn3']), derniereVoix = {};
  const VARIANTES = { tkn: ['tkn2', 'tkn3'] }; // plusieurs voix pour le même Toy Mouv : elles passent chacune leur tour (Nadir a trois phrases)
  function choisitVoix(id) {
    if (!VARIANTES[id]) return id;
    const V = [id].concat(VARIANTES[id]).filter(n => voix[n]), i = derniereVoix[id];
    return (derniereVoix[id] = V[i ? (V.indexOf(i) + 1) % V.length : Math.floor(Math.random() * V.length)] || id); // la première au hasard, puis dans l'ordre
  }
  let voixActive = null, voulue = null; // voulue : une boucle demandée avant que son fichier soit arrivé
  function chargeVoix() {
    for (const id of VOIX) fetch('assets/sons/voix-' + id + (M4A.has(id) ? '.m4a' : '.mp3') + '?v=4').then(q => { if (!q.ok) throw new Error(q.status); return q.arrayBuffer(); })
      .then(b => new Promise((ok, ko) => ctx.decodeAudioData(b, ok, ko))).then(b => { voix[id] = b; if (voulue && voulue[0] === id) parle(...voulue); }).catch(() => { });
  }
  function taisVoix() { voulue = null; if (voixActive) { baisse(voixActive, 0.25); voixActive = null; monte(0.4); } }
  function regle(mus, bru, sec) { const t = ctx.currentTime; for (const [n, v] of [[musD, mus], [sfxD, bru]]) { n.gain.cancelScheduledValues(t); n.gain.setTargetAtTime(v, t, sec); } }
  function monte(sec) { regle(1, 1, sec / 3); }
  // sans id : la voix se tait ; vite : plus aigu et plus rapide ; boucle : [début, fin] en secondes, elle tourne jusqu'à ce qu'on la fasse taire
  function parle(id, p) {
    const { vite = 1, boucle = null } = p || {};
    taisVoix();
    if (!id) return;
    id = choisitVoix(id);
    if (!voix[id]) { if (boucle) voulue = [id, p]; return; }
    const src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime, moi = voixActive = { src, g, t0: t };
    src.buffer = voix[id]; src.playbackRate.value = vite; src.connect(g); g.connect(voixG);
    if (boucle) { src.loop = true; [src.loopStart, src.loopEnd] = boucle; regle(0, 0.8, 0.1); src.start(t); return; } // une chanson : la musique du lieu se tait
    regle(0.3, 0.5, 0.1); // le reste baisse sous la voix, mais on l'entend toujours
    const fin = t + src.buffer.duration / vite - 0.35; for (const n of [musD, sfxD]) n.gain.setTargetAtTime(1, fin, 0.2); // il remonte tout seul, même si le téléphone ne prévient pas de la fin
    src.onended = () => { if (voixActive === moi) voixActive = null; };
    src.start(t);
  }

  // où en est la voix, en secondes, telle qu'on l'entend (le jeu de rythme) ; null si le son est coupé
  function tempsVoix() { return voixActive && ctx.state === 'running' ? ctx.currentTime - voixActive.t0 - (ctx.outputLatency || ctx.baseLatency || 0) : null; }

  // plus ou moins fort, sans jamais la couper
  function volVoix(v) { if (voixActive) voixActive.g.gain.setTargetAtTime(v, ctx.currentTime, 0.12); }

  function tamise(k, sec) { if (ctx) { musD.gain.cancelScheduledValues(ctx.currentTime); musD.gain.setTargetAtTime(k, ctx.currentTime, sec || 0.2); } } // la musique s'efface (infiltration)
  // bruits fabriqués par le jeu (js/sons-nouveaux.js) : calculés une fois, au premier démarrage du son
  const maison = {}; let recette = null;
  function fabrique(f) { recette = f; if (ctx) cuisine(); }
  function cuisine() {
    if (!recette) return; const f = recette; recette = null;
    // un bruit à la fois, pour ne jamais bloquer l'image
    const L = f(ctx.sampleRate), suite = () => { const e = L.shift(); if (!e) return; const x = e[1](), b = ctx.createBuffer(1, x.length, ctx.sampleRate); b.getChannelData(0).set(x); (maison[e[0]] = maison[e[0]] || []).push(b); setTimeout(suite, 60); };
    setTimeout(suite, 300);
  }
  // bruits enregistrés, un fichier chacun : { nom: [adresse, bruit de secours si le fichier manque] }
  const SECOURS = {};
  function enregistre(L) {
    for (const n in L) {
      SECOURS[n] = L[n][1];
      fetch(L[n][0]).then(q => { if (!q.ok) throw new Error(q.status); return q.arrayBuffer(); }).then(b => new Promise((ok, ko) => ctx.decodeAudioData(b, ok, ko))).then(b => { maison[n] = [b]; }).catch(() => { });
    }
  }
  let aCharger = null;
  function ajouteBruits(L) { if (ctx) enregistre(L); else aCharger = Object.assign(aCharger || {}, L); }
  function tireMaison(n, vol) {
    const V = maison[n], t = ctx.currentTime; if (t - (quand[n] || -1) < 0.03) return; quand[n] = t;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = V[Math.floor(Math.random() * V.length)]; s.playbackRate.value = 0.94 + Math.random() * 0.12; g.gain.value = vol || 1; s.connect(g); g.connect(sfxG); s.start(t);
  }
  function play(name, p) {
    if (!ctx) return;
    if (maison[name]) return tireMaison(name, p);
    if (SECOURS[name]) return play(SECOURS[name]);
    if (name.startsWith('voix_')) return parle(name.slice(5), p);
    if (name === 'victory' && !p && fanfare()) return;
    if (name === 'victory' && p === 2) return; // fin triste : pas un bruit
    try { if (bruits && VRAIS[name] && VRAIS[name](p || 0)) return; sfx[name] && sfx[name](p || 0); } catch (e) { }
  }

  // ---------------- Musique de secours (séquenceur simple), si un fichier ne se charge pas ----------------
  const tracks = {
    menu: {
      bpm: 96,
      bass: [45, 0, 45, 0, 48, 0, 50, 0, 41, 0, 41, 0, 43, 0, 48, 0],
      lead: [69, 0, 72, 0, 76, 0, 74, 72, 65, 0, 69, 0, 72, 0, 71, 0],
      kick: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
      hat: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1],
      snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]
    },
    battle: {
      bpm: 142,
      bass: [40, 40, 52, 40, 40, 52, 43, 45, 40, 40, 52, 40, 38, 50, 43, 47],
      lead: [64, 0, 67, 0, 71, 0, 69, 67, 64, 0, 0, 62, 64, 0, 67, 69],
      kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
      hat: [0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1],
      snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1]
    }
  };
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  function scheduler() {
    if (!ctx || !synth) return;
    const tr = tracks[synth];
    const stepDur = 60 / tr.bpm / 4;
    while (nextNoteTime < ctx.currentTime + 0.15) {
      const i = step % 16;
      const bar = Math.floor(step / 16) % 4;
      const t = nextNoteTime;
      if (tr.kick[i]) tone(150, 0.18, 'sine', 0.5, 40, musG, t);
      if (tr.snare[i]) noise(0.12, 0.25, 2500, musG, t, 'highpass');
      if (tr.hat[i]) noise(0.03, 0.08, 7000, musG, t, 'highpass');
      if (tr.bass[i]) tone(mtof(tr.bass[i] + (bar === 3 ? -2 : 0)), stepDur * 1.6, 'sawtooth', 0.09, null, musG, t);
      if (tr.lead[i] && bar % 2 === 1) tone(mtof(tr.lead[i]), stepDur * 1.8, 'triangle', 0.06, null, musG, t);
      nextNoteTime += stepDur;
      step++;
    }
  }

  // ---------------- Musiques ----------------
  // fichier : [début, fin] de la boucle en secondes (la fin d'un tour est déjà mélangée au début du suivant).
  // Pour changer un morceau : remplacer le MP3 et corriger ses deux temps ici.
  const BOUCLES = {
    menu: [0.3, 128.3], 'rues-1': [0.3103, 83.7886], 'rues-2': [1.5602, 118.7695], 'combat-1': [0.3548, 78.577],
    'menu-2': [0.3646, 59.8994], 'combat-2': [1.8345, 109.8345], 'combat-3': [5.1272, 237.6605], 'combat-4': [0.3, 81.5308],
    'combat-5': [0.3037, 126.5259], 'combat-6': [0.339, 89.7183], 'combat-7': [0.3, 70.1182], boss: [52, 157.931062],
    'combat-8': [15.56, 160.9416], 'combat-9': [0.3, 68.8714], 'rues-3': [52.56, 109.59], // combat-8 et rues-3 : une intro, puis la boucle
    chanson: [0.1, 15.584], poursuite: [0.3, 77.1], infiltration: [0.3, 64.3], boutique: [0.3, 66.5069],
    temple: [5.826, 101.826], toyran: [0.3, 123.7286], emotion: [27, 99, 2.1] // le piano : une intro (3e temps : départ, après le silence), puis la boucle
  };
  // plusieurs morceaux pour un même moment : chacun son tour (les combats, dans le désordre)
  const LISTES = {
    menu: ['menu', 'menu-2'], rues: ['rues-2', 'rues-1', 'rues-3'],
    battle: ['combat-1', 'combat-2', 'combat-3', 'combat-4', 'combat-5', 'combat-6', 'combat-7', 'combat-8', 'combat-9']
  }, sacs = {};
  // morceaux que le joueur peut choisir pour ses combats : [fichier, titre, style]. Les titres sont ceux des auteurs (assets/musique/CREDITS.txt)
  const CHOIX = [
    ['chanson', 'Dadil chante', 'Chanson'], // le même fichier que dans l'histoire
    ['combat-1', 'Urban Battle', 'Combat'], ['combat-2', 'Determined Pursuit', 'Orchestre'], ['combat-3', 'QaziJamJam', 'Orchestre'], ['combat-4', 'Jazzy Battle', 'Jazz'],
    ['combat-5', 'Urban Boss', 'Combat'], ['combat-6', 'Vampire\'s Piano', 'Piano'], ['combat-7', 'Hope', 'Orchestre'], ['combat-8', 'Raspberry Jam', 'Combat'],
    ['combat-9', 'Determination', 'Animé'], ['boss', 'Boss Battle 2', 'Métal'], ['toyran', 'Boss Battle', 'Boss'], ['temple', 'Boss Koto', 'Japon'],
    ['poursuite', 'Chase', 'Course'], ['boutique', 'Funked Up', 'Funk'], ['rues-3', 'Midnight Cruiser', 'Nuit'], ['rues-1', 'Urban Shop', 'Rue'],
    ['rues-2', 'Loop Town', 'Rue'], ['menu', 'Lofi Hip Hop', 'Calme'], ['menu-2', 'Bossa Nova', 'Calme']
  ];
  const titreDe = id => { const m = CHOIX.find(c => c[0] === id); return m ? m[1] : 'Aléatoire'; };
  const HASARD = CHOIX.slice(1, 13).map(c => c[0]); // « Aléatoire » : seulement les morceaux de combat, sans la chanson
  let sac = [], dernier = null;
  function tire() {
    if (!sac.length) {
      sac = HASARD.slice();
      for (let i = sac.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sac[i], sac[j]] = [sac[j], sac[i]]; }
      if (sac[0] === dernier) sac.push(sac.shift()); // jamais deux fois de suite le même
    }
    return dernier = sac.shift();
  }
  function prochain(name, prend) {
    if (!LISTES[name]) return name;
    const s = sacs[name] || (sacs[name] = { l: [] });
    if (!s.l.length) {
      s.l = LISTES[name].slice();
      if (name === 'battle') {
        for (let i = s.l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [s.l[i], s.l[j]] = [s.l[j], s.l[i]]; }
        if (s.l[0] === s.der) s.l.push(s.l.shift()); // jamais deux fois de suite le même
      }
    }
    return prend ? (s.der = s.l.shift()) : s.l[0];
  }
  // téléphone : son un peu allégé, pour ménager la mémoire
  const decodeur = () => UT.Input && UT.Input.isTouchDevice && UT.Input.isTouchDevice() ? new OfflineAudioContext(2, 1, 32000) : ctx;
  const bufs = new Map();
  let actif = null, jingle = null, demande = 0;

  function charge(f) {
    let p = bufs.get(f);
    if (!p) {
      p = fetch(f === 'chanson' ? 'assets/sons/voix-chanson.mp3?v=4' : 'assets/musique/' + f + '.mp3').then(q => { if (!q.ok) throw new Error(q.status); return q.arrayBuffer(); })
        .then(b => new Promise((ok, ko) => decodeur().decodeAudioData(b, ok, ko)));
      p.catch(() => bufs.delete(f));
      bufs.set(f, p);
    }
    return p;
  }
  function joue(buf, boucle, fondu, fort = 1) {
    const src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime;
    src.buffer = buf;
    if (boucle) { src.loop = true; src.loopStart = boucle[0]; src.loopEnd = Math.min(boucle[1], buf.duration); }
    g.gain.setValueAtTime(fondu ? 0 : fort, t); if (fondu) g.gain.linearRampToValueAtTime(fort, t + fondu);
    src.connect(g); g.connect(musG); src.start(0, boucle && boucle[2] || 0);
    return { src, g };
  }
  function baisse(o, sec) {
    if (!o) return;
    const t = ctx.currentTime, v = o.g.gain.value;
    o.src.onended = null; o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(v, t); o.g.gain.linearRampToValueAtTime(0, t + sec);
    o.src.stop(t + sec + 0.05);
  }
  function lance(name) {
    const moi = ++demande, f = prochain(name, true);
    charge(f).then(buf => {
      if (moi !== demande) return;
      actif = joue(buf, BOUCLES[f], name === 'menu' || name === 'emotion' || name === 'boutique' ? 0.8 : 0.08, f === 'chanson' ? 0.68 : 1); actif.f = f; // la chanson est enregistrée plus fort que les autres
      for (const k of bufs.keys()) if (![f, 'victoire'].includes(k)) bufs.delete(k); // un seul long morceau en mémoire
      if (name !== 'menu') charge('victoire').catch(() => { });
    }, () => {
      if (moi !== demande) return;
      synth = ['menu', 'rues', 'emotion', 'boutique', 'infiltration'].includes(name) ? 'menu' : 'battle';
      step = 0; nextNoteTime = ctx.currentTime + 0.1;
      if (!schedTimer) schedTimer = setInterval(scheduler, 50);
    });
  }
  function music(name) {
    taisVoix(); // on quitte ou on recommence : la voix s'arrête
    if (musicTrack === name) return;
    musicTrack = name;
    if (!ctx) return;
    if (name === 'menu' && jingle) return; // la fanfare finit d'abord
    baisse(jingle, 0.3); jingle = null;
    baisse(actif, 0.5); actif = null; synth = null;
    lance(name);
  }
  // fanfare de victoire : la musique se tait, puis celle du menu arrive (false : pas encore chargée)
  function fanfare() {
    if (jingle) return true;
    if (!bufs.has('victoire')) return false;
    const moi = ++demande;
    taisVoix(); baisse(actif, 0.25); actif = null; synth = null;
    charge('victoire').then(buf => {
      if (moi !== demande) return;
      const j = jingle = joue(buf);
      charge(prochain('menu')).catch(() => { }); // prête pour la suite
      j.src.onended = () => { if (jingle !== j) return; jingle = null; if (musicTrack) lance(musicTrack); };
    }, () => { if (moi === demande && musicTrack) lance(musicTrack); });
    return true;
  }

  function stopMusic() { musicTrack = null; synth = null; demande++; if (ctx) { taisVoix(); baisse(jingle, 0.3); baisse(actif, 0.3); } jingle = actif = null; }

  // jeu en arrière-plan (autre onglet, téléphone verrouillé) : plus de son
  document.addEventListener('visibilitychange', () => { if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => { }); });

  return { fabrique, ajouteBruits, VARIANTES, VOIX, choisitSortie, parManette, get sortieId() { return sortieId; }, get dansManette() { return dansManette; }, CHOIX, titreDe, tire, init, resume, play, tamise, volVoix, tempsVoix, music, stopMusic, applyVolumes, get ready() { return !!ctx; }, get piste() { return musicTrack; }, get enCours() { return jingle ? 'victoire' : actif ? actif.f : synth ? 'secours' : null; } };
})();
