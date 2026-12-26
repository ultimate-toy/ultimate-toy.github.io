// ============================================================
//  ULTIMATE TOY - Les invités qui se battent
//  Un combattant de l'histoire seulement : il n'apparaît dans aucun menu, et ses images se chargent juste avant son combat.
//  Images fabriquées par Bande-annonce/outils/coupe-doumbe.js
// ============================================================
(function () {
  'use strict';
  const C = UT.CHARS;

  // Cédric Doumbé : les coups classiques d'un Toy rapide, aucune attaque spéciale (seulement les poings, les pieds et un matelas)
  const de = C.ngako, st = { pv: 100, vit: 105, atk: 118, def: 115, atkSpe: 80, defSpe: 115 }, moves = {};
  for (const k in de.moves) if (!/spec$|^lourd|^mouv|^duo/.test(k)) moves[k] = de.moves[k];
  const doumbe = Object.assign(Object.create(de), {
    id: 'doumbe', name: 'Doumbé', invite: true, noHD: true, splash: null, special: null, moves, golem: null, pouvoir: null, onTick: null,
    pal: Object.assign({}, de.pal, { energy: '#ffb52e', energy2: '#ffe7a6' }),
    stats: st, maxHp: UT.hpFromStat(st.pv), runSpeed: Math.round(400 + 2.2 * st.vit), airSpeed: Math.round((400 + 2.2 * st.vit) * 0.84), dmgMul: 1,
    face: { img: 'assets/Toy/doumbe/doumbe-buste.webp', rect: [0, 0, 512] }
  });
  // non énumérable : UT.CHARS.doumbe marche partout, mais aucune liste de Toys (boutique, casier, salons, bots) ne le montre
  Object.defineProperty(C, 'doumbe', { value: doumbe, enumerable: false });

  UT.Invites = {
    // tout ce qu'il faut avant son combat : ses poses, son portrait et sa planche de dialogue
    charge: id => Promise.race([
      Promise.all([UT.Sprites.chargeForme(id, 'yohan', id), UT.Assets.hd[id] || UT.Assets.loadFace(id, C[id]), UT.Scenes.attend(UT.PNJ[id] ? [UT.PNJ[id].pic] : [])]),
      new Promise(r => setTimeout(r, 12000)) // connexion très lente : on n'attend pas pour toujours
    ]),
    // un bot qui ne se sert que de ses poings et de ses pieds
    poings(f) { const b = f.ctrl, get = b.get.bind(b); b.get = () => { const h = get(); if (h.special || h.mouv) { h.special = h.mouv = false; } return h; }; }
  };
})();
