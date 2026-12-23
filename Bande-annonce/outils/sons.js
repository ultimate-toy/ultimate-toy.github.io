// sons de bande-annonce fabriqués en code + musique découpée au temps près (WAV 48 kHz stéréo)
const { spawnSync } = require('child_process'), fs = require('fs');
const F = process.env.LOCALAPPDATA + '\\CapCut\\Apps\\10.0.0.4298\\ffmpeg.exe', D = 'C:\\Users\\elyes\\Desktop\\Ultimate Toy\\assets\\musique\\', O = 'C:\\Users\\elyes\\Desktop\\Ultimate Toy\\Bande-annonce\\medias\\';
const SR = 48000, TAU = Math.PI * 2; let gr = 7; const rnd = () => { gr = (gr * 16807) % 2147483647; return gr / 2147483647 * 2 - 1; };
const st = s => [new Float32Array(Math.ceil(s * SR)), new Float32Array(Math.ceil(s * SR))];
const pour = (b, f) => { for (let i = 0; i < b[0].length; i++) { const v = f(i / SR, i); if (Array.isArray(v)) { b[0][i] += v[0]; b[1][i] += v[1]; } else { b[0][i] += v; b[1][i] += v; } } return b; };
// réverbération (peignes + passe-tout), une par côté
function echo(b, mel, dur, sombre = 0.35) {
  b.forEach((x, k) => {
    const n = x.length, w = new Float32Array(n), dl = [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116].map(v => Math.round(v * 1.6 + k * 37));
    for (const d of dl) { const buf = new Float32Array(d), g = Math.pow(0.001, d / SR / dur); let p = 0, lp = 0; for (let i = 0; i < n; i++) { const y = buf[p]; lp += (y - lp) * (1 - sombre); buf[p] = x[i] * 0.12 + lp * g; w[i] += y; if (++p === d) p = 0; } }
    for (const d of [225, 556, 441, 341].map(v => v + k * 23)) { const buf = new Float32Array(d); let p = 0; for (let i = 0; i < n; i++) { const y = buf[p], v = w[i] + y * 0.5; buf[p] = v; w[i] = y - v * 0.5; if (++p === d) p = 0; } }
    for (let i = 0; i < n; i++) x[i] = x[i] + w[i] * mel;
  }); return b;
}
const sature = (b, g) => { for (const x of b) for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * g); return b; };
function ecrit(nom, b, crete = 0.89) {
  let m = 0; for (const x of b) for (const v of x) m = Math.max(m, Math.abs(v)); const g = crete ? crete / m : 1, n = b[0].length, o = Buffer.alloc(44 + n * 4);
  o.write('RIFF', 0); o.writeUInt32LE(36 + n * 4, 4); o.write('WAVEfmt ', 8); o.writeUInt32LE(16, 16); o.writeUInt16LE(1, 20); o.writeUInt16LE(2, 22); o.writeUInt32LE(SR, 24); o.writeUInt32LE(SR * 4, 28); o.writeUInt16LE(4, 32); o.writeUInt16LE(16, 34); o.write('data', 36); o.writeUInt32LE(n * 4, 40);
  const f = Math.round(0.006 * SR); for (let i = 0; i < n; i++) { const e = i > n - f ? (n - i) / f : 1; for (let k = 0; k < 2; k++) o.writeInt16LE(Math.round(Math.max(-1, Math.min(1, b[k][i] * g * e)) * 32767), 44 + i * 4 + k * 2); }
  fs.writeFileSync(O + nom + '.wav', o); console.log(nom, (n / SR).toFixed(2) + 's');
}
// filtre passe-bande simple à fréquence variable
const bande = () => { let a = 0, b = 0; return (x, f, q) => { const k = 2 * Math.sin(Math.PI * Math.min(f, 11000) / SR); a += k * b; const h = x - a - q * b; b += k * h; return b; }; };

