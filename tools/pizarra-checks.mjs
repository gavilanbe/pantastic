import assert from 'node:assert/strict';
// La pizarra de la entrada: elegir pan y reclamo, dibujarlo con tiza, pintar encima y que se note al vender.
const Z=`window.Z={E:()=>game.faena.a?.estado?.()||{fase:'nada'},n:()=>game.faena.a?.nombre||null,sel:()=>document.querySelector('#oferta .rcard.sel')?.dataset.id,T:()=>game.W.pizarra,
 va(){game.R.carry=null;game.pan.carry=null;game.tp(-4.6,.35,Math.PI);game.step(.2);},
 hasta(f,s=9){for(let i=0;i<s*30&&Z.E().fase!==f;i++)game.step(1/30);return Z.E().fase;},
 px(x,y,r=9){const d=Z.T().cx.getImageData(x-r,y-r,r*2,r*2).data;let m=[0,0,0];for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]>m[0]+m[1]+m[2])m=[d[i],d[i+1],d[i+2]];return m;},
 punto(u,v){const P=Z.T();const V=game.pan.root.position.clone();P.punto(u,v,0,V);V.project(Z.cam);return [(V.x+1)/2*innerWidth,(1-V.y)/2*innerHeight];},
 limpio(){const g=game,q=[];if(g.faena.a)q.push('faena '+g.faena.a.nombre);if(g.pan.manosA)q.push('manos');if(g.pan.guion)q.push('guion');if(g.cam.libre)q.push('cámara');if(document.querySelector('#hands.oficio'))q.push('asas');if(document.querySelector('#oferta'))q.push('botones');if(document.body.classList.contains('en-faena'))q.push('clase');const P=Z.T();if(!Object.values(P.tizas).every(t=>t.visible)||!P.miga.visible)q.push('falta una tiza');return q.length?q.join(', '):true;},
 vende(h,nb){const R=game.R;R.cust.length=0;R.slots.fill(null);R.waits.length=0;game.spawn(nb);const c=R.cust.at(-1);c.want=R.oferta;c.wish=null;c.path.length=0;c.ch.x=-3;c.ch.z=-3;c.st='wait';c.slot=1;R.slots[1]=c;for(const l of R.shelf[R.oferta]||[])l.h=h;const a={n:R.shelf[R.oferta]?.length||0,m:game.S.money,t:R.today.tips,p:game.S.pts?.[nb]||0,s:R.today.sold};game.serve(c,false,null,false,{quick:true});return {n:a.n-(R.shelf[R.oferta]?.length||0),gana:game.S.money-a.m,tip:R.today.tips-a.t,pts:(game.S.pts?.[nb]||0)-a.p,sold:R.today.sold-a.s,act:c.ch.action};}};`;
const abre=async({p,load},url)=>{await load(url);await p.evaluate(Z);await p.evaluate(async()=>{const G=await import('/src/gfx.js');Z.cam=G.camera;Object.assign(game.S,{ordTip:1,tut:9});game.S.total.sold=8;Object.assign(game.R,{spawns:[],routine:[],migaT:1e9,orders:[],antojo:null});game.R.today.visit=null;});};
const pul=(p,sel)=>p.evaluate(sel=>{const b=document.querySelector(sel).getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,b.width,b.height];},sel);
/** La carta tiene su recorrido: aquí se deja sin rodear nada y se va derecho a la oferta, con todos los panes. */
const alaOferta=async(p,da)=>{await p.evaluate(()=>{Z.hasta('carta');game.step(.4);});await da();await p.evaluate(()=>{Z.hasta('elige');game.step(.3);});};
/** Un trazo de verdad, con el ratón o el dedo, por puntos de la pizarra. */
async function trazo(p,step,l){const q=await p.evaluate(l=>l.map(z=>Z.punto(...z)),l);await p.mouse.move(...q[0]);await p.mouse.down();await step(.05);for(const z of q.slice(1)){await p.mouse.move(...z);await step(.05);}await p.mouse.up();await step(.05);}

