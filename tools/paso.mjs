// La lupa del movimiento: una tira con la cámara pegada a una figura y lo que
// patinan sus pies, medido. Es la forma de juzgar unos andares sin verlos en directo.
//   node tools/paso.mjs salida/ escenas.mjs [nombres…] [--n=12 --dt=.0667 --cols=6 --par=4]
// Escena: { name, q, code, antes:{3:()=>…}, n, dt, cols, cam:{yaw,d,el,ancho,alto,my}, quien:'game.pan' }
// Con `cam:{juego:1}` y `rec:[ancho,alto]` se ve lo que ve quien juega, recortado alrededor de la figura.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import path from 'node:path'; import fs from 'node:fs';
import { once } from 'node:events'; import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), '1'] : [a.slice(2, i), a.slice(i + 1)]; }));
const [salida, lista, ...nombres] = args.filter(a => !a.startsWith('--')); fs.mkdirSync(salida, { recursive: true });
const escenas = (await import(pathToFileURL(path.resolve(lista)))).default.filter(s => !nombres.length || nombres.includes(s.name));
const port = 8600 + Math.floor(Math.random() * 1200), srv = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(port)]); await once(srv.stdout, 'data');
const cache = process.env.HOME + '/Library/Caches/ms-playwright', exe = fs.readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().map(d => `${cache}/${d}/chrome-headless-shell-mac-arm64/chrome-headless-shell`).filter(f => fs.existsSync(f)).pop();
const b = await chromium.launch({ executablePath: exe, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });

/** Se mete en la página: sigue a la figura con la cámara y apunta dónde pisa. */
const LUPA = (h) => {
  const V = game.pan.H.pie0.position.constructor, v = new V(), L = window.LUPA = { log: [], cam: {}, t: 0, quien: () => game.pan };
  const suela = (ch, i) => { const r = ch.med.reposo['pie' + i]; return v.set(0, -r[1], 0).applyMatrix4(ch.H['pie' + i].matrixWorld).clone(); };
  L.mira = () => { const ch = L.quien(), c = L.cam; if (c.juego) return; const a = c.yaw ?? .6, d = c.d ?? 9, my = c.my ?? .74, el = c.el ?? .14, y0 = ch.root.position.y || 0, mx = ch.x + (c.dx || 0), mz = ch.z + (c.dz || 0); game.cam.libre = { x: mx + Math.sin(a) * d * Math.cos(el), y: y0 + my + Math.sin(el) * d, z: mz + Math.cos(a) * d * Math.cos(el), mx, my: y0 + my, mz, ancho: c.ancho ?? .95, alto: c.alto ?? .95, curva: 0, cerca: Math.max(.5, d - (c.corta ?? 1.6)) }; };
  L.empieza = () => { L.log = []; L.t = 0; if (!L.cam.ui) { const st = document.createElement('style'); st.textContent = 'body>*:not(#c):not(canvas){visibility:hidden!important} canvas{visibility:visible!important}'; document.head.append(st); if (L.escena) L.escena.visible = false; } L.mira(); };
  L.paso = (dt) => { if (L.escena && !L.cam.ui) L.escena.visible = false; for (let i = 0, n = Math.max(1, Math.round(dt / h)); i < n; i++) { L.mira(); game.step(h * .999, h, i === n - 1); L.t += h; const ch = L.quien(), f = [suela(ch, 0), suela(ch, 1)]; L.log.push({ t: L.t, x: ch.x, y: ch.root.position.y, z: ch.z, yaw: ch.yaw, f: f.map(q => [q.x, q.y, q.z]), en: ch.pisada.pies.map(p => !p.aire) }); } };
  // Lo que se recorta de la pantalla: un marco del tamaño pedido con la figura en medio, sin salirse.
  L.marco = (lz, [rw, rh, dy = 0, suave = 1]) => { const ch = L.quien(), k = lz.width / innerWidth, p = v.set(0, .72, 0).applyMatrix4(ch.root.matrixWorld).project(L.camara); let x = (p.x + 1) / 2 * innerWidth, y = (1 - p.y) / 2 * innerHeight + dy; const m = L.mr ||= [x, y]; m[0] += (x - m[0]) * suave; m[1] += (y - m[1]) * suave; x = Math.max(0, Math.min(innerWidth - rw, m[0] - rw / 2)); y = Math.max(0, Math.min(innerHeight - rh, m[1] - rh / 2)); return [x * k, y * k, rw * k, rh * k]; };
  L.rotulo = () => { const g = L.log, a = g[Math.max(0, g.length - 5)], q = g.at(-1), k = L.quien(); return `v${q.t > a.t ? (Math.hypot(q.x - a.x, q.z - a.z) / (q.t - a.t)).toFixed(1) : 0}${k.action ? ' ' + k.action : ''}`; };
  L.resumen = () => { const g = L.log; let rec = 0, pat = 0, giro = 0, hunde = 0; for (let i = 1; i < g.length; i++) { const a = g[i - 1], q = g[i], d = Math.hypot(q.x - a.x, q.z - a.z); if (d > .35) continue; rec += d; for (const k of [0, 1]) if (q.en[k] && a.en[k]) pat += Math.hypot(q.f[k][0] - a.f[k][0], q.f[k][2] - a.f[k][2]) * (q.en[1 - k] && a.en[1 - k] ? .5 : 1); const y = Math.min(q.f[0][1], q.f[1][1]) - q.y; giro += Math.abs(Math.atan2(Math.sin(q.yaw - a.yaw), Math.cos(q.yaw - a.yaw))); hunde = Math.min(hunde, q.f[0][1] - q.y, q.f[1][1] - q.y); } return `recorre ${rec.toFixed(2)} m · patina ${pat.toFixed(2)} m (${rec > .05 ? (100 * pat / rec).toFixed(0) : '-'} %) · gira ${(giro * 57.3).toFixed(0)}° · se hunde ${(-hunde * 100).toFixed(1)} cm`; };
};
let mal = 0;
// Cargar el juego es lo que tarda: las escenas con la misma consulta comparten página.
const grupos = new Map(); for (const s of escenas) { const k = s.sola ? s.name : [s.page || '', s.q || '', s.w || '', s.h || '', s.dpr || ''].join('|'); (grupos.get(k) || grupos.set(k, []).get(k)).push(s); }
const PAR = +(flags.par || 4), cola = []; for (const l of grupos.values()) { const n = Math.max(1, Math.min(l.length, Math.round(PAR * l.length / escenas.length) || 1)), c = Array.from({ length: n }, () => []); l.forEach((s, i) => c[i % n].push(s)); cola.push(...c); }
async function obrero() {
  for (let l; (l = cola.shift());) {
    const s0 = l[0], w = +(s0.w || flags.w || 400), h = +(s0.h || flags.h || 400), ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +(s0.dpr || flags.dpr || 1) }), p = await ctx.newPage(); let log = [];
    p.on('console', m => { if (m.type() === 'error' || flags.log) log.push('[' + m.type() + '] ' + m.text()); }); p.on('pageerror', e => { mal++; log.push('[pageerror] ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join(' ')); });
    const roto = new Promise((_, no) => p.once('pageerror', e => no(e))); roto.catch(() => {});
    try { await p.goto(`http://127.0.0.1:${port}/${s0.page || ''}?test=1&${s0.q || ''}`); await Promise.race([p.waitForFunction('window.game && window.game.ready', null, { timeout: 40000 }), roto]); await p.evaluate(LUPA, 1 / 60); await p.evaluate(`import('/src/colgadero.js').then(m=>{LUPA.escena=m.escena})`); await p.evaluate(`import('/src/gfx.js').then(m=>{LUPA.camara=m.camera})`); }
    catch (e) { mal++; console.log('NO CARGA', l.map(s => s.name).join(' '), e.message.split('\n')[0], log.join('\n')); await ctx.close(); continue; }
    for (const s of l) {
      const n = +(s.n || flags.n || 12), dt = +(s.dt || flags.dt || 1 / 15), t0 = Date.now(); log = [];
      try {
        await p.evaluate(`LUPA.mr=null;LUPA.cam=${JSON.stringify(s.cam || {})};LUPA.quien=()=>${s.quien || 'game.pan'};`);
        if (s.code) { const r = await p.evaluate(`(async()=>{ ${s.code} })()`); if (r !== undefined) log.push('→ ' + JSON.stringify(r)); } await p.evaluate('LUPA.empieza()');
        // La tira se compone dentro de la página, fotograma a fotograma, y sale en una sola imagen.
        const rec = s.rec || (flags.rec ? flags.rec.split(',').map(Number) : null), esc = +(s.esc || flags.esc || (rec ? 1 : .8)), cols = +(s.cols || flags.cols || 6), out = path.join(salida, s.name + '.jpg');
        const img = await p.evaluate(`(async()=>{ const N=${n},C=${cols},W=${Math.round((rec ? rec[0] : w) * esc)},H=${Math.round((rec ? rec[1] : h) * esc)},A=document.createElement('canvas');A.width=C*(W+4);A.height=Math.ceil(N/C)*(H+22);const g=A.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,A.width,A.height);g.font='13px Arial';g.textAlign='center';
          const antes={${Object.entries(s.antes || {}).map(([k, c]) => `${k}:async()=>{${c}}`).join(',')}}, lienzo=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0];
          for(let i=0;i<N;i++){ await antes[i]?.(); LUPA.paso(${dt}); ${s.cada || ''} const x=(i%C)*(W+4)+2,y=Math.floor(i/C)*(H+22)+2;${rec ? `g.drawImage(lienzo,...LUPA.marco(lienzo,${JSON.stringify(rec)}),x,y,W,H);` : 'g.drawImage(lienzo,x,y,W,H);'}g.fillStyle='#111';g.fillText(((i+1)*${dt}).toFixed(2)+'s '+LUPA.rotulo(),x+W/2,y+H+14); }
          return A.toDataURL('image/jpeg',.88); })()`);
        fs.writeFileSync(out, Buffer.from(img.split(',')[1], 'base64'));
        console.log(`${Date.now() - t0}ms ${out}\n   ${await p.evaluate('LUPA.resumen()')} ${log.slice(0, 6).join('\n   ')}`);
        await p.evaluate(`['a','d','w','s','shift','e'].forEach(k=>dispatchEvent(new KeyboardEvent('keyup',{key:k,bubbles:true})))`);
      } catch (e) { mal++; console.log('FALLO', s.name, e.message.split('\n').slice(0, 2).join(' '), log.slice(0, 8).join('\n   ')); }
    }
    await ctx.close();
  }
}
await Promise.all(Array.from({ length: Math.min(cola.length, PAR) }, obrero)); await b.close(); srv.kill(); process.exit(mal ? 1 : 0);