{ // cliquetis de la grosse clé
  const b = st(1.4); pour(b, t => { let v = 0; for (const d of [0, 0.055, 0.12]) { const u = t - d; if (u < 0) continue; const g = d === 0.12 ? 1 : 0.5; v += g * (rnd() * Math.exp(-u * 260) * 0.8 + [1730, 2590, 3910, 5470].reduce((s, f, i) => s + Math.sin(TAU * f * u) * Math.exp(-u * (60 + i * 25)) * 0.22, 0) + Math.sin(TAU * 92 * u) * Math.exp(-u * 26) * (d === 0.12 ? 0.9 : 0.2)); } return v; }); ecrit('son_clic', echo(b, 0.5, 1.6));
}
{ // gros impact
  const b = st(4.5); let ph = 0, lp = 0; pour(b, t => { const f = 30 + 95 * Math.exp(-t * 7); ph += TAU * f / SR; lp += (rnd() - lp) * (0.02 + 0.5 * Math.exp(-t * 16)); return Math.sin(ph) * Math.exp(-t * 1.5) * 1.1 + lp * Math.exp(-t * 6) * 1.6 + rnd() * Math.exp(-t * 90) * 0.6; }); sature(b, 1.8); ecrit('son_impact', echo(b, 0.45, 3.2, 0.6));
}
{ // percussion courte (taiko)
  const b = st(1.3); let ph = 0; pour(b, t => { ph += TAU * (58 + 110 * Math.exp(-t * 26)) / SR; return Math.sin(ph) * Math.exp(-t * 8) + rnd() * Math.exp(-t * 70) * 0.5; }); sature(b, 1.7); ecrit('son_tambour', echo(b, 0.35, 1.3, 0.5));
}
{ // « bwaam » de cinéma
  const b = st(4.6), N = [36.7, 55, 73.4, 73.9, 110.3, 146.4], P = N.map(() => rnd()); let l0 = 0, l1 = 0; pour(b, t => { const env = Math.min(1, t / 0.05) * Math.exp(-Math.max(0, t - 0.9) * 1.25), co = 0.03 + 0.22 * Math.min(1, t / 0.35) * Math.exp(-Math.max(0, t - 0.6) * 1.1); let a = 0, d = 0; N.forEach((f, i) => { P[i] = (P[i] + f * (1 + 0.002 * Math.sin(t * 5 + i)) / SR) % 1; const s = P[i] * 2 - 1; if (i % 2) a += s; else d += s; a += s * 0.4; d += s * 0.4; }); l0 += (a - l0) * co; l1 += (d - l1) * co; return [l0 * env, l1 * env]; }); sature(b, 1.3); ecrit('son_bwaam', echo(b, 0.4, 2.8, 0.55));
}
{ // montée de 5,2 s, de plus en plus serrée, coupée net
  const T = 5.2, b = st(T), f1 = bande(), f2 = bande(); let p1 = 0, p2 = 0; pour(b, t => { const u = t / T, e = Math.pow(u, 2.2), fr = 3 * Math.pow(9, u), tr = 0.55 + 0.45 * Math.sin(TAU * fr * t * 0.8), n = rnd(), f = 260 * Math.pow(26, u); p1 = (p1 + 82 * Math.pow(4, u) / SR) % 1; p2 = (p2 + 82.7 * Math.pow(4, u) / SR) % 1; const s = (p1 + p2 - 1) * 0.35 * e; return [f1(n, f, 0.35) * e * 0.8 * tr + s, f2(rnd(), f * 1.04, 0.35) * e * 0.8 * tr + s]; }); ecrit('son_montee', b);
}
{ // souffle inversé (cymbale à l'envers), 1,65 s
  const T = 1.655, b = st(T); let h0 = 0, h1 = 0; pour(b, t => { const e = Math.pow(t / T, 3.4), a = rnd(), d = rnd(); h0 += (a - h0) * 0.4; h1 += (d - h1) * 0.4; return [(a - h0) * e, (d - h1) * e]; }); ecrit('son_aspire', b, 0.7);
}
{ // coup de vent pour les coupes
  const T = 0.55, b = st(T), f1 = bande(), f2 = bande(); pour(b, t => { const u = t / T, e = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.7)), 2), f = 400 + 3800 * Math.sin(Math.PI * u); return [f1(rnd(), f, 0.5) * e * (1 - u * 0.7), f2(rnd(), f, 0.5) * e * (0.3 + u * 0.7)]; }); ecrit('son_vent', b, 0.75);
}
{ // battement de cœur
  const b = st(1.1); let ph = 0; pour(b, t => { let v = 0; for (const [d, g] of [[0, 1], [0.24, 0.75]]) { const u = t - d; if (u >= 0) v += g * Math.sin(TAU * (44 * u + 1.1 * (1 - Math.exp(-u * 30)))) * Math.exp(-u * 13); } return v; }); ecrit('son_coeur', echo(b, 0.2, 0.8, 0.7), 0.95);
}
{ // nappe grave et inquiétante sous l'ouverture (22 s)
  const T = 22, b = st(T); let l0 = 0, l1 = 0; const P = [0, 0, 0, 0]; pour(b, t => { const e = Math.min(1, t / 5) * Math.min(1, (T - t) / 1.2), m = 0.5 + 0.5 * Math.sin(t * 0.7); const s = [41.2, 41.5, 61.7, 82.6].map((f, i) => { P[i] = (P[i] + f / SR) % 1; return P[i] * 2 - 1; }); l0 += (s[0] + s[2] * 0.6 + s[3] * 0.3 * m + rnd() * 0.5 - l0) * 0.012; l1 += (s[1] + s[2] * 0.6 + s[3] * 0.3 * (1 - m) + rnd() * 0.5 - l1) * 0.012; return [l0 * e, l1 * e]; }); ecrit('son_nappe', b, 0.6);
}
// ---------- musique ----------
const lis = (n, a, d) => { const b = spawnSync(F, ['-v', 'error', '-i', D + n + '.mp3', '-ss', '' + a, '-t', '' + d, '-ac', '2', '-ar', '' + SR, '-f', 'f32le', '-'], { maxBuffer: 1 << 29 }).stdout, x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~7))), o = [new Float32Array(x.length / 2), new Float32Array(x.length / 2)]; for (let i = 0; i < o[0].length; i++) { o[0][i] = x[i * 2]; o[1][i] = x[i * 2 + 1]; } return o; };
const B = 60 / 145, M = B * 4, D0 = 9.003, AV = 0.012; // départ : 12 ms avant le temps, pour garder l'attaque
{ // le piano : 18 s, la fin s'éteint dans le silence
  const b = lis('emotion', 2.1, 18.4), n = b[0].length; for (const x of b) for (let i = 0; i < n; i++) { const t = i / SR; x[i] *= Math.min(1, t / 0.4) * Math.min(1, (18.4 - t) / 2.2); } ecrit('musique_1_piano', b, 0.8);
}
{ // le drop : 21 mesures, puis le disque qui s'arrête
  const L = 21 * M, b = lis('boss', D0 - AV, L + 2), n = Math.round((L + AV) * SR), z = Math.round(0.75 * SR), o = [new Float32Array(n + z), new Float32Array(n + z)];
  for (let k = 0; k < 2; k++) { o[k].set(b[k].subarray(0, n)); let p = n; for (let i = 0; i < z; i++) { const v = Math.pow(1 - i / z, 1.4); p += v; const j = Math.floor(p), r = p - j; o[k][n + i] = (b[k][j] * (1 - r) + b[k][j + 1] * r) * Math.min(1, v * 2.2); } } ecrit('musique_2_drop', o, 0.92);
}
{ // la reprise : 13 mesures, coupée net sur le dernier temps
  const s = D0 + 31 * M, b = lis('boss', s - AV, 13 * M + AV); ecrit('musique_3_final', b, 0.92);
}
