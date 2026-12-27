// Las fotos de la carga salen del propio juego: el horno con su bandeja vacía, por un
// lado, y cada letra del rótulo suelta, por otro. Así la carga acaba justo donde
// empieza la portada. Hay que repetirlas si cambian el horno, las letras o su encuadre:
//   node tools/arranque-fotos.mjs [--ver=carpeta]
// Escribe src/arranque/*.webp, las medidas en opening.js y las miniaturas en opening.css.
import { chromium } from 'playwright'; import { spawn, execFileSync } from 'node:child_process'; import { once } from 'node:events';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const raiz = new URL('../', import.meta.url).pathname, tmp = process.argv.find(a => a.startsWith('--ver='))?.slice(6) || fs.mkdtempSync(path.join(os.tmpdir(), 'arranque-')); fs.mkdirSync(tmp, { recursive: true });
const port = 7900 + Math.floor(Math.random() * 90), srv = spawn(process.execPath, [raiz + 'tools/serve.mjs', String(port)]); await once(srv.stdout, 'data');
const cache = os.homedir() + '/Library/Caches/ms-playwright', exe = fs.existsSync(cache) ? fs.readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().map(d => `${cache}/${d}/chrome-headless-shell-mac-arm64/chrome-headless-shell`).filter(f => fs.existsSync(f)).pop() : undefined;
const nav = await chromium.launch({ executablePath: exe, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
// Medio ancho y medio alto de lo que se fotografía (más que la portada: cada pantalla recorta lo suyo) y píxeles por unidad del fondo y de las letras.
const TOMAS = { h: { mx: 1.73, my: 1.13, k: 500, lx: 1.16, ly: .74, kl: 620 }, v: { mx: .72, my: 1.15, k: 640, lx: .56, ly: .8, kl: 780 } }, medidas = {}, minis = {};
// Una partida cualquiera, para que el horno esté encendido.
const q0 = await nav.newPage(); await q0.goto(`http://127.0.0.1:${port}/?test=1`); await q0.waitForFunction('window.game&&game.ready'); const S = await q0.evaluate("JSON.stringify({v:1,S:JSON.parse(JSON.stringify(game.S)),hist:[]})"); await q0.close();
for (const luz of ['horno', 'vela']) for (const [t, o] of Object.entries(TOMAS)) {
  const id = luz + '-' + t, p = await nav.newPage({ viewport: { width: Math.round(o.mx * 2 * o.k), height: Math.round(o.my * 2 * o.k) } }); p.on('pageerror', e => console.log(id, e.message));
  // La portada de verdad, parada en su primer cuadro: el que se verá debajo cuando la carga se quite.
  await p.addInitScript(({ S, luz }) => { if (luz === 'horno') localStorage.setItem('pantastic-s0', S); const raf = window.requestAnimationFrame.bind(window); let quieto = false; window.requestAnimationFrame = (f) => quieto ? 0 : raf(f); addEventListener('opened', () => { quieto = window.__listo = true; }, true); }, { S, luz });
  await p.goto(`http://127.0.0.1:${port}/`); await p.waitForFunction('window.__listo', null, { timeout: 40000 }); await p.waitForTimeout(900);
  const prepara = `document.getElementById('boot')?.remove(); const g=game, m=await import('./src/oficio.js'), gfx=await import('./src/gfx.js'), { THREE, scene, camera, composer, renderer, fx }=gfx;
    m.sinAsas(); const P=g.PORTADA, F=P.F, T=P.T, v={...F.vista}; F.paso=()=>{}; g.pan.root.visible=false; g.pan.root.traverse(q=>{q.layers.disableAll();});
    const re=composer.passes.find(q=>q.uniforms?.vig); re.uniforms.vig.value=0; const d=Math.hypot(v.x-v.mx,v.y-v.my,v.z-v.mz);
    F.vista.ancho=${o.mx}; F.vista.alto=${o.my}; T.g.visible=true; g.step(.04); fx.blur=0;
    const pinta=()=>{g.step(0);return document.getElementById('c');}, lee=(c=pinta())=>{const q=new OffscreenCanvas(c.width,c.height),x=q.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0);return x.getImageData(0,0,c.width,c.height);};`;
  const saca = async (cuerpo) => p.evaluate(`(async()=>{${prepara}${cuerpo}})()`);
  const r = await saca(`
    // Las llamas se dibujan vivas en la carga: aquí solo se apunta dónde están.
    const fu=[]; scene.traverseVisible(q=>{if(q.isInstancedMesh&&q.geometry.attributes.aFase)fu.push(q);}); const M=new THREE.Matrix4(),pp=new THREE.Vector3(),ss=new THREE.Vector3(),qq=new THREE.Quaternion(),fuegos=[]; let vivas=0;
    for(const f of fu){f.updateWorldMatrix(true,false);for(let i=0;i<f.count;i++){f.getMatrixAt(i,M);M.premultiply(f.matrixWorld).decompose(pp,qq,ss);fuegos.push([-(pp.x-camera.position.x),pp.y-camera.position.y,-(pp.z-camera.position.z),ss.x,ss.y].map(n=>+n.toFixed(3)));}f.visible=false;}
    T.g.visible=false; const im=lee(); let hondo=null;
    // En la transparencia del fondo va lo lejos que está cada cosa: así las brasas tapan el pie de las llamas y de las letras de los lados.
    { const c=document.getElementById('c'), tex=new THREE.WebGLRenderTarget(c.width,c.height), px=new Uint8Array(c.width*c.height*4), an=renderer.getClearColor(new THREE.Color()), fo=scene.background; scene.background=null; scene.overrideMaterial=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:['#include <common>','#include <batching_pars_vertex>','varying float z;void main(){','#include <batching_vertex>','#include <begin_vertex>','#include <project_vertex>','z=-mvPosition.z;}'].join(String.fromCharCode(10)),fragmentShader:'varying float z;void main(){gl_FragColor=vec4(vec3(clamp((z-.3)/1.7,0.,1.)),1.);}'});
      renderer.setClearColor(0xffffff,1); renderer.setRenderTarget(tex); renderer.clear(); renderer.render(scene,camera); renderer.readRenderTargetPixels(tex,0,0,c.width,c.height,px); renderer.setRenderTarget(null); renderer.setClearColor(an); scene.overrideMaterial=null; scene.background=fo;
      for(let y=0;y<c.height;y++)for(let X=0;X<c.width;X++)im.data[(y*c.width+X)*4+3]=40+px[((c.height-1-y)*c.width+X)*4]*215/255; }
    const q=document.createElement('canvas'); q.width=im.width; q.height=im.height; const bin=new Uint8Array(im.data.buffer); let tx=''; for(let i=0;i<bin.length;i+=8192)tx+=String.fromCharCode(...bin.subarray(i,i+8192)); const fondo=btoa(tx), an=im.width, al=im.height;
    return {fondo,an,al,fuegos,d:+d.toFixed(4),incl:+Math.atan2(v.my-v.y,v.mz-v.z).toFixed(4),vista:[v.ancho,v.alto]};`);
  // Los puntos viajan tal cual: un lienzo perdería el color al guardar la transparencia.
  execFileSync('magick', ['-size', `${r.an}x${r.al}`, '-depth', '8', 'rgba:-', `${tmp}/${id}.png`], { input: Buffer.from(r.fondo, 'base64') });
  // Cada letra, sola: con el fondo negro y con el blanco se sabe qué tapa, y con la bandeja y sin ella, qué sombra echa.
  await p.setViewportSize({ width: Math.round(o.lx * 2 * o.kl), height: Math.round(o.ly * 2 * o.kl) });
  await p.waitForTimeout(150); // el cambio de tamaño llega un cuadro después
  const q = await p.evaluate(`(async()=>{
    const { scene, camera, THREE, composer }=await import('./src/gfx.js'), g=game, P=g.PORTADA, F=P.F, T=P.T; F.vista.ancho=${o.lx}; F.vista.alto=${o.ly}; g.step(.1); const S=document.getElementById('c'), W=S.width, H=S.height, q=new OffscreenCanvas(W,H), x=q.getContext('2d',{willReadFrequently:true});
    const lee=()=>{g.step(0);x.drawImage(S,0,0);return x.getImageData(0,0,W,H).data;}, solo=(i)=>T.L.forEach(l=>{l.b.visible=i==null||l.i===i;}), cielo=scene.background, resto=[]; scene.traverseVisible(o=>{if((o.isMesh||o.isPoints||o.isSprite||o.isLine)&&!(()=>{for(let a=o;a;a=a.parent)if(a===T.g)return true;})())resto.push(o);});
    const vacio=(si)=>{for(const o of resto)o.visible=!si;scene.background=si||cielo;}, NEG=new THREE.Color(0), BLA=new THREE.Color(1,1,1), halo=composer.passes.find(q=>'strength' in q), pone=(tu)=>{ if(${luz === 'horno'})T.ya(true);else{T.ya(false);for(const l of T.L){l.a.v=l.a.t=-.42;l.h.v=l.h.t=.42;}} for(const l of T.L)l.tu=l.tuTo=tu; T.paso(0); };
    const suaviza=(f,r)=>{const o=new Float32Array(f.length);for(const [p,q,n,m] of [[1,W,W,H],[W,1,H,W]]){for(let j=0;j<m;j++){let a=0;for(let i=-r;i<n;i++){if(i+r<n)a+=f[j*q+(i+r)*p];if(i-r-1>=0)a-=f[j*q+(i-r-1)*p];if(i>=0)o[j*q+i*p]=a/(2*r+1);}}f.set(o);}return f;};
    T.g.visible=false; const sin=lee(); vacio(NEG); const n0=lee(); vacio(); T.g.visible=true; const caras=[], cajas=[], R=Math.round(.05*${o.kl});
    for(const tu of ${luz === 'horno' ? '[0,1]' : '[0]'}){ pone(tu); for(const l of T.L){ solo(l.i); const con=lee(); vacio(NEG); const n=lee(); halo.enabled=false; const m0=lee(); vacio(BLA); const b=lee(); l.b.visible=false; const b0=lee(); l.b.visible=true; halo.enabled=true; vacio();
      const N=W*H, tapa=new Float32Array(N), som=new Float32Array(N); let c=[W,H,0,0]; for(let e=0;e<N;e++){ const i=e*4; let d=0,d0=0,lc=0,ls=0; for(let k=0;k<3;k++){d+=b[i+k]-m0[i+k];d0+=b0[i+k]-n0[i+k];lc+=con[i+k];ls+=sin[i+k];} let a=Math.max(0,Math.min(1,1-d/d0)); if(a<.04)a=0; tapa[e]=a; som[e]=a>.5?.35:Math.max(0,Math.min(.6,1-lc/Math.max(1,ls)-.05)); if(a>.1){const y=e/W|0,X=e%W;c=[Math.min(c[0],X),Math.min(c[1],y),Math.max(c[2],X),Math.max(c[3],y)];} }
      // La sombra se difumina y no sale de los alrededores de la letra.
      suaviza(som,5); c=[Math.max(0,c[0]-R),Math.max(0,c[1]-4),Math.min(W-1,c[2]+R),Math.min(H-1,c[3]+R)]; const im=new Uint8ClampedArray(N*4); for(let y=c[1];y<=c[3];y++)for(let X=c[0];X<=c[2];X++){const e=y*W+X,i=e*4,a=tapa[e]>.985?1:tapa[e],bo=Math.min(1,Math.min(X-c[0],c[2]-X)/R,(c[3]-y)/R),A=a+(1-a)*som[e]*Math.max(0,bo);for(let k=0;k<3;k++)im[i+k]=A>.02?Math.min(255,(n[i+k]-n0[i+k]*(1-a))/A):0;im[i+3]=A*255;}
      const v=cajas[l.i]; cajas[l.i]=v?[Math.min(c[0],v[0]),Math.min(c[1],v[1]),Math.max(c[2],v[2]),Math.max(c[3],v[3])]:c; caras.push({i:l.i,tu,im}); } }
    // Todas a la lámina, en hileras; las doradas, debajo de las crudas y con las mismas medidas.
    const M=6, ancho=${t === 'h' ? 1260 : 900}; let X=0,Y=0,al=0; const sitio=cajas.map(c=>{const w=c[2]-c[0]+1+M*2,h=c[3]-c[1]+1+M*2;if(X+w>ancho){X=0;Y+=al;al=0;}const s=[X,Y,w,h];X+=w;al=Math.max(al,h);return s;}); const alto=Y+al, hoja=new OffscreenCanvas(ancho,alto*${luz === 'horno' ? 2 : 1}), hx=hoja.getContext('2d');
    for(const f of caras){const c=cajas[f.i],s=sitio[f.i];x.putImageData(new ImageData(f.im,W,H),0,0);hx.drawImage(q,c[0]-M,c[1]-M,s[2],s[3],s[0],s[1]+f.tu*alto,s[2],s[3]);}
    solo(); pone(0); const { toScreen }=await import('./src/gfx.js'), bl=await hoja.convertToBlob({type:'image/png'}), u8=new Uint8Array(await bl.arrayBuffer()); let tx=''; for(let i=0;i<u8.length;i+=8192)tx+=String.fromCharCode(...u8.subarray(i,i+8192));
    // De cada letra: su sitio en la lámina y, en unidades de la portada desde el centro, dónde va y dónde apoya.
    return {luces:composer.passes.length,hoja:btoa(tx),alto,ancho,letras:T.L.map(l=>{const c=cajas[l.i],s=sitio[l.i],e=T.sitio(l,0),pie=toScreen(e.x,e.y,e.z);return [...s,+((c[0]-M-W/2)/${o.kl}).toFixed(4),+((H/2-c[1]+M)/${o.kl}).toFixed(4),+((pie.x-W/2)/${o.kl}).toFixed(4),+((H/2-pie.y)/${o.kl}).toFixed(4),+(-e.applyMatrix4(camera.matrixWorldInverse).z).toFixed(3)];})};
  })()`);
  fs.writeFileSync(`${tmp}/masa-${id}.png`, Buffer.from(q.hoja, 'base64')); await p.close();
  const dest = raiz + 'src/arranque/', webp = (de, a, ...o) => execFileSync('cwebp', ['-quiet', '-m', '6', ...o, `${tmp}/${de}.png`, '-o', a]); webp(id, `${dest}${id}.webp`, '-q', '60', '-exact', '-alpha_q', '40'); webp('masa-' + id, `${dest}masa-${id}.webp`, '-q', luz === 'horno' ? '52' : '60', '-alpha_q', '55');
  // La miniatura es lo que se ve mientras llega la foto: el mismo encuadre, en treinta puntos y borroso.
  const [an, al] = r.vista, as = t === 'h' ? 16 / 9 : .5; const hh = Math.max(al, an / as), rec = [Math.round(hh * as * 2 * o.k), Math.round(hh * 2 * o.k)], mini = `${tmp}/mini-${id}`; execFileSync('cwebp', ['-quiet', '-m', '6', '-q', '45', '-noalpha', '-crop', String(Math.max(0, Math.round((o.mx * 2 * o.k - rec[0]) / 2))), String(Math.max(0, Math.round((o.my * 2 * o.k - rec[1]) / 2))), String(Math.min(rec[0], Math.floor(o.mx * 2 * o.k))), String(Math.min(rec[1], Math.floor(o.my * 2 * o.k))), '-resize', ...(t === 'h' ? ['40', '0'] : ['22', '0']), `${tmp}/${id}.png`, '-o', mini]); minis[id] = fs.readFileSync(mini).toString('base64');
  medidas[id] = { v: r.vista, m: [o.mx, o.my], d: r.d, i: r.incl, k: o.kl, t: [q.ancho, q.alto * (luz === 'horno' ? 2 : 1)], f: r.fuegos, l: q.letras };
  console.log(id.padEnd(8), ['', 'masa-'].map(a => (fs.statSync(`${dest}${a}${id}.webp`).size / 1e3).toFixed(1) + ' kB').join(' + '));
}
await nav.close(); srv.kill();
const cambia = (f, re, por) => { const s = fs.readFileSync(raiz + f, 'utf8'); if (!re.test(s)) throw new Error(f + ': no encuentro dónde escribir'); fs.writeFileSync(raiz + f, s.replace(re, () => por)); };
cambia('src/opening.js', /\/\* medidas \*\/[\s\S]*?\/\* fin \*\//, `/* medidas */${JSON.stringify(medidas).replace(/"(\w+)":/g, '$1:').replace(/([,[-])0\./g, '$1.')}/* fin */`);
cambia('src/opening.css', /\/\* miniaturas \*\/[\s\S]*?\/\* fin \*\//, '/* miniaturas */\n' + Object.entries({ 'horno-h': '#boot', 'vela-h': ':root[data-luz=vela] #boot' }).map(([id, q]) => `${q} .boveda{background-image:url("data:image/webp;base64,${minis[id]}")}`).join('\n') + '\n@media(max-aspect-ratio:9/10){' + Object.entries({ 'horno-v': '#boot', 'vela-v': ':root[data-luz=vela] #boot' }).map(([id, q]) => `${q} .boveda{background-image:url("data:image/webp;base64,${minis[id]}")}`).join('') + '}\n/* fin */');
process.exit(0);
