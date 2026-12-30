// ============================================================
//  ULTIMATE TOY - Bruits des nouveaux Toys : bois, glace, verre, spray, djembé
//  Fabriqués par le jeu lui-même (aucun fichier à télécharger), une seule fois, quand le son démarre.
//  Un choc = quelques résonances qui s'éteignent + un petit clic ; un frottement = du souffle filtré.
// ============================================================
(function () {
  'use strict';
  if (!UT.Nouveaux) return;
  const TAU = Math.PI * 2, R = (a, b) => a + Math.random() * (b - a);
  function atelier(sr) {
    const vide = d => new Float32Array(Math.ceil(d * sr));
    // résonances : [fréquence, force, durée] ; glisse : la hauteur baisse au début (peau de tambour, gros tronc)
    const choc = (x, t0, modes, v, glisse) => {
      const i0 = Math.floor(t0 * sr);
      for (const [f, a, d] of modes) { const n = Math.min(x.length - i0, Math.floor(d * 6 * sr)); let ph = R(0, 0.6); for (let i = 0; i < n; i++) { const t = i / sr; ph += TAU * f * (1 + (glisse || 0) * Math.exp(-t * 32)) / sr; x[i0 + i] += v * a * Math.sin(ph) * Math.exp(-t / d) * Math.min(1, i / 24); } }
    };
    // souffle filtré entre deux hauteurs, sous une enveloppe
    const air = (x, t0, d, bas, haut, v, env) => {
      const i0 = Math.floor(t0 * sr), n = Math.min(x.length - i0, Math.floor(d * sr)), a = 1 - Math.exp(-TAU * haut / sr), b = 1 - Math.exp(-TAU * bas / sr); let p = 0, p2 = 0, q = 0;
      for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; p += a * (w - p); p2 += a * (p - p2); q += b * (p2 - q); x[i0 + i] += v * (p2 - q) * env(i / n, i / sr); }
    };
    const chute = k => u => Math.min(1, u * 60) * Math.exp(-u * k), bosse = u => Math.sin(Math.PI * Math.pow(u, 0.6));
    const bois = (x, t, f, v) => { choc(x, t, [[f, 1, 0.055], [f * 2.02, 0.6, 0.04], [f * 3.4, 0.4, 0.026], [f * 5.6, 0.22, 0.014]], v, 0.12); air(x, t, 0.02, 700, 5200, v * 1.6, chute(5)); };
    const fibre = (x, t, v) => { choc(x, t, [[R(700, 1500), 1, 0.012], [R(1700, 3200), 0.7, 0.008]], v); air(x, t, 0.012, 1200, 7000, v * 2, chute(4)); }; // une fibre qui casse
    const cristal = (x, t, f, v, d) => choc(x, t, [[f, 1, d], [f * 1.51, 0.55, d * 0.7], [f * 2.33, 0.35, d * 0.45]], v);
    const peau = (x, t, f, v, d) => choc(x, t, [[f, 1, d], [f * 1.59, 0.45, d * 0.6], [f * 2.3, 0.25, d * 0.4]], v, 0.5);
    return {
      bois() { const x = vide(0.35); bois(x, 0, R(190, 260), 0.8); return x; },
      buche() { const x = vide(0.6); bois(x, 0, R(140, 165), 0.9); bois(x, R(0.13, 0.17), R(175, 200), 0.45); return x; },
      boiscasse() { const x = vide(0.7), n = 16; bois(x, 0, R(130, 170), 0.8); for (let i = 0; i < n; i++) fibre(x, Math.pow(i / n, 1.5) * 0.42 + R(0, 0.012), R(0.25, 0.6) * (1 - i / n * 0.6)); air(x, 0, 0.3, 500, 4200, 1.1, chute(6)); return x; },
      feuilles() { const x = vide(0.6); for (let i = 0; i < 26; i++) air(x, R(0, 0.45), R(0.02, 0.07), 2600, 9500, R(0.3, 1.1) * 1.5, bosse); return x; },
      racines() { // la terre gronde et le bois grince
        const x = vide(0.95); air(x, 0, 0.9, 30, 190, 3.4, bosse); let ph = 0; for (let i = 0; i < 0.7 * sr; i++) { const t = i / sr, f = 46 + 34 * t + 9 * Math.sin(t * 31); ph += f / sr; if (ph >= 1) { ph -= 1; if (Math.random() < 0.8) choc(x, t, [[R(430, 620), 1, 0.012], [R(1000, 1350), 0.5, 0.008]], 0.2 * Math.sin(Math.PI * t / 0.7)); } } for (let i = 0; i < 6; i++) fibre(x, R(0.05, 0.75), R(0.15, 0.35)); return x;
      },
      gardien() { const x = vide(1.5); choc(x, 0, [[52, 1, 0.3], [83, 0.7, 0.22], [131, 0.4, 0.12]], 1, 0.6); air(x, 0, 1.3, 30, 260, 3, bosse); for (let i = 0; i < 30; i++) fibre(x, R(0, 1.1), R(0.15, 0.45)); for (let i = 0; i < 4; i++) bois(x, 0.1 + i * 0.22, R(90, 150), 0.5); return x; },
      glace() { const x = vide(0.45); cristal(x, 0, R(1900, 2500), 0.45, 0.07); cristal(x, 0.012, R(3300, 4300), 0.3, 0.05); air(x, 0, 0.06, 2200, 11000, 1.5, chute(5)); choc(x, 0, [[R(280, 360), 0.8, 0.03]], 0.6); return x; },
      glacecasse() { const x = vide(0.95); air(x, 0, 0.2, 1500, 12000, 2, chute(6)); choc(x, 0, [[150, 1, 0.06], [260, 0.6, 0.04]], 0.8, 0.4); for (let i = 0; i < 24; i++) cristal(x, 0.01 + Math.pow(Math.random(), 1.7) * 0.6, R(2100, 6800), R(0.06, 0.22), R(0.02, 0.07)); return x; },
      gel() { const x = vide(0.9); for (let i = 0; i < 34; i++) { const t = 0.55 * Math.pow(i / 34, 0.6); choc(x, t, [[R(1800, 5200), 1, 0.007]], R(0.12, 0.35)); air(x, t, 0.008, 3000, 12000, 1.2, chute(3)); } cristal(x, 0.56, 2637, 0.32, 0.12); cristal(x, 0.58, 3951, 0.2, 0.1); return x; },
      froid() { const x = vide(0.42); air(x, 0, 0.42, 700, 3600, 2.1, (u, t) => bosse(u) * (0.85 + 0.15 * Math.sin(t * 90))); for (let i = 0; i < 4; i++) cristal(x, R(0.05, 0.33), R(3000, 6000), 0.06, 0.03); return x; },
      griffe() { const x = vide(0.32); for (let i = 0; i < 3; i++) { air(x, i * 0.022, 0.12, 1800 + i * 700, 9000, 1.5, bosse); cristal(x, 0.03 + i * 0.022, R(2700, 3900), 0.14, 0.035); } return x; },
      spray() { const x = vide(0.32); choc(x, 0, [[1700, 1, 0.004]], 0.4); air(x, 0.012, 0.28, 3200, 13000, 1.7, u => Math.min(1, u * 18) * Math.pow(1 - u, 1.3)); return x; },
      jet() { const x = vide(0.7); choc(x, 0, [[95, 1, 0.07]], 0.7, 0.6); air(x, 0, 0.68, 900, 9500, 2.1, u => Math.min(1, u * 25) * Math.pow(1 - u, 1.6)); return x; },
      flacon() { const x = vide(0.4); cristal(x, 0, R(1250, 1500), 0.5, 0.08); choc(x, 0, [[R(380, 440), 1, 0.03]], 0.4); return x; },
      verre() { const x = vide(0.9); air(x, 0, 0.12, 2500, 13000, 2.2, chute(5)); cristal(x, 0, 1900, 0.4, 0.04); for (let i = 0; i < 20; i++) cristal(x, 0.015 + Math.pow(Math.random(), 1.4) * 0.5, R(2900, 7600), R(0.06, 0.2), R(0.012, 0.04)); air(x, 0.04, 0.5, 700, 3200, 0.7, bosse); return x; },
      bulles() { const x = vide(0.75); for (let i = 0; i < 13; i++) { const i0 = Math.floor(R(0, 0.6) * sr), f = R(260, 620), n = Math.floor(R(0.04, 0.09) * sr); let ph = 0; for (let k = 0; k < n && i0 + k < x.length; k++) { ph += TAU * f * (1 + 1.1 * k / n) / sr; x[i0 + k] += 0.35 * Math.sin(ph) * Math.sin(Math.PI * k / n); } } return x; },
      djembe() { const x = vide(0.6); peau(x, 0, R(74, 80), 1, 0.13); air(x, 0, 0.02, 300, 3000, 1, chute(4)); return x; },
      djembeton() { const x = vide(0.3); peau(x, 0, R(228, 246), 0.7, 0.05); air(x, 0, 0.025, 900, 6000, 1.7, chute(4)); return x; },
      elastique() { const x = vide(0.45); let ph = 0; for (let i = 0; i < x.length; i++) { const u = i / x.length, t = i / sr, f = 150 + 330 * Math.pow(u, 0.7) + 26 * Math.sin(t * 75); ph += TAU * f / sr; x[i] = 0.6 * (Math.sin(ph) + 0.35 * Math.sin(ph * 2) + 0.15 * Math.sin(ph * 3)) * Math.min(1, u * 30) * Math.pow(1 - u, 0.8); } return x; },
      // le dragon : une gorge très grave qui tremble, et la glace qui vibre autour
      dragon() { const x = vide(1.35); let ph = 0, l = 0; for (let i = 0; i < x.length; i++) { const u = i / x.length, t = i / sr, f = (62 + 40 * Math.sin(Math.PI * Math.min(1, u * 1.4))) * (1 + 0.05 * Math.sin(t * 57)); ph = (ph + f / sr) % 1; const s = (2 * ph - 1) * 0.7 + (Math.random() - 0.5) * 0.9; l += 0.11 * (s - l); x[i] = 1.7 * l * bosse(u) * (0.75 + 0.25 * Math.sin(t * 176)); } air(x, 0.05, 1.2, 500, 2600, 1, bosse); for (let i = 0; i < 10; i++) cristal(x, R(0.1, 1), R(2200, 5200), 0.07, 0.05); return x; }
    };
  }
  // volume voulu de chaque bruit (1 = un coup fort)
  const FORCE = { feuilles: 0.5, froid: 0.5, spray: 0.45, griffe: 0.6, glace: 0.7, bois: 0.8, flacon: 0.6, bulles: 0.5, racines: 0.8, gardien: 1, dragon: 1, elastique: 0.5, jet: 0.7 };
  UT.Audio.fabrique(sr => {
    const A = atelier(sr), L = [];
    const regle = (n, x) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); const k = 0.8 * (FORCE[n] || 0.85) / (m || 1), q = Math.min(400, x.length); for (let i = 0; i < x.length; i++) x[i] *= k; for (let i = 0; i < q; i++) x[x.length - 1 - i] *= i / q; return x; };
    for (let v = 0; v < 3; v++) for (const n in A) L.push([n, () => regle(n, A[n]())]); // d'abord un de chaque, puis les variantes
    return L;
  });
})();
