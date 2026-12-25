import assert from 'node:assert/strict';
// Las compras: que el dinero y la despensa cuadren pase lo que pase, que irse a medias no pierda ni duplique nada
// y que quedarse sin algo no pare nunca el horno. Y lo que se hace con las manos: tirar, pujar, coger y echar panes.
const C=`window.C={E:()=>game.faena.a?.estado?.()||{fase:'nada'},n:()=>game.faena.a?.nombre||null,
 t(k,baja){dispatchEvent(new KeyboardEvent(baja?'keydown':'keyup',{key:k,bubbles:true}));},da(k){C.t(k,1);C.t(k,0);},
 anda(s){game.step(s,.05,false);},hasta(f,s=12){let n=0;while(n++<s*20&&!f())game.step(.05,.05,false);return f();},
 pipa:()=>game.vida.equipo().pipa,lleno(o={}){game.S.tr.despensa=3;for(const k of C.A.GENERO)game.S.ing[k]=36;Object.assign(game.S.ing,o);},ing:()=>JSON.stringify(game.S.ing),
 suma:l=>Object.values(l).reduce((a,b)=>a+b,0),espera:ms=>new Promise(r=>setTimeout(r,ms)),
 /** Sin visitas ni avisos: el primer encargo se explica hablando a los cinco segundos de reloj, y cae donde le da la gana. */
 solo(h=9.6){game.S.ordTip=1;game.R.spawns=[];game.R.stroll=[];game.R.migaT=1e9;game.time(h);game.step(.3,.05,false);},
 /** Hace lo que ofrezca el sitio, si es lo que se espera; si no, dice qué hay. */
 haz(que){const a=game.vida.accion();if(!que.test(a?.text||''))throw new Error('Ahí se ofrece «'+(a?.text||'nada')+'» · '+[game.mode,C.n(),game.ui.dialogOpen&&'diálogo',game.ui.modalOpen&&'ventana',game.R.zone,C.M.estadoCarro(),C.M.atiende(),(game.R.time/60).toFixed(2),game.R.carry?.id,game.R.ended&&'cerrado'].filter(Boolean).join(' '));a.fn();},
 async ve(que){game.tp(8.2,9.2,2.6);C.anda(.3);C.haz(que);await C.espera(80);C.anda(.05);return true;},
 limpio(){const g=game,q=[],p=C.pipa();if(g.faena.a)q.push('faena '+g.faena.a.nombre);if(g.pan.manosA)q.push('manos');if(g.pan.guion)q.push('guion');if(g.cam.libre)q.push('cámara');if(document.querySelector('#hands.oficio'))q.push('asas');if(document.body.classList.contains('en-faena'))q.push('clase');if(p.posa||p.manosA||p.guion)q.push('Pipa');return q.length?q.join(', '):true;}};`;
const abre=async({p,load},q)=>{await load(q);await p.evaluate(C);await p.evaluate(async()=>{const m=n=>import('./src/'+n+'.js');Object.assign(C,{A:await m('abasto'),M:await m('carropipa'),P:await m('pedido'),F:await m('fuera'),G:await m('regateo'),S:await m('subasta'),V:await m('silbido'),D:await m('reparto')});C.ING=(await m('data')).ING;await C.M.abreCarro();C.solo();});};
const LIMPIO=`()=>C.limpio()`;

