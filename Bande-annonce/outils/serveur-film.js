// reçoit les images du jeu une par une et les range en vidéo (ffmpeg de CapCut). Local seulement.
const http = require('http'), fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process');
const FF = process.env.LOCALAPPDATA + '\\CapCut\\Apps\\10.0.0.4298\\ffmpeg.exe';
const OUT = process.env.FILM_OUT || 'C:\\Users\\elyes\\Desktop\\Ultimate Toy\\Bande-annonce\\medias', TMP = path.join(__dirname, 'tmp' + (process.env.FILM_PORT || ''));
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
const cours = {}, ok = n => /^[a-z0-9_-]{1,40}$/i.test(n);
let dernier = Date.now(); setInterval(() => { if (Date.now() - dernier > 60 * 60e3) process.exit(); }, 60e3);
http.createServer((q, r) => {
  dernier = Date.now();
  const org = q.headers.origin; if (org && org !== 'http://localhost:8080') { r.writeHead(403); return r.end(); }
  r.setHeader('Access-Control-Allow-Origin', 'http://localhost:8080'); r.setHeader('Access-Control-Allow-Headers', '*');
  if (q.method === 'OPTIONS') return r.end();
  const [, act, nom] = q.url.split('?')[0].split('/');
  if (q.method === 'GET') { // les scripts de tournage
    if (act === 'js' && /^[a-z0-9-]+\.js$/.test(nom)) { r.setHeader('Content-Type', 'text/javascript; charset=utf-8'); return r.end(fs.readFileSync(path.join(__dirname, nom))); }
    r.writeHead(404); return r.end();
  }
  if (!ok(nom || '')) { r.writeHead(400); return r.end('nom'); }
  const L = []; q.on('data', d => L.push(d)); q.on('end', () => {
    const b = Buffer.concat(L);
    if (act === 'image') { // une ou plusieurs images JPEG collées
      let p = cours[nom];
      if (!p) {
        p = cours[nom] = spawn(FF, ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '60', '-i', '-', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'h264_amf', '-quality', 'quality', '-b:v', '32M', '-maxrate', '45M', '-r', '60', path.join(TMP, nom + '.mp4')]);
        p.err = ''; p.stderr.on('data', d => p.err += d); p.fini = new Promise(z => p.on('close', z)); p.stdin.on('error', () => { });
      }
      if (p.stdin.write(b)) r.end('ok'); else p.stdin.once('drain', () => r.end('ok'));
    } else if (act === 'fin') { // son du plan (WAV) ; on ferme la vidéo et on colle le son
      const p = cours[nom]; delete cours[nom]; if (!p) { r.writeHead(400); return r.end('pas de plan'); }
      p.stdin.end(); p.fini.then(() => {
        const wav = path.join(TMP, nom + '.wav'), v = path.join(TMP, nom + '.mp4'), o = path.join(OUT, nom + '.mp4');
        let a; if (b.length > 44) { fs.writeFileSync(wav, b); a = spawnSync(FF, ['-v', 'error', '-y', '-i', v, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', o]); }
        else a = spawnSync(FF, ['-v', 'error', '-y', '-i', v, '-c', 'copy', '-movflags', '+faststart', o]);
        r.end(JSON.stringify({ err: (p.err + a.stderr).slice(0, 400), taille: fs.existsSync(o) ? fs.statSync(o).size : 0 }));
      });
    } else if (act === 'png') { fs.writeFileSync(path.join(OUT, nom + '.png'), b); r.end('ok'); }
    else if (act === 'wav') { fs.writeFileSync(path.join(OUT, nom + '.wav'), b); r.end('ok'); }
    else { r.writeHead(404); r.end(); }
  });
}).listen(+process.env.FILM_PORT || 8099, '127.0.0.1', () => console.log('pret'));
