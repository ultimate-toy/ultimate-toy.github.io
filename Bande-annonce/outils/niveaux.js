const {V,A,fin,MED}=require(process.argv[2]||'./montage.js'),{spawnSync}=require('child_process');const FF=process.env.LOCALAPPDATA+'\\CapCut\\Apps\\10.0.0.4298\\ffmpeg.exe',M='C:\\Users\\elyes\\Desktop\\Ultimate Toy\\Bande-annonce\\medias\\';
const mix=new Float32Array(Math.ceil(fin*48000)*2+2e5),C={};
const lit=p=>C[p]||(C[p]=(()=>{const r=spawnSync(FF,['-v','error','-i',p,'-vn','-ac','2','-ar','48000','-f','f32le','-'],{maxBuffer:1e9}).stdout;return new Float32Array(r.buffer.slice(r.byteOffset,r.byteOffset+(r.length>>2)*4))})());
const G={};const aj=(nom,p,a,de,d,vol)=>{const x=lit(p),o=Math.round(a*48000)*2,k=Math.round(de*48000)*2,n=Math.min(x.length-k,Math.round(d*48000)*2);for(let i=0;i<n&&o+i<mix.length;i++)mix[o+i]+=x[k+i]*vol;G[nom]=x.reduce((m,v)=>Math.max(m,Math.abs(v)),0)};
for(const v of V)if(v.vol)aj(v.nom,(MED||M)+v.nom+'.mp4',v.a,v.de,v.b-v.a,v.vol);for(const a of A)aj(a.nom,M+a.nom+'.wav',a.a,a.de,a.dur||99,a.vol);
const L=[];for(let s=0;s<fin;s++){let m=0,q=0;for(let i=s*96000;i<(s+1)*96000&&i<mix.length;i++){m=Math.max(m,Math.abs(mix[i]));q+=mix[i]**2}L.push(s+':'+m.toFixed(2)+'/'+Math.sqrt(q/96000).toFixed(2))}
let n=0;for(const x of mix)if(Math.abs(x)>1)n++;console.log('pic/rms par seconde',L.join(' '));console.log('echantillons >1 :',n);
