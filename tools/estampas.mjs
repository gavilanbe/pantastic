// Las doce fotos que pide Hogaza, hechas desde donde puede ponerse Pan y con la misma
// tostadora. Comprueba que todas salen y deja cada una en shots/estampas/. Las once de
// src/fotos/album-*.webp son de aquí: se ven en «?probar=album».
//   node tools/look.mjs shots/estampas tools/estampas.mjs --par=4
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), dir = path.join(root, 'shots/estampas');
const PRE = `const g=window.g=game,S=g.S,R=g.R;await new Promise(r=>setTimeout(r,1200));g.ui.closeModal();S.ordTip=S.pmTip=1;S.total.sold=8;S.album={};S.mias=[];S.hecho={...S.hecho,albumllega:1,estampa:9};R.migaT=1e9;R.avisos.length=0;
window.tecla=(k,s=.1)=>{dispatchEvent(new KeyboardEvent('keydown',{key:k}));dispatchEvent(new KeyboardEvent('keyup',{key:k}));g.step(s);};
window.camara=()=>{const F0=g.abre.foto();for(let i=0;i<40&&g.faena.a?.estado?.().modo!=='mira';i++)g.step(.1);};
window.apunta=(x,y,z,fov=40)=>{const T=g.faena.a.T,P=g.pan,dx=x-P.x,dz=z-P.z;T.yaw=Math.atan2(dx,dz);T.pitch=Math.atan2(y-1.3,Math.hypot(dx,dz));T.fov=fov;g.step(1);};
window.hasta=(f,s=20)=>{for(let i=0;i<s*5;i++){if(f())return true;g.step(.2);}return false;};
window.sigue=(ch,y=1,fov=42,n=9)=>{for(let i=0;i<n;i++){const T=g.faena.a.T,dx=ch.x-g.pan.x,dz=ch.z-g.pan.z;T.yaw=Math.atan2(dx,dz);T.pitch=Math.atan2(y-1.3,Math.hypot(dx,dz));T.fov=fov;g.step(.1);}};
window.dispara=()=>{tecla('e');for(let i=0;i<60&&g.faena.a?.estado?.().modo!=='foto';i++)g.step(.1);};
window.solo=()=>{R.cust.length=0;R.slots.fill(null);R.spawns.length=0;R.routine=[];};
`;
const E = [
  { id: 'yo', q: 'day=6', code: `g.time(9.5);solo();g.tp(-3.2,4.6,0);g.step(.5);camara();tecla('f',.9);g.faena.a.T.sel=2.7;g.step(.6);tecla('r',.45);` },
  { id: 'gato', q: 'day=6', code: `g.time(11);solo();g.tp(-10.9,9.0,0);g.step(3);camara();const c=g.vida.gato?.()||null;apunta(-13.9,.62,7.0,17);` },
  { id: 'cola', q: 'day=6', t: 2, code: `g.time(10.5);solo();S.up.miga=false;for(const n of ['charca','lana','tejo','brinco'])g.spawn(n);hasta(()=>R.slots.filter(c=>c&&c.st==='wait').length>=3,30);R.cust.forEach(c=>{c.max=c.pat=999;});g.tp(-5.3,-2.1,0);g.step(.4);camara();const w=R.slots.filter(Boolean);apunta(-3.0,.95,-2.9,60);return w.map(c=>[c.nb,c.st,+c.ch.x.toFixed(1),+c.ch.z.toFixed(1)]);` },
  { id: 'fuego', q: 'day=6', code: `g.time(9);solo();g.carry('hogaza','proofed',1);g.tp(g.W.st.horno.x,g.W.st.horno.z,2.55);g.step(.3);g.key('e');hasta(()=>R.oven.some(Boolean)&&!g.faena.a&&!R.carry,12);g.tp(3.1,-1.9,2.3);g.step(6);camara();apunta(5.05,1.35,-4.0,40);return R.oven.map(b=>b&&b.id);` },
  { id: 'patos', q: 'day=6', code: `g.time(16);solo();g.tp(9.0,11.2,0);g.step(.5);camara();const d=g.W.ducks.map(d=>{const e=d.g.matrixWorld.elements;return [e[12],e[13],e[14]];});apunta(d.reduce((a,c)=>a+c[0],0)/3,.4,d.reduce((a,c)=>a+c[2],0)/3,42);return d;` },
  { id: 'chachara', q: 'day=6', code: `g.time(11);g.tp(-3,5,0);R.cust.length=0;R.slots.fill(null);R.spawns.length=0;hasta(()=>R.exchange&&Math.hypot(R.exchange.a.ch.x+9.6,R.exchange.a.ch.z-12.4)>4.5,180);const e=R.exchange;if(!e)return 'nadie habla';const m=[(e.a.ch.x+e.b.ch.x)/2,(e.a.ch.z+e.b.ch.z)/2],n=[e.b.ch.z-e.a.ch.z,-(e.b.ch.x-e.a.ch.x)],l=Math.hypot(...n);const s=n[1]>0?1:-1;g.tp(m[0]+n[0]/l*2.6*s,m[1]+n[1]/l*2.6*s,0);g.step(.1);camara();apunta(m[0],.95,m[1],44);return [e.a.nb,e.b.nb];` },
  { id: 'bocado', q: 'day=6', code: `g.time(11);solo();S.up.miga=false;g.stock('hogaza',4,3);g.stock('barra',4,3);g.spawn('charca');hasta(()=>R.cust[0]?.st==='wait',30);const c=R.cust[0];g.serve(c,true);hasta(()=>c.st==='sit',20);g.step(1.2);const y=c.ch.yaw;g.tp(c.ch.x+Math.sin(y+.95)*2.3,c.ch.z+Math.cos(y+.95)*2.3,0);g.step(.1);camara();sigue(c.ch,.95,36);tecla('r');hasta(()=>{sigue(c.ch,.95,36,1);return g.faena.a.mira().gente.some(q=>q.come&&q.cara);},5);return [c.nb,c.st,+c.ch.x.toFixed(1),+c.ch.z.toFixed(1),+y.toFixed(2)];` },
  { id: 'gorrion', q: 'day=6', code: `g.time(12);solo();const L=await import('/src/life.js'),B=[];for(let i=0;i<20;i++){g.step(1);B.length=0;g.scene.traverse(o=>{if(o.name==='gorrion'&&o.visible&&o.position.y<.12&&o.position.z<7.5&&o.position.z>3.6&&Math.abs(o.position.x)<8)B.push(o);});if(B.length)break;}if(!B.length)return 'no hay gorriones';const b=B.sort((a,c)=>Math.abs(a.position.x)-Math.abs(c.position.x))[0].position;g.tp(b.x+(b.x>0?-2.2:2.2),b.z+3.4,0);g.step(.1);camara();apunta(b.x,1.15,b.z,38);tecla('r',.1);for(let i=0;i<30&&!g.faena.a.mira().vuelan;i++)g.step(.034);g.step(.12);return [L.alVuelo().length,g.faena.a.mira().vuelan];` },
  { id: 'banco', q: 'day=6', code: `g.time(10);solo();g.tp(3.0,5.3,0);g.step(.5);camara();apunta(2.95,.75,1.6,38);` },
  { id: 'miga', q: 'day=6', code: `g.time(11);solo();R.migaT=3;g.stock('barra',5,3);g.step(2);g.tp(1.2,-2.7,0);g.step(.3);camara();apunta(-1,1.25,-3.85,38);tecla('r',1.1);` },
  { id: 'tejado', q: 'day=6', code: `g.time(18.2);solo();g.tp(-1.4,9.6,0);g.step(.5);camara();apunta(.4,3.6,-.6,46);` },
  { id: 'lluvia', q: 'day=6', t: 0, code: `for(const k of ['chachara','banco','gato','miga'])S.album[k]={n:1};R.weather='lluvia';g.time(11);R.cust.length=0;R.slots.fill(null);R.spawns.length=0;g.tp(-3,5,0);g.step(2);hasta(()=>R.stroll.some(s=>s.ch.root.visible&&Math.abs(s.ch.x)<20),20);const s=R.stroll.find(s=>s.ch.root.visible&&Math.abs(s.ch.x)<20)||R.stroll[0];if(!s)return 'nadie en la calle';const y=s.ch.yaw;g.tp(s.ch.x+Math.sin(y)*4.4+Math.cos(y)*1.3,s.ch.z+Math.cos(y)*4.4-Math.sin(y)*1.3,0);g.step(.05);camara();sigue(s.ch);return [s.nb,s.ch.x,s.ch.z];` },
];
const POST = `if(T!==1)tecla(String(T+1),.2);const F=g.faena.a;const ve=F?.estado?.().ve;dispara();const e=F?.estado?.()||{};window.foto=g.fotos[ID]||null;return {id:ID,sale:!!S.album[ID],pie:e.pie,ve,dato};`;
export default E.map(({ id, q, code, t = 1 }) => ({
  name: id, q: 'rich&up&' + q, wait: 60,
  async run(page) {
    // La gente va a lo suyo: si a la primera no hay nadie donde toca, se prueba otro día igual.
    let r; for (let i = 0; i < 4; i++) {
      if (i) { await page.reload(); await page.waitForFunction('window.game && window.game.ready', null, { timeout: 15000 }); }
      r = await page.evaluate(`(async()=>{const ID=${JSON.stringify(id)},T=${t};${PRE}const dato=await (async()=>{${code}})();g.step(.2);${POST}})()`).catch(e => ({ sale: false, error: e.message.split('\n')[0] })); if (r.sale) break;
    }
    const u = await page.evaluate(() => window.foto); if (u) fs.writeFileSync(path.join(dir, id + '.webp'), Buffer.from(u.split(',')[1], 'base64'));
    console.log((r.sale ? '✓ ' : '✗ ') + id + ' ' + JSON.stringify(r).slice(0, 420)); if (!r.sale) throw new Error('no sale la foto de ' + id);
  },
}));
