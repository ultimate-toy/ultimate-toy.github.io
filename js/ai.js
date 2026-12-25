// ============================================================
//  ULTIMATE TOY - Intelligence des bots + mannequin d'entraînement
// ============================================================
(function () {
  // level : 1 facile, 2 moyen, 3 difficile, 4 expert, 5 légende
  const LV = {
    react: [0, 24, 14, 8, 4, 2],        // temps de réaction (images)
    aggro: [0, 0.3, 0.5, 0.7, 0.85, 0.92],
    defense: [0, 0.04, 0.16, 0.35, 0.55, 0.75],
    contre: [0, 0, 0.02, 0.05, 0.1, 0.18], // contre avec une attaque spéciale (Banane, Manoxlababy, Nadir)
    renvoi: [0, 0.03, 0.08, 0.16, 0.28, 0.4], // renvoie un projectile (Bena, Yac6, Nadir)
    punish: [0, 0, 0.3, 0.6, 0.85, 0.97],  // punit les attaques ratées
    combo: [0, 0.05, 0.3, 0.6, 0.85, 0.95],
    serie: [0, 0.3, 0.5, 0.66, 0.8, 0.9],  // continue sa série de coups
    edge: [0, 0, 0.2, 0.45, 0.7, 0.9],     // garde du bord
    lead: [0, 0, 4, 8, 11, 14],            // anticipation de la position (images)
    mistake: [0, 0.12, 0.06, 0.03, 0.01, 0]
  };
  // styles de jeu : distance préférée et goût pour les projectiles
  const STYLE = {
    elsaho: { range: 90, zone: 0.35 }, nasta: { range: 80, zone: 0.25 }, banane: { range: 100, zone: 0.3 },
    dadil: { range: 140, zone: 0.55 }, branlyx: { range: 95, zone: 0.3 }, mtn: { range: 150, zone: 0.5 }, yohan: { range: 120, zone: 0.4 }, bena: { range: 130, zone: 0.45 }, tyzus: { range: 170, zone: 0.55 }, toumi: { range: 160, zone: 0.5 }, yac6: { range: 110, zone: 0.35 }, ngako: { range: 120, zone: 0.4 }, tkn: { range: 85, zone: 0.15 }
  };
  const KILL = ['side', 'sspec', 'dspec', 'up'];

  const tm0 = t => t.state === 'attack' && t.move && t.moveT < BotCtrl.activeEnd(t.move); // il est en train d'attaquer

  class BotCtrl {
    constructor(level) {
      this.level = Math.max(1, Math.min(5, level || 2));
      this.h = {}; this.last = {};
      this.decT = 0; this.moveDir = 0; this.holdGuard = 0; this.wantDown = false;
      this.plan = null; this.jumpCD = 0; this.target = null; this.recent = [];
      this.chase = 0; this.wait = 0; this.recoverMix = Math.random();
      const L = this.level;
      for (const k in LV) this[k] = LV[k][L];
    }
    bind(f) { this.f = f; this.style = STYLE[f.charId] || { range: 90, zone: 0.3 }; }
    get() { return this.h; }
    usesTapJump() { return false; }
    tap(k) { if (!this.last[k]) this.h[k] = true; }
    // attaque spéciale vers la cible (le neutre se fait sans direction : il se tourne d'abord)
    spe(k, faceT) {
      if (k === 'sspec' || (k === 'nspec' && this.f.facing !== (faceT === 'right' ? 1 : -1))) this.h[faceT] = true;
      else if (k === 'dspec') this.h.down = true;
      if (k !== 'nspec' || !this.h[faceT]) this.tap('special');
    }

    // dernière image active d'une attaque
    static activeEnd(m) { let e = 0; for (const h of m.hits || []) e = Math.max(e, h.f[1]); return e; }
    static firstHit(m) { let s = 1e9; for (const h of m.hits || []) s = Math.min(s, h.f[0]); return s; }

    pickPlan(opts) {
      // évite de répéter toujours la même attaque
      const w = opts.map(([k, wt]) => [k, wt * (this.recent.includes(k) ? 0.35 : 1)]);
      let tot = w.reduce((s, x) => s + x[1], 0), r = Math.random() * tot;
      for (const [k, wt] of w) { if ((r -= wt) <= 0) { this.recent.push(k); if (this.recent.length > 3) this.recent.shift(); return { k }; } }
      return { k: w[0][0] };
    }

    think(g) {
      this.last = this.h;
      this.h = {};
      const me = this.f;
      if (!me || me.out || me.respawnT > 0 || g.countdown > 0) return;
      if (this.jumpCD > 0) this.jumpCD--;
      if (this.wait > 0) { this.wait--; return; }
      const st = g.stage, main = st.main;
      const edgeL = main.x, edgeR = main.x + main.w, midX = (edgeL + edgeR) / 2;

      if (me.floatT > 0 && Math.random() < 0.05) this.h.down = true;

      // -------- Retour sur l'arène --------
      const off = !me.grounded && (me.x < edgeL - 5 || me.x > edgeR + 5 || me.y > main.y + 5);
      if (off) return this.recover(g, me, main, edgeL, edgeR, midX);
      this.recoverMix = Math.random();

      // -------- Danger de l'arène (vague, gabians, ballons…) : les bons bots réagissent --------
      if (g.arn) {
        if (this.arnVu !== g.arn.n) { this.arnVu = g.arn.n; this.arnOk = Math.random() < [0, 0.2, 0.42, 0.65, 0.85, 0.95][this.level]; }
        const q = this.arnOk && me.state !== 'attack' ? UT.Arenes.conseil(me, g) : null;
        if (q === 'garde') { this.h.guard = true; return; }
        if (q) { this.h[q === 'droite' ? 'right' : 'left'] = true; return; }
      }

      // -------- Cible --------
      if (!this.target || this.target.out || this.target.respawnT > 0 || g.frame % 75 === 0) {
        let best = null, bd = 1e9;
        for (const f of g.fighters) {
          if (f === me || f.out || f.respawnT > 0) continue;
          if (g.teams && f.team === me.team) continue;
          // les bons bots visent les cibles abîmées
          const d = Math.hypot(f.x - me.x, f.y - me.y) - (f.isBot ? 0 : 60) - (this.level >= 4 ? f.damage * 1.2 : 0);
          if (d < bd) { bd = d; best = f; }
        }
        this.target = best;
      }
      const t = this.target;
      if (!t) return;
      const lead = this.lead / 60;
      const px = t.x + t.vx * lead, py = t.y + t.vy * lead;
      const dx = px - me.x, dy = py - me.y;
      const adx = Math.abs(dx);
      const tdir = Math.sign(t.x - me.x) || 1;
      const faceT = tdir > 0 ? 'right' : 'left';

      // -------- Coup lourd : il garde ATTAQUE appuyée et lâche au bon moment --------
      if (this.lourdT > 0) {
        const L = me.move && me.move.id === 'lourd', pres = adx < 125 && Math.abs(dy) < 90;
        this.lourdT--;
        if (!L && (t.state === 'hitstun' || t.state === 'tumble')) { this.lourdT = 0; return; } // le petit coup a suffi : l'autre s'envole
        if (me.state === 'attack' && me.move && (L ? me.moveT < me.move.go : /^(jab|ftilt)/.test(me.move.id))) {
          if (L && tm0(t) && adx < 170 && !pres && Math.random() < this.defense * 0.3) { this.lourdT = 0; this.tap('dodge'); return; } // il annule : l'autre attaque
          if (!(L && me.petK > 9 && (pres && t.canBeHit() && Math.random() < 0.2 + 0.12 * this.level || adx > 230))) { this.h.attack = true; return; }
        }
        if (this.lourdT < this.lourdD - 4) this.lourdT = 0; else { this.h.attack = true; return; }
      }
      if (me.grounded && ['idle', 'run', 'crouch'].includes(me.state) && !(me.golemT > 0) && Math.abs(dy) < 60 && adx > 80 && adx < 140 && Math.random() < 0.03 * this.level
        && (t.state === 'down' || t.state === 'dizzy' || t.state === 'land' || t.move && t.moveT > BotCtrl.activeEnd(t.move) + 1 && t.move.total - t.moveT > 14)) {
        this.h[faceT] = true; this.tap('attack'); if (this.h.attack) this.lourdT = this.lourdD = 110; return;
      }

      // -------- Série : son coup a porté, il continue jusqu'au quatrième --------
      if (me.touOK && me.state === 'attack' && t === me.touV && t.serA === me.id && t.serN > 0 && t.serN < 4) {
        if (this.serVu !== t.serF) { this.serVu = t.serF; this.serOK = Math.random() < this.serie; this.serK = Math.random(); }
        if (this.serOK && !UT.peutEnchainer(me) || this.serOK && me.touN === this.enchVu) {
          if (me.buf.attack <= 1) { if (t.serN === 3) this.h[this.serK < 0.5 ? faceT : this.serK < 0.7 ? 'up' : 'down'] = this.serK < 0.8; this.tap('attack'); }
          return;
        }
      }
      // -------- Enchaînement : son coup a porté, il lance une spéciale aussitôt --------
      if (UT.peutEnchainer(me) && me.touN !== this.enchVu && t === me.touV) {
        this.enchVu = me.touN;
        if (this.level >= 3 && Math.random() < this.combo * 0.4) {
          const k = !me.grounded || dy < -70 ? 'uspec' : me.cd.nspec > 0 || Math.random() < 0.65 ? 'sspec' : 'nspec';
          if (k === 'uspec' ? !me.usedUpB && dy < -30 && me.x > edgeL + 60 && me.x < edgeR - 60 : true) { me.botEnch = true; if (k === 'uspec') this.h.up = true; else if (k === 'sspec') this.h[faceT] = true; this.tap('special'); return; }
        }
      }

      // -------- Toy Mouv : jauge pleine et cible bien placée --------
      if (UT.Mouv.ready(me) && !UT.Duo.patiente(me, g) && t.canBeHit() && UT.Mouv.DEF[me.charId].ai(me, dx, dy) && Math.random() < 0.02 + 0.02 * this.level) {
        this.h[faceT] = true; this.tap('mouv'); return;
      }

      // -------- Étudiant de la Sully Squad collé à lui : il le repousse --------
      const mi = me.grounded && me.state !== 'attack' && ((g.minions.length && UT.Mouv.minionNear(me, g)) || (g.soldats && UT.Soldats.pres(me, g)));
      if (mi && Math.random() < 0.03 + 0.03 * this.level) { this.h[mi.x > me.x ? 'right' : 'left'] = true; this.tap('attack'); return; }

      // -------- Défense --------
      if (this.holdGuard > 0) { this.holdGuard--; this.h.guard = true; return; }
      const tm = t.state === 'attack' && t.move;
      if (tm && adx < 170 && Math.abs(dy) < 130 && me.grounded && ['idle', 'run', 'crouch', 'land'].includes(me.state)) {
        const fh = BotCtrl.firstHit(t.move), until = fh - t.moveT;
        // contre spécial, juste avant l'impact
        const ct = until >= 2 && until <= 10 && UT.contreBot(me);
        if (ct && Math.random() < this.contre) { this.spe(ct, faceT); return; }
        if (until > 0 && Math.random() < this.defense * 0.5) {
          if (Math.random() < 0.5) { this.holdGuard = 8 + Math.random() * 10; this.h.guard = true; }
          else { this.h[tdir > 0 ? 'right' : 'left'] = true; this.tap('dodge'); } // roulade derrière
          return;
        }
      }
      const projThreat = g.projs.some(p => p.owner !== me && (!g.teams || p.team !== me.team) && Math.abs(p.x - me.x) < 200 && Math.abs(p.y - me.centerY) < 80 && Math.sign(me.x - p.x) === Math.sign(p.vx));
      const rv = projThreat && UT.renvoiBot(me);
      if (rv && Math.random() < this.renvoi) { this.spe(rv, faceT); return; }
      if (projThreat && Math.random() < this.defense) {
        if (me.grounded) { if (Math.random() < 0.6) { this.holdGuard = 10; this.h.guard = true; } else this.tap('jump'); }
        else if (me.airDodgeOK) this.tap('dodge');
        return;
      }

      // -------- Technique propre à son Toy (téléportation, piège, chiot…) --------
      if (['idle', 'run', 'crouch', 'air'].includes(me.state) && t.canBeHit()) {
        const te = UT.techBot(me, t, g, dx, dy, this.level);
        if (te) { this.spe(te, faceT); return; }
      }

      // -------- Punition : l'adversaire a raté son coup --------
      if (tm && t.moveT > BotCtrl.activeEnd(t.move) && t.moveT < t.move.total - 3 && adx < 150 && Math.abs(dy) < 90 && Math.random() < this.punish) {
        this.plan = t.damage > 95 ? this.pickPlan([['side', 3], ['sspec', 2], ['dspec', 1]]) : this.pickPlan([['jab', 2], ['side', 2], ['grab', 2], ['down', 1]]);
      }

      // -------- Combos : poursuite de la cible touchée --------
      const stunned = t.state === 'hitstun' || t.state === 'tumble';
      if (stunned && Math.random() < this.combo) {
        this.chase = 20;
        if (dy < -70 && adx < 140) {
          if (me.grounded) { this.tap('jump'); this.plan = null; }
          else if (dy < -40) this.plan = { k: 'uair' };
        } else if (!me.grounded && adx < 110 && Math.abs(dy) < 80) this.plan = { k: tdir === me.facing ? 'fair' : 'nair' };
        else if (me.grounded && adx < 100 && Math.abs(dy) < 60) this.plan = this.pickPlan([['up', 2], ['jab', 1], ['side', 1]]);
      }
      if (this.chase > 0) this.chase--;

      // -------- Garde du bord --------
      const tOff = !t.grounded && (t.x < edgeL - 10 || t.x > edgeR + 10);
      if (tOff && me.grounded && Math.random() < this.edge) {
        const side = t.x < midX ? -1 : 1, edgeX = side < 0 ? edgeL + 30 : edgeR - 30;
        const distE = edgeX - me.x;
        if (Math.abs(distE) > 25) this.h[distE > 0 ? 'right' : 'left'] = true;
        else {
          if (me.facing !== side) this.h[side > 0 ? 'right' : 'left'] = true;
          if (Math.abs(t.y - main.y) < 160 && Math.abs(t.x - me.x) < 420 && Math.random() < 0.08) this.plan = { k: 'nspec' };
          else if (this.level >= 4 && Math.abs(t.x - me.x) < 170 && t.y > main.y - 60 && t.y < main.y + 160 && Math.random() < 0.12) { this.tap('jump'); this.plan = { k: 'fair' }; }
        }
        if (!this.plan) return;
      }

      // -------- Décision --------
      this.decT--;
      const decide = this.decT <= 0 || this.plan;
      if (this.decT <= 0) this.decT = this.react + Math.floor(Math.random() * this.react);
      const nearEdge = me.grounded && me.plat === main && ((me.x < edgeL + 60 && this.moveDir < 0) || (me.x > edgeR - 60 && this.moveDir > 0));

      if (decide && !this.plan) {
        if (Math.random() < this.mistake) { this.wait = 10 + Math.random() * 20; return; }
        const inRange = adx < 100 && Math.abs(dy) < 70;
        const killTime = t.damage > 110 - this.level * 6;
        if (inRange && Math.random() < this.aggro + (stunned ? 0.3 : 0)) {
          if (me.grounded) {
            if (t.state === 'guard') this.plan = this.pickPlan([['grab', 5], ['down', 1]]);
            else if (killTime) this.plan = this.pickPlan([['side', 3], ['sspec', 2], ['dspec', 2], ['up', 1]]);
            else this.plan = this.pickPlan([['jab', 3], ['side', 2], ['down', 2], ['up', 1], ['sspec', 1], ['dspec', 1], ['grab', 1]]);
          } else this.plan = this.pickPlan([['fair', 3], ['nair', 2], ['dair', dy > 30 ? 2 : 0.2]]);
        } else if (adx < 120 && dy < -70 && dy > -280 && Math.random() < this.aggro) {
          this.plan = { k: me.grounded ? (Math.random() < 0.5 ? 'up' : 'jump') : 'uair' };
        } else if (!me.grounded && adx < 80 && dy > 40 && dy < 220 && Math.random() < this.aggro) {
          this.plan = { k: 'dair' };
        } else if (adx > 260 && Math.abs(dy) < 120 && Math.random() < this.style.zone * (0.25 + this.level * 0.12)) {
          this.plan = { k: 'nspec' };
        } else if (adx > 230 && adx < 420 && Math.abs(dy) < 60 && me.grounded && Math.random() < 0.04 * this.level) {
          this.plan = { k: 'sspec' }; // approche rapide
        } else if (dy < -150 && me.grounded && Math.random() < 0.5) {
          this.plan = { k: 'jump' };
        } else if (dy > 120 && me.grounded && me.plat && !me.plat.solid) {
          this.wantDown = true;
        }
        // déplacement : distance préférée selon le style
        const want = stunned || this.chase > 0 ? 30 : this.style.range * (t.damage > 100 ? 0.8 : 1);
        if (adx > want + 20) this.moveDir = tdir;
        else if (adx < want - 50 && this.level >= 3 && Math.random() < 0.35) this.moveDir = -tdir; // recule pour espacer
        else this.moveDir = Math.random() < 0.25 ? tdir : 0;
        if (Math.random() < 0.05 * (6 - this.level)) this.moveDir = 0;
        // feinte de saut / mouvement (niveaux élevés)
        if (this.level >= 4 && me.grounded && adx < 220 && Math.random() < 0.06) this.tap('jump');
      }

      if (this.wantDown && me.grounded && me.plat && !me.plat.solid) { this.h.down = true; return; }
      this.wantDown = false;

      if (this.plan) {
        const k = this.plan.k;
        switch (k) {
          case 'jab': this.tap('attack'); break;
          case 'side': this.h[faceT] = true; this.tap('attack'); break;
          case 'down': this.h.down = true; this.tap('attack'); break;
          case 'up': this.h.up = true; this.tap('attack'); break;
          case 'grab': this.h.guard = true; this.tap('attack'); break;
          case 'sspec': this.h[faceT] = true; this.tap('special'); break;
          case 'dspec': this.h.down = true; this.tap('special'); break;
          case 'nspec': if (me.facing !== tdir) this.h[faceT] = true; else this.tap('special'); break;
          case 'fair': this.h[faceT] = true; this.tap('attack'); break;
          case 'nair': this.tap('attack'); break;
          case 'uair': this.h.up = true; this.tap('attack'); break;
          case 'dair': this.h.down = true; this.tap('attack'); break;
          case 'jump': this.tap('jump'); break;
        }
        if (this.h.attack || this.h.special || this.h.jump) this.plan = null;
        return;
      }

      if (this.moveDir && !nearEdge) this.h[this.moveDir > 0 ? 'right' : 'left'] = true;
      // sauter vers une cible en hauteur
      if (!me.grounded && dy < -60 && me.vy > 0 && me.jumpsLeft > 0 && this.jumpCD <= 0 && Math.random() < 0.07 * this.level) {
        this.tap('jump'); this.jumpCD = 18;
      }
      // chute rapide pour retomber vite sur la cible
      if (!me.grounded && me.vy > 0 && dy > 80 && this.level >= 3) this.h.down = true;
      if (me.grounded && adx > 600 && Math.random() < 0.002) this.tap('taunt');
    }

    // Retour sur l'arène, avec des trajectoires variées pour les meilleurs bots
    recover(g, me, main, edgeL, edgeR, midX) {
      const dir = me.x < midX ? 1 : -1;
      this.h[dir > 0 ? 'right' : 'left'] = true;
      const edgeX = dir > 0 ? edgeL : edgeR;
      const distX = Math.abs(me.x - edgeX);
      if (me.state === 'hitstun' || me.state === 'tumble') return;
      // les bots forts gardent leur saut plus longtemps (retour bas) ou remontent tôt (retour haut)
      const high = this.level >= 4 && this.recoverMix < 0.5;
      const jumpLine = high ? main.y - 40 : main.y - 160 + (this.level >= 3 ? 80 : 0);
      if (me.vy > 0 && me.y > jumpLine && me.jumpsLeft > 0 && this.jumpCD <= 0) { this.tap('jump'); this.jumpCD = 12; return; }
      if (me.jumpsLeft === 0 && !me.usedSideB && distX > 240 && me.y < main.y + 60 && me.y > main.y - 300) { this.tap('special'); return; }
      if (me.jumpsLeft === 0 && !me.usedUpB && me.vy > 0 && me.y > main.y - (this.level >= 4 ? 40 : 90)) { this.h.up = true; this.tap('special'); return; }
      if (me.airDodgeOK && me.jumpsLeft === 0 && me.usedUpB && me.y > main.y + 40 && distX < 200) { this.h.up = true; this.tap('dodge'); }
    }
  }

  // Mannequin pour l'entraînement
  class DummyCtrl {
    constructor() { this.mode = 'stand'; this.h = {}; this.last = {}; this.bot = new BotCtrl(2); }
    bind(f) { this.f = f; this.bot.bind(f); }
    get() { return this.h; }
    usesTapJump() { return false; }
    think(g) {
      this.last = this.h;
      if (this.mode === 'cpu') { this.bot.think(g); this.h = this.bot.h; return; }
      this.h = {};
      const me = this.f;
      if (!me || me.respawnT > 0) return;
      const t = g.frame;
      const main = g.stage.main;
      if (!me.grounded && (me.x < main.x || me.x > main.x + main.w)) {
        this.h[me.x < 0 ? 'right' : 'left'] = true;
        if (me.vy > 0 && me.jumpsLeft > 0 && !this.last.jump) this.h.jump = true;
        else if (me.jumpsLeft === 0 && !me.usedUpB && me.vy > 0 && !this.last.special) { this.h.up = true; this.h.special = true; }
        return;
      }
      if (this.mode === 'jump' && t % 70 === 0) this.h.jump = true;
      if (this.mode === 'attack' && t % 60 === 0) this.h.attack = true;
      if (this.mode === 'guard') this.h.guard = true;
    }
  }

  UT.BotCtrl = BotCtrl;
  UT.DummyCtrl = DummyCtrl;
})();
