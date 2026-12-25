// Pasa por los recorridos de prueba y fotografía cada toma del juego (faena, escena, ratito, compra, viaje…) con la luz
// de la hora que se pida, para que ninguna se quede a oscuras ni quemada. De cada una mide la cara de quien está en el centro.
//   node tools/luces.mjs [recorridos…] [--hora=21] [--w=1280 --h=720] [--par=3] [--a=shots/luces] [--solo=olla,miel]
// Sin --hora, cada toma sale a la suya. Deja las fotos, una lista de peor a mejor (lista.txt) y hojas con todas (hoja-1.jpg…).
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const args=process.argv.slice(2),pide=(k,d)=>args.find(a=>a.startsWith(`--${k}=`))?.slice(k.length+3)??d;
/** Esto corre dentro de la página: va mirando la cámara y, en cuanto un plano se asienta, lo mide y lo manda. */
export function mira({hora,solo}){
  let G=null;const vistas=new Map(),fuera=['hornear'];
  Object.defineProperty(window,'game',{configurable:true,get:()=>G,set(v){G=v;const paso=v.step;if(hora!=null)v.luzDe?.(hora);
    v.step=(s,h=1/30,pinta=true)=>{let n=Math.ceil(s/h-1e-9);while(n>0){const k=Math.min(n,8);paso(h*(k-.5),h,false);n-=k;try{asoma(k*h,paso);}catch(e){console.warn('luces',e.message);}}if(pinta)paso(0,h,true);};}});
  const V=()=>new G.pan.root.position.constructor();
  function asoma(dt,paso){
    const L=G.cam.libre,f=G.faena.a||G.toma,m=L?L.mezcla??1:0;if(!L||m<.985)return;
    const nombre=f?.nombre||G.mode||'suelta',r=q=>Math.round((q||0)*2)/2,clave=[nombre,r(L.mx),r(L.my),r(L.mz),Math.round((L.ancho||0)/1.5)].join('|');
    if(solo&&!solo.includes(nombre)||fuera.includes(nombre))return;
    const c=vistas.get(clave)||{t:0,ya:0};vistas.set(clave,c);c.t+=dt;if(c.ya||c.t<.7)return;c.ya=1;
    paso(0,1/30,true);const lienzo=G.scene&&document.querySelector('#c'),w=960,h=Math.round(w*innerHeight/innerWidth),k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(lienzo,0,0,w,h);
    // Quien está en el centro: la cabeza que caiga más cerca y se vea más grande.
    G.camera.updateMatrixWorld(true);let cara=null;for(const ch of new Set([G.pan,...G.enCalle(),...(f?.vivos||[])])){const b=ch?.F?.H?.head||ch?.F?.H?.cabeza;if(!b||!ch.root.visible||!ch.root.parent)continue;
      const p=b.getWorldPosition(V()),q=p.clone().project(G.camera);if(q.z>1||Math.abs(q.x)>.98||Math.abs(q.y)>.98)continue;const d=p.distanceTo(G.camera.position),t=.20*(ch.scale||1)*G.camera.projectionMatrix.elements[5]/d*h/2;const n=Math.hypot(q.x,q.y)-t/h*3;if(!cara||n<cara.n)cara={n,x:(q.x+1)/2*w,y:(1-q.y)/2*h-t*.35,t,id:ch.id||ch.nb||''};}
    const mide=(x0,y0,a,b)=>{x0=Math.max(0,Math.round(x0));y0=Math.max(0,Math.round(y0));a=Math.min(w-x0,Math.round(a));b=Math.min(h-y0,Math.round(b));if(a<3||b<3)return null;const D=x.getImageData(x0,y0,a,b).data;let s=0,q=0,n=0,N=D.length/4;for(let i=0;i<D.length;i+=4){const l=(.2126*D[i]+.7152*D[i+1]+.0722*D[i+2])/255;s+=l;if(D[i]>250&&D[i+1]>232)q++;if(l<.03)n++;}return {l:s/N,q:q/N,n:n/N};};
    const F=cara&&cara.t>9?mide(cara.x-cara.t,cara.y-cara.t,cara.t*2,cara.t*2):null,C=mide(w*.25,h*.2,w*.5,h*.6);
    window.__luces({nombre,clave,foto:k.toDataURL('image/jpeg',.82),cara:F&&{...F,id:cara.id,x:cara.x/w,y:cara.y/h,t:cara.t/h},centro:C,luz:L.luz||null,luzA:L.luzA||null,luzK:L.luzK??null,hora:hora??f?.hora??G.R?.time/60});
  }
}
const esto=fileURLToPath(import.meta.url);
if(process.argv[1]===esto){
  const raiz=path.dirname(path.dirname(esto)),dir=path.resolve(pide('a','shots/luces')),hora=pide('hora'),w=pide('w','1280'),h=pide('h','720');fs.mkdirSync(dir,{recursive:true});
  const p=spawn(process.execPath,[path.join(raiz,'tools/workshop.mjs'),...args.filter(a=>!a.startsWith('--')),'--par='+pide('par','3')],{cwd:raiz,stdio:['ignore','pipe','inherit'],env:{...process.env,ESPERA:process.env.ESPERA||'60000',LUCES:JSON.stringify({dir,hora:hora==null?null:Number(hora),solo:pide('solo')?.split(',')||null,w:+w,h:+h})}});
  let sale='';p.stdout.on('data',d=>{sale+=d;});await new Promise(r=>p.on('exit',r));
  const T=fs.existsSync(dir+'/tomas.jsonl')?fs.readFileSync(dir+'/tomas.jsonl','utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l)):[];
  // Peor es una cara que no se lee, a oscuras o quemada; si no hay cara, lo que hay en el centro.
  const nota=t=>{const m=t.cara||t.centro,l=m.l;return (l<.34?(.34-l)*3:l>.80?(l-.80)*3:0)+m.q*4+m.n*1.5;};
  T.sort((a,b)=>nota(b)-nota(a));const pc=v=>(v*100).toFixed(0).padStart(3);
  fs.writeFileSync(dir+'/lista.txt',T.map((t,i)=>`${String(i+1).padStart(3)} ${nota(t).toFixed(2)}  ${t.archivo.padEnd(26)} ${t.cara?'cara '+(t.cara.id||'?').padEnd(8):'centro       '} luz ${pc((t.cara||t.centro).l)} · quemado ${pc((t.cara||t.centro).q)} · negro ${pc((t.cara||t.centro).n)} · luzK ${t.luzK??'-'}${t.luzA?' luzA':''}${t.luz?'':' SIN luz'} · ${t.ruta}`).join('\n')+'\n');
  console.log(`${T.length} tomas en ${dir}`);console.log(sale.split('\n').filter(l=>/^✗|recorridos con fallos/.test(l)).join('\n'));
}
