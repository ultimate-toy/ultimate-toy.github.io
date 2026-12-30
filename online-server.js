// ============================================================
//  ULTIMATE TOY - Serveur du jeu en ligne (salons + temps réel)
//  Aucune dépendance : WebSocket écrit à la main (Node seul suffit).
//
//  Principe : celui qui crée le salon est l'« hôte ». Son jeu fait tourner
//  le combat ; les autres envoient leurs touches et reçoivent l'état du
//  combat. Le serveur ne fait que relayer les messages dans chaque salon.
// ============================================================
const crypto = require('crypto');

const PLACES = { ffa: 4, teams: 4, melee: 8, tournoi: 32 }; // joueurs par salon, selon le mode
const PAUSE_TOUR = 15000;     // entre deux tours d'un tournoi (moins si tout le monde est prêt)
const SILENCE = 40000;        // un duel de tournoi dont l'hôte ne répond plus est perdu pour lui
const MAX_CLIENTS = 200;      // en tout sur le serveur
const MAX_MSG = 64 * 1024;    // taille max d'un message reçu
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sans O/0/I/1 (confusion)
const MAX_PAR_IP = 40;        // connexions depuis un même endroit (une famille, une classe…)
const MAX_ENVOI = 1024 * 1024; // octets en attente chez un joueur trop lent : on saute des images plutôt que de remplir la mémoire
const MAX_DEBIT = 2 * 1024 * 1024; // octets reçus par seconde et par joueur
const TOYS = /^(?!constructor$)[a-z][a-z0-9_]{0,23}$/;
// sites autorisés à ouvrir une connexion (sur le PC : seulement la page servie par ce même serveur)
const SITES = ['https://ultimate-toy.github.io'];