export async function mercadoChecks(o){
  const {p,press,step,check}=o;await abre(o,'?test&rich&up&day=8');
  // ---- las cuentas ----
  await check('Por paquetes cada rebaja se nota en las diez cosas, y siempre sale mejor que suelto',()=>{
    const {A}=C,S=JSON.parse(JSON.stringify(game.S)),R={market:Object.fromEntries(A.GENERO.map(k=>[k,1])),cheap:null};S.up={};S.bond={};S.sup={};
    for(const id of A.GENERO){const p0=A.precioPaquete(S,R,id),va=(q,s,r=R)=>A.precioPaquete({...S,...s},r,id)<p0?'':id+' '+q;const h=A.HARINAS.includes(id);
      const mal=[p0<A.precio(S,R,id)*C.ING[id].pack?'':id+' suelto',va('sellos',{sup:{[A.casaDe(id)]:480}}),va('de temporada',{},{...R,cheap:id}),va('mercado',{},{...R,market:{...R.market,[id]:.6}}),h?va('molino',{up:{molino:true}}):'',h?va('Tejo',{bond:{tejo3:1}}):''].filter(Boolean);if(mal.length)return mal.join(', ');}return true;});
  await check('El mercado de cualquier día se sabe sin mover el azar de ese día',()=>{for(let d=2;d<=22;d++){game.S.day=d-1;game.vida.next();const m=C.A.mercadoDel(d);if(m.cheap!==game.R.cheap)return 'temporada '+d;for(const k in m.market)if(Math.abs(m.market[k]-game.R.market[k])>1e-9)return d+' '+k;}return true;});

  await check('Desde la una, la pizarra dice lo que más baja mañana, y mañana cuesta eso',()=>{const {A,M}=C,S=game.S;for(let d=2;d<=30;d++){S.day=d-1;game.vida.next();const m=M.manana(S),hoy=A.precio(S,game.R,m.id);game.vida.next();if(A.precio(S,game.R,m.id)!==m.n)return d+' '+m.id+' '+m.n+' '+A.precio(S,game.R,m.id);if(!S.recipes.some(r=>A.pideMasa(r)[m.id]))return 'no lo gasta '+m.id;S.day=d-1;}return true;});

  // ---- junto a la despensa, silbando ----
  await abre(o,'?test&rich&up&day=8');
  await p.evaluate(()=>{const {S,W}=game;C.lleno({harina:0,levadura:1,chocolate:2});S.tope={harina:1,levadura:1,chocolate:1};S.money=500;S.ultima='barra';game.tp(W.st.despensa.x,W.st.despensa.z,1.5);game.step(.1);C.f=C.A.faltaSuelto(S,game.R);});
  await check('El aviso ya dice lo que cuesta',()=>C.f.t>0&&game.vida.accion().text.includes('· '+C.f.t)||game.vida.accion().text);
  await press('e');await press('e');await press('e');
  await check('Un silbido trae justo lo que falta y se cobra una vez',()=>{const {S}=game;return S.money===500-C.f.t&&S.ing.harina===6&&S.ing.levadura===6&&S.ing.chocolate===3||JSON.stringify([S.money,C.f,S.ing]);});
  await check('Lo que viene por el aire aún no está en su estante',()=>C.A.seVe(game.S,'harina')===0&&!!C.V.trayendo()&&game.mode==='play'&&!game.faena.a);
  await p.evaluate(()=>C.hasta(()=>!C.V.trayendo(),14));
  await check('Llega, se ve y Pipa se vuelve',()=>C.A.seVe(game.S,'harina')===6&&!C.pipa().posa&&!game.pan.manosA||C.limpio());
  await p.evaluate(()=>{const {S}=game;C.lleno({harina:0,levadura:0});S.money=0;S.debe=0;game.step(.1);});await press('e');
  await check('Sin una moneda se apunta en la pizarra, y da para una hornada',()=>{const {S}=game;return S.money===0&&S.debe>0&&C.A.hayMasa(S,'barra')||JSON.stringify([S.money,S.debe,S.ing]);});
  await p.evaluate(()=>{C.hasta(()=>!C.V.trayendo(),14);C.lleno({harina:0,levadura:0});game.S.debe=20;game.step(.1);});await press('e');
  await check('Y la cuenta tiene un tope',()=>game.S.debe===20&&game.S.ing.harina===0&&/Mirar/.test(game.vida.accion().text));

  // ---- tirar del cordel ----
  await p.evaluate(()=>{const {S}=game;C.solo();C.lleno({azucar:0});S.money=300;S.debe=0;});
  assert.equal(await p.evaluate(()=>C.ve(/Comprar/)),true);
  await check('Pipa pone el cordel en lo que falta',()=>C.hasta(()=>C.E().fase==='elige',4)&&C.E().sel==='azucar'||JSON.stringify(C.E()));
  await p.evaluate(()=>{C.q=C.G.trato(game.S,game.R,'azucar');C.t('e',1);C.hasta(()=>C.E().tope===1,8);C.t('e',0);C.anda(.1);});
  await check('Aflojar al agacharse las orejas es el mejor precio',()=>{const {S}=game;return S.money===300-C.q.pm&&S.ing.azucar===C.q.n*C.ING.azucar.pack&&C.q.pm<C.q.p0||JSON.stringify([S.money,C.q,S.ing.azucar]);});
  await p.evaluate(()=>{C.hasta(()=>C.E().fase==='elige',6);game.S.money=300;game.faena.a.elige('nueces');C.q=C.G.trato(game.S,game.R,'nueces');C.nu=game.S.ing.nueces;C.t('e',1);C.hasta(()=>C.E().fase==='zas',9);C.t('e',0);});
  await check('Si se pasa, se escapa el cordel y se paga lo que ponía',()=>game.S.money===300-C.q.p0&&game.S.ing.nueces===C.nu+C.q.n*C.ING.nueces.pack||JSON.stringify([game.S.money,C.q]));
  await p.evaluate(()=>{C.hasta(()=>C.E().fase==='elige',6);game.S.money=1;C.i=C.ing();C.t('e',1);C.anda(.6);C.t('e',0);C.anda(.4);});
  await check('Sin dinero no se cobra ni se queda nada',()=>game.S.money===1&&C.ing()===C.i&&C.E().fase==='elige'||JSON.stringify(C.E()));
  await p.evaluate(()=>{game.S.money=300;C.t('e',1);C.hasta(()=>C.E().n>0,5);C.da('q');C.t('e',0);C.anda(1);});
  await check('Irse con el cordel tirante no cuesta nada',()=>game.S.money===300&&C.ing()===C.i||game.S.money);await check('Nada por medio tras el trato',LIMPIO);
  await p.evaluate(async()=>{const id=C.G.antojoPipa(game.S);game.carry(id,'baked');C.b=game.R.carry.n;C.id=id;await C.ve(/cesta/);});
  // Con pan en las manos lo primero es la cesta: ahí se lleva para el pueblo de al lado.
  await check('Con la bandeja, la cesta para el pueblo de al lado',()=>C.n()==='cesta'||C.n());
  await p.evaluate(()=>{C.hasta(()=>C.E().fase==='echa',5);C.da('q');C.anda(1);});
  await check('Pensárselo no gasta pan',()=>game.R.carry?.n===C.b&&!game.S.fuera&&!!game.pan.carry);

  // ---- la cesta ----
  await p.evaluate(async()=>{game.R.carry=null;game.pan.carry=null;game.carry('hogaza','baked');game.R.carry.n=6;game.R.antojo='brioche';C.v=C.F.valeFuera(game.sim.price('hogaza'));game.tp(8.9,9.2,3);C.anda(.3);C.haz(/cesta/);C.hasta(()=>C.E().fase==='echa',5);C.t('e',1);C.hasta(()=>C.E().puestos>=3,5);C.t('e',0);C.da('q');C.anda(1);});
  await check('Cada pan que sale de la bandeja queda apuntado, aunque se vaya una con ellos por el aire',()=>{const f=game.S.fuera;return f?.l.hogaza===3&&f.t===3*C.v&&f.dia===game.S.day+1&&game.R.carry.n===3&&C.M.carro().panes.length===3||JSON.stringify([f,game.R.carry?.n,C.M.carro().panes.length]);});
  await p.evaluate(()=>{game.tp(8.9,9.2,3);C.anda(.6);C.haz(/cesta/);C.hasta(()=>C.E().fase==='echa',5);C.t('e',1);C.hasta(()=>!game.faena.a,9);C.t('e',0);C.anda(.5);});
  await check('Llena, ya no caben más',()=>C.F.huecosCesta(game.S)===0&&!game.R.carry&&!game.pan.carry||JSON.stringify([game.S.fuera,game.R.carry]));await check('Nada por medio tras la cesta',LIMPIO);
  await p.evaluate(()=>{C.d=game.S.money;C.t0=game.S.fuera.t;delete game.S.pedido;game.vida.next();});
  await check('Por la mañana está cobrado una vez y vienen dos de allí',()=>{const {S,R}=game;return S.money===C.d+C.t0&&!S.fuera&&R.today.pipa===C.t0&&R.spawns.filter(s=>s.fuera).length===2||JSON.stringify([S.money-C.d,C.t0,S.fuera,R.today.pipa]);});
  await p.evaluate(()=>{const s=game.R.spawns.find(s=>s.fuera);game.R.spawns=[{...s,t:game.R.time+1}];game.R.open=true;game.stock(s.want,4);C.hasta(()=>game.R.cust.some(c=>c.fuera),12);});
  await check('Y viene de un pueblo con nombre, vestido como se viste allí',()=>{const c=game.R.cust.find(c=>c.fuera);return !!c&&c.pueblo==='puerto'&&c.ch.pueblo==='puerto'||JSON.stringify([c?.pueblo,c?.want,c?.ch.L]);});

  // ---- el pedido de noche ----
  await p.evaluate(()=>{const {S}=game;C.solo();C.lleno({harina:1,levadura:0,nueces:0});S.tope={harina:2,levadura:1,nueces:1};S.money=400;S.debe=7;S.fuera=null;C.P.apuntaPedido(S);C.p=JSON.parse(JSON.stringify(S.pedido));});
  await check('Se pide hasta la raya, a precio del día en que llega',()=>C.p?.dia===game.S.day+1&&C.p.l.harina===2&&C.p.l.levadura===1&&C.p.l.nueces===1&&C.p.t===C.A.costePaquetes(game.S,C.A.mercadoDel(C.p.dia),C.p.l)||JSON.stringify(C.p));
  await p.evaluate(()=>game.vida.next());
  await check('Llega entero, y con él se paga lo que se debía',()=>{const {S,R}=game;return S.money===400-C.p.t-7&&S.debe===0&&S.ing.harina===13&&S.ing.levadura===6&&S.ing.nueces===3&&!S.pedido&&R.today.spent===C.p.t+7||JSON.stringify([S.money,C.p,S.debe,S.ing,R.today.spent]);});
  await p.evaluate(()=>{game.vida.next();});await check('Y no vuelve a llegar al día siguiente',()=>game.S.ing.harina===13&&game.S.ing.nueces===3);
  await check('Con lo justo cae primero lo que sobra: harina y levadura, al final',()=>{const {S}=game;C.lleno({harina:0,levadura:0,nueces:0,chocolate:0});S.tope={harina:1,levadura:1,nueces:2,chocolate:2};const R=C.A.mercadoDel(S.day+1),b=C.A.costePaquetes(S,R,{harina:1,levadura:1});S.money=b+1;const l=C.P.apuntaPedido(S)?.l;return l?.harina===1&&l?.levadura===1&&!l.nueces&&!l.chocolate||JSON.stringify([l,b]);});
  await check('Sin dinero no se pide nada ni se queda a deber',()=>{const {S}=game;S.money=0;C.P.apuntaPedido(S);return !S.pedido&&!S.debe;});
  await check('Quien no mira la descarga se entera igual: dinero y piezas, dichos con palabras',()=>{const a=C.D.avisoReparto({l:{harina:2,nueces:1},t:31,bolsa:12}).html;return /12/.test(a)&&/3<\/b> de/.test(a)&&/31 monedas/.test(a)&&/al lado/.test(a)||a;});

  // ---- la descarga, al vuelo ----
  const carga=async(bolsa)=>{await abre(o,'?test&rich&up&day=8&reparto');await p.evaluate((bolsa)=>{const {S}=game;C.lleno({harina:0,levadura:0,chocolate:0,nueces:0});S.tope={harina:1,levadura:1,chocolate:1,nueces:1};S.money=400;S.debe=0;S.metPipa=true;S.fuera=bolsa?{dia:S.day+1,l:{hogaza:6},t:30}:null;C.P.apuntaPedido(S);C.p=S.pedido;game.vida.next();},bolsa);for(let i=0;i<40&&await p.evaluate(()=>C.n()!=='reparto');i++)await p.evaluate(async()=>{await C.espera(20);C.anda(.05);if(game.faena.a&&C.n()!=='reparto')C.da('Escape');if(game.ui.dialogOpen)game.key('e');});};
  await carga(true);await check('De madrugada llega con todo ya cobrado',()=>{const {S}=game;return C.n()==='reparto'&&S.money===400-C.p.t+30&&S.ing.harina===6&&C.A.seVe(S,'harina')===0||JSON.stringify([C.n(),S.money,C.p?.t,game.mode]);});
  const seg=await p.evaluate(()=>{const f=game.faena.a;let v=-1,n=0;while(f.viva&&n++<400){const e=f.estado();if(e.i!==v&&e.v!=null&&e.TT-e.v<.12){v=e.i;C.da('e');}C.e=e;C.anda(.05);}return n*.05;});
  await check('Cogido a tiempo, uno más de cada, y una moneda más en la bolsa',()=>{const {S}=game;return C.e.buenos===5&&S.ing.harina===7&&S.ing.levadura===7&&S.ing.chocolate===4&&S.ing.nueces===4&&S.money===400-C.p.t+31||JSON.stringify([C.e,S.ing,S.money]);});
  assert.ok(seg<=9.6,'Dura '+seg);await check('Todo está ya en su estante y el carro sigue a la plaza',()=>C.A.seVe(game.S,'harina')===7&&game.mode==='play'&&C.M.estadoCarro()==='llega'||C.M.estadoCarro());
  await p.evaluate(()=>C.hasta(()=>C.M.atiende(),30));await check('Y abre el puesto',()=>C.M.atiende());await check('Nada por medio tras la descarga',LIMPIO);
  await carga(false);await p.evaluate(()=>{C.hasta(()=>C.E().i===1,6);C.da('q');C.anda(.5);});
  await check('Saltársela a medias ni pierde ni duplica',()=>{const {S}=game;return !game.faena.a&&S.money===400-C.p.t&&S.ing.harina===6&&S.ing.levadura===6&&S.ing.chocolate===3&&S.ing.nueces===3&&C.A.seVe(S,'nueces')===3&&game.mode==='play'||JSON.stringify([S.ing,S.money,game.mode]);});

  // ---- los viernes ----
  await abre(o,'?test&rich&up&day=12');const lote=()=>p.evaluate(()=>C.hasta(()=>C.E().fase==='cae',8));
  await p.evaluate(()=>{for(const id of ['zarza','brinco','ulular','lana','charca','pua','tejo'])game.S.met[id]=1;C.lleno();game.S.money=500;});assert.equal(await p.evaluate(()=>C.ve(/Pujar/)),true);await lote();
  await p.evaluate(()=>{C.hasta(()=>C.E().aviso,5);C.i=JSON.parse(C.ing());C.p=C.E();C.da('e');});
  await check('Levantar la mano antes que ellos se lo queda, a lo que marca',()=>{const l=game.faena.a.lotes[0];return game.S.money===500-C.p.precio&&game.S.ing[l.id]===C.i[l.id]+l.n*C.ING[l.id].pack||JSON.stringify([game.S.money,C.p,l]);});
  await lote();await p.evaluate(()=>{game.S.money=500;C.i=C.ing();C.k=C.E().k;C.hasta(()=>C.E().fase!=='cae',8);});await check('Si se adelanta un vecino, ni se paga ni llega',()=>game.S.money===500&&C.ing()===C.i&&C.E().fase===(C.k==null?'nadie':'suya')||JSON.stringify(C.E()));
  await lote();await p.evaluate(()=>{game.S.money=2;C.da('e');C.anda(.1);});await check('Sin dinero no hay mano que valga',()=>game.S.money===2&&C.ing()===C.i&&C.E().fase==='cae'||JSON.stringify(C.E()));
  await p.evaluate(async()=>{C.da('q');for(let i=0;i<10&&game.faena.a;i++){await C.espera(20);C.anda(.05);}C.anda(.3);game.tp(8.9,9.2,3);C.anda(.3);});
  await check('Tres lotes y hasta el viernes: queda el carro de siempre',()=>game.R.today.subasta===3&&/Comprar/.test(game.vida.accion()?.text||'')||game.vida.accion()?.text);await check('Nada por medio tras la subasta',LIMPIO);
}

