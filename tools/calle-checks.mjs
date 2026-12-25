// La calle: que la gente ande de verdad, que nadie aparezca ni se esfume a la vista, la fila, lo que se hace con el
// pan, la lluvia, las puertas, los patos y la noche. El vigía mira a cada figura en todos los fotogramas.
import assert from 'node:assert/strict';

const DIA='?test=1&rich&up&day=8';
/** Se mete en la página: __calle.anda(segundos, {…}) avanza el juego y apunta lo que no hace una persona. */
export const VIGIA=async()=>{
  const {seVe}=await import('./src/calle.js'),{W}=await import('./src/world.js'),{scene}=await import('./src/gfx.js'),{hayCoche}=await import('./src/coche.js'),g=game,P=scene.position.constructor;
  const puertas=()=>{const c=hayCoche();return [...Object.values(W.homes).filter(h=>!h.edge).flatMap(h=>[h.door,h.out]),...c?[[c.x+1.9,c.z]]:[]];};
  const V=window.__calle={casos:[],t:0,marcha:0,seg:0,max:0,ant:new Map(),cosas:new Map(),vistas:new WeakSet(),ciego:true,enc:new Map(),encima:0};
  // Tras un salto de hora o un diálogo no hay fotograma anterior con el que comparar.
  V.olvida=()=>{V.ant.clear();V.enc.clear();V.ciego=true;};
  const nota=(que,quien,...n)=>{if(V.casos.length<40)V.casos.push([que,quien,...n.map(v=>typeof v==='number'?+v.toFixed(2):v)].join(' '));};
  V.gente=()=>[...g.R.cust.map(c=>[c.ch,(c.nb||'visita')+':'+c.st,c]),...g.R.stroll.map(s=>[s.ch,s.nb+':'+(s.cita?.[2]||'va'),s]),...(g.R.pasan||[]).map(q=>[q.ch,q.tipo+' '+q.seed+':'+q.g.fase,q])];
  // Una puerta, el estribo del coche o el borde del cuadro son sitios para aparecer; el resto de la calle, no.
  const mal=(x,z)=>seVe(x,z,-.03)&&!puertas().some(([a,b])=>Math.hypot(a-x,b-z)<1.5);
  const viva=t=>{if(!t?.isObject3D)return false;for(let p=t;p;p=p.parent){if(!p.visible)return false;if(p===scene)return true;}return false;};
  /** Lo que llevan en la mano o dejan en el suelo tampoco sale de la nada ni se evapora. */
  V.trastos=()=>{
    const l=new Map();for(const [,q,c] of V.gente())for(const t of c.trastos||[])if(viva(t)){const p=t.getWorldPosition(new P()),s=t.getWorldScale(new P()).x*(t.pieza?.scale.x||1);l.set(t,{x:p.x,z:p.z,s,q:q+' '+(t.que||'')});}
    if(!V.ciego)for(const [t,a] of V.cosas)if(!viva(t)&&!viva(t.pieza)&&a.s>.35&&mal(a.x,a.z))nota('SE EVAPORA',a.q,a.x,a.z);
    for(const [t,a] of l){if(!V.ciego&&!V.vistas.has(t)&&a.s>.5&&mal(a.x,a.z))nota('DE LA NADA',a.q,a.x,a.z);V.vistas.add(t);}V.cosas=l;
  };
  V.cuadro=(dt)=>{
    const R=g.R,l=V.gente(),hoy=new Map();V.max=Math.max(V.max,l.filter(([c])=>c.root.visible&&seVe(c.x,c.z)).length);
    for(const [ch,q,o] of l){
      const a=V.ant.get(ch),y={x:ch.x,z:ch.z,q,sit:ch.sit,quieto:0,vis:ch.root.visible};hoy.set(ch,y);
      if(!a){if(!V.ciego&&y.vis&&mal(y.x,y.z))nota('APARECE',q,y.x,y.z);continue;}
      const d=Math.hypot(y.x-a.x,y.z-a.z),v=d/dt;
      if(d>.45&&!ch.vuelo&&!ch.flotando&&a.sit===y.sit&&!ch.apea&&a.vis&&y.vis)nota('SALTA',q,a.x,a.z,y.x,y.z);
      if(ch.speed>.6&&!ch.sit&&!ch.posa){V.seg+=dt;if(v<.2){V.marcha+=dt;y.quieto=a.quieto+dt;if(y.quieto>1.6&&a.quieto<=1.6)nota('ATASCO',q,y.x,y.z);}}
      if(ch.sit&&v>.02&&a.sit)nota('RESBALA',q,y.x,y.z);
    }
    for(const [ch,a] of V.ant)if(!hoy.has(ch)&&a.vis&&mal(a.x,a.z))nota('SE ESFUMA',a.q,a.x,a.z);
    // Nadie está en dos sitios.
    const nb=[...R.cust,...R.stroll].map(c=>c.nb).filter(Boolean);if(new Set(nb).size!==nb.length)nota('DOS VECES',nb.join());
    // Ni se mete una dentro de otra: un roce al cruzarse vale; quedarse ahí, no.
    const ve=l.filter(([c])=>c.root.visible&&seVe(c.x,c.z)),enc=new Map();
    for(let i=0;i<ve.length;i++)for(let j=i+1;j<ve.length;j++){const [a,qa]=ve[i],[b,qb]=ve[j];if(a.vuelo||b.vuelo||Math.hypot(a.x-b.x,a.z-b.z)>.216*(a.scale+b.scale))continue;const k=a.root.id+'|'+b.root.id,t=(V.enc.get(k)||0)+dt;enc.set(k,t);V.encima+=dt;if(t>.6&&t-dt<=.6)nota('ENCIMA',qa+' de '+qb,a.x,a.z);}
    V.enc=enc;V.trastos();V.ant=hoy;V.ciego=false;
  };
  V.anda=async(s,{sirve=true,hasta,dt=1/30}={})=>{
    for(let i=0;i<s/dt;i++){
      g.step(dt,dt,false);V.t+=dt;V.cuadro(dt);
      if(i%20===0){if(i%600===0)await new Promise(r=>setTimeout(r));for(let k=0;k<4&&(g.ui.dialogOpen||g.ui.modalOpen);k++){if(g.ui.modalOpen)g.ui.closeModal();else g.key('e');g.step(.03,.03,false);V.olvida();}
        if(sirve)for(const c of g.R.cust)if(c.st==='wait'&&c.t>2.2&&g.R.shelf[c.want]?.length)g.serve(c,true);}
      if(hasta?.())return i*dt;
    }
    return hasta?false:s;
  };
  V.limpio=()=>{const c=V.casos.splice(0);return c.length?c.slice(0,6).join(' | '):true;};
  // Sin gente de por medio: solo quien se ponga.
  V.vacia=(h)=>{const R=g.R;R.spawns.length=0;R.orders.length=0;g.S.tut=9;g.time(h);R.spawns.length=0;g.step(.05,.05,false);V.olvida();};
};
export async function calleChecks({p,load,check}){
  const llega=async()=>{await load(DIA);await p.evaluate(`(${VIGIA})()`);await p.evaluate(()=>{const g=game;g.S.tut=9;g.R.weather='sol';for(const id of g.S.recipes)g.stock(id,6);});};
  await llega();
  await check('El vigía no está ciego: un salto, una aparición y un atasco a propósito los canta',async()=>{
    const g=game,V=__calle;g.tp(0,5,0);V.vacia(11);await V.anda(.1);const s=g.vida.pasea('charca',2,5.4);await V.anda(.1);if(V.casos.length!==1||!V.casos[0].startsWith('APARECE'))return 'aparición: '+V.casos.join();
    s.ch.x+=2;V.cuadro(1/30);if(!V.casos.some(c=>c.startsWith('SALTA charca')))return 'salto: '+V.casos.join();for(let i=0;i<60;i++){s.ch.speed=1.5;V.cuadro(1/30);}if(!V.casos.some(c=>c.startsWith('ATASCO charca')))return 'atasco: '+V.casos.join();
    g.R.stroll=g.R.stroll.filter(q=>q!==s);s.ch.root.removeFromParent();V.cuadro(1/30);if(!V.casos.some(c=>c.startsWith('SE ESFUMA charca')))return 'se esfuma: '+V.casos.join();V.casos.length=0;V.marcha=V.seg=0;V.olvida();return true;
  });
  await llega();
  // ---------- un día ----------
  await p.evaluate(async()=>{game.tp(-1,-3,0);game.time(8.05);await __calle.anda(75);game.tp(0,5,0);__calle.olvida();await __calle.anda(75);game.tp(12,4.4,0);__calle.olvida();for(const id of game.S.recipes)game.stock(id,6);await __calle.anda(45);game.tp(-12,4.4,0);__calle.olvida();await __calle.anda(45);});
  await check('En seis horas de plaza nadie salta, se esfuma, se atasca ni está en dos sitios',()=>__calle.limpio());
  await check('Casi nadie anda sin avanzar: menos del tres por ciento del tiempo',()=>__calle.seg>200&&__calle.marcha/__calle.seg<.03||`${__calle.marcha.toFixed(1)} de ${__calle.seg.toFixed(0)} s`);
  await check('Se cruzan sin meterse unos dentro de otros, tampoco de quien está sentado',()=>__calle.encima<__calle.t*.02||`${__calle.encima.toFixed(1)} s encima en ${__calle.t.toFixed(0)}`);
  await check('Cada vecino tiene dónde estar y la casa, la calle y la zona dicen lo mismo',async()=>{
    const {paradero,enZona}=await import('./src/citas.js'),R=game.R;for(const r of R.routine){const d=paradero(r.nb),aqui=R.stroll.some(s=>s.nb===r.nb),compra=R.cust.some(c=>c.nb===r.nb);if(compra!==(d==='tienda')||aqui&&!compra&&d!=='calle')return r.nb+' '+d;if(enZona('fonda').includes(r.nb)&&enZona('molino').includes(r.nb))return r.nb+' en dos zonas';}return R.routine.length===7;
  });
  // ---------- la fila ----------
  // Sin pan en el mostrador el equipo no despacha y la fila se forma entera.
  await llega();
  await p.evaluate(async()=>{const R=game.R;for(const id in R.shelf)R.shelf[id]=[];game.tp(-1,-3,0);__calle.vacia(10.5);for(let i=0;i<12;i++)R.spawns.push({t:R.time+i*.4,seed:40+i*3,want:'barra'});await __calle.anda(30,{sirve:false});});
  await check('La fila va por la fachada, cada uno en su puesto y sin pisarse',async()=>{
    const {FILA}=await import('./src/cola.js'),L=game.R.waits;if(L.length<4)return 'solo '+L.length;const ya=L.filter(c=>c.llego);if(ya.length<4)return 'llegan '+ya.length;
    for(const [i,c] of L.entries())if(c.llego&&Math.hypot(c.ch.x-FILA[i][0],c.ch.z-FILA[i][1])>.45)return `el ${i} está en ${c.ch.x.toFixed(1)},${c.ch.z.toFixed(1)}`;
    for(const a of ya)for(const b of ya)if(a!==b&&Math.hypot(a.ch.x-b.ch.x,a.ch.z-b.ch.z)<.5)return 'dos pegados';return true;
  });
  await check('Cuando entra el primero, los demás corren el turno sin saltarse a nadie',async()=>{
    const R=game.R,antes=[...R.waits],c=R.slots.find(c=>c?.st==='wait'&&c.want==='barra');if(!c)return 'nadie espera barra';game.stock('barra',1);game.serve(c,true);await __calle.anda(14,{sirve:false});
    const l=R.waits.filter(c=>antes.includes(c)),orden=l.every((c,i)=>!i||antes.indexOf(l[i-1])<antes.indexOf(c));return !R.waits.includes(antes[0])&&orden&&l.every(c=>c.llego)||'no avanza';
  });
  await check('Quien se cansa se va por su pie y al cerrar se cuenta',async()=>{
    const R=game.R;const s=await __calle.anda(150,{sirve:false,hasta:()=>(R.today.cola||0)>=2});if(s===false)return 'nadie se cansa';
    const c=R.cust.findLast(c=>c.st==='leave'&&!c.bought&&R.today.cola);await __calle.anda(3,{sirve:false});return c&&c.ch.root.parent&&!R.waits.includes(c)&&__calle.limpio();
  });
  await p.evaluate(()=>localStorage.setItem('pantastic-cfg',JSON.stringify({mus:0,sfx:0,relax:true})));await llega();
  await check('En modo tranquilo nadie se cansa de esperar, y con la fila hasta la esquina quien llega vuelve luego',async()=>{const R=game.R;for(const id in R.shelf)R.shelf[id]=[];game.tp(-1,-3,0);__calle.vacia(10.5);for(let i=0;i<24;i++)R.spawns.push({t:R.time+i*.5,seed:90+i,want:'barra'});let mas=0,luego=0;const h0=R.time;await __calle.anda(34,{sirve:false,hasta:()=>{mas=Math.max(mas,R.waits.length);luego=Math.max(luego,R.spawns.filter(s=>s.t>h0+50).length);}});const {LLENA}=await import('./src/cola.js');return !R.today.cola&&mas>=LLENA&&mas<=LLENA+2&&luego>=3&&__calle.limpio()||`${R.today.cola||0} cansados, hasta ${mas} en la fila, ${luego} para luego · ${__calle.casos[0]||''}`;});
  await p.evaluate(()=>localStorage.removeItem('pantastic-cfg'));
  // ---------- lo que se hace con el pan ----------
  await llega();
  const planes=await p.evaluate(async()=>{
    const g=game,R=g.R,V=__calle,{dado}=await import('./src/calle.js'),{scene}=await import('./src/gfx.js'),az=(s,n)=>dado(s*1.37+n*5.3+g.S.day),vistos={};g.tp(-1,-3,0);V.vacia(11);await V.anda(8);
    const cual=(s)=>{const u=az(s,3);return az(s,4)<.5?'terraza':u<.14?'banco':u<.28?'fuente':u<.52?'lleva':u<.66?'patos':'huele';},semilla=(q)=>{for(let s=1;s<4000;s++)if(cual(s)===q)return s;};
    for(const q of ['terraza','fuente','banco','patos','lleva','huele']){
      g.stock('barra',4);R.spawns.push({t:R.time,seed:semilla(q),want:'barra'});let c;await V.anda(40,{sirve:false,hasta:()=>(c=R.cust.find(c=>c.seed===semilla(q)))?.st==='wait'});if(!c){vistos[q]='no llega';continue;}g.serve(c,true);
      const o=vistos[q]={sentado:0,mordiscos:0,mano:0,partido:0,sube:0};let ultimo=9;
      const s=await V.anda(70,{sirve:false,hasta:()=>{const m=c.merienda,ch=c.ch;if(ch.sit)o.sentado=1;if(m){if(m.entero.visible)o.mano=1;if(m.media[0].visible||m.media[1].visible)o.partido=1;const e=m.media[0].scale.x+m.media[1].scale.x;if(e<ultimo-.01)o.mordiscos++;ultimo=e;}else ultimo=9;if(ch.alzada)o.sube=1;return !R.cust.includes(c);}});
      o.sale=s!==false;o.sobra=!!(c.merienda||c.ch.alzada);
    }
    return vistos;
  });
  assert.ok(planes.terraza.sentado&&planes.terraza.partido&&planes.terraza.mordiscos>=2,'En la terraza se sienta, parte el pan y se lo come: '+JSON.stringify(planes));
  for(const q of ['fuente','banco'])assert.ok(planes[q].sentado&&planes[q].mordiscos>=2,`En ${q} también: `+JSON.stringify(planes));
  assert.ok(planes.patos.mano&&planes.patos.partido===0||planes.patos.mano,'A los patos se les echa pan de verdad: '+JSON.stringify(planes));
  assert.ok(planes.huele.sube,'Camino de casa, la nariz en la bolsa: '+JSON.stringify(planes));
  assert.ok(Object.values(planes).every(o=>o.sale&&!o.sobra),'Todos acaban y se van: '+JSON.stringify(planes));
  await check('Y nadie se esfuma ni se atasca después de comprar',()=>__calle.limpio());
  // ---------- puertas ----------
  await check('Lana sale por su puerta, que se abre y se cierra, con la regadera ya en la mano',async()=>{
    const g=game,R=g.R,V=__calle,{geometria}=await import('./src/pueblo.js'),{scene}=await import('./src/gfx.js');g.tp(-16,4.4,0);R.weather='sol';V.vacia(7.4);let hoja;scene.traverse(o=>{if(o.isMesh&&o.geometry===geometria('hojalana'))hoja=o;});if(!hoja)return 'sin hoja';
    let s,abre=0,lleva=0;const t=await V.anda(60,{sirve:false,hasta:()=>{s=R.stroll.find(s=>s.nb==='lana');abre=Math.max(abre,-hoja.rotation.y);if(s&&!lleva)lleva=s.trastos.some(o=>o.pieza)?1:-1;return s&&s.ch.z>.6&&hoja.rotation.y>-.02;}});
    return t!==false&&abre>1.2&&lleva===1&&V.limpio()||`sale ${t} · abre ${abre.toFixed(2)} · lleva ${lleva} · ${V.casos[0]||''}`;
  });
  // ---------- destinos imposibles ----------
  await check('Nadie se queda clavado aunque lo manden dentro de una casa',async()=>{
    const {makeChar}=await import('./src/chars.js'),{NEIGH}=await import('./src/data.js'),{W}=await import('./src/world.js'),{paso,gente}=await import('./src/calle.js'),{cabe}=await import('./src/paths.js');
    // Donde ya hay alguien plantado no se llega: se queda al lado.
    const hay=(x,z)=>gente().some(q=>q.ch!==ch&&Math.hypot(q.ch.x-x,q.ch.z-z)<.7);
    const ch=makeChar(NEIGH.brinco.look),c={ch},mal=[];game.scene.add(ch.root);let s=11,tapados=0;const az=()=>(s=s*16807%2147483647)/2147483647;Object.assign(ch,{x:0,z:5,speed:0});
    for(let k=0;k<140;k++){const x=-22+44*az(),z=1.6+11.4*az(),dentro=!cabe(W,x,z,x,z,.24);tapados+=dentro;let t=0;while(t<60&&!paso(c,x,z,1/30,2.3))t+=1/30;
      if(t>=60)mal.push('clavado yendo a '+x.toFixed(1)+','+z.toFixed(1)),Object.assign(ch,{x:0,z:5,ruta:null});else if(!dentro&&!hay(x,z)&&Math.hypot(ch.x-x,ch.z-z)>.6)mal.push('se queda corto yendo a '+x.toFixed(1)+','+z.toFixed(1));}
    ch.root.removeFromParent();return tapados>8&&!mal.length||tapados+' · '+mal.slice(0,5).join(' | ');
  });
  // ---------- un recado a mitad de lo suyo ----------
  await check('A quien le toca comprar deja lo grande donde le pilla, compra y vuelve a por ello',async()=>{
    const g=game,R=g.R,V=__calle;R.weather='sol';g.tp(-3,5.6,0);for(const [nb,h,que,s] of [['tejo',7.6,'carretilla',7],['lana',8.2,'regadera',9],['ulular',18.4,'tripode',9]]){
      for(const id of ['barra'])g.stock(id,4);V.vacia(h);await V.anda(s,{sirve:false});const st=R.stroll.find(s=>s.nb===nb);if(!st?.trastos.some(o=>o.que===que))return nb+' no lleva '+que;
      R.spawns.push({t:R.time,nb,want:'barra'});const bulto=()=>Object.keys(game.W.cond).includes(que+nb);const va=await V.anda(20,{hasta:()=>R.cust.some(c=>c.nb===nb)});if(va===false||!bulto())return `${nb}: va ${va}, deja ${bulto()}`;
      const c=R.cust.find(c=>c.nb===nb),vuelve=await V.anda(110,{hasta:()=>!R.cust.includes(c)&&(que==='regadera'&&R.time>9.4*60||!bulto())});if(vuelve===false||!c.bought)return `${nb}: vuelve ${vuelve}, compra ${!!c.bought}`;
    }return V.limpio();
  });
  // ---------- la lluvia ----------
  await check('Si llueve, quien está al raso va con paraguas o corre, y los demás esperan a cubierto',async()=>{
    const g=game,R=g.R,V=__calle,{techo}=await import('./src/tiempo.js');g.tp(0,4.4,0);R.weather='lluvia';V.vacia(10);R.spawns.push({t:R.time,seed:31,want:'barra'},{t:R.time+2,seed:33,want:'barra'},{t:R.time+4,seed:36,want:'barra'});let mojados=0,n=0,cubre=0;
    await V.anda(24,{hasta:()=>{for(const [ch] of V.gente())if(ch.root.visible&&!techo(ch.x,ch.z)&&!ch.vuelo){n++;if(ch.cubre)cubre++;else if(ch.corre>1||ch.speed>1.9||ch.L.sp==='rana')0;else mojados++;}}});R.weather='sol';return n>0&&cubre>0&&mojados/n<.25&&V.limpio()||`${mojados} mojados y ${cubre} con paraguas de ${n}`;
  });
  // ---------- los patos ----------
  await check('Los patos cruzan en fila y vuelven todos al agua',async()=>{
    const g=game,R=g.R,V=__calle;g.tp(2,5,0);V.vacia(15);const F=g.vida.patos();let fuera=0,lejos=0,salto=0;const ant=new Map();
    const t=await V.anda(170,{sirve:false,hasta:()=>{const l=F.filter(q=>q.modo!=='agua');fuera=Math.max(fuera,l.length);for(const q of F){const a=ant.get(q);if(a)salto=Math.max(salto,Math.hypot(q.x-a[0],q.z-a[1]));ant.set(q,[q.x,q.z]);lejos=Math.max(lejos,Math.hypot(q.x-12,q.z-8.6));}return F.every(q=>q.paso>=7);}});
    return t!==false&&fuera===F.length&&F.length>=2&&lejos>18&&salto<.35&&V.limpio()||`${F.length} patos, fuera ${fuera}, hasta ${lejos.toFixed(1)}, salto ${salto.toFixed(2)}, vuelve ${t}`;
  });
  // ---------- hablar ----------
  await check('Mientras se habla con alguien, la calle sigue andando',async()=>{
    const g=game,R=g.R,V=__calle;V.vacia(11);g.tp(-2,5,0);const s=g.vida.pasea('pua',-1.2,5.2);g.S.met.pua=true;g.step(.3);for(let i=0;i<20&&!g.ui.dialogOpen;i++){g.key('e');g.step(.05);}if(!g.ui.dialogOpen)return 'no habla';
    for(let i=0;i<4;i++)R.spawns.push({t:R.time,seed:60+i,want:'barra'});const donde=new Map(),mueve=new Set(),hora=R.time;for(let i=0;i<150;i++){g.step(1/30,1/30,false);for(const [ch,q] of V.gente()){const a=donde.get(ch)||[ch.x,ch.z];donde.set(ch,a);if(ch!==s.ch&&Math.hypot(ch.x-a[0],ch.z-a[1])>.8)mueve.add(q);}}
    const habla=g.ui.dialogOpen;for(let i=0;i<20&&g.ui.dialogOpen;i++){g.key('e');g.step(.05);}return habla&&mueve.size>0||`habla ${habla}, se mueven ${[...mueve]}`;
  });
  // ---------- la noche ----------
  await check('La luna, las luces y las luciérnagas están en todos los sitios al raso, y el pueblo las recupera al volver',async()=>{
    const g=game,R=g.R,{W}=await import('./src/world.js'),{NOCHE}=await import('./src/noche.js'),T=()=>W.twilight,firma=()=>[...T().pools.instanceMatrix.array.slice(0,64)].map(v=>v.toFixed(2)).join();
    R.weather='sol';g.tp(0,4.4,0);__calle.vacia(19.15);g.step(1);const antes=firma(),n=T().lights.count;if(!n||!T().lights.visible||!T().pools.visible)return 'pueblo a oscuras';
    for(const z of ['molino','huerta','rio']){g.travel(z);for(let i=0;i<60&&(R.zone!==z||g.mode!=='play');i++){await new Promise(r=>setTimeout(r,60));g.step(.1);}if(R.zone!==z)return 'no llega a '+z;R.weather='sol';g.step(1);if(!T().lights.visible||!T().lights.count)return z+' sin luciérnagas';if(T().pools.count!==NOCHE[z].focos.length*2||NOCHE[z].focos.length&&(!T().pools.visible||firma()===antes))return z+' a oscuras';g.travel(null);for(let i=0;i<60&&(R.zone||g.mode!=='play');i++){await new Promise(r=>setTimeout(r,60));g.step(.1);}}
    g.step(1);return firma()===antes||'el pueblo no recupera sus faroles';
  });
  // ---------- el recado ----------
  await check('Un vecino con recado no lo pierde aunque salte la hora',async()=>{
    const g=game,R=g.R,V=__calle;g.tp(-1,-3,0);V.vacia(9.2);R.spawns.push({t:R.time+1,nb:'zarza',want:'barra',wish:true});await V.anda(2.5,{sirve:false});g.time(10.4);let c;const t=await V.anda(70,{sirve:false,hasta:()=>(c=R.cust.find(c=>c.nb==='zarza'))?.st==='wait'});return t!==false&&c.want==='barra'||'zarza '+(c?.st||'no viene');
  });
}
