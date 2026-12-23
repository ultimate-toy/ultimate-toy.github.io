// rendu de contrÃ´le de la mÃªme liste de montage. node rendu.js [sortie.mp4] [largeur]
const fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process');
const E = require(process.argv[4] || './montage.js'), LW = E.W || 1920, LH = E.H || 1080, FF = process.env.LOCALAPPDATA + '\\CapCut\\Apps\\10.0.0.4298\\ffmpeg.exe', P = 'C:\\Users\\elyes\\Desktop\\Ultimate Toy\\Bande-annonce\\', M = E.MED || P + 'medias\\', SO = P + 'medias\\', TX = E.TXT || path.join(__dirname, 'textes') + '\\', TMP = path.join(__dirname, 'morceaux' + LH) + '\\';
const out = process.argv[2] || path.join(__dirname, 'controle.mp4'), W = +(process.argv[3] || 960), H = W * LH / LW, Q = W >= LW ? '20M' : '6M';
fs.rmSync(TMP, { recursive: true, force: true }); fs.mkdirSync(TMP, { recursive: true });
const run = a => new Promise((r, k) => { const p = spawn(FF, ['-hide_banner', '-v', 'error', '-y', ...a]); let e = ''; p.stderr.on('data', d => e += d); p.on('close', c => c ? k(new Error(e.slice(0, 900))) : r(e)); });
(async () => {
  // 1. morceaux : on coupe la frise en tranches (une par plan), chacune avec ses titres et ses phrases
  const S = []; let t = 0; for (const v of E.V) { if (v.a - t > 0.004) S.push({ a: t, b: v.a }); S.push(v); t = v.b; } if (E.fin - t > 0.004) S.push({ a: t, b: E.fin });
  const job = async (s, i) => {
    const n = Math.round((s.b - s.a) * 60), A = [], F = []; if (s.nom) A.push('-ss', s.de.toFixed(4), '-i', M + s.nom + '.mp4'); else A.push('-f', 'lavfi', '-i', `color=c=black:s=${W}x${H}:r=60`);
    F.push(`[0:v]scale=${W}:${H},setsar=1,fps=60,setpts=N/60/TB[v0]`); let k = 0;
    const L = [...E.T.map(q => ({ q, src: M + q.nom + '.png', titre: 1 })), ...E.X.map((q, j) => ({ q, src: TX + 'texte' + j + '.png' }))].filter(x => x.q.a < s.b - 0.001 && x.q.b > s.a + 0.001);
    for (const { q, src, titre } of L) {
      k++; A.push('-loop', '1', '-framerate', '60', '-i', src); const d = q.b - q.a, u = `(n/60+${(s.a - q.a).toFixed(4)})`, T = `(t+${(s.a - q.a).toFixed(4)})`, e = q.ech || 1, g = W / LW;
      const doux = !titre || q.doux; const z = !doux ? `(if(lt(${T},0.117),1.9-0.95*${T}/0.117,if(lt(${T},0.183),0.95+0.05*(${T}-0.117)/0.066,1+0.05*(${T}-0.183)/${(d - 0.183).toFixed(3)})))*${e}` : `(0.96+0.08*${T}/${d.toFixed(3)})`, fa = doux ? 0.35 : 0.05;
      F.push(`[${k}:v]format=rgba,setpts=N/60/TB+${(0).toFixed(1)},fade=t=in:st=${(q.a - s.a).toFixed(4)}:d=${fa}:alpha=1,fade=t=out:st=${(q.b - s.a - fa).toFixed(4)}:d=${fa}:alpha=1,scale=w='max(2,iw*${g}*${z})':h='max(2,ih*${g}*${z})':eval=frame[t${k}]`.replace(/fade=t=in:st=-[\d.]+:d=[\d.]+:alpha=1,/, ''));
      F.push(`[v${k - 1}][t${k}]overlay=x='(W-w)/2':y='(H-h)/2-${(q.y * H / 2).toFixed(1)}':eval=frame:shortest=0:enable='between(t,${(q.a - s.a).toFixed(4)},${(q.b - s.a).toFixed(4)})'[v${k}]`);
    }
    await run([...A, '-filter_complex', F.join(';'), '-map', `[v${k}]`, '-frames:v', '' + n, '-r', '60', '-pix_fmt', 'yuv420p', '-c:v', 'h264_amf', '-quality', 'quality', '-b:v', Q, '-bf', '0', TMP + String(i).padStart(3, '0') + '.ts']); return n;
  };
  let i = 0, tot = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (i < S.length) { const k = i++; const nb = await job(S[k], k); tot += nb; } }));
  fs.writeFileSync(TMP + 'l.txt', S.map((_, k) => `file '${String(k).padStart(3, '0')}.ts'`).join('\n'));
  // 2. le son
  const A = [], F = []; let k = 0; const aj = (src, a, de, d, vol) => { A.push('-ss', de.toFixed(4), '-t', d.toFixed(4), '-i', src); F.push(`[${k}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${vol},adelay=${Math.round(a * 1000)}:all=1[a${k}]`); k++; };
  for (const v of E.V) if (v.vol) aj(M + v.nom + '.mp4', v.a, v.de, v.b - v.a, v.vol); for (const a of E.A) aj(SO + a.nom + '.wav', a.a, a.de, a.dur || 99, a.vol);
  F.push([...Array(k)].map((_, q) => `[a${q}]`).join('') + `amix=inputs=${k}:normalize=0:duration=longest[m];[m]alimiter=limit=0.94:level=0[s]`);
  await run([...A, '-filter_complex', F.join(';'), '-map', '[s]', '-t', '' + E.fin, '-c:a', 'pcm_s16le', TMP + 'son.wav']);
  await run(['-f', 'concat', '-safe', '0', '-i', TMP + 'l.txt', '-i', TMP + 'son.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out]);
  console.log('fini', out, tot, 'images,', (tot / 60).toFixed(2) + 's', (fs.statSync(out).size / 1e6).toFixed(1) + ' Mo');
})().catch(e => { console.log('ERREUR', e.message); process.exit(1); });