export async function mercadoDedo(o){
  const {p,step,check}=o;await p.setViewportSize({width:390,height:844});await abre(o,'?test&rich&up&day=8');
  const boton=async(tx)=>{await step(.8);const b=await p.evaluate(tx=>{const e=[...document.querySelectorAll('#hands button')].find(b=>b.getAttribute('aria-label')===tx),r=e?.getBoundingClientRect();return r&&[r.x+r.width/2,r.y+r.height/2,r.left,r.right,r.bottom];},tx);assert.ok(b,'Hay botón '+tx);assert.ok(b[2]>=0&&b[3]<=391&&b[4]<=845,'Cabe '+tx+': '+b);return b;};
  const baja=async(x,y)=>{await p.mouse.move(x,y);await p.mouse.down();await step(.05);},sube=async()=>{await p.mouse.up();await step(.05);};
  // ---- el cordel ----
  await p.evaluate(async()=>{C.lleno({azucar:0});game.S.money=300;await C.ve(/Comprar/);C.hasta(()=>C.E().fase==='elige',4);C.anda(.8);});
  const d=await p.evaluate(()=>game.faena.a.donde());assert.ok(Object.values(d).every(([x,y])=>x>4&&x<386&&y>60&&y<760),'Todo el género cabe: '+JSON.stringify(d));
  await baja(...d.mantequilla);await sube();await check('Tocar una cosa la señala, sin comprarla',()=>C.E().sel==='mantequilla'&&C.E().fase==='elige'&&game.S.money===300||JSON.stringify(C.E()));
  await p.evaluate(()=>{C.q=C.G.trato(game.S,game.R,'mantequilla');});const t=await boton('Tirar');await baja(t[0],t[1]);await p.evaluate(()=>C.hasta(()=>C.E().tope===1,8));await sube();
  await check('Mantener y soltar el botón cierra el trato',()=>game.S.money===300-C.q.pm||JSON.stringify([game.S.money,C.q,C.E()]));
  await p.evaluate(()=>C.hasta(()=>C.E().fase==='elige',6));const q=await boton('Irse');await p.mouse.click(q[0],q[1]);await step(1);await check('Nada por medio',LIMPIO);
  // ---- la cesta ----
  await p.evaluate(()=>{game.carry('barra','baked');game.R.carry.n=4;game.tp(5.2,9.4,0);game.step(.6);});
  const c=await p.evaluate(async()=>{const {toScreen}=await import('./src/gfx.js'),s=toScreen(7.6,1.1,7);return [s.x,s.y];});await p.mouse.click(...c);await p.evaluate(()=>C.hasta(()=>C.E().fase==='echa',9));
  await check('Tocar el carro con la bandeja lleva a la cesta',()=>C.n()==='cesta'&&C.E().fase==='echa'||C.n());
  await baja(195,300);await p.evaluate(()=>C.hasta(()=>C.E().puestos>=2,4));await sube();await p.evaluate(()=>C.hasta(()=>C.E().caidos>=C.E().puestos,3));await check('Mantener el dedo echa panes, y al soltar para',()=>game.S.fuera?.l.barra===C.E().puestos&&game.R.carry.n===4-C.E().puestos&&C.E().puestos<4||JSON.stringify([C.E(),game.S.fuera]));
  const y=await boton('Ya está');await p.mouse.click(y[0],y[1]);await step(1);await check('Nada por medio tras la cesta',LIMPIO);
  // ---- la subasta ----
  await abre(o,'?test&rich&up&day=12');await p.evaluate(async()=>{for(const id of ['zarza','brinco','ulular','lana'])game.S.met[id]=1;game.S.money=500;for(const k in game.S.ing)game.S.ing[k]=4;await C.ve(/Pujar/);C.hasta(()=>C.E().fase==='cae',8);});await boton('¡Mía!');await p.evaluate(()=>C.hasta(()=>C.E().aviso,5));
  await baja(200,420);await sube();await check('Un toque en cualquier parte es levantar la mano',()=>C.E().fase==='mia'&&game.S.money===500-C.E().precio||JSON.stringify([C.E(),game.S.money]));
}
