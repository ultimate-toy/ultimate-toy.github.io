// ============================================================
//  ULTIMATE TOY - Un combattant : physique, états, attaques
// ============================================================
(function () {
  const DT = 1 / 60;
  const ACTS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'special', 'dodge', 'guard', 'taunt', 'mouv'];

  function approach(v, target, step) {
    if (v < target) return Math.min(target, v + step);
    if (v > target) return Math.max(target, v - step);
    return v;
  }

  class Fighter {
    constructor(o) {
      this.id = o.id;
      this.slot = o.slot;
      this.name = o.name;
      this.ctrl = o.ctrl;
      this.isBot = !!o.bot;
      this.team = o.team;
      this.pcolor = o.pcolor;
      this.charId = o.char;
      this.ch = UT.CHARS[o.char];
      const skin = UT.Catalog.skins.find(s => s.id === o.skin)
        // copie sans âme (mode Histoire) : mêmes images, couleurs éteintes
        || (o.skin === 'copie_' + o.char ? { id: o.skin, pal: { energy: '#3fe6d2', energy2: '#d8fffa' } } : null);
      this.skinId = skin ? skin.id : o.char + '_base';
      this.pal = Object.assign({}, this.ch.pal, skin ? skin.pal : {});
      this.moves = this.ch.moves;
      this.stocks = o.stocks;
      this.emote = UT.Catalog.emotes.find(e => e.id === o.emote) || UT.Catalog.emotes[0];
      this.koFx = UT.Catalog.koEffects.find(k => k.id === o.ko) || UT.Catalog.koEffects[0];
      this.infinite = !!o.infinite;
      this.damage = 0; // dégâts ramenés sur 150 (UT.MAX_HP) quels que soient les PV du Toy
      this.maxHp = this.ch.maxHp || UT.MAX_HP;
      this.x = 0; this.y = 0; this.vx = 0; this.vy = 0;
      this.facing = 1;
      this.grounded = false; this.plat = null;
      this.state = 'air'; this.stateT = 0;
      this.move = null; this.moveT = 0; this.hitSet = new Set();
      this.pose = UT.Draw.clonePose(UT.POSES.idle);
      this.prev = {}; this.in = {}; this.pr = {};
      this.buf = { attack: 0, special: 0, jump: 0, dodge: 0, taunt: 0, mouv: 0, tap: 0 };
      this.jumpsLeft = this.ch.airJumps;
      this.usedUpB = false; this.usedSideB = false; this.airDodgeOK = true;
      this.cd = {};
      this.hitstop = 0; this.hitstun = 0; this.intangible = 0; this.invuln = 0;
      this.guardMeter = 100;
      this.dropT = 0; this.fastFall = false; this.airT = 0; this.cutJump = false;
      this.wallDir = 0; this.wallJumps = 0;
      this.flipT = 0; this.trail = 0; this.trailPts = [];
      this.flashT = 0; this.shakeT = 0;
      this.combo = 0; this.comboT = 0; this.comboVictim = null;
      this.lastHitBy = null; this.lastHitT = -9999;
      this.out = false; this.respawnT = 0; this.floatT = 0;
      this.grabbed = null; this.grabbedBy = null;
      this.landT = 0; this.dizzyT = 0; this.techBuf = 0;
      this.runT = 0; this.blinkT = 120 + Math.random() * 120;
      this.emoteT = 0;
      this.place = 0;
      this.stats = { kos: 0, falls: 0, dmgDealt: 0, dmgTaken: 0 };
      this.pouv = 0; // petit pouvoir : pigeons de la Volière (Unity)
      this.marqN = 0; this.marqA = -1; // la marque : coups reçus de suite, et de qui
      this.petK = 0; // charge en cours : pet de Yac6, Power Shot de Manoxlababy
      this.mouvG = 0; // jauge de Toy Mouv (0 à 100)
      this.bugT = 0;  // commandes inversées (Erreur de Dev) : images restantes
      this.slowT = 0; // ralenti par le lait (Milky Bang) : images restantes
      this.paraT = 0; // parasité (Parasite Mouv) : images restantes
      this.charmT = 0; // charmé (Dog Mouv Ultime) : images restantes
      this.fimbuT = 0; // assommé (Fimbu) : images restantes
      this.blindT = 0; // aveuglé (LE JETON EXISTE) : images restantes
      this.chapT = 0; // aveuglé par la chéchia de Dadil
      this.glisseT = 0; // patine dans la mousse de Banane Avion
      this.holdR = 0; // rotation quand il est tenu (Aky Lutteur)
      this.poisonT = 0; // empoisonné (Pet Chargé de Yac6)
      this.hasteT = 0; // course plus rapide (Sprint Final)
      this.gelT = 0; this.froidT = 0; this.danseT = 0; this.forceT = 0; this.parfT = 0; this.poisonC = 0; // gelé, refroidi, forcé à danser, plus fort, parfumé, couleur du poison (js/nouveaux.js)
      this.golemT = 0; // changé en golem (Le Golem de Bois) : images restantes
      this.statueT = 0; // changé en figurine (Un Tour de Clé)
      this.rireT = 0; this.toileT = 0; // mort de rire, puis ligoté (Le Masque Touminesque)
      this.locked = false; // pendant le compte à rebours
    }

    get centerY() { return this.y - this.ch.h * 0.5; }
    dirX() { return (this.in.right ? 1 : 0) - (this.in.left ? 1 : 0); }
    dirY() { return (this.in.down ? 1 : 0) - (this.in.up ? 1 : 0); }
    hurtbox() {
      const w = this.ch.w, h = this.state === 'crouch' ? this.ch.h * 0.72 : this.state === 'down' ? 40 : this.ch.h;
      return { x: this.x - w / 2, y: this.y - h, w, h };
    }
    canBeHit() {
      return !this.out && this.respawnT <= 0 && this.intangible <= 0 && this.invuln <= 0 && this.state !== 'grabbed';
    }

    setState(s) {
      if (this.state !== s) { this.state = s; this.stateT = 0; }
    }

    // ---------------- Entrées ----------------
    readInput(g) {
      const raw = UT.Mouv.twist(this, (this.ctrl && !this.locked) ? this.ctrl.get() : {}, g);
      const h = {};
      for (const k of ACTS) h[k] = !!raw[k];
      const pr = {};
      for (const k of ACTS) pr[k] = h[k] && !this.prev[k];
      this.prev = h;
      this.in = h; this.pr = pr;
      this.tenu = h.attack ? (this.tenu || 0) + 1 : 0; // depuis quand ATTAQUE est appuyée (coup lourd)
      for (const k of ['attack', 'special', 'jump', 'dodge', 'taunt', 'mouv']) {
        if (pr[k]) this.buf[k] = k === 'special' && this.hitstop > 0 ? 8 + this.hitstop : 8; else if (this.buf[k] > 0) this.buf[k]--;
      }
      if (pr.special) this.vise = [this.dirX(), this.dirY()]; // direction visée, pour l'enchaînement
      if (pr.guard) this.buf.dodgeGuard = 8; else if (this.buf.dodgeGuard > 0) this.buf.dodgeGuard--;
      // "haut" = saut (léger délai pour permettre haut + attaque)
      const tap = this.ctrl && this.ctrl.usesTapJump && this.ctrl.usesTapJump();
      if (tap && pr.up) this.buf.tap = 3;
      if (this.buf.tap > 0) {
        if (pr.attack || pr.special || h.attack || h.special) this.buf.tap = 0;
        else if (--this.buf.tap === 0) { this.buf.jump = 6; this.jumpFromUp = true; }
      }
      if (pr.jump) this.jumpFromUp = false;
      if (pr.dodge || pr.jump || pr.guard) this.techBuf = 10; else if (this.techBuf > 0) this.techBuf--;
    }

    jumpHeld() { return this.in.jump || (this.jumpFromUp && this.in.up); }

    // ---------------- Mise à jour ----------------
    update(g) {
      if (this.out) return;
      if (this.respawnT > 0) {
        this.respawnT--;
        if (this.respawnT === 0) this.respawn(g);
        return;
      }
      this.readInput(g);
      // capacité propre au Toy (ex. transformation de Toyran) ; false = le Toy est figé cette image
      if (this.ch.onTick && this.ch.onTick(this, g) === false) return;
      if (this.hitstop > 0) { this.hitstop--; return; }
      this.stateT++;
      if (this.intangible > 0) this.intangible--;
      if (this.invuln > 0) this.invuln--;
      if (this.flashT > 0) this.flashT--;
      if (this.dropT > 0) this.dropT--;
      if (this.trail > 0) this.trail--;
      if (this.pousT > 0) this.pousT--;
      if (this.comboT > 0 && --this.comboT === 0) this.combo = 0;
      if (this.emoteT > 0) this.emoteT--;
      if (this.bugT > 0) this.bugT--;
      if (this.slowT > 0) this.slowT--;
      if (this.lourdT > 0) this.lourdT--; // gêné par une amende ou par un rat (mode Histoire)
      if (this.paraT > 0) this.paraT--;
      if (this.charmT > 0) this.charmT--;
      if (this.fimbuT > 0) this.fimbuT--;
      if (this.blindT > 0) this.blindT--;
      if (this.chapT > 0 && --this.chapT === 0) this.blindT = 0;
      if (this.glisseT > 0) this.glisseT--;
      if (this.poisonT > 0) this.poisonT--;
      if (this.hasteT > 0) this.hasteT--;
      if (this.golemT > 0 && !(this.state === 'attack' && this.move && this.move.id === 'mouv') && --this.golemT === 0) UT.finGolem(this, g);
      if (this.gelT > 0 && (--this.gelT, this.state !== 'dizzy')) this.gelT = 0;
      if (this.danseT > 0 && (--this.danseT, this.state !== 'dizzy')) this.danseT = 0;
      if (this.froidT > 0) this.froidT--;
      if (this.forceT > 0) this.forceT--;
      if (this.parfT > 0) this.parfT--;
      if (this.rireT > 0 && (--this.rireT, this.state !== 'dizzy')) this.rireT = 0;
      if (this.toileT > 0 && (--this.toileT, this.state !== 'dizzy')) this.toileT = 0;
      if (this.statueT > 0 && (--this.statueT, this.state !== 'dizzy')) this.statueT = 0;
      for (const k in this.cd) if (this.cd[k] > 0) this.cd[k]--;
      UT.Pouvoirs.pas(this, g);
      if (this.state !== 'guard') this.guardMeter = Math.min(100, this.guardMeter + 0.35);
      if (!this.grounded) this.airT++; else this.airT = 0;
      if (--this.blinkT < 0) this.blinkT = 150 + Math.random() * 150;

      this.noGrav = false;
      if (this.statueT > 0 || this.gelT > 0 || this.danseT > 0 || this.rireT > 0 || this.toileT > 0) { this.vx = this.pousT > 0 ? approach(this.vx, 0, 2500 * DT) : 0; this.vy = 0; this.noGrav = true; } // une figurine reste où elle est
      if (this.floatT > 0) {
        this.floatT--;
        const anyIn = this.dirX() || this.pr.jump || this.pr.attack || this.pr.special || this.pr.down || this.buf.tap;
        if (anyIn) this.floatT = 0;
        else { this.vx = 0; this.vy = 0; this.noGrav = true; }
      }

      this.logic(g);
      this.physics(g);
      this.updatePose();
      // traînée (images rémanentes)
      if (this.trail > 0 || this.state === 'dodge' || this.state === 'airdodge') {
        if (g.frame % 2 === 0) this.trailPts.push({ x: this.x, y: this.y, facing: this.facing, pose: UT.Draw.clonePose(this.pose), spr: UT.Sprites.pick(this), a: 0.5 });
      }
      for (const t of this.trailPts) t.a -= 0.06;
      this.trailPts = this.trailPts.filter(t => t.a > 0);
    }

    // ---------------- Logique des états ----------------
    logic(g) {
      if (UT.Mouv.tryLaunch(this, g)) return;
      switch (this.state) {
        case 'idle': case 'run': case 'crouch': this.groundLogic(g); break;
        case 'air': this.airLogic(g); break;
        case 'land':
          this.vx = approach(this.vx, 0, 3500 * DT);
          if (this.stateT >= this.landT) this.setState('idle');
          else if (this.landT <= 5 && this.buf.jump > 0) this.jump(g);
          break;
        case 'attack': this.attackLogic(g); break;
        case 'guard': this.guardLogic(g); break;
        case 'dodge': this.dodgeLogic(g); break;
        case 'airdodge': this.airdodgeLogic(g); break;
        case 'hitstun': case 'tumble':
          this.hitstun--;
          // légère influence directionnelle
          this.vx += this.dirX() * 600 * DT;
          if (this.grounded) this.vx = approach(this.vx, 0, 2200 * DT);
          else this.vx *= 0.982;
          if (this.hitstun <= 0) this.setState(this.grounded ? 'idle' : 'air');
          break;
        case 'down':
          this.vx = approach(this.vx, 0, 3000 * DT);
          if (this.stateT > 40 || (this.stateT > 12 && (this.pr.jump || this.pr.attack || this.dirX() || this.pr.dodge))) {
            this.intangible = 18;
            this.setState('idle');
            g.fx.dust(this.x, this.y, 0);
          }
          break;
        case 'dizzy':
          this.vx = approach(this.vx, 0, 2500 * DT);
          if (--this.dizzyT <= 0) this.setState(this.grounded ? 'idle' : 'air');
          break;
        case 'grabbed':
          if (!this.grabbedBy || this.grabbedBy.grabbed !== this || this.grabbedBy.out) {
            this.grabbedBy = null;
            this.setState('air');
          }
          break;
        case 'taunt':
          this.vx = approach(this.vx, 0, 3000 * DT);
          // l'emote se joue en entier, sauf si on appuie sur une autre touche
          if (this.stateT >= UT.Cosmo.dur(this.emote.id) || ['attack', 'jump', 'special', 'dodge', 'guard', 'mouv', 'left', 'right'].some(k => this.pr[k])) this.setState('idle');
          break;
        case 'wall': this.wallLogic(g); break;
      }
    }

    groundLogic(g) {
      const b = this.buf, dx = this.dirX(), dy = this.dirY();
      if (b.jump > 0) return this.jump(g);
      if (b.special > 0) return this.startSpecial(g);
      if (b.attack > 0) {
        if (this.in.guard) return this.startMove('grab', g);
        return this.startGroundAttack(g);
      }
      if (b.dodge > 0) return this.startDodge(g);
      if (this.in.guard) { this.guardT = 0; return this.setState('guard'); }
      if (b.taunt > 0) {
        b.taunt = 0;
        this.emoteT = 90;
        g.fx.emote(this, this.emote);
        return this.setState('taunt');
      }
      const ch = this.ch;
      if (dx) {
        this.facing = dx;
        // spdMul : bonus de vitesse d'une autre forme (Toyran transformé)
        const target = dx * ch.runSpeed * g.mods.speed * (this.spdMul || 1) * (this.slowT > 0 ? 0.45 : this.lourdT > 0 ? 0.55 : this.paraT > 0 ? 0.6 : 1) * (this.charmT > 0 ? 0.45 : 1) * (this.hasteT > 0 ? 1.35 : 1);
        this.vx = approach(this.vx, target, (this.glisseT > 0 ? 900 : 5200) * DT);
        if (this.state !== 'run') { this.setState('run'); this.runT = 0; if (Math.abs(this.vx) < 100) g.fx.dust(this.x, this.y, -dx); }
        this.runT++;
      } else if (dy > 0) {
        this.vx = approach(this.vx, 0, 4000 * DT);
        this.setState('crouch');
        // traverser une plateforme fine
        if (this.plat && !this.plat.solid && this.stateT > 6) {
          this.dropT = 14; this.grounded = false; this.y += 3; this.setState('air');
        }
      } else {
        this.vx = approach(this.vx, 0, (this.glisseT > 0 ? 350 : 4200) * DT);
        if (this.state !== 'idle') this.setState('idle');
      }
    }

    airLogic(g) {
      const b = this.buf, dx = this.dirX(), ch = this.ch;
      if (b.jump > 0 && this.jumpsLeft > 0) return this.jump(g);
      if (b.special > 0) return this.startSpecial(g);
      if (b.attack > 0) return this.startAirAttack(g);
      if ((b.dodge > 0 || this.buf.dodgeGuard > 0) && this.airDodgeOK) return this.startAirDodge(g);
      // contrôle en l'air
      if (dx) this.vx = approach(this.vx, dx * ch.airSpeed * g.mods.speed * (this.golemT > 0 && !this.ch.mue ? 0.8 : this.spdMul || 1) * (this.slowT > 0 ? 0.55 : this.lourdT > 0 ? 0.7 : this.paraT > 0 ? 0.7 : 1), 3600 * DT);
      else this.vx = approach(this.vx, 0, 600 * DT);
      // saut variable (relâcher = saut plus court)
      if (!this.jumpHeld() && this.vy < 0 && this.airT < 14 && !this.cutJump && this.jumpedFromGround) {
        this.vy *= 0.5; this.cutJump = true;
      }
      // chute rapide
      if (this.pr.down && this.vy > -150 && !this.fastFall) {
        this.fastFall = true; this.vy = Math.max(this.vy, ch.fastFall * 0.85);
      }
      // accroche au mur
      if (this.wallDir && dx === this.wallDir && this.vy > 0 && this.wallJumps < 3) {
        this.setState('wall'); this.facing = -this.wallDir; this.fastFall = false;
      }
    }

    wallLogic(g) {
      const dx = this.dirX();
      this.vx = this.wallDir * 60;
      if (this.vy > 260) this.vy = 260;
      if (g.frame % 6 === 0) g.fx.dust(this.x + this.wallDir * 20, this.y - 30, 0, 0.5);
      if (this.buf.jump > 0) {
        this.buf.jump = 0;
        this.vx = -this.wallDir * 640; this.vy = -1020;
        this.facing = -this.wallDir; this.wallJumps++;
        this.wallDir = 0;
        this.jumpedFromGround = false;
        UT.Audio.play('jump');
        g.fx.dust(this.x, this.y - 30, -this.facing);
        this.setState('air');
        return;
      }
      if (this.buf.attack > 0 || this.buf.special > 0) { this.wallDir = 0; this.setState('air'); return this.airLogic(g); }
      if (dx !== this.wallDir || !this.wallDir) { this.setState('air'); }
    }

    jump(g) {
      this.buf.jump = 0; this.buf.tap = 0;
      const ch = this.ch, dx = this.dirX();
      if (this.grounded) {
        this.vy = -ch.jumpV * g.mods.jump;
        this.grounded = false; this.y -= 1;
        this.cutJump = false; this.jumpedFromGround = true; this.airT = 0;
        if (dx) this.vx = approach(this.vx, dx * ch.airSpeed, 200);
        UT.Audio.play('jump');
        g.fx.dust(this.x, this.y, 0);
      } else {
        if (this.jumpsLeft <= 0) return;
        this.jumpsLeft--;
        this.vy = -ch.airJumpV * g.mods.jump;
        this.jumpedFromGround = false;
        this.fastFall = false;
        if (dx) { this.vx = dx * ch.airSpeed * 0.9; this.facing = dx; }
        this.flipT = 22;
        UT.Audio.play('airjump');
        g.fx.ring(this.x, this.y, '#ffffff', 30);
      }
      this.setState('air');
    }

    // ---------------- Attaques ----------------
    // changé en golem, Yac6 a d'autres attaques spéciales
    coup(id) { return this.golemT > 0 && this.ch.golem && this.ch.golem[id] || this.moves[id]; }
    startMove(id, g) {
      const m = this.coup(id);
      if (!m) return;
      this.state = 'attack'; this.stateT = 0;
      this.move = m; this.moveT = 0; this.pace = 0;
      this.hitSet = new Set(); this.touOK = false;
      this.buf.attack = 0; this.buf.special = 0;
      UT.Pouvoirs.lance(this, id, g);
      if (m.cd || m.repos) this.cd[id] = m.cd || m.repos;
      if (m.onStart) m.onStart(this, g);
      if (m.hits.length && !m.isThrow) UT.Audio.play('whiff');
    }

    startGroundAttack(g) {
      const dx = this.dirX(), dy = this.dirY();
      if (dy < 0) return this.startMove('utilt', g);
      if (dy > 0) {
        if (Math.abs(this.vx) > this.ch.runSpeed * 0.55) return this.startMove('slide', g);
        return this.startMove('dtilt', g);
      }
      if (dx) { this.facing = dx; return this.startMove('ftilt', g); }
      return this.startMove('jab1', g);
    }

    startAirAttack(g) {
      const dx = this.dirX(), dy = this.dirY();
      if (dy < 0) return this.startMove('uair', g);
      if (dy > 0) return this.startMove('dair', g);
      if (dx) { this.facing = dx; return this.startMove('fair', g); }
      return this.startMove('nair', g);
    }

    startSpecial(g) {
      const dx = this.dirX(), dy = this.dirY();
      this.buf.special = 0;
      if (dy < 0) { if (!this.usedUpB) this.startMove('uspec', g); return; }
      if (dy > 0) { if (!this.attente('dspec', g)) this.startMove('dspec', g); return; }
      if (dx) {
        this.facing = dx;
        if (!this.grounded && this.usedSideB) return;
        return this.startMove('sspec', g);
      }
      if (!this.attente('nspec', g)) this.startMove('nspec', g);
    }

    // l'attaque se recharge encore ? Le jeu le dit, pour qu'on ne croie pas à un bouton en panne
    attente(id, g) {
      if (!(this.cd[id] > 0)) return false;
      if (this.human && this.cd[id] > 24 && !(this.ditT > g.frame)) { this.ditT = g.frame + 50; g.fx.text('PAS ENCORE !', this.x, this.y - 140, '#ffffff'); }
      return true;
    }

    // Attaques spéciales : la stat Vitesse accélère (ou ralentit) la préparation et le retour en garde.
    // Le coup lui-même garde son rythme, pour que sa portée et ses effets ne changent pas.
    attackLogic(g) {
      if (UT.enchaine(this, g) || UT.armeLourd(this, g)) return;
      const m = this.move, n = m && m.kf ? m.kf.length : 0;
      const lourd = this.golemT > 0 && !this.ch.mue && m.id !== 'mouv'; // en golem, tous ses coups sont plus lents, pas seulement ses spéciales
      if (n >= 3 && (lourd || /spec$/.test(m.id))) {
        const f = this.moveT, go = m.kf[1][0], back = m.kf[n - 2][0];
        const slow = f > 0 && (f < go - 1 || f >= back), fast = f + 2 < go || f >= back;
        if (slow || fast) this.pace += UT.hitSpeed((this.formStats || this.ch.stats).vit) / (/spec$/.test(m.id) ? 1 : UT.hitSpeed(this.ch.stats.vit)) - 1;
        if (slow && this.pace <= -1) { // image en attente
          this.pace++;
          if (m.noGrav && f >= m.noGrav[0] && f <= m.noGrav[1]) this.noGrav = true;
          if (m.intang && f >= m.intang[0] && f <= m.intang[1]) this.intangible = Math.max(this.intangible, 1);
          if (this.grounded) this.vx = approach(this.vx, 0, 2600 * DT);
          return;
        }
        if (fast && this.pace >= 1) { // une image de plus
          this.pace--;
          this.attackStep(g);
          if (this.state !== 'attack' || this.move !== m) return;
        }
      }
      this.attackStep(g);
    }

    attackStep(g) {
      const m = this.move;
      if (!m) { this.setState(this.grounded ? 'idle' : 'air'); return; }
      this.moveT++;
      const f = this.moveT;
      let velActive = false;
      if (m.vel) {
        for (const v of m.vel) {
          if (f >= v.f[0] && f <= v.f[1]) {
            velActive = true;
            if (v.vx !== undefined) this.vx = this.facing * v.vx * g.mods.speed;
            if (v.vy !== undefined) this.vy = v.vy;
            if (v.mul !== undefined) this.vx *= v.mul;
          }
        }
      }
      if (m.noGrav && f >= m.noGrav[0] && f <= m.noGrav[1]) this.noGrav = true;
      if (m.intang && f >= m.intang[0] && f <= m.intang[1]) this.intangible = Math.max(this.intangible, 1);
      if (m.dust && f % 3 === 0 && this.grounded) g.fx.dust(this.x - this.facing * 20, this.y, -this.facing, 0.6);
      if (m.onFrame) m.onFrame(this, g, f);
      if (this.state !== 'attack' || this.move !== m) return;
      if (UT.Serie.continue(this, g)) return;
      // enchaînement (combo de jab)
      if (m.chain && !UT.Serie.encours(this) && this.buf.attack > 0 && f >= m.chainWin[0] && f <= m.chainWin[1] && this.grounded) {
        const dx = this.dirX(), dy = this.dirY();
        if (dx && dx !== this.facing) { this.facing = dx; this.startMove('ftilt', g); }
        else if (dy < 0) this.startMove('utilt', g);
        else if (dy > 0) this.startMove('dtilt', g);
        else this.startMove(m.chain, g);
        return;
      }
      // mouvement pendant l'attaque
      if (this.grounded) {
        if (!velActive) this.vx = approach(this.vx, 0, 2600 * DT);
      } else if (m.air) {
        const dx = this.dirX();
        if (dx) this.vx = approach(this.vx, dx * this.ch.airSpeed * 0.85, 2400 * DT);
        if (this.pr.down && this.vy > -150) { this.fastFall = true; this.vy = Math.max(this.vy, this.ch.fastFall * 0.85); }
      } else if (!velActive) {
        const dx = this.dirX();
        if (dx) this.vx = approach(this.vx, dx * this.ch.airSpeed * 0.6, 1600 * DT);
      }
      if (f >= m.total) {
        this.move = null;
        this.setState(this.grounded ? 'idle' : 'air');
      }
    }

    // Boîtes de coups actives à cette frame
    activeHits() {
      if (this.state !== 'attack' || !this.move || this.hitstop > 0) return null;
      const res = [];
      const f = this.moveT;
      for (let i = 0; i < this.move.hits.length; i++) {
        let h = this.move.hits[i];
        if (f >= h.f[0] && f <= h.f[1]) {
          if (h.charge) h = UT.chargeCoup(this, h);
          if (h.grab && this.charId === 'bena') h = Object.assign({}, h, { x: h.x + 18, w: h.w * 1.5 }); // Bras de Lutteur
          const cx = this.x + this.facing * h.x, cy = this.y + h.y;
          const key = (h.tag || i) + (h.every ? ':' + Math.floor((f - h.f[0]) / h.every) : '');
          res.push({ h, key, x: cx - h.w / 2, y: cy - h.h / 2, w: h.w, h2: h.h, cx, cy });
        }
      }
      return res;
    }

    // ---------------- Garde / esquives ----------------
    guardLogic(g) {
      this.guardT = (this.guardT || 0) + 1;
      this.guardMeter -= 0.16;
      this.vx = approach(this.vx, 0, 3000 * DT);
      if (this.guardMeter <= 0) {
        this.guardMeter = 30;
        this.dizzyT = 110;
        this.setState('dizzy');
        g.fx.text('GARDE BRISÉE', this.x, this.y - 150, '#ffd34d');
        UT.Audio.play('hit', 0.6);
        return;
      }
      if (this.buf.jump > 0) return this.jump(g);
      if (this.buf.dodge > 0) return this.startDodge(g);
      if (this.buf.attack > 0) return this.startMove('grab', g);
      if (!this.in.guard) this.setState('idle');
    }

    startDodge(g) {
      this.buf.dodge = 0;
      const dx = this.dirX();
      if (dx) {
        this.dodgeType = 'roll';
        this.facing = dx;
        this.vx = dx * 980 * g.mods.speed;
        g.fx.dust(this.x, this.y, -dx);
        UT.Audio.play('dash');
      } else {
        this.dodgeType = 'spot';
        this.vx = 0;
      }
      this.setState('dodge');
    }

    dodgeLogic(g) {
      const f = this.stateT;
      if (this.dodgeType === 'roll') {
        if (f >= 2 && f <= 14) this.intangible = Math.max(this.intangible, 1);
        if (f > 6) this.vx *= 0.86;
        if (f % 3 === 0) g.fx.dust(this.x - this.facing * 16, this.y, -this.facing, 0.5);
        if (f >= 22) this.setState('idle');
      } else {
        if (f >= 2 && f <= 17) this.intangible = Math.max(this.intangible, 1);
        if (f >= 24) this.setState('idle');
      }
    }

    startAirDodge(g) {
      this.buf.dodge = 0; this.buf.dodgeGuard = 0;
      this.airDodgeOK = false;
      let dx = this.dirX(), dy = this.dirY();
      const len = Math.hypot(dx, dy);
      if (len) {
        this.vx = dx / len * 1050; this.vy = dy / len * 1050;
        if (dx) this.facing = dx;
      } else { this.vx *= 0.2; this.vy = 0; }
      this.fastFall = false;
      UT.Audio.play('dash');
      this.setState('airdodge');
    }

    airdodgeLogic(g) {
      const f = this.stateT;
      if (f >= 2 && f <= 16) this.intangible = Math.max(this.intangible, 1);
      if (f < 14) this.noGrav = true;
      this.vx *= 0.9; if (f < 14) this.vy *= 0.88;
      if (f >= 22) this.setState('air');
    }

    // ---------------- Physique ----------------
    physics(g) {
      const ch = this.ch;
      const prevVy = this.vy;
      if (this.state === 'grabbed') return;
      if (!this.grounded && !this.noGrav) {
        const stun = this.state === 'hitstun' || this.state === 'tumble';
        this.vy += ch.gravity * g.mods.grav * DT * (stun && this.vy < 0 ? 0.6 : 1);
        let maxF = this.fastFall ? ch.fastFall : ch.maxFall;
        if (this.state === 'hitstun' || this.state === 'tumble') maxF = 2600;
        if (this.state === 'wall') maxF = 260;
        if (this.vy > maxF) this.vy = maxF;
      }
      this.moveCollide(g, prevVy);
    }

    moveCollide(g, prevVy) {
      const W = this.ch.w / 2, H = this.ch.h;
      const plats = g.stage.platforms;
      // horizontal (murs des plateformes solides)
      let nx = this.x + this.vx * DT;
      this.wallDir = 0;
      for (const p of plats) {
        if (!p.solid) continue;
        if (p.pass && this.state === 'tumble' && Math.abs(this.vx) > 1300) continue;
        if (this.y > p.y + 4 && this.y - H < p.y + p.h) {
          if (this.x + W <= p.x + 1 && nx + W > p.x) { nx = p.x - W; this.wallDir = 1; if (this.state === 'tumble') this.vx = -this.vx * 0.5; else this.vx = Math.min(this.vx, 0); }
          else if (this.x - W >= p.x + p.w - 1 && nx - W < p.x + p.w) { nx = p.x + p.w + W; this.wallDir = -1; if (this.state === 'tumble') this.vx = -this.vx * 0.5; else this.vx = Math.max(this.vx, 0); }
        }
      }
      // reste collé au mur pendant la glissade
      if (this.state === 'wall') {
        let touching = false;
        for (const p of plats) {
          if (!p.solid) continue;
          if (this.y > p.y + 4 && this.y - H < p.y + p.h + 40) {
            if (Math.abs((nx + W) - p.x) < 3 || Math.abs((nx - W) - (p.x + p.w)) < 3) touching = true;
          }
        }
        if (touching) this.wallDir = this.wallDir || (this.facing === 1 ? -1 : 1);
        else this.wallDir = 0;
      }
      this.x = nx;

      // vertical
      let ny = this.y + this.vy * DT;
      const wasGround = this.grounded;
      this.grounded = false;
      let best = null;
      for (const p of plats) {
        if (this.x + W * 0.6 > p.x && this.x - W * 0.6 < p.x + p.w) {
          if (this.vy >= 0 && this.y <= p.y + 1 && ny >= p.y) {
            if (!p.solid && (this.dropT > 0 || (this.state === 'air' && this.in.down && this.fastFall))) continue;
            if (!best || p.y < best.y) best = p;
          }
        }
        if (p.solid && this.vy < 0 && this.x + W > p.x && this.x - W < p.x + p.w) {
          if (this.y - H >= p.y + p.h - 2 && ny - H < p.y + p.h) { ny = p.y + p.h + H; this.vy = 0; }
        }
      }
      if (best) { ny = best.y; this.vy = 0; this.grounded = true; this.plat = best; }
      this.y = ny;
      if (this.grounded && !wasGround) this.onLand(g, prevVy);
      if (!this.grounded && wasGround && this.state !== 'attack') {
        if (['idle', 'run', 'crouch', 'land', 'guard', 'taunt'].includes(this.state)) this.setState('air');
        if (this.state === 'dodge') this.setState('air');
      }
    }

    onLand(g, prevVy) {
      const ch = this.ch;
      this.jumpsLeft = ch.airJumps;
      this.usedUpB = false; this.usedSideB = false;
      this.airDodgeOK = true; this.fastFall = false; this.wallJumps = 0; this.flipT = 0;
      const s = this.state;
      if (s === 'attack') {
        const m = this.move;
        if (m.air) { this.move = null; this.landT = m.landLag || 6; this.setState('land'); g.fx.dust(this.x, this.y, 0); }
        else if (!m.keepOnLand) {
          if (m.landLag) { this.move = null; this.landT = m.landLag; this.setState('land'); }
        }
      } else if (s === 'tumble' || s === 'hitstun') {
        if (s === 'tumble' && prevVy > 1100) {
          // rebond au sol
          this.vy = -prevVy * 0.45; this.grounded = false; this.y -= 2;
          g.fx.dust(this.x, this.y, 0, 1.4);
          g.shake(5);
          UT.Audio.play('land');
        } else if (s === 'tumble') {
          if (this.techBuf > 0) {
            this.intangible = 16;
            this.setState('idle');
            g.fx.text('TECH', this.x, this.y - 140, '#9fe8ff');
          } else {
            this.setState('down');
            g.fx.dust(this.x, this.y, 0, 1.2);
            UT.Audio.play('land');
          }
        }
      } else if (s === 'air' || s === 'airdodge' || s === 'wall') {
        this.landT = prevVy > 900 ? 6 : 3;
        this.setState('land');
        if (prevVy > 500) g.fx.dust(this.x, this.y, 0);
        UT.Audio.play('land');
      }
    }

    respawn(g) {
      const sp = g.stage.respawn;
      this.x = sp[0] + (this.slot - 1.5) * 60;
      this.y = sp[1];
      this.vx = 0; this.vy = 0;
      this.damage = 0;
      this.state = 'air'; this.stateT = 0; this.move = null;
      this.invuln = 150; this.floatT = 120;
      this.jumpsLeft = this.ch.airJumps;
      this.usedUpB = false; this.usedSideB = false; this.airDodgeOK = true;
      this.guardMeter = 100; this.bugT = 0; this.gelT = this.froidT = this.danseT = this.forceT = this.parfT = 0; this.slowT = 0; this.lourdT = 0; this.paraT = 0; this.charmT = 0; this.fimbuT = 0; this.blindT = 0; this.chapT = 0; this.glisseT = 0; this.holdR = 0; this.poisonT = 0; this.hasteT = 0; this.statueT = 0; this.rireT = 0; this.toileT = 0;
      this.grabbed = null; this.grabbedBy = null;
      g.fx.ring(this.x, this.y - 50, this.pcolor, 80);
    }

    // ---------------- Pose (animation) ----------------
    targetPose() {
      const PS = UT.POSES;
      const t = this.stateT;
      const tp = this._tp || (this._tp = UT.Draw.clonePose(PS.idle));
      const s = this.state;
      const L = UT.Draw.lerpPose;
      this.expr = '';
      if (s === 'attack' && this.move) {
        const kf = this.move.kf;
        const f = this.moveT;
        let i = 0;
        while (i < kf.length - 1 && kf[i + 1][0] <= f) i++;
        const a = kf[i], b = kf[Math.min(i + 1, kf.length - 1)];
        const span = b[0] - a[0];
        let k = span > 0 ? (f - a[0]) / span : 1;
        k = Math.max(0, Math.min(1, k));
        k = 1 - Math.pow(1 - k, 2);
        L(tp, PS[a[1]], PS[b[1]], k);
        tp.rot += (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * k;
        this.expr = 'attack';
        return tp;
      }
      switch (s) {
        case 'idle': {
          const br = Math.sin(this.stateT * 0.07 + this.slot);
          L(tp, PS.idle, PS.idle, 0);
          tp.hy += br * 1.5; tp.afS += br * 4; tp.abS -= br * 3; tp.head += br * 1.5;
          break;
        }
        case 'run': {
          const sp = Math.min(1, Math.abs(this.vx) / this.ch.runSpeed);
          const ph = this.x * 0.045 * this.facing;
          const sn = Math.sin(ph), cs = Math.cos(ph);
          tp.lean = 14 + sp * 14; tp.hy = 4 + Math.abs(cs) * -3; tp.head = -4; tp.rot = 0; tp.oy = 0;
          tp.lfH = sn * 50 * sp + 8; tp.lfK = -25 - Math.max(0, -cs) * 80 * sp;
          tp.lbH = -sn * 50 * sp + 8; tp.lbK = -25 - Math.max(0, cs) * 80 * sp;
          tp.afS = -sn * 55 * sp + 20; tp.afE = 80; tp.abS = sn * 55 * sp + 10; tp.abE = 85;
          break;
        }
        case 'crouch': L(tp, PS.crouch, PS.crouch, 0); break;
        case 'land': L(tp, PS.land, PS.idle, Math.min(1, t / Math.max(1, this.landT))); break;
        case 'air': case 'airdodge': {
          if (s === 'airdodge') { L(tp, PS.airdodge, PS.airdodge, 0); break; }
          const k = Math.max(0, Math.min(1, (this.vy + 400) / 900));
          L(tp, PS.jumpUp, PS.fall, k);
          if (this.flipT > 0) {
            L(tp, tp, PS.flip, 0.8);
            tp.rot = (1 - this.flipT / 22) * 360;
            this.flipT--;
          }
          if (this.floatT > 0) L(tp, PS.idle, PS.idle, 0);
          break;
        }
        case 'guard': L(tp, PS.guard, PS.guard, 0); break;
        case 'dodge': L(tp, this.dodgeType === 'roll' ? PS.roll : PS.spotdodge, PS.idle, Math.max(0, (t - 14) / 10)); break;
        case 'hitstun': L(tp, PS.hurt, PS.hurt, 0); this.expr = 'hurt'; break;
        case 'tumble': L(tp, PS.tumble, PS.tumble, 0); tp.rot = this.stateT * 14; this.expr = 'hurt'; break;
        case 'down': L(tp, PS.down, PS.down, 0); this.expr = 'ko'; break;
        case 'dizzy': L(tp, PS.dizzy, PS.dizzy, 0); tp.lean += Math.sin(t * 0.15) * 10; tp.head += Math.sin(t * 0.15) * 12; this.expr = 'dizzy'; break;
        case 'grabbed': L(tp, PS.hurt, PS.hurt, 0); this.expr = 'hurt'; break;
        case 'wall': L(tp, PS.wall, PS.wall, 0); break;
        case 'taunt': {
          const pose = this.emote.pose || 'wave';
          if (pose === 'wave') L(tp, PS.wave, PS.wave2, (Math.sin(t * 0.3) + 1) / 2);
          else if (pose === 'dance') L(tp, PS.dance1, PS.dance2, (Math.sin(t * 0.2) + 1) / 2);
          else L(tp, PS[pose] || PS.cross, PS[pose] || PS.cross, 0);
          this.expr = 'happy';
          break;
        }
        default: L(tp, PS.idle, PS.idle, 0);
      }
      return tp;
    }

    updatePose() {
      const tp = this.targetPose();
      const p = this.pose;
      const direct = this.state === 'attack' || this.flipT > 0 || this.state === 'tumble';
      const k = direct ? (this.stateT < 2 ? 0.6 : 1) : (this.state === 'run' ? 0.5 : 0.35);
      for (const key of UT.POSE_KEYS) {
        if (key === 'rot') {
          if (direct) p.rot = tp.rot;
          else {
            let d = ((tp.rot - p.rot) % 360 + 540) % 360 - 180;
            p.rot += d * k;
          }
        } else p[key] += (tp[key] - p[key]) * k;
      }
    }
  }

  UT.Fighter = Fighter;
})();