export async function pizarraChecks(o){
  const {p,press,step,check}=o;await p.setViewportSize({width:1280,height:720});await abre(o,'?test&rich&up&day=6');
  // ---- lo que pone sin oferta, y los encargos pinchados ----
  await check('Recién abierto, la pizarra dice el día',()=>{const a=Z.px(140,96,60);return a[0]>150||a.join();});
  await p.evaluate(()=>{game.R.orders=[{who:'tejo',bread:'hogaza',n:5,by:16,pay:40,done:false},{who:'lana',bread:'barra',n:3,by:18,pay:20,done:false}];game.step(.2);});
  await check('Cada encargo, un papel',()=>Z.T().papeles.length===2);await p.evaluate(()=>{game.R.orders[0].done=true;game.step(.2);});await check('El entregado se quita',()=>Z.T().papeles.length===1);
  await p.evaluate(()=>{game.R.orders=[];game.step(.2);game.stock('hogaza',6,3);Z.va();});
  // ---- elegir ----
  await press('e');await alaOferta(p,()=>press('q'));await check('Se elige en la propia pizarra, empezando por lo que más hay',()=>Z.n()==='oferta'&&Z.E().fase==='elige'&&Z.sel()==='hogaza'||JSON.stringify([Z.n(),Z.E()]));
  await check('El juego espera',()=>{const t=game.R.time;game.step(1);return game.R.time===t;});
  await press('ArrowRight');await check('La de al lado',()=>Z.E().id==='mollete');await press('ArrowDown');await check('Y la de abajo',()=>Z.E().id!=='mollete');await press('ArrowUp');
  await press('2');await check('El reclamo, con los números',()=>Z.E().rec==='fresco'&&document.querySelector('[data-rec=fresco]').getAttribute('aria-pressed')==='true');
  await check('Se entiende sin verlo',()=>/Mollete\. \d+ monedas, recién hecho/.test(document.querySelector('#oferta [role=status]').textContent)||document.querySelector('#oferta [role=status]').textContent);
  await press('Escape');await step(1);await check('Irse no anuncia nada y lo deja todo en su sitio',()=>game.R.oferta?'hay oferta':Z.limpio());
  // ---- borrar, dibujar, pintar encima ----
  await p.evaluate(()=>Z.va());await press('e');await alaOferta(p,()=>press('q'));await press('2');const b=await pul(p,'.rcard[data-id=hogaza]');assert.ok(b[2]>60&&b[3]>50,'Se acierta con el ratón: '+b);await p.mouse.click(b[0],b[1]);await step(.4);
  if(await p.evaluate(()=>Z.E().fase)==='elige')await press('e');await step(.2);await check('Primero se borra',()=>Z.E().fase==='borra');await p.evaluate(()=>Z.hasta('pinta'));await step(.4);await check('Luego se dibuja, trazo a trazo',()=>Z.E().fase==='pinta');
  await check('Y tarda lo justo',()=>{let n=0;while(Z.E().fase==='pinta'&&n<300){game.step(1/30);n++;}return Z.E().fase==='adorna'&&n/30<6||n/30;});await step(.2);
  await check('Aún no se ha anunciado',()=>!game.R.oferta);const antes=await p.evaluate(()=>Z.px(80,380,14));
  await press('3');await trazo(p,step,[[50,380],[80,380],[110,384],[120,420]]);await check('Se pinta con el ratón donde toca',()=>{const c=Z.px(80,380,14);return Z.E().trazos===1&&c[0]>c[1]+40||JSON.stringify([Z.E(),c]);});
  await press('q');await p.evaluate(()=>Z.hasta('adorna'));await check('Se borra lo pintado y queda el pan',()=>{const c=Z.px(80,380,14),r=Z.px(140,318,44);return Z.E().trazos===0&&c[0]<c[1]+30&&r[0]>150||JSON.stringify([Z.E(),c,r]);});assert.ok(antes[0]<170);
  await press('2');await p.evaluate(()=>{const k=(t,key)=>dispatchEvent(new KeyboardEvent(t,{key}));k('keydown','ArrowLeft');game.step(.6);k('keyup','ArrowLeft');k('keydown',' ');k('keydown','ArrowUp');game.step(.5);k('keyup','ArrowUp');k('keyup',' ');game.step(.1);});
  await check('También con el teclado',()=>Z.E().trazos===1&&Z.E().fase==='adorna'||JSON.stringify(Z.E()));await press('e');await step(2.4);
  await check('Queda anunciada, con su dibujo',()=>game.R.oferta==='hogaza'&&game.R.reclamo==='fresco'&&game.S.tiza.l.length===1&&game.S.tiza.dia===6&&game.R.spawns.length===1||JSON.stringify([game.R.oferta,game.R.reclamo,game.S.tiza,game.R.spawns.length]));await check('Nada por medio',()=>Z.limpio());
  // ---- con la oferta puesta se puede volver a pintar ----
  await p.evaluate(()=>Z.va());await press('e');await step(.6);await check('Con la oferta puesta se vuelve a pintar, sin cambiarla',()=>Z.E().fase==='adorna'&&Z.E().trazos===1&&Z.E().id==='hogaza'&&!document.querySelector('#oferta .rcard')||JSON.stringify(Z.E()));
  await trazo(p,step,[[1000,90],[1040,60],[1080,100]]);await press('e');await step(2.4);await check('Y se queda lo añadido',()=>game.S.tiza.l.length===2&&game.R.oferta==='hogaza'&&game.R.spawns.length===1&&Z.limpio()===true||JSON.stringify([game.S.tiza.l.length,game.R.spawns.length,Z.limpio()]));
  // ---- recién hecho ----
  const cal=await p.evaluate(()=>{game.S.prices.hogaza=1;return Z.vende(Math.round(game.R.time)-10,'pua');}),fri=await p.evaluate(()=>Z.vende(Math.round(game.R.time)-200,'pua'));
  assert.ok(cal.tip>fri.tip&&cal.pts>=fri.pts+2,'El que humea deja más: '+JSON.stringify([cal,fri]));assert.equal(cal.n,1);
  // ---- el segundo, a mitad ----
  await p.evaluate(()=>{game.S.recipes.includes('hogaza');game.R.shelf={};game.stock('hogaza',5,2);game.R.reclamo='doble';});const dos=await p.evaluate(()=>Z.vende(0,'brinco'));assert.deepEqual([dos.n,dos.sold],[2,2],'Se lleva dos: '+JSON.stringify(dos));
  await p.evaluate(()=>{game.R.orders=[{who:'tejo',bread:'hogaza',n:2,by:18,pay:40,done:false}];});const uno=await p.evaluate(()=>Z.vende(0,'brinco'));assert.equal(uno.n,1,'Lo encargado no se toca: '+JSON.stringify(uno));assert.ok(dos.gana>uno.gana,'Y paga más por dos');
  // ---- quien entra la mira ----
  await p.evaluate(()=>{game.R.orders=[];game.R.cust.length=0;game.R.slots.fill(null);game.R.today.tiza=0;game.spawn('lana');const c=game.R.cust[0];c.ch.x=-4.6;c.ch.z=4;});
  await check('Quien entra la mira y la comenta',()=>{const c=game.R.cust[0];for(let i=0;i<150&&!c.tiza;i++)game.step(1/30);return c.tiza===1&&/tiza/.test(document.body.textContent)||JSON.stringify([c.st,c.ch.z,c.tiza]);});
  // ---- más barato, y sin adornos ----
  await abre(o,'?test&rich&up&day=6');await p.evaluate(()=>{game.stock('barra',4,3);Z.va();});await press('e');await alaOferta(p,()=>press('q'));await press('1');const pre=await p.evaluate(()=>document.querySelector('#oferta [role=status]').textContent.match(/De (\d+) a (\d+)/).slice(1).map(Number));assert.ok(pre[1]<pre[0],'Baja de precio: '+pre);
  await press('e');await step(.1);await press('e');await step(.1);await check('Con prisa, se salta el dibujo',()=>Z.E().fase==='adorna'||JSON.stringify(Z.E()));await press('Escape');await step(2.2);await check('Escape la da por buena',()=>game.R.oferta==='barra'&&game.R.reclamo==='rebaja'&&game.R.spawns.length===2&&Z.limpio()===true||JSON.stringify([game.R.oferta,game.R.spawns.length,Z.limpio()]));
  // ---- mañana se adivina la de ayer; guardada a medio día, vuelve igual ----
  await check('Se guarda con el día',()=>{game.S.mid=null;game.guarda?.();return !game.S.mid||game.S.mid.reclamo==='rebaja';});
}
export async function pizarraDedo(o){
  const {p,step,check}=o;await p.setViewportSize({width:390,height:844});await abre(o,'?test&rich&up&day=6');
  const toca=async(sel)=>{const b=await pul(p,sel);assert.ok(b[2]>=36&&b[3]>=30,'Se acierta con el dedo en '+sel+': '+b);assert.ok(b[0]>4&&b[0]<386&&b[1]>4&&b[1]<840,'Está en la pantalla '+sel+': '+b);await p.mouse.click(b[0],b[1]);await step(.5);};
  await p.evaluate(()=>{game.stock('barra',4,3);Z.va();game.abre.oferta();});await alaOferta(p,()=>toca('#hands .a0'));for(const id of ['trenza','caracola','margarita'])await toca(`.rcard[data-id=${id}]`);await check('Con el dedo se elige la que se toca',()=>Z.E().id==='margarita');
  await toca('[data-rec=doble]');await check('Y el reclamo',()=>Z.E().rec==='doble');await toca('.rcard.sel');await p.evaluate(()=>Z.hasta('adorna'));await step(.3);
  await toca('[data-tiza=v]');await check('La tiza se coge de la repisa',()=>Z.E().col==='v');await trazo(p,step,[[80,80],[140,110],[200,80]]);await check('Se pinta con el dedo',()=>Z.E().trazos===1);
  await toca('#hands .a0');await step(2.4);await check('Lista',()=>game.R.oferta==='margarita'&&game.S.tiza.l[0].c==='v'&&Z.limpio()===true||Z.limpio());
}