const clients = new Set();
const rooms = new Map(); // code -> salon
let nextId = 1;
const parIp = new Map();  // adresse -> connexions ouvertes
const essais = new Map(); // adresse -> mauvais codes de salon récents (contre ceux qui essaient tous les codes)
const adresse = req => process.env.RENDER && (req.headers['cf-connecting-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()) || req.socket.remoteAddress || '?';

// ---------------- Compte du créateur du jeu : son pseudo brille chez tout le monde ----------------
// Son jeu envoie un jeton signé par Clerk (le service de comptes) ; la clé publique ci-dessous suffit à le vérifier.
const PATRON = 'user_3O0oOejvhSjrbpoB2Px4u4f9i95', CLERK = 'https://healthy-gibbon-2098.clerk.accounts.dev';
const CLE_CLERK = crypto.createPublicKey({ format: 'jwk', key: { kty: 'RSA', e: 'AQAB', n: '9JSPrDFLaq2bD1XZT9kTm4PCHlbDKHXsLd6qdHq-D75jvyMTY0xgX1wrixQchy26sWUT6SmVEgKmvKpdKO6wWg1gMepjZXs1nNtldywhgzNzkKgb5rtHEyAwSjg1tBGEdtEkMOTgzdkxwWopr_aKdNsnL4BP4HOr3oTlb-f96mRt7jWcea1TwDSBoVXn5dhVQNGQSUkr6iPADok8yQ_2dhNWg9pZXMYXrN4dp7MYQwn9ZBGe59AZTci8WO5198Vm1XSN09LwZe93w1h60sWlVOfjZlRTv_ARaIwbSYyMrcdXdxmfUHx_TIRCpVAonLQfDdQahKVCxXUeI_-W9cFtNzn_7v7J1_0yFojtzMtQexmDMU3sLYTx0jaPwf3iTj5ZCUy_OzFB_SrSrEE6GOeqWuys3THJLrOEQzP2A5dcw0HrxwxwVeevtFhCCnn3BbW7FsOL5GvcUUFueGpC6xCl0EgPenqYTGZ3TBkuA_-7eNOHzuC9WgbEl0Dt3mbMzkZJ' } });
function estPatron(jeton) {
  if (typeof jeton !== 'string' || jeton.length > 4096) return false;
  const p = jeton.split('.');
  if (p.length !== 3) return false;
  try {
    const lis = s => JSON.parse(Buffer.from(s, 'base64url').toString('utf8'));
    if (lis(p[0]).alg !== 'RS256' || !crypto.verify('RSA-SHA256', Buffer.from(p[0] + '.' + p[1]), CLE_CLERK, Buffer.from(p[2], 'base64url'))) return false;
    const d = lis(p[1]), t = Date.now() / 1000;
    return d.sub === PATRON && d.iss === CLERK && d.exp > t - 10 && !(d.nbf > t + 10) && (SITES.includes(d.azp) || !process.env.RENDER);
  } catch (e) { return false; }
}

// ---------------- WebSocket (RFC 6455, le strict nécessaire) ----------------
function encode(str) {
  const data = Buffer.from(str);
  const n = data.length;
  let head;
  if (n < 126) { head = Buffer.alloc(2); head[1] = n; }
  else if (n < 65536) { head = Buffer.alloc(4); head[1] = 126; head.writeUInt16BE(n, 2); }
  else { head = Buffer.alloc(10); head[1] = 127; head.writeBigUInt64BE(BigInt(n), 2); }
  head[0] = 0x81; // texte, message complet
  return Buffer.concat([head, data]);
}
function ctrlFrame(op, payload) {
  const p = payload || Buffer.alloc(0);
  return Buffer.concat([Buffer.from([0x80 | op, p.length]), p]);
}

class Client {
  constructor(sock, ip) {
    this.ip = ip;
    this.octets = 0; this.lent = 0;
    this.id = nextId++;
    this.sock = sock;
    this.buf = Buffer.alloc(0);
    this.frag = null;
    this.room = null; this.duel = null; this.vue = null; // tournoi : le duel que je joue, celui que je regarde
    this.name = 'Joueur';
    this.char = 'elsaho'; this.skin = 'elsaho_base'; this.emote = ''; this.ko = ''; this.lvl = 1;
    this.camp = 0; // mêlée en équipes : 0 rouge, 1 bleu, 2 vert, 3 jaune (choisi par l'hôte)
    this.or = false; this.jetons = 0; // pseudo brillant : seulement après vérification du compte
    this.alive = true;
    this.rate = 0; this.rateT = Date.now();
    sock.setNoDelay(true);
    sock.on('data', d => { try { this.onData(d); } catch (e) { console.error('message refusé :', e.message); this.close(); } });
    sock.on('end', () => this.close()); // parti sans prévenir (onglet fermé, téléphone coupé) : sa place est libérée tout de suite
    sock.on('close', () => this.onClose());
    sock.on('error', () => this.close());
  }
  send(obj) { this.sendRaw(typeof obj === 'string' ? obj : JSON.stringify(obj)); }
  sendRaw(str, image) { // image : état du combat, qu'on peut sauter si le joueur n'arrive plus à suivre
    if (this.sock.destroyed) return;
    const n = this.sock.writableLength;
    if (n > MAX_ENVOI * 4) return this.close();
    if (image && n > MAX_ENVOI) return;
    this.sock.write(encode(str));
  }
  close() { if (!this.sock.destroyed) { try { this.sock.write(ctrlFrame(8)); } catch (e) { } this.sock.destroy(); } }

  onData(d) {
    this.buf = this.buf.length ? Buffer.concat([this.buf, d]) : d;
    if (this.buf.length > MAX_MSG * 2) return this.close();
    while (this.buf.length >= 2) {
      const b0 = this.buf[0], b1 = this.buf[1];
      const fin = b0 & 0x80, op = b0 & 0x0f, masked = b1 & 0x80;
      let len = b1 & 0x7f, off = 2;
      if (len === 126) { if (this.buf.length < 4) return; len = this.buf.readUInt16BE(2); off = 4; }
      else if (len === 127) { if (this.buf.length < 10) return; const big = this.buf.readBigUInt64BE(2); if (big > BigInt(MAX_MSG)) return this.close(); len = Number(big); off = 10; }
      if (len > MAX_MSG || !masked) return this.close(); // un navigateur masque toujours ses messages
      if (this.buf.length < off + 4 + len) return;
      const mask = this.buf.subarray(off, off + 4);
      const data = Buffer.from(this.buf.subarray(off + 4, off + 4 + len));
      for (let i = 0; i < len; i++) data[i] ^= mask[i & 3];
      this.buf = this.buf.subarray(off + 4 + len);
      this.alive = true;
      if (op === 8) return this.close();
      if (op === 9) { this.sock.write(ctrlFrame(10, data.subarray(0, 125))); continue; }
      if (op === 10) continue;
      if (op === 1 || op === 2) this.frag = data;
      else if (op === 0 && this.frag) this.frag = Buffer.concat([this.frag, data]);
      else continue;
      if (this.frag.length > MAX_MSG) return this.close();
      if (fin) { const msg = this.frag.toString('utf8'); this.frag = null; this.onMessage(msg); }
    }
  }

  onMessage(str) {
    // anti-inondation : ~200 messages/s maximum (60 états + touches + discussion)
    const now = Date.now();
    if (now - this.rateT > 1000) { this.rateT = now; this.rate = 0; this.octets = 0; this.lent = 0; }
    this.octets += str.length;
    if (this.octets > MAX_DEBIT) return this.close();
    if (++this.rate > 200) return;
    let m;
    try { m = JSON.parse(str); } catch (e) { return; }
    if (!m || typeof m.t !== 'string') return;
    // tout ce qui n'est pas le combat lui-même : 12 messages par seconde suffisent largement
    if (m.t !== 's' && m.t !== 'in' && m.t !== 'end' && ++this.lent > 12) return;
    handle(this, m, str);
  }

  onClose() {
    if (clients.delete(this)) { const n = (parIp.get(this.ip) || 1) - 1; if (n > 0) parIp.set(this.ip, n); else parIp.delete(this.ip); }
    leaveRoom(this);
  }
}

// ---------------- Salons ----------------
function cleanName(raw) {
  return String(raw || '').replace(/[^\p{L}\p{N} _.\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Joueur';
}
function setProfile(c, m) {
  if (m.name !== undefined) c.name = cleanName(m.name);
  if (typeof m.char === 'string' && TOYS.test(m.char)) c.char = m.char;
  if (typeof m.skin === 'string' && TOYS.test(m.skin)) c.skin = m.skin;
  if (typeof m.emote === 'string' && TOYS.test(m.emote)) c.emote = m.emote;
  if (typeof m.ko === 'string' && TOYS.test(m.ko)) c.ko = m.ko;
  if (Number.isFinite(m.lvl)) c.lvl = Math.max(1, Math.min(999, Math.round(m.lvl)));
}
function newCode() {
  for (;;) {
    let s = '';
    for (let i = 0; i < 4; i++) s += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)];
    if (!rooms.has(s)) return s;
  }
}
function roomState(r) {
  return {
    t: 'room', code: r.code, host: r.host.id, playing: r.playing, cfg: r.cfg, tour: r.tour ? etatTour(r.tour) : undefined,
    players: r.players.map(p => ({ id: p.id, name: p.name, char: p.char, skin: p.skin, emote: p.emote, ko: p.ko, lvl: p.lvl, or: p.or, camp: p.camp }))
  };
}
function broadcast(r, obj, except, image) {
  const s = typeof obj === 'string' ? obj : JSON.stringify(obj);
  for (const p of r.players) if (p !== except) p.sendRaw(s, image);
}
// config du combat : refaite ici à partir du salon, l'hôte ne choisit que l'arène et l'ordre des joueurs
function configCombat(r, k) {
  const c = r.cfg, vus = new Set(), L = [];
  for (const q of k && Array.isArray(k.players) ? k.players.slice(0, PLACES[c.mode]) : []) {
    if (!q || typeof q !== 'object' || (c.mode === 'melee' && !(q.netId > 0))) continue;
    const p = r.players.find(x => x.id === q.netId);
    if (p) { if (!vus.has(p)) { vus.add(p); L.push(p); } }
    else if (q.netId > 0 && Number.isInteger(q.netId)) L.push(Object.assign(robot(q), { lvl: 3, camp: L.length % (c.camps || 2) })); // un bot, ou quelqu'un parti juste avant le départ
  }
  if (!vus.has(r.host)) return null;
  const eq = c.mode === 'melee' ? c.camps : 0;
  if (c.mode === 'melee') { // les bots réglés par l'hôte, sur les places libres
    const noms = Array.isArray(k.bots) ? k.bots : [];
    for (let i = L.length; i < 8; i++) if (c.bots[i][0]) L.push(Object.assign(robot(noms[i] && typeof noms[i] === 'object' ? noms[i] : { name: 'Bot ' + (i + 1) }), { lvl: c.bots[i][0], camp: c.bots[i][1] }));
  }
  if (L.length < 2 || eq && new Set(L.map(p => p.camp % eq)).size < 2) return null;
  const stage = typeof k.stage === 'string' && TOYS.test(k.stage) ? k.stage : 'jade';
  return {
    mode: eq ? 'teams' : c.mode, stocks: c.stocks, time: c.time, stage: c.mode === 'melee' ? 'grande' + (/__[a-z0-9]+$/.exec(stage) || [''])[0] : stage, experimental: c.exp, kind: 'online', rewardMul: 1.5,
    players: L.map((p, i) => ({ netId: p.id, char: p.char, skin: p.skin, name: p.name, emote: p.emote, ko: p.ko, or: p.or, bot: p.bot, lvl: p.bot ? p.lvl : undefined, team: eq ? p.camp % eq : c.mode === 'teams' ? i % 2 : i, tag: 'J' + (i + 1) }))
  };
}
function sendRoom(r) {
  const st = roomState(r);
  for (const p of r.players) p.send(Object.assign({ you: p.id }, st));
}
// ---------------- Bots et tournoi ----------------
// mêlée : une case par place, [difficulté de 0 (pas de bot) à 5, camp] ; un joueur qui arrive prend la place du bot
const casesBots = L => Array.from({ length: 8 }, (_, i) => {
  const b = Array.isArray(L) && Array.isArray(L[i]) ? L[i] : [];
  return [Number.isInteger(b[0]) && b[0] >= 0 && b[0] <= 5 ? b[0] : 3, Number.isInteger(b[1]) && b[1] >= 0 && b[1] <= 3 ? b[1] : i % 2];
});
function robot(q) {
  const ok = (v, d) => typeof v === 'string' && TOYS.test(v) ? v : d, char = ok(q.char, 'elsaho');
  return { id: 0, bot: true, or: false, name: cleanName(q.name), char, skin: ok(q.skin, char + '_base'), emote: '', ko: '' };
}
// Tableau de 8, 16 ou 32 places selon les inscrits (16es de finale au maximum), complété par des bots. tab[0] = toutes les places ; tab[n+1][k] = la place qui a gagné le duel k du tour n.
// Chaque duel tourne chez l'un de ses deux joueurs ; les autres peuvent le regarder.
let numTour = 1;
// les vrais joueurs sont répartis pour se rencontrer le plus tard possible : 0, 4, 2, 6, 1, 5, 3, 7
const ordre = n => n === 1 ? [0] : [...ordre(n / 2).map(i => i * 2), ...ordre(n / 2).map(i => i * 2 + 1)];
function etatTour(T) {
  return {
    num: T.num, bots: T.bots, round: T.round, tab: T.tab, fin: T.fin, dans: T.depart ? Math.max(0, Math.ceil((T.depart - Date.now()) / 1000)) : 0,
    prets: [...T.prets], cours: T.duels.map(d => !!d && !d.fini),
    slots: T.slots.map(s => ({ id: s.id, name: s.name, char: s.char, or: s.or }))
  };
}
function creeTour(r, m) {
  const bots = Array.isArray(m.bots) ? m.bots.filter(q => q && typeof q === 'object') : [], arenes = Array.isArray(m.arenes) ? m.arenes : [];
  const L = r.players.slice();
  for (let i = L.length; i-- > 1;) { const j = crypto.randomInt(i + 1); [L[i], L[j]] = [L[j], L[i]]; }
  const slots = [], N = L.length > 16 ? 32 : L.length > 8 ? 16 : 8, tab = [Array.from({ length: N }, (_, i) => i)];
  for (let n = N / 2; n >= 1; n /= 2) tab.push(Array(n).fill(null));
  ordre(N).forEach((place, i) => {
    const p = L[i];
    slots[place] = p ? { id: p.id, name: p.name, char: p.char, skin: p.skin, emote: p.emote, ko: p.ko, or: p.or } : robot(bots[i] || { name: 'Bot ' + (i + 1) });
  });
  r.playing = true;
  r.tour = { num: numTour++, bots: N - L.length, round: 0, slots, tab, fin: null, depart: 0, prets: new Set(), duels: [], arenes: [0, 1, 2, 3, 4].map(i => typeof arenes[i] === 'string' && TOYS.test(arenes[i]) ? arenes[i] : 'jade') };
  lanceTour(r);
}
const joueurDe = (r, s) => s.id ? r.players.find(p => p.id === s.id) : null;
function lanceTour(r) {
  const T = r.tour, L = T.tab[T.round];
  clearTimeout(T.minuteur); T.depart = 0; T.prets.clear(); T.duels = [];
  for (let k = 0; k * 2 < L.length; k++) {
    const places = [L[k * 2], L[k * 2 + 1]], S = places.map(i => T.slots[i]), J = S.map(s => joueurDe(r, s));
    const host = J[0] || J[1];
    const d = { k, places, host, guest: J[0] && J[1] ? J[1] : null, vues: new Set(), fini: false, vu: Date.now() };
    T.duels.push(d);
    if (!host) { d.fini = true; T.tab[T.round + 1][k] = places[crypto.randomInt(2)]; continue; } // deux bots : tiré au sort
    d.cfg = {
      mode: 'ffa', stocks: r.cfg.stocks, time: r.cfg.time || 300, stage: T.arenes[T.round], experimental: r.cfg.exp, kind: 'online', rewardMul: 1.5, tour: T.round + 1,
      players: S.map((s, i) => ({ netId: s.id, char: s.char, skin: s.skin, name: s.name, emote: s.emote, ko: s.ko, or: s.or, bot: !s.id, lvl: r.cfg.niv || Math.max(2, 6 - T.tab.length + T.round), team: i, tag: 'J' + (i + 1) }))
    };
    for (const p of [d.host, d.guest]) if (p) { quitteVue(p); p.duel = d; }
  }
  sendRoom(r);
  for (const d of T.duels) if (!d.fini) { d.host.send({ t: 'start', role: 'host', cfg: d.cfg }); if (d.guest) d.guest.send({ t: 'start', role: 'guest', cfg: d.cfg }); }
  suiteTour(r);
}
function finDuel(r, d, i) { // i : 0 ou 1, le gagnant
  if (d.fini) return;
  const T = r.tour;
  d.fini = true; T.tab[T.round + 1][d.k] = d.places[i];
  for (const p of [d.host, d.guest]) if (p && p.duel === d) p.duel = null;
  for (const p of d.vues) p.vue = null;
  d.vues.clear();
  suiteTour(r); sendRoom(r);
}
function suiteTour(r) {
  const T = r.tour;
  if (T.fin !== null || T.depart || T.duels.some(d => !d.fini)) return;
  if (T.round === T.tab.length - 2) { T.fin = T.tab[T.round + 1][0]; r.playing = false; return sendRoom(r); }
  T.round++; T.duels = [];
  const reste = T.tab[T.round].some(i => T.slots[i].id), attente = reste ? PAUSE_TOUR : 2500;
  T.depart = Date.now() + attente;
  T.minuteur = setTimeout(() => { if (rooms.get(r.code) === r && r.tour === T) lanceTour(r); }, attente);
  sendRoom(r);
}
function tousPrets(r) {
  const T = r.tour, L = T.depart ? T.tab[T.round].map(i => T.slots[i].id).filter(Boolean) : [];
  if (L.length && L.every(id => T.prets.has(id))) lanceTour(r); else sendRoom(r);
}
function quitteVue(c) {
  const d = c.vue; if (!d) return;
  c.vue = null; d.vues.delete(c);
  if (!d.fini) d.host.send({ t: 'vus', n: d.vues.size });
}
// l'hôte d'un duel n'est plus là : son adversaire passe
function forfait(r, d) {
  for (const p of [d.guest, ...d.vues]) if (p) p.send({ t: 'forfait', gagne: p === d.guest });
  finDuel(r, d, d.places.findIndex(i => r.tour.slots[i].id !== d.host.id));
}
function quitteTour(r, c) {
  const T = r.tour, d = c.duel, s = T.slots.find(x => x.id === c.id);
  quitteVue(c);
  c.duel = null; T.prets.delete(c.id);
  if (d && !d.fini) {
    if (d.host === c) forfait(r, d);
    else { d.guest = null; d.host.send({ t: 'gone', id: c.id }); } // un bot finit le combat à sa place
  }
  if (s) s.id = 0;
  if (T.depart) tousPrets(r);
}
// un duel dont l'hôte est muet (jeu fermé en arrière-plan, réseau coupé) ne doit pas bloquer le tournoi
setInterval(() => {
  const t = Date.now();
  for (const r of [...rooms.values()]) if (r.tour) for (const d of r.tour.duels) if (!d.fini && t - d.vu > SILENCE) { d.host.send({ t: 'forfait', perdu: true }); forfait(r, d); }
}, 5000).unref();

function leaveRoom(c) {
  const r = c.room;
  if (!r) return;
  c.room = null;
  r.players = r.players.filter(p => p !== c);
  if (r.tour && !r.players.length) clearTimeout(r.tour.minuteur);
  else if (r.tour && r.playing) { // le tournoi continue sans lui, même si c'était l'hôte du salon
    if (r.host === c) r.host = r.players[0];
    quitteTour(r, c);
    broadcast(r, { t: 'chat', sys: true, txt: c.name + ' a quitté le tournoi' });
    return sendRoom(r);
  }
  if (r.host === c || !r.players.length) {
    // l'hôte part : le salon ferme pour tout le monde
    rooms.delete(r.code);
    for (const p of r.players) { p.room = null; p.send({ t: 'closed', why: 'host' }); }
    return;
  }
  if (r.playing) r.host.send({ t: 'gone', id: c.id });
  broadcast(r, { t: 'chat', sys: true, txt: c.name + ' a quitté le salon' });
  sendRoom(r);
}

function handle(c, m, raw) {
  const r = c.room;
  switch (m.t) {
    case 'create': {
      leaveRoom(c);
      setProfile(c, m);
      const room = { code: newCode(), host: c, players: [c], playing: false, tour: null, cfg: { mode: Object.hasOwn(PLACES, m.mode) ? m.mode : 'ffa', stocks: m.mode === 'tournoi' ? 2 : 3, time: m.mode === 'tournoi' ? 180 : 0, exp: false, bots: casesBots(), niv: 0, camps: 0, stage: 'random' } };
      c.camp = 0;
      rooms.set(room.code, room);
      c.room = room;
      sendRoom(room);
      break;
    }
    case 'join': {
      const E = essais.get(c.ip);
      if (E && E.n >= 20) return c.send({ t: 'err', code: 'nope', txt: 'Trop d\'essais. Attends une minute.' });
      const code = String(m.code || '').slice(0, 12).toUpperCase().replace(/[^A-Z0-9]/g, '');
      const room = rooms.get(code);
      if (!room) essais.set(c.ip, { n: (E ? E.n : 0) + 1 });
      if (!room) return c.send({ t: 'err', code: 'nope', txt: 'Aucun salon avec ce code.' });
      if (room.players.length >= PLACES[room.cfg.mode]) return c.send({ t: 'err', code: 'full', txt: 'Ce salon est complet (' + PLACES[room.cfg.mode] + ' joueurs).' });
      if (room.playing) return c.send({ t: 'err', code: 'busy', txt: (room.tour ? 'Un tournoi' : 'Un combat') + ' est en cours dans ce salon. Réessaie à la fin.' });
      leaveRoom(c);
      setProfile(c, m);
      c.camp = room.cfg.camps ? room.cfg.bots[room.players.length][1] % room.cfg.camps : 0; // prend la place (et le camp) du bot
      room.players.push(c);
      c.room = room;
      broadcast(room, { t: 'chat', sys: true, txt: c.name + ' a rejoint le salon' });
      sendRoom(room);
      break;
    }
    case 'leave': leaveRoom(c); c.send({ t: 'left' }); break;
    case 'pick': if (r && !r.playing) { setProfile(c, m); sendRoom(r); } break;
    case 'compte':
      if (c.or || ++c.jetons > 5 || !estPatron(m.jeton)) return;
      c.or = true;
      if (r && !r.playing) sendRoom(r);
      break;
    case 'cfg': {
      if (!r || r.host !== c || r.playing || !m.cfg) return;
      const k = m.cfg, mode = Object.hasOwn(PLACES, k.mode) ? k.mode : 'ffa';
      if (r.players.length > PLACES[mode]) return c.send({ t: 'err', code: 'trop', txt: 'Vous êtes trop nombreux pour ce mode (' + PLACES[mode] + ' joueurs maximum).' });
      const avant = r.cfg.camps;
      r.cfg = {
        mode, bots: casesBots(k.bots), niv: [1, 2, 3, 4, 5].includes(k.niv) ? k.niv : 0, camps: mode === 'melee' && [2, 3, 4].includes(k.camps) ? k.camps : 0,
        stocks: Math.max(1, Math.min(5, Math.round(+k.stocks || 3))),
        time: [0, 120, 180, 300, 480].includes(+k.time) ? +k.time : 0,
        exp: !!k.exp,
        stage: typeof k.stage === 'string' && TOYS.test(k.stage) ? k.stage : 'random'
      };
      if (r.cfg.camps && r.cfg.camps !== avant) r.players.forEach((p, i) => { p.camp = i % r.cfg.camps; });
      if (r.cfg.camps !== avant) r.cfg.bots.forEach((b, i) => { b[1] = i % (r.cfg.camps || 2); });
      sendRoom(r);
      break;
    }
    case 'camp': { // l'hôte place un joueur dans une équipe
      const p = r && r.host === c && !r.playing && r.cfg.camps && r.players.find(x => x.id === m.id);
      if (p && Number.isInteger(m.camp) && m.camp >= 0 && m.camp < r.cfg.camps) { p.camp = m.camp; sendRoom(r); }
      break;
    }
    case 'chat': {
      if (!r) return;
      const txt = String(m.txt || '').replace(/[<>]/g, '').trim().slice(0, 80);
      if (txt) broadcast(r, { t: 'chat', id: c.id, name: c.name, txt });
      break;
    }
    case 'start': // l'hôte lance : la config complète du combat part chez tout le monde
      if (!r || r.host !== c || r.playing || !m.cfg || typeof m.cfg !== 'object') return;
      if (r.cfg.mode === 'tournoi') { if (r.players.length > 1) creeTour(r, m.cfg); return; }
      {
        const cfg = configCombat(r, m.cfg);
        if (!cfg) return c.send({ t: 'err', code: 'camps', txt: r.cfg.camps ? 'Il faut au moins 2 équipes différentes.' : 'Il faut au moins 2 Toys.' });
        if (r.cfg.mode === 'melee') c.send({ t: 'start', role: 'hote', cfg }); // les bots sont ajoutés ici
        r.playing = true;
        for (const p of r.players) if (p !== c && cfg.players.some(q => q.netId === p.id)) p.send({ t: 'start', cfg });
        // parti juste avant le départ : l'hôte met un bot à sa place
        for (const q of m.cfg.players) if (q && q.netId > 0 && Number.isInteger(q.netId) && !r.players.some(p => p.id === q.netId)) c.send({ t: 'gone', id: q.netId });
      }
      sendRoom(r);
      break;
    case 'pret': if (r && r.tour && r.tour.depart) { r.tour.prets.add(c.id); tousPrets(r); } break;
    case 'voir': { // regarder un duel du tournoi (k = -1 : arrêter)
      if (!r || !r.tour || c.duel) return;
      quitteVue(c);
      const d = r.tour.duels[m.k];
      if (!d || d.fini) return;
      d.vues.add(c); c.vue = d;
      c.send({ t: 'start', role: 'vue', cfg: d.cfg });
      d.host.send({ t: 'vus', n: d.vues.size });
      break;
    }
    case 'salon': if (r && r.host === c && r.tour && !r.playing) { r.tour = null; sendRoom(r); } break; // retour au salon après un tournoi
    case 's':   // état du combat (hôte -> invités), relayé tel quel
    case 'end': // fin du combat
      if (r && r.tour && r.playing) {
        const d = c.duel;
        if (!d || d.host !== c || d.fini) return;
        d.vu = Date.now();
        if (m.t === 's' && !m.F) return; // personne ne regarde : simple signe de vie
        for (const p of [d.guest, ...d.vues]) if (p) p.sendRaw(raw, m.t === 's');
        if (m.t === 'end') finDuel(r, d, Array.isArray(m.w) && m.w[0] === 1 ? 1 : 0);
        return;
      }
      if (!r || r.host !== c || !r.playing) return;
      if (m.t === 'end') { r.playing = false; broadcast(r, raw, c); sendRoom(r); }
      else broadcast(r, raw, c, true);
      break;
    case 'in':  // touches d'un invité -> hôte
      if (r && r.tour) { const d = c.duel; if (d && d.guest === c) d.host.sendRaw('{"t":"in","id":' + c.id + ',"k":' + ((+m.k) | 0) + '}'); return; }
      if (r && r.playing && r.host !== c) r.host.sendRaw('{"t":"in","id":' + c.id + ',"k":' + ((+m.k) | 0) + '}');
      break;
    case 'ping': c.send({ t: 'pong', at: +m.at || 0 }); break;
  }
}

// ---------------- Branchement sur le serveur HTTP ----------------
// la page qui se connecte est-elle bien le jeu ? (un autre site ne peut pas se servir du serveur dans le dos des joueurs)
function siteOk(req) {
  const o = req.headers.origin;
  if (!o) return false;
  if (SITES.includes(o)) return true;
  if (process.env.RENDER) return false;
  try { return new URL(o).host === req.headers.host; } catch (e) { return false; }
}
function upgrade(req, sock) {
  sock.on('error', () => sock.destroy());
  if (req.url.split('?')[0] !== '/ws' || (req.headers.upgrade || '').toLowerCase() !== 'websocket') return sock.destroy();
  const key = req.headers['sec-websocket-key'];
  const ip = adresse(req);
  if (!siteOk(req)) return sock.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
  if (!key || key.length > 64 || clients.size >= MAX_CLIENTS || (parIp.get(ip) || 0) >= MAX_PAR_IP) return sock.destroy();
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  const c = new Client(sock, ip);
  clients.add(c); parIp.set(ip, (parIp.get(ip) || 0) + 1);
  c.send({ t: 'hi', id: c.id });
}

// connexions mortes (téléphone en veille, Wi-Fi coupé) : on les ferme
setInterval(() => {
  for (const c of clients) {
    if (!c.alive) { c.close(); continue; }
    c.alive = false;
    try { c.sock.write(ctrlFrame(9)); } catch (e) { }
  }
}, 30000).unref();

setInterval(() => essais.clear(), 60000).unref();

function stats() { return { clients: clients.size, rooms: rooms.size }; }

module.exports = { upgrade, stats };
