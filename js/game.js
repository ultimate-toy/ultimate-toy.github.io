// ============================================================
//  ULTIMATE TOY - Un combat : règles, coups, caméra, interface
// ============================================================
(function () {
  const PCOLORS = ['#ff4d5e', '#3fa9ff', '#4ee06a', '#ffd23f', '#b07cff', '#ff8a3c', '#35e0d8', '#ff8fd0'];
  const TEAMCOLORS = ['#ff4d5e', '#3fa9ff', '#4ee06a', '#ffd23f'], TEAMS = ['Rouge', 'Bleue', 'Verte', 'Jaune'];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // halo de couleur dessiné une seule fois par couleur (au lieu d'un dégradé recréé à chaque image)
  const halos = {};
  function halo(col) {
    if (halos[col]) return halos[col];
    const c = document.createElement('canvas'); c.width = c.height = 96;
    const x = c.getContext('2d'), g = x.createRadialGradient(48, 48, 5, 48, 48, 48);
    g.addColorStop(0, col + '40'); g.addColorStop(1, col + '00');
    x.fillStyle = g; x.fillRect(0, 0, 96, 96);
    return (halos[col] = c);
  }

  class Match {
    constructor(cfg) {
      this.cfg = cfg;
      this.stage = UT.STAGES[cfg.stage] || UT.STAGES.jade;
      for (let i = this.stage.platforms.length; i--;) if (this.stage.platforms[i].tronc) this.stage.platforms.splice(i, 1); // troncs de Yac6 Senju laissés par le combat d'avant
      this.teams = cfg.mode === 'teams';
      this.training = !!cfg.training;
      this.mods = { grav: 1, dmg: 1, kb: 1, speed: 1, jump: 1 };
      if (cfg.experimental) {
        // Mode expérimental : petite gravité, dégâts boostés, plus rapide
        this.mods = { grav: 0.7, dmg: 1.4, kb: 1.1, speed: 1.15, jump: 0.92 };
      }
      this.fighters = [];
      this.projs = [];
      this.minions = []; // personnages invoqués par un Toy Mouv (La Sully Squad)
      this.fx = new UT.FX();
      this.frame = 0;
      this.cam = { x: 0, y: -200, z: 0.5 };
      this.shakeAmt = 0;
      this.flash = 0;
      this.countdown = cfg.training ? 0 : 200;
      this.timeLeft = cfg.time ? cfg.time * 60 : 0;
      this.elim = [];
      this.ending = 0; this.slow = 0; this.over = false;
      this.paused = false;
      const sp = this.stage.spawns;
      cfg.players.forEach((pl, i) => {
        let ctrl;
        const net = pl.kind === 'remote'; // joueur en ligne : ses touches arrivent par le réseau
        if (pl.kind === 'bot') ctrl = new UT.BotCtrl(pl.level || 2);
        else if (pl.kind === 'dummy') ctrl = new UT.DummyCtrl();
        else if (net) ctrl = new UT.Net.RemoteCtrl(pl.netId);
        else ctrl = new UT.Input.Controller(pl.ctrlType || 'p1');
        const f = new UT.Fighter({
          id: i, slot: i, name: pl.name, ctrl, bot: pl.kind !== 'human' && !net, team: this.teams ? pl.team : i,
          pcolor: this.teams ? TEAMCOLORS[pl.team] : PCOLORS[i], char: pl.char, skin: pl.skin,
          stocks: pl.vies || cfg.stocks || 3, emote: pl.emote, ko: pl.ko, infinite: this.training
        });
        if (ctrl.bind) ctrl.bind(f);
        f.or = !!pl.or;
        f.human = pl.kind === 'human' || net;
        f.label = f.human ? (pl.tag || 'J' + (i + 1)) : pl.kind === 'dummy' ? 'MANNEQUIN' : 'BOT';
        const s = sp[i % sp.length];
        f.x = s[0]; f.y = s[1];
        f.facing = s[0] > 0 ? -1 : 1;
        f.grounded = false;
        f.state = 'air';
        f.locked = this.countdown > 0;
        this.fighters.push(f);
      });
      this.lastCount = 4;
      this.crazyT = 0; // terrain qui délire (Parasite Mouv)
      this.cutT = 0; this.cutF = 0; this.cutD = -1; // arrêt sur image au lancement d'un Toy Mouv
      for (const f of this.fighters) UT.Mouv.load(f.charId, f.skinId);
      UT.Duo.load(this); // images des attaques en duo, si un duo joue ensemble
      if (cfg.net && UT.Net) UT.Net.attach(this); // combat en ligne (hôte ou invité)
      if (cfg.onStart) cfg.onStart(this); // mode Histoire : consignes, jauge pleine…
    }

    // ---------------- API utilisée par les attaques ----------------
    spawnProj(o) { this.projs.push(new UT.Proj(o)); }
    shake(n) { if (UT.Save.data.settings.shake) this.shakeAmt = Math.max(this.shakeAmt, n); }

    hitFighter(a, v, h, dir, px, py, isProj) {
      // contre spécial (Banane Avion)
      if (v.state === 'attack' && v.move && v.move.counter && a && v.moveT >= v.move.counter[0] && v.moveT <= v.move.counter[1]) {
        v.move.onCounter(v, a, this);
        return 'counter';
      }
      // garde : le bouclier encaisse, il ne renvoie rien (les contres sont des attaques spéciales)
      if (v.state === 'guard' && !h.grab && !h.noGuard) {
        v.guardMeter -= h.dmg * 2.6 * UT.Pouvoirs.garde(v);
        v.vx = dir * (140 + h.dmg * 14);
        v.hitstop = 4; if (a && !isProj) a.hitstop = 4;
        this.fx.spark(px, py, '#bfe9ff', 0.2);
        UT.Audio.play('guard');
        return 'block';
      }
      // saisie
      if (h.grab) {
        if (v.state === 'grabbed' || !a) return;
        const dy = a.dirY(), dx = a.dirX();
        const d = dy < 0 ? 'U' : dy > 0 ? 'D' : (dx && dx !== a.facing) ? 'B' : 'F';
        if (v.grabbed) { v.grabbed.grabbedBy = null; v.grabbed.setState('air'); v.grabbed = null; }
        a.grabbed = v; v.grabbedBy = a;
        v.move = null; v.setState('grabbed'); v.vx = 0; v.vy = 0; v.holdR = 0;
        a.startMove(h.prise || 'throw' + d, this); // prise : sa propre projection (suplex)
        UT.Audio.play('hit', 0.1);
        return 'grab';
      }
      // libère quelqu'un qu'on tenait
      if (v.grabbed) { v.grabbed.grabbedBy = null; v.grabbed.setState('air'); v.grabbed = null; }

      // stats : Attaque / Défense pour les coups classiques, Attaque Spé / Défense Spé pour les spéciaux et projectiles
      const spe = !!(isProj || h.spe || (a && a.move && /spec$/.test(a.move.id)));
      // formStats : stats d'une autre forme (Toyran transformé)
      const sa = a && (a.formStats || (a.ch && a.ch.stats)), sv = v.formStats || (v.ch && v.ch.stats);
      const pouv = UT.Pouvoirs.force(a, v, h, this, isProj);
      const serie = UT.Serie.compte(a, v, this, isProj); // 1 à 3 : l'ennemi reste tout près ; 4 : il s'envole ; 0 : autre attaque
      const dmg = h.dmg * (serie === 2 || serie === 3 ? UT.Serie.suite : 1) * pouv * this.mods.dmg * (sa ? UT.atkMul(spe ? sa.atkSpe : sa.atk) : 1) * (sv ? UT.defMul(spe ? sv.defSpe : sv.def) : 1) * (a ? UT.eq(a.charId, 0) : 1) / UT.eq(v.charId, 1);
      const wasStun = v.state === 'hitstun' || v.state === 'tumble' || v.state === 'down';
      v.damage = Math.min(h.doux ? Math.max(v.damage, UT.MAX_HP - 1) : UT.MAX_HP, v.damage + dmg * UT.MAX_HP / UT.maxHpOf(v));
      let launch = h.fixed ? h.kb : (h.kb + h.kg * v.damage * 1.5) * (100 / v.ch.weight) * this.mods.kb * (v.golemT > 0 && !v.ch.mue ? 0.8 : 1);
      if (serie === 4) launch = Math.max(launch * 1.1, UT.Serie.recul);
      const tenu = serie > 0 && serie < 4 && v.damage < UT.MAX_HP; // le coup qui met K.O. garde toute sa force
      if (tenu) launch = 160;
      const ang = h.ang * Math.PI / 180;
      const vol = h.volee && v.state === 'hitstun' && Math.abs(v.vx) > launch ? [v.vx, v.vy, v.hitstun] : null; // les pigeons d'Unity n'arrêtent pas un ennemi qui recule déjà
      v.vx = Math.cos(ang) * dir * launch;
      v.vy = -Math.sin(ang) * launch;
      if (v.grounded && v.vy > 0) v.vy = -Math.abs(v.vy) * 0.6;
      if (tenu) UT.Serie.retient(a, v, dir);
      if (v.vy < 0) { v.grounded = false; v.y -= 2; }
      v.hitstun = tenu ? UT.Serie.etourdi(a) : Math.max(8, Math.round(launch * 0.021 + 3));
      if (vol) { v.vx = vol[0]; v.vy = vol[1]; v.hitstun = Math.max(v.hitstun, vol[2]); }
      v.move = null; v.fastFall = false; v.airDodgeOK = true; v.floatT = 0;
      v.setState(launch > 1150 ? 'tumble' : 'hitstun');
      v.stateT = 0;
      v.lastHitBy = a; v.lastHitT = this.frame;
      v.stats.dmgTaken += dmg;
      UT.Mouv.gain(a, v, dmg, h);
      if (a) {
        a.stats.dmgDealt += dmg;
        if (a.comboVictim === v && wasStun) a.combo++; else a.combo = 1;
        a.comboVictim = v; a.comboT = 80;
      }
      const power = clamp(launch / 2400, 0, 1);
      const hs = Math.min(16, Math.round(3 + dmg * 0.4 + launch / 700));
      v.hitstop = hs; v.flashT = 7;
      if (a && !isProj) a.hitstop = hs;
      const col = UT.dmgColor(v.damage);
      this.fx.spark(px, py, col, power);
      // impact dessiné du Toy qui frappe (étoile, patte, touches de manette…), plus gros si le coup est fort
      if (a) this.fx.vfx(a, isProj || launch > 1300 ? 'burst' : 'punch', px, py, 62 + power * 90, { flip: dir, life: 14 });
      if (launch > 1300) { this.shake(clamp(launch / 160, 6, 20)); this.fx.ring(px, py, col, 60 + power * 80); }
      if (launch > 1900) this.flash = 4;
      UT.Audio.play('hit', power);
      // vibration de la manette : forte pour celui qui encaisse, légère pour celui qui frappe
      UT.Input.rumble(v.ctrl, 0.25 + power * 0.75, 0.4 + power * 0.5, 70 + power * 170);
      if (a && a !== v) UT.Input.rumble(a.ctrl, 0.08 + power * 0.3, 0.25, 45 + power * 40);
      UT.Pouvoirs.touche(a, v, h, this, isProj, px, py, pouv);
      if (h.onHit) h.onHit(a, v, this);
      if (v.damage >= UT.MAX_HP && !this.finT && this.dernier(v)) { // le coup qui termine le combat : ralenti et zoom
        v.hitstop = Math.min(v.hitstop, 5); if (a) a.hitstop = Math.min(a.hitstop, 5); v.flashT = 3; // l'image ne reste pas figée : il s'envole au ralenti
        this.finT = 72; this.finV = v.id; this.finA = a && a !== v ? a.id : -1; this.flash = 6; this.shake(16); UT.Audio.play('beam');
      }
      return 'hit';
    }

    // la défaite de ce Toy termine-t-elle le combat ?
    dernier(v) {
      if (v.infinite || v.stocks > 1 || this.ending > 0 || this.cfg.scene || this.training) return false;
      const s = new Set();
      for (const f of this.fighters) if (f !== v && !f.out) s.add(this.teams ? 't' + f.team : 'f' + f.id);
      return s.size <= 1;
    }

    viewRect() {
      const z = this.cam.z, W = this.W, H = this.H;
      return { l: this.cam.x - W / 2 / z, r: this.cam.x + W / 2 / z, t: this.cam.y - H / 2 / z, b: this.cam.y + H / 2 / z };
    }

    ko(f, dx, dy) {
      const b = this.stage.blast;
      const v = this.viewRect();
      const dirx = dx !== undefined ? dx : f.x < b.l ? -1 : f.x > b.r ? 1 : 0;
      const diry = dy !== undefined ? dy : f.y > b.b ? 1 : f.y < b.t ? -1 : 0;
      const px = clamp(f.x, v.l + 40, v.r - 40), py = clamp(f.y - 50, v.t + 40, v.b - 40);
      const killer = (f.lastHitBy && f.lastHitBy !== f && this.frame - f.lastHitT < 600) ? f.lastHitBy : null;
      this.fx.ko(px, py, dirx || (diry ? 0 : 1), diry, (killer || f).koFx, !f.infinite && f.stocks <= 1 && this.aliveGroups() <= 2);
      this.shake(24);
      this.flash = 8;
      UT.Audio.play('ko');
      UT.Input.rumble(f.ctrl, 1, 1, 420);
      if (killer) UT.Input.rumble(killer.ctrl, 0.5, 0.6, 200);
      f.stats.falls++;
      if (killer) killer.stats.kos++;
      if (f.grabbed) { f.grabbed.grabbedBy = null; f.grabbed.setState('air'); f.grabbed = null; }
      if (f.grabbedBy) { f.grabbedBy.grabbed = null; f.grabbedBy = null; }
      if (!f.infinite) f.stocks--;
      f.x = 0; f.y = -3000; f.vx = 0; f.vy = 0; f.move = null; f.state = 'air';
      if (f.golemT > 0) UT.finGolem(f);
      f.trailPts = []; f.bugT = 0; f.slowT = 0; f.paraT = 0; f.charmT = 0; f.fimbuT = 0; f.blindT = 0; f.chapT = 0; f.glisseT = 0; f.poisonT = 0; f.hasteT = 0; f.statueT = 0; f.rireT = 0; f.toileT = 0;
      f.combo = 0; f.pouv = 0; f.elanP = 0; f.laitF = 0; f.touV = null; f.marqN = 0;
      if (!f.infinite && f.stocks <= 0) {
        f.out = true;
        this.elim.push(f);
        const alive = this.aliveGroups();
        if (alive <= 1) { this.ending = 150; this.slow = this.finV !== undefined ? 40 : 70; }
      } else {
        f.respawnT = 80;
      }
    }

    aliveGroups() {
      const s = new Set();
      for (const f of this.fighters) if (!f.out) s.add(this.teams ? 't' + f.team : 'f' + f.id);
      return s.size;
    }

    // ---------------- Boucle ----------------
    update() {
      // en ligne : l'hôte simule et envoie l'état, l'invité affiche l'état reçu
      if (this.cfg.net === 'guest') return UT.Net.guestStep(this);
      if (this.cfg.net === 'host') return UT.Net.hostStep(this);
      this.step();
    }
    step() {
      if (this.paused || this.over) return;
      this.frame++;
      if (this.cutT > 0) { this.cutT--; UT.Duo.attend(this); return; }
      if (this.finT > 0) { this.finT--; if (this.finT > 0 && this.finT % 4 !== 0) { if (this.finT % 2) this.fx.update(); if (this.flash > 0) this.flash--; this.shakeAmt *= 0.86; return; } } // le dernier coup : tout va quatre fois moins vite
      if (this.slow > 0) { this.slow--; if (this.slow % 3 !== 0) { this.fx.update(); return; } }
      if (this.countdown > 0) {
        this.countdown--;
        const n = Math.ceil(this.countdown / 60);
        if (this.countdown > 20 && n !== this.lastCount && n <= 3) { this.lastCount = n; UT.Audio.play('count', n); }
        if (this.countdown === 20) { UT.Audio.play('go', 1); for (const f of this.fighters) f.locked = false; }
      }
      if (this.timeLeft > 0 && this.countdown <= 20 && !this.ending) {
        this.timeLeft--;
        if (this.timeLeft === 0) { this.ending = 60; }
      }
      for (const f of this.fighters) if (f.ctrl && f.ctrl.think) f.ctrl.think(this);
      for (const f of this.fighters) f.update(this);
      this.resolveHits();
      for (const p of this.projs) p.update(this);
      UT.melange(this); // attaques qui se mélangent
      this.resolveProj();
      UT.Mouv.stepMinions(this);
      if (this.soldats) UT.Soldats.step(this); // Soldats-Clés (mode Histoire)
      UT.Mouv.stepCrazy(this);
      UT.Duo.step(this);
      UT.Arenes.step(this); // vague, gabians, ballons…
      this.projs = this.projs.filter(p => !p.dead);
      const b = this.stage.blast;
      for (const f of this.fighters) {
        if (f.out || f.respawnT > 0) continue;
        if (f.x < b.l || f.x > b.r || f.y > b.b || f.y < b.t) { this.ko(f); continue; }
        // plus de PV : K.O. sur place
        if (f.damage >= UT.MAX_HP) {
          if (this.finT > 0) continue; // on savoure le dernier coup avant le K.O.
          this.fx.text('K.O. !', f.x, f.y - 150, '#ff3d5a');
          this.ko(f, Math.sign(f.vx) || -f.facing || 1, -0.4);
          continue;
        }
        // tombé dans l'eau (ou dans le vide) du décor : on perd une vie
        for (const hz of this.stage.hazards || []) {
          if (f.x > hz.l && f.x < hz.r && f.y > hz.y) { if (hz.kind === 'water') { this.fx.splash(f.x, hz.y); UT.Audio.play('splash'); } this.ko(f); break; }
        }
      }
      this.fx.update();
      if (this.shakeAmt > 0) this.shakeAmt *= 0.86;
      if (this.shakeAmt < 0.3) this.shakeAmt = 0;
      if (this.flash > 0) this.flash--;
      if (this.cfg.tick) this.cfg.tick(this);
      if (this.ending > 0) {
        this.ending--;
        if (this.ending === 0) this.finish();
      }
    }

    resolveHits() {
      for (const a of this.fighters) {
        const hits = a.activeHits();
        if (!hits) continue;
        for (const hb of hits) {
          const fxKey = 'fx:' + hb.key;
          if (!a.hitSet.has(fxKey)) {
            a.hitSet.add(fxKey);
            const kind = hb.h.fx || 'arc';
            // coups en arc : le croissant de la planche fx du Toy, qui suit le coup
            const drawn = kind === 'arc' && this.fx.vfx(a, 'arc', hb.h.x, hb.h.y, Math.max(hb.w, hb.h2) * 1.35, { follow: a, life: 12 });
            if (kind !== 'none' && !drawn) this.fx.slash(a, hb, a.pal.energy, kind);
          }
          for (const v of this.fighters) {
            if (v === a || !v.canBeHit()) continue;
            if (this.teams && v.team === a.team) continue;
            const key = v.id + ':' + hb.key;
            if (a.hitSet.has(key)) continue;
            const r = v.hurtbox();
            if (hb.x < r.x + r.w && hb.x + hb.w > r.x && hb.y < r.y + r.h && hb.y + hb.h2 > r.y) {
              a.hitSet.add(key);
              const dir = hb.h.away ? (Math.sign(v.x - a.x) || a.facing) : a.facing;
              this.hitFighter(a, v, hb.h, dir, (hb.cx + v.x) / 2, (hb.cy + v.centerY) / 2, false);
              if (a.state !== 'attack') break;
            }
          }
        }
      }
    }

    resolveProj() {
      for (const p of this.projs) {
        if (p.dead || p.inerte || p.t < (p.arme || 0)) continue;
        for (const v of this.fighters) {
          if (v === p.owner || v.out || v.respawnT > 0) continue;
          if (this.teams && v.team === p.team) continue;
          if (!p.mouv && !p.aura && !p.fixe && !p.orbite && UT.enRenvoi(v, p)) { this.renvoie(v, p); break; }
          if (!v.canBeHit()) continue;
          const cd = p.hitCD.get(v.id) || 0;
          if (cd > this.frame) continue;
          const r = v.hurtbox();
          const cx = clamp(p.x, r.x, r.x + r.w), cy = clamp(p.y, r.y, r.y + r.h);
          if ((cx - p.x) ** 2 + (cy - p.y) ** 2 < p.r * p.r) {
            if (p.aura) { p.aura(p.owner, v, this); p.hitCD.set(v.id, this.frame + 20); continue; } // nuage toxique : un effet, pas un coup
            if (p.mouv) { // Toy Mouv : traverse tout le monde, un seul coup chacun, jamais renvoyé
              p.hitCD.set(v.id, this.frame + 9999);
              this.hitFighter(p.owner, v, p.h, p.dir, v.x - p.dir * 20, v.centerY, true);
              continue;
            }
            const last = p.hitsLeft === 1 && p.finalH;
            const res = this.hitFighter(p.owner, v, last ? p.finalH : p.h, p.dir, p.x, p.y, true);
            if (res === 'block' || res === 'counter') { p.pop(this, 0.6); break; }
            p.hitsLeft--;
            p.hitCD.set(v.id, this.frame + (p.every || 999));
            if (p.hitsLeft <= 0) p.pop(this, 1); else p.touche(v, this);
            break;
          }
        }
      }
    }

    // une attaque spéciale renvoie le projectile à son lanceur
    renvoie(v, p) {
      const vers = p.owner && !p.owner.out ? Math.sign(p.owner.x - v.x) : 0;
      p.dir = vers || -p.dir;
      p.vx = p.dir * Math.max(520, Math.abs(p.vx) * 1.2); p.vy = Math.min(0, p.vy) * 0.5;
      p.owner = v; p.team = v.team; p.t = 0; p.retour = null; p.hitCD.clear();
      const R = v.move && v.move.renvoi;
      this.fx.text(R && R.texte || 'RENVOYÉ !', v.x, v.y - 150, v.pal.energy2);
      this.fx.ring(p.x, p.y, v.pal.energy, 70);
      if (R && R.fx) this.fx.vfx(v, R.fx, 70, -62, 130, { follow: v, life: 24 });
      this.shake(4);
      UT.Audio.play('parry');
    }

    finish() {
      if (this.over) return;
      this.over = true;
      // classement : vivants (plus de vies, moins de dégâts) puis éliminés (dernier éliminé d'abord)
      const alive = this.fighters.filter(f => !f.out).sort((a, b) => (b.stocks - a.stocks) || (a.damage - b.damage));
      const ranking = alive.concat(this.elim.slice().reverse());
      let winnerTeam = null;
      if (this.teams && ranking.length) winnerTeam = ranking[0].team;
      const winners = this.teams ? ranking.filter(f => f.team === winnerTeam) : ranking.slice(0, 1);
      ranking.forEach((f, i) => f.place = i + 1);
      this._winners = winners.map(f => f.id); this._winTeam = winnerTeam; // envoyés aux joueurs en ligne
      const moi = this.fighters.find(f => f.human && f.ctrl && f.ctrl.type === 'p1');
      const perdu = moi && !winners.includes(moi);
      UT.Audio.play('victory', this.cfg.triste ? 2 : perdu ? 1 : 0); // la grande fanfare, seulement si on gagne
      if (moi && !perdu && !this.cfg.triste) UT.Audio.play('voix');
      if (this.cfg.onEnd) this.cfg.onEnd({ ranking, winners, winnerTeam, match: this });
    }

    // ---------------- Caméra ----------------
    // le Toy à suivre : celui du joueur, s'il est seul devant cet écran. À plusieurs, ou pendant un Toy Mouv, on cadre tout le monde
    suivi() {
      const grand = this.stage.grande; // très grande arène : toujours suivre quelqu'un, sinon tout devient minuscule
      if (UT.Save.data.settings.suivre === false && !grand) return null;
      let moi = null;
      for (const f of this.fighters) {
        if (f.move && f.move.mouv && !f.out) return null;
        if (!f.human || !f.ctrl || f.ctrl.type === 'net') continue;
        if (moi) return null; moi = f;
      }
      if (grand && (!moi || moi.out)) { // éliminé : on regarde un Toy encore en jeu
        if (!this._vu || this._vu.out) this._vu = this.fighters.find(f => !f.out);
        moi = this._vu;
      }
      return moi && !moi.out && !(moi.respawnT > 0) ? moi : null;
    }
    updateCamera() {
      const b = this.stage.blast;
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, n = 0;
      for (const f of this.fighters) {
        if (f.out || f.respawnT > 0) continue;
        const x = clamp(f.x, b.l + 250, b.r - 250), y = clamp(f.y, b.t + 300, b.b - 100);
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, y - 110); maxY = Math.max(maxY, y);
        n++;
      }
      if (!n) { minX = -400; maxX = 400; minY = -300; maxY = 0; }
      const m = this.stage.main;
      if (this.stage.camSpan) {
        const c = (minX + maxX) / 2, h = this.stage.camSpan / 2;
        minX = Math.min(minX, c - h); maxX = Math.max(maxX, c + h);
      } else { minX = Math.min(minX, m.x + 200); maxX = Math.max(maxX, m.x + m.w - 200); }
      if (this.stage.camBas) maxY = Math.max(maxY, this.stage.camBas); // on veut voir ce qu'il y a sous l'arène (la Picasso)
      const needW = (maxX - minX) + 620, needH = (maxY - minY) + (this.stage.camMarge || 560);
      let z = Math.min(this.W / needW, this.H / needH);
      z = clamp(z, this.W / 2600, this.W / 1350);
      // laisse de la place en haut pour l'interface
      const hud = 90 * (this.W / (UT.Screen.w || this.W)) / z;
      let cx = (minX + maxX) / 2, cy = (minY + maxY) / 2 - 20 - hud * 0.5;
      const MOI = this.suivi();
      if (MOI) { // au centre, un peu tourné vers l'adversaire le plus proche ; la vue s'élargit pour le garder à l'écran
        let v = null, d = 1e9;
        for (const f of this.fighters) if (f !== MOI && !f.out && !(f.respawnT > 0) && !(this.cfg.mode === 'teams' && f.team === MOI.team)) { const q = Math.hypot(f.x - MOI.x, f.y - MOI.y); if (q < d) { d = q; v = f; } }
        // s'il sort du terrain, la caméra s'arrête au bord et ne le suit pas dehors
        const x = clamp(MOI.x, m.x, m.x + m.w), y = clamp(MOI.y, b.t + 320, this.stage.camBas || m.y), dx = v ? v.x - x : 0, dy = v ? clamp(v.y, b.t + 200, b.b - 100) - y : 0;
        const larg = clamp(Math.abs(dx) * 1.5 + 560, 1200, 1700), haut = clamp(Math.abs(dy) * 1.4 + 480, 640, 900);
        z = Math.min(this.W / larg, this.H / haut);
        cx = x + clamp(dx * 0.28, -240, 240); cy = y - 95 + clamp(dy * 0.25, -110, 110) - 45 * (this.W / (UT.Screen.w || this.W)) / z;
        if (this.stage.camBas) cy = Math.max(cy, this.stage.camBas + 40 - this.H / 2 / z);
      }
      const FV = this.finT > 0 && this.fighters[this.finV];
      if (FV) { // gros plan sur le dernier coup
        const FA = this.fighters[this.finA], pres = FA && Math.abs(FA.x - FV.x) < 520;
        z = this.W / 820; cx = pres ? (FV.x * 2 + FA.x) / 3 : FV.x; cy = FV.y - 80;
      }
      const vw = this.stage.view;
      if (vw) {
        z = Math.max(z, this.W / (vw.r - vw.l), this.H / (vw.b - vw.t));
        const hw = this.W / (2 * z), hh = this.H / (2 * z);
        cx = Math.max(vw.l + hw, Math.min(vw.r - hw, cx));
        cy = Math.max(vw.t + hh, Math.min(vw.b - hh, cy));
      }
      const s = this.camStep || 1, kz = 1 - Math.pow(FV ? 0.8 : 0.93, s), kp = 1 - Math.pow(FV ? 0.76 : 0.91, s);
      this.cam.z += (z - this.cam.z) * kz;
      this.cam.x += (cx - this.cam.x) * kp;
      this.cam.y += (cy - this.cam.y) * kp;
      if (vw) { // pendant le mouvement aussi, jamais plus loin que le bord du décor
        const c = this.cam; c.z = Math.max(c.z, this.W / (vw.r - vw.l), this.H / (vw.b - vw.t));
        const hw = this.W / (2 * c.z), hh = this.H / (2 * c.z);
        c.x = Math.max(vw.l + hw, Math.min(vw.r - hw, c.x)); c.y = Math.max(vw.t + hh, Math.min(vw.b - hh, c.y));
      }
    }

    // ---------------- Rendu ----------------
    // position de chaque objet avant le pas de simulation (pour l'interpolation)
    snap() {
      for (const f of this.fighters) { f.px = f.x; f.py = f.y; }
      for (const p of this.projs) { p.px = p.x; p.py = p.y; }
      for (const m of this.minions) { m.px = m.x; m.py = m.y; }
      if (this.soldats) for (const L of [this.soldats, this.boulets]) for (const m of L) { m.px = m.x; m.py = m.y; }
    }
    // dessine entre l'état précédent et l'état actuel (a = 0..1) : mouvement fluide même à 120/144 Hz
    render(ctx, W, H, dpr) {
      const a = this.paused ? 1 : (this.lerpA === undefined ? 1 : this.lerpA);
      if (a >= 0.999) return this.renderFrame(ctx, W, H, dpr);
      const saved = [];
      const lerp = o => {
        if (o.px === undefined) return;
        const dx = o.x - o.px, dy = o.y - o.py;
        if (dx * dx + dy * dy > 90000) return; // téléportation / réapparition : pas d'interpolation
        saved.push(o, o.x, o.y);
        o.x = o.px + dx * a; o.y = o.py + dy * a;
      };
      for (const f of this.fighters) lerp(f);
      for (const p of this.projs) lerp(p);
      for (const m of this.minions) lerp(m);
      if (this.soldats) for (const L of [this.soldats, this.boulets]) for (const m of L) lerp(m);
      try { this.renderFrame(ctx, W, H, dpr); }
      finally { for (let i = 0; i < saved.length; i += 3) { saved[i].x = saved[i + 1]; saved[i].y = saved[i + 2]; } }
    }
    renderFrame(ctx, W, H, dpr) {
      this.W = W; this.H = H;
      if (this.frame < 2) {
        const m = this.stage.main;
        this.cam.x = m.x + m.w / 2; this.cam.y = -200; this.cam.z = W / 1900;
      }
      if (!this.paused) this.updateCamera();
      const t = this.frame;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (!this._hdAsked) { this._hdAsked = true; UT.wantStageHD && UT.wantStageHD(this.stage.id); UT.Arenes.charge(this); } // HD du terrain joué seulement
      this.stage.bg(ctx, W, H, this.cam, t);
      if (this.cfg.night) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(8,14,62,${this.cfg.night === true ? 0.56 : this.cfg.night})`; ctx.fillRect(0, 0, W, H); } // la nuit (mode Histoire)
      const sx = this.shakeAmt ? (Math.random() - 0.5) * this.shakeAmt * 2 : 0;
      const sy = this.shakeAmt ? (Math.random() - 0.5) * this.shakeAmt * 2 : 0;
      const z = this.cam.z;
      ctx.setTransform(z, 0, 0, z, W / 2 - this.cam.x * z + sx * dpr, H / 2 - this.cam.y * z + sy * dpr);

      // plateformes
      for (const p of this.stage.platforms) if (!p.hidden) UT.drawPlatform(ctx, p, this.stage.style, t);
      // Toy Mouv : décor transformé, puis l'attaque derrière les Toys
      const base = ctx.getTransform();
      ctx.setTransform(1, 0, 0, 1, 0, 0); UT.Mouv.drawScene(ctx, this, W, H); UT.Duo.drawScene(ctx, this, W, H);
      ctx.setTransform(base); UT.Mouv.drawBack(ctx, this); UT.Duo.dessine(ctx, this, 'derriere');

      // ombres
      for (const f of this.fighters) {
        if (f.out || f.respawnT > 0 || f.cache) continue;
        let best = null;
        for (const p of this.stage.platforms) {
          if (f.x > p.x && f.x < p.x + p.w && p.y >= f.y - 2 && (!best || p.y < best.y)) best = p;
        }
        if (best) {
          const d = best.y - f.y;
          const a = clamp(1 - d / 500, 0, 1) * 0.35;
          if (a > 0) {
            ctx.fillStyle = 'rgba(0,0,0,' + a + ')';
            ctx.beginPath(); ctx.ellipse(f.x, best.y + 2, 34 * (0.6 + a), 8, 0, 0, Math.PI * 2); ctx.fill();
          }
        }
        // plateforme de réapparition
        if (f.floatT > 0) {
          ctx.fillStyle = f.pcolor; ctx.globalAlpha = 0.7;
          ctx.beginPath(); ctx.ellipse(f.x, f.y + 4, 46, 10, 0, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      if (this.finT > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(14,8,26,${0.62 * Math.min(1, this.finT / 12, (74 - this.finT) / 6)})`; ctx.fillRect(0, 0, W, H); ctx.setTransform(base); } // le décor s'assombrit pour le dernier coup
      if (this.cfg.dessous) this.cfg.dessous(ctx); // objets d'un couloir (mode Histoire)
      UT.Arenes.dessine(ctx, this);
      UT.Mouv.drawMinions(ctx, this);
      if (this.soldats) UT.Soldats.dessine(ctx, this);
      // combattants
      const order = this.fighters.slice().sort((a, b) => (a.human ? 1 : 0) - (b.human ? 1 : 0));
      for (const p of this.projs) if (p.drawFond) p.drawFond(ctx);
      for (const f of order) this.drawFighter(ctx, f, t);
      for (const p of this.projs) p.draw(ctx, t);
      UT.Mouv.drawFront(ctx, this);
      if (UT.Nouveaux) UT.Nouveaux.devant(ctx, this);
      UT.Duo.dessine(ctx, this, 'devant');
      UT.Arenes.devant(ctx, this);
      if (this.cfg.dessus) this.cfg.dessus(ctx);
      if (this.stage.fg) {
        ctx.setTransform(z, 0, 0, z, W / 2 - this.cam.x * z, H / 2 - this.cam.y * z);
        this.stage.fg(ctx);
        ctx.setTransform(z, 0, 0, z, W / 2 - this.cam.x * z + sx * dpr, H / 2 - this.cam.y * z + sy * dpr);
      }
      if (this.arn) { const T = ctx.getTransform(); ctx.setTransform(1, 0, 0, 1, 0, 0); UT.Arenes.voile(ctx, this, W, H); ctx.setTransform(T); }
      this.fx.draw(ctx);
      UT.Mouv.drawNoir(ctx, this); // la chéchia sur les yeux : par-dessus tout, sauf les barres de vie

      if (UT.Save.data.settings.hitboxes) this.drawDebug(ctx);

      // interface
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!this.cfg.scene && !(this.finT > 0)) this.drawHUD(ctx, W / dpr, H / dpr);
      if (!(this.finT > 0)) UT.Arenes.panneau(ctx, this, W / dpr, H / dpr);
      UT.Mouv.drawCut(ctx, this, W / dpr, H / dpr);
      UT.Duo.drawInvite(ctx, this, W / dpr, H / dpr);
      UT.Mouv.syncButton(this);
      if (this.flash > 0) {
        ctx.fillStyle = 'rgba(255,255,255,' + (this.flash / 12) + ')';
        ctx.fillRect(0, 0, W / dpr, H / dpr);
      }
    }

    drawFighter(ctx, f, t) {
      if (f.out || f.respawnT > 0 || f.cache || UT.Duo.dedans(f)) return; // cache : dessiné par une cinématique
      // sid : jeu de sprites de la forme actuelle (Toyran transformé = toyran_t)
      const SP = UT.Sprites, sid = f.sprId || f.charId, useSpr = SP.ready && SP.chars[sid];
      // en cinématique, le Toy est dessiné comme les autres personnages : ni halo de joueur, ni double transparent
      const nu = !!this.cine;
      if (!nu) for (const tp of f.trailPts) {
        if (useSpr && tp.spr) SP.draw(ctx, sid, SP.get(sid, tp.spr[0], tp.spr[1]), { x: tp.x, y: tp.y, facing: tp.facing, rot: tp.pose.rot, tint: f.pal.energy, alpha: tp.a * 0.6 });
        else UT.Draw.fighter(ctx, { x: tp.x, y: tp.y, facing: tp.facing, pose: tp.pose, pal: f.pal, tint: f.pal.energy, alpha: tp.a * 0.7 });
      }
      let ox = 0;
      if (f.state === 'attack' && f.move && f.move.id === 'lourd' && f.moveT < f.move.go) ox = (Math.random() - 0.5) * Math.min(5, f.petK * 0.1); // il tremble en armant son coup lourd
      if (f.hitstop > 0 && f.flashT > 0) ox = (Math.random() - 0.5) * 8;
      let alpha = 1;
      if (f.invuln > 0 && Math.floor(f.invuln / 4) % 2 === 0) alpha = 0.45;
      if (f.intangible > 0 && (f.state === 'dodge' || f.state === 'airdodge')) alpha = 0.55;
      if (f.fumee !== undefined) alpha *= f.fumee; // le Petit Sournois, presque invisible (js/origines.js)
      let sqx = 1, sqy = 1;
      if (f.state === 'land') { const k = 1 - f.stateT / Math.max(1, f.landT); sqx = 1 + 0.12 * k; sqy = 1 - 0.12 * k; }
      else if (f.state === 'air' && f.airT < 8 && f.vy < 0) { const k = 1 - f.airT / 8; sqx = 1 - 0.1 * k; sqy = 1 + 0.12 * k; }
      const glow = f.state === 'attack' && f.move && /spec|mouv/.test(f.move.id);
      // halo doux pour bien voir chaque Toy, même sur une arène sombre
      if (!nu && UT.Mouv.ready(f)) ctx.drawImage(halo('#ffd23f'), f.x - 130, f.y - 190, 260, 260); // jauge pleine
      if (!nu && !(f.fumee < 0.9)) ctx.drawImage(halo(f.pcolor), f.x - 95, f.y - 155, 190, 190);
      const o = { x: f.x + ox, y: f.y, facing: f.facing, pose: f.pose, pal: f.pal, vy: f.vy, expr: f.expr, blink: f.blinkT < 8, glow, alpha, sqx, sqy };
      const coup = f.state === 'attack' && f.move;
      UT.Pouvoirs.dessous(ctx, f, this);
      if (coup && coup.dessous) coup.dessous(ctx, f, this); // ce que le coup dessine derrière lui (éponge, chéchia tenue)
      if (useSpr) {
        const pk = SP.pick(f), fr = SP.get(sid, pk[0], pk[1]);
        let sx = sqx, sy = sqy, dx = 0, dy = 0, lean = 0, pop = 0;
        const st = f.state, em = st === 'taunt' && !f.poseForce ? UT.Cosmo.pas(f.emote.id, f.stateT) : null;
        if (em) { dx = (em.dx || 0) * f.facing; dy = em.dy || 0; sx *= em.sx || 1; sy *= em.sy || 1; UT.Cosmo.fond(ctx, f); }
        if (st === 'idle') sy *= 1 + Math.sin(t * 0.08 + f.slot) * 0.012;
        if (st === 'run') { dy = -Math.abs(Math.sin(f.runT * Math.PI / 5)) * 3; lean = 4 * Math.min(1, Math.abs(f.vx) / f.ch.runSpeed); }
        if (st === 'air' && !f.pose.rot) lean = Math.max(-1, Math.min(1, f.vx * f.facing / f.ch.airSpeed)) * 7 + Math.max(-4, Math.min(4, f.vy / 250));
        if (st === 'hitstun' || st === 'grabbed') lean = -8;
        // attaques : recul pendant la préparation, puis impact (élan vers l'avant + étirement)
        let mp = null;
        if (st === 'attack' && f.move && f.move.kf && f.move.kf.length > 1) {
          mp = SP.kfPos(f.move, f.moveT);
          if (mp.i === 0) {
            const w = mp.k;
            dx -= f.facing * 6 * w; sx *= 1 - 0.04 * w; sy *= 1 + 0.03 * w;
          } else {
            const since = f.moveT - f.move.kf[1][0];
            pop = Math.max(0, 1 - since / 8);
            const e = pop * pop;
            dx += f.facing * 14 * e; sx *= 1 + 0.12 * e; sy *= 1 - 0.07 * e;
          }
        }
        // transition douce entre deux images d'actions différentes
        const key = pk[0] + pk[1];
        if (f._sprKey !== key) {
          if (!em && f._sprFr && f._sprKey && f._sprKey.replace(/\d+$/, '') !== pk[0]) { f._sprPrev = f._sprFr; f._sprPrevT = this.frame; }
          f._sprKey = key; f._sprFr = fr;
        }
        const so = { x: o.x + dx, y: o.y + dy - (coup && coup.hausse ? coup.hausse(f) : 0) + (st === 'down' ? 4 : 0) - (f.rireT > 0 ? Math.abs(Math.sin(t * 0.45)) * 9 : 0), facing: f.facing * (em && em.flip || 1), rot: f.pose.rot + (em && em.rot || 0) + (st === 'grabbed' ? f.holdR || 0 : 0) + (f.rireT > 0 ? Math.sin(t * 0.45) * 11 : 0), lean, alpha, sqx: sx, sqy: sy, skin: f.skinId };
        if (glow) {
          const gg = ctx.createRadialGradient(f.x + f.facing * 30, f.y - 60, 4, f.x + f.facing * 30, f.y - 60, 80);
          gg.addColorStop(0, f.pal.energy + '66'); gg.addColorStop(1, f.pal.energy + '00');
          ctx.fillStyle = gg; ctx.fillRect(f.x - 80 + f.facing * 30, f.y - 140, 160, 160);
        }
        // traînée d'énergie derrière le coup (effet de vitesse)
        if (pop > 0) {
          const prevPk = SP.moveFrame(f.move, f.moveT, mp.i - 1, sid, f), pfr = SP.get(sid, prevPk[0], prevPk[1]);
          SP.draw(ctx, sid, pfr, Object.assign({}, so, { x: so.x - f.facing * 10, tint: f.pal.energy, alpha: alpha * 0.35 * pop }));
          SP.draw(ctx, sid, fr, Object.assign({}, so, { x: so.x - f.facing * 22 * pop, tint: f.pal.energy2 || f.pal.energy, alpha: alpha * 0.3 * pop }));
        }
        // aura d'énergie pendant les attaques spéciales
        if (glow) {
          const pulse = 0.5 + 0.5 * Math.sin(t * 0.5);
          SP.draw(ctx, sid, fr, Object.assign({}, so, { sqx: sx * 1.06, sqy: sy * 1.04, tint: f.pal.energy, alpha: alpha * (0.25 + 0.2 * pulse) }));
        }
        // contour lumineux à la couleur du joueur
        const idleC = st === 'idle' && pk[0] === 'idle' && !f.poseForce && !(f.transfoT > 0) ? SP.idleCycle(sid, t + f.slot * 17, 10) : null;
        const baseFr = idleC ? SP.get(sid, 'idle', idleC.a) : fr;
        if (!nu && st !== 'attack' && st !== 'dodge' && st !== 'airdodge') SP.drawRim(ctx, sid, baseFr, so, f.pcolor, 0.5 * alpha);
        const ft = this.frame - (f._sprPrevT || -99);
        if (!this.cfg.scene && f._sprPrev && ft < 5 && st !== 'attack' && !em) SP.draw(ctx, sid, f._sprPrev, Object.assign({}, so, { alpha: alpha * 0.5 * (1 - ft / 5) }));
        if (idleC) SP.drawBlend(ctx, sid, baseFr, SP.get(sid, 'idle', idleC.b), idleC.k, so);
        else SP.draw(ctx, sid, fr, so);
        if (em) UT.Cosmo.devant(ctx, f);
        if (f.golemT > 0 && !f.sprId && !f.ch.mue) SP.draw(ctx, sid, fr, Object.assign({}, so, { tint: '#8a4f22', alpha: alpha * 0.62 })); // golem de bois dont les images ne sont pas encore chargées
        if (f.gelT > 0 || f.froidT > 0) SP.draw(ctx, sid, fr, Object.assign({}, so, { tint: '#8fdcff', alpha: alpha * (f.gelT > 0 ? 0.62 : 0.3 * Math.min(1, f.froidT / 20)) })); // refroidi ou gelé
        if (f.statueT > 0) SP.draw(ctx, sid, fr, Object.assign({}, so, { tint: '#d9a233', alpha: alpha * 0.55 })); // figurine dorée
        // poussière de course
        if (st === 'run' && f.grounded && Math.abs(f.vx) > 300 && f._dustF !== this.frame && this.frame % 9 === 0) {
          f._dustF = this.frame;
          if (this.fx.dust) this.fx.dust(f.x - f.facing * 18, f.y, -f.facing, 0.55);
        }
        if (f.flashT > 0) SP.draw(ctx, sid, fr, Object.assign({}, so, { tint: '#ffffff', alpha: alpha * f.flashT / 10 }));
      } else {
        UT.Draw.fighter(ctx, o);
        if (f.flashT > 0) UT.Draw.fighter(ctx, Object.assign({}, o, { tint: '#ffffff', alpha: f.flashT / 10 }));
      }
      // bouclier
      if (f.state === 'guard') {
        const r = 40 + f.guardMeter * 0.35;
        ctx.save();
        ctx.globalAlpha = 0.28 + (f.stateT <= 8 ? 0.3 : 0);
        ctx.fillStyle = f.pcolor;
        ctx.beginPath(); ctx.arc(f.x, f.y - 56, r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.9; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
        ctx.restore();
      }
      // étourdi
      if (f.state === 'dizzy' && !useSpr) {
        for (let i = 0; i < 3; i++) {
          const a = t * 0.12 + i * 2.1;
          this.drawStar(ctx, f.x + Math.cos(a) * 30, f.y - f.ch.h - 18 + Math.sin(a) * 8, 8, '#ffe14d');
        }
      }
      if (this.cfg.scene || (f.state === 'taunt' && f.stateT > 4) || f.fumee < 0.5) return; // emote, couloir ou cinématique : pas d'étiquette
      // indicateur joueur
      const iy = f.y - f.ch.h - 40 + (f.state === 'crouch' ? 25 : 0) - (f.state === 'attack' && f.move && f.move.hausse ? f.move.hausse(f) * 0.8 : 0) - (f.state === 'attack' && f.move && f.move.haut ? f.move.haut(f) : 0);
      ctx.fillStyle = f.pcolor; ctx.strokeStyle = UT.Draw.OUT; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(f.x - 10, iy - 12); ctx.lineTo(f.x + 10, iy - 12); ctx.lineTo(f.x, iy); ctx.closePath(); ctx.fill(); ctx.stroke();
      UT.Draw.texte(ctx, f.label, f.x, iy - 18, 18, f.pcolor, { trait: 5, net: 36, pour: 18, bas: true });
    }

    drawStar(ctx, x, y, r, c) {
      ctx.fillStyle = c; ctx.strokeStyle = UT.Draw.OUT; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
        ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    drawDebug(ctx) {
      ctx.lineWidth = 2;
      for (const f of this.fighters) {
        if (f.out || f.respawnT > 0) continue;
        const r = f.hurtbox();
        ctx.strokeStyle = f.intangible > 0 ? '#3f6' : '#ff0';
        ctx.strokeRect(r.x, r.y, r.w, r.h);
        const hs = f.activeHits();
        if (hs) { ctx.fillStyle = 'rgba(255,0,0,0.4)'; for (const h of hs) ctx.fillRect(h.x, h.y, h.w, h.h2); }
      }
      const b = this.stage.blast;
      ctx.strokeStyle = 'rgba(255,0,0,0.6)'; ctx.strokeRect(b.l, b.t, b.r - b.l, b.b - b.t);
    }

    // carte réduite d'un adversaire en mêlée : portrait, nom, vies, points de vie
    petiteCarte(ctx, f, x, y, s) {
      const cw = 108 * s, ch = 70 * s, k = f.out ? 0 : UT.hpOf(f) / UT.maxHpOf(f);
      ctx.save();
      ctx.globalAlpha = f.out ? 0.4 : 1;
      ctx.fillStyle = 'rgba(10,14,40,0.78)'; ctx.strokeStyle = f.pcolor; ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.moveTo(x + 8 * s, y); ctx.lineTo(x + cw, y); ctx.lineTo(x + cw - 8 * s, y + ch); ctx.lineTo(x, y + ch); ctx.closePath(); ctx.fill(); ctx.stroke();
      const px = x + 28 * s, py = y + 25 * s, tr = f.flashT > 0 ? (Math.random() - 0.5) * 5 * s : 0;
      ctx.fillStyle = UT.dmgColor(f.damage); ctx.beginPath(); ctx.arc(px + tr, py, 20 * s, 0, Math.PI * 2); ctx.fill();
      UT.Assets.portrait(ctx, f.portraitId || f.charId, px + tr, py, 17 * s);
      ctx.textAlign = 'left'; ctx.fillStyle = f.or ? '#ffd23f' : '#fff'; ctx.font = `900 ${12 * s}px "Lilita One", "Arial Black", sans-serif`;
      let nom = f.name; while (nom.length > 2 && ctx.measureText(nom).width > 46 * s) nom = nom.slice(0, -1);
      ctx.fillText(nom, x + 53 * s, y + 16 * s);
      if (f.out) { ctx.fillStyle = '#ff6b6b'; ctx.fillText('K.O.', x + 53 * s, y + 35 * s); }
      else for (let i = 0; i < Math.min(f.stocks, 5); i++) {
        ctx.fillStyle = f.pcolor; ctx.strokeStyle = UT.Draw.OUT; ctx.lineWidth = 1.5 * s;
        ctx.beginPath(); ctx.arc(x + (57 + i * 9.5) * s, y + 34 * s, 4 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      const bx = x + 9 * s, by = y + 53 * s, bw = 86 * s, bh = 9 * s;
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx - 2 * s, by - 2 * s, bw + 4 * s, bh + 4 * s);
      ctx.fillStyle = k > 0.6 ? '#3fd463' : k > 0.3 ? '#f2b824' : '#e8394a'; ctx.fillRect(bx, by, bw * k, bh);
      ctx.restore();
    }

    drawHUD(ctx, W, H) {
      const n = this.fighters.length;
      // mêlée générale : ma carte en grand, les autres en petit
      const foule = n > 4, MOI = foule && this.fighters.find(f => f.human && f.ctrl && f.ctrl.type === 'p1');
      const s = foule ? Math.min(1.1, W * 0.97 / (n * 108 + (MOI ? 82 : 0) + (n - 1) * 8)) : clamp(W / 1100, 0.6, 1.1);
      const cw = 190 * s, ch = 70 * s, gap = (foule ? 8 : 12) * s;
      const total = foule ? n * 108 * s + (MOI ? 82 * s : 0) + (n - 1) * gap : n * cw + (n - 1) * gap;
      let x0 = (W - total) / 2;
      const y0 = 12 * s + (UT.App && UT.App.touchOn ? 0 : 0);
      const showPct = UT.Save.data.settings.showPct || this.training;
      ctx.textBaseline = 'middle';
      for (let i = 0; i < n; i++) {
        const f = this.fighters[i];
        const y = y0; let x = x0 + i * (cw + gap);
        if (foule) { x = x0; x0 += (f === MOI ? cw : 108 * s) + gap; if (f !== MOI) { this.petiteCarte(ctx, f, x, y, s); continue; } }
        ctx.save();
        ctx.globalAlpha = f.out ? 0.45 : 1;
        // panneau
        ctx.fillStyle = 'rgba(10,14,40,0.78)';
        ctx.strokeStyle = f.pcolor; ctx.lineWidth = 3 * s;
        ctx.beginPath();
        ctx.moveTo(x + 14 * s, y); ctx.lineTo(x + cw, y); ctx.lineTo(x + cw - 14 * s, y + ch); ctx.lineTo(x, y + ch); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // portrait + couleur des dégâts
        const pr = 28 * s, px = x + 36 * s, py = y + ch / 2;
        const col = UT.dmgColor(f.damage);
        let shake = 0;
        if (f.flashT > 0) shake = (Math.random() - 0.5) * 6 * s;
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(px + shake, py, pr + 5 * s, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 3 * s; ctx.strokeStyle = UT.Draw.OUT; ctx.stroke();
        UT.Assets.portrait(ctx, f.portraitId || f.charId, px + shake, py, pr);
        // nom
        ctx.textAlign = 'left';
        ctx.font = `900 ${15 * s}px "Lilita One", "Arial Black", sans-serif`;
        const nom = f.name.slice(0, 12);
        ctx.fillStyle = '#fff';
        if (f.or || (UT.Compte.brille() && f.human && f.ctrl.type === 'p1')) { // pseudo du créateur : les couleurs du logo défilent
          const l = Math.max(20, ctx.measureText(nom).width), r = x + 72 * s - (1 - performance.now() % 4000 / 4000) * 2 * l, g = ctx.createLinearGradient(r, 0, r + 4 * l, 0);
          for (let q = 0; q <= 8; q++) g.addColorStop(q / 8, ['#ff9a2e', '#ff5fa8', '#b07cff', '#35c8ff'][q % 4]);
          ctx.fillStyle = g;
        }
        ctx.fillText(nom, x + 72 * s, y + 18 * s);
        // barre de points de vie
        const bw = cw - 92 * s, bx = x + 70 * s, by = y + 29 * s, bh = 13 * s;
        const mhp = UT.maxHpOf(f), hp = f.out ? 0 : UT.hpOf(f), k = hp / mhp;
        // la partie perdue reste blanche un instant puis fond doucement
        if (f.hpLag === undefined || f.hpLag < k) f.hpLag = k;
        else f.hpLag = Math.max(k, f.hpLag - Math.max(0.004, (f.hpLag - k) * 0.05));
        const hcol = k > 0.6 ? ['#7dff8a', '#22b34a'] : k > 0.3 ? ['#ffe14d', '#e89a10'] : ['#ff7a7a', '#d8203a'];
        ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(bx - 2 * s, by - 2 * s, bw + 4 * s, bh + 4 * s);
        ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(bx, by, bw * f.hpLag, bh);
        if (k > 0) {
          const hg = ctx.createLinearGradient(0, by, 0, by + bh);
          hg.addColorStop(0, hcol[0]); hg.addColorStop(1, hcol[1]);
          ctx.fillStyle = hg; ctx.fillRect(bx, by, bw * k, bh);
          ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(bx, by, bw * k, bh * 0.32);
          // clignote quand il ne reste presque plus rien
          if (k <= 0.2 && Math.floor(this.frame / 8) % 2) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(bx, by, bw * k, bh); }
        }
        // graduations tous les 25 PV
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        for (let g = 25; g < mhp; g += 25) ctx.fillRect(bx + bw * g / mhp - 0.75 * s, by, 1.5 * s, bh);
        if (showPct) {
          ctx.textAlign = 'right';
          ctx.font = `italic 900 ${16 * s}px "Lilita One", "Arial Black", sans-serif`;
          ctx.lineWidth = 4 * s; ctx.strokeStyle = UT.Draw.OUT;
          const txt = hp + ' PV';
          ctx.strokeText(txt, x + cw - 18 * s, y + 16 * s); ctx.fillStyle = hcol[0]; ctx.fillText(txt, x + cw - 18 * s, y + 16 * s);
        }
        // vies
        ctx.textAlign = 'left';
        if (this.training) {
          ctx.fillStyle = '#9fb3ff'; ctx.font = `900 ${13 * s}px "Arial Black", sans-serif`;
          ctx.fillText('∞', bx, y + 54 * s);
        } else {
          for (let k = 0; k < Math.min(f.stocks, 8); k++) {
            const sx2 = bx + 6 * s + k * 15 * s, sy2 = y + 54 * s;
            ctx.fillStyle = f.pcolor; ctx.strokeStyle = UT.Draw.OUT; ctx.lineWidth = 2 * s;
            ctx.beginPath(); ctx.arc(sx2, sy2, 5.5 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          if (f.out) {
            ctx.fillStyle = '#ff6b6b'; ctx.font = `900 ${13 * s}px "Arial Black", sans-serif`;
            ctx.fillText('ÉLIMINÉ', bx, y + 54 * s);
          }
        }
        // jauge de Toy Mouv
        const mv = UT.Mouv.has(f) && !f.out;
        if (mv) UT.Mouv.drawGauge(ctx, f, x + 4 * s, y + ch + 5 * s, cw - 22 * s, s, this.frame);
        const cy0 = y + ch + (mv ? 31 : 14) * s;
        // combo
        if (f.combo >= 2 && f.comboT > 0) {
          ctx.textAlign = 'center';
          ctx.font = `italic 900 ${17 * s}px "Lilita One", "Arial Black", sans-serif`;
          ctx.lineWidth = 4 * s; ctx.strokeStyle = UT.Draw.OUT;
          const txt = f.combo + ' COUPS !';
          ctx.strokeText(txt, x + cw / 2, cy0);
          ctx.fillStyle = '#ffe14d'; ctx.fillText(txt, x + cw / 2, cy0);
        }
        ctx.restore();
      }

      // chrono
      if (this.timeLeft > 0) {
        const sec = Math.ceil(this.timeLeft / 60);
        const txt = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
        ctx.textAlign = 'center';
        ctx.font = `900 ${20 * s}px "Lilita One", "Arial Black", sans-serif`;
        ctx.lineWidth = 5 * s; ctx.strokeStyle = UT.Draw.OUT;
        ctx.strokeText(txt, W / 2, y0 + ch + 52 * s);
        ctx.fillStyle = sec <= 10 ? '#ff6b6b' : '#fff';
        ctx.fillText(txt, W / 2, y0 + ch + 52 * s);
      }

      // indicateurs hors écran
      const v = this.viewRect();
      const z = this.cam.z, dpr = this.W / W;
      for (const f of this.fighters) {
        if (f.out || f.respawnT > 0) continue;
        const cy = f.y - 56;
        if (f.x > v.l && f.x < v.r && cy > v.t && cy < v.b) continue;
        const sxp = clamp((f.x - this.cam.x) * z / dpr + W / 2, 36, W - 36);
        const syp = clamp((cy - this.cam.y) * z / dpr + H / 2, 100, H - 36);
        ctx.fillStyle = f.pcolor; ctx.strokeStyle = UT.Draw.OUT; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sxp, syp, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        UT.Assets.portrait(ctx, f.portraitId || f.charId, sxp, syp, 21);
      }

      // compte à rebours
      if (this.countdown > 0) {
        const n2 = Math.ceil((this.countdown - 20) / 60);
        const txt = this.countdown > 20 ? String(n2) : 'COMBAT !';
        const k = ((this.countdown - 20) % 60) / 60;
        const sz = (this.countdown > 20 ? 120 + k * 60 : 110) * s;
        UT.Draw.texte(ctx, txt, W / 2, H / 2, sz, ['#fff6a8', '#ffb52e', '#ff5a1f'], { trait: 12, ital: true, net: 200, pour: 140 });
      }
      if (this.ending > 0 && this.aliveGroups() <= 1) {
        UT.Draw.texte(ctx, 'K.O. !', W / 2, H * (this.finV >= 0 ? 0.3 : 0.5), 100 * s, '#ffd34d', { trait: 12, ital: true, net: 200, pour: 100 });
      } else if (this.ending > 0) {
        UT.Draw.texte(ctx, 'TEMPS !', W / 2, H / 2, 90 * s, '#ffd34d', { trait: 12, ital: true, net: 180, pour: 90 });
      }
      ctx.textBaseline = 'alphabetic';
    }
  }

  UT.Match = Match;
  UT.PCOLORS = PCOLORS;
  UT.TEAMCOLORS = TEAMCOLORS; UT.TEAMS = TEAMS;
})();
