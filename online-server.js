// ============================================================
//  ULTIMATE TOY - Serveur du jeu en ligne (salons + temps réel)
//  Aucune dépendance : WebSocket écrit à la main (Node seul suffit).
//
//  Principe : celui qui crée le salon est l'« hôte ». Son jeu fait tourner
//  le combat ; les autres envoient leurs touches et reçoivent l'état du
//  combat. Le serveur ne fait que relayer les messages dans chaque salon.
// ============================================================
const crypto = require('crypto');

const MAX_PLAYERS = 4;        // par salon
const MAX_CLIENTS = 200;      // en tout sur le serveur
const MAX_MSG = 64 * 1024;    // taille max d'un message reçu
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sans O/0/I/1 (confusion)
const TOYS = /^[a-z0-9_]{1,24}$/;

const clients = new Set();
const rooms = new Map(); // code -> salon
let nextId = 1;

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
  constructor(sock) {
    this.id = nextId++;
    this.sock = sock;
    this.buf = Buffer.alloc(0);
    this.frag = null;
    this.room = null;
    this.name = 'Joueur';
    this.char = 'elsaho'; this.skin = 'elsaho_base'; this.emote = ''; this.ko = ''; this.lvl = 1;
    this.alive = true;
    this.rate = 0; this.rateT = Date.now();
    sock.setNoDelay(true);
    sock.on('data', d => this.onData(d));
    sock.on('close', () => this.onClose());
    sock.on('error', () => this.close());
  }
  send(obj) { this.sendRaw(typeof obj === 'string' ? obj : JSON.stringify(obj)); }
  sendRaw(str) { if (!this.sock.destroyed) this.sock.write(encode(str)); }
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
    if (now - this.rateT > 1000) { this.rateT = now; this.rate = 0; }
    if (++this.rate > 200) return;
    let m;
    try { m = JSON.parse(str); } catch (e) { return; }
    if (!m || typeof m.t !== 'string') return;
    handle(this, m, str);
  }

  onClose() {
    clients.delete(this);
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
    t: 'room', code: r.code, host: r.host.id, playing: r.playing, cfg: r.cfg,
    players: r.players.map(p => ({ id: p.id, name: p.name, char: p.char, skin: p.skin, emote: p.emote, ko: p.ko, lvl: p.lvl }))
  };
}
function broadcast(r, obj, except) {
  const s = typeof obj === 'string' ? obj : JSON.stringify(obj);
  for (const p of r.players) if (p !== except) p.sendRaw(s);
}
function sendRoom(r) {
  const st = roomState(r);
  for (const p of r.players) p.send(Object.assign({ you: p.id }, st));
}
function leaveRoom(c) {
  const r = c.room;
  if (!r) return;
  c.room = null;
  r.players = r.players.filter(p => p !== c);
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
      const room = { code: newCode(), host: c, players: [c], playing: false, cfg: { mode: 'ffa', stocks: 3, time: 0, exp: false, stage: 'random' } };
      rooms.set(room.code, room);
      c.room = room;
      sendRoom(room);
      break;
    }
    case 'join': {
      const code = String(m.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      const room = rooms.get(code);
      if (!room) return c.send({ t: 'err', code: 'nope', txt: 'Aucun salon avec ce code.' });
      if (room.players.length >= MAX_PLAYERS) return c.send({ t: 'err', code: 'full', txt: 'Ce salon est complet (4 joueurs).' });
      if (room.playing) return c.send({ t: 'err', code: 'busy', txt: 'Un combat est en cours dans ce salon. Réessaie à la fin.' });
      leaveRoom(c);
      setProfile(c, m);
      room.players.push(c);
      c.room = room;
      broadcast(room, { t: 'chat', sys: true, txt: c.name + ' a rejoint le salon' });
      sendRoom(room);
      break;
    }
    case 'leave': leaveRoom(c); c.send({ t: 'left' }); break;
    case 'pick': if (r && !r.playing) { setProfile(c, m); sendRoom(r); } break;
    case 'cfg': {
      if (!r || r.host !== c || r.playing || !m.cfg) return;
      const k = m.cfg;
      r.cfg = {
        mode: k.mode === 'teams' ? 'teams' : 'ffa',
        stocks: Math.max(1, Math.min(5, Math.round(+k.stocks || 3))),
        time: [0, 120, 180, 300, 480].includes(+k.time) ? +k.time : 0,
        exp: !!k.exp,
        stage: typeof k.stage === 'string' && TOYS.test(k.stage) ? k.stage : 'random'
      };
      sendRoom(r);
      break;
    }
    case 'chat': {
      if (!r) return;
      const txt = String(m.txt || '').replace(/[<>]/g, '').trim().slice(0, 80);
      if (txt) broadcast(r, { t: 'chat', id: c.id, name: c.name, txt });
      break;
    }
    case 'start': // l'hôte lance : la config complète du combat part chez tout le monde
      if (!r || r.host !== c || r.playing || r.players.length < 2) return;
      r.playing = true;
      broadcast(r, raw, c);
      sendRoom(r);
      break;
    case 's':   // état du combat (hôte -> invités), relayé tel quel
    case 'end': // fin du combat
      if (!r || r.host !== c || !r.playing) return;
      if (m.t === 'end') { r.playing = false; broadcast(r, raw, c); sendRoom(r); }
      else broadcast(r, raw, c);
      break;
    case 'in':  // touches d'un invité -> hôte
      if (r && r.playing && r.host !== c) r.host.sendRaw('{"t":"in","id":' + c.id + ',"k":' + ((+m.k) | 0) + '}');
      break;
    case 'ping': c.send({ t: 'pong', at: m.at }); break;
  }
}

// ---------------- Branchement sur le serveur HTTP ----------------
function upgrade(req, sock) {
  if (req.url.split('?')[0] !== '/ws' || (req.headers.upgrade || '').toLowerCase() !== 'websocket') return sock.destroy();
  const key = req.headers['sec-websocket-key'];
  if (!key || clients.size >= MAX_CLIENTS) return sock.destroy();
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  const c = new Client(sock);
  clients.add(c);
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

function stats() { return { clients: clients.size, rooms: rooms.size }; }

module.exports = { upgrade, stats };
