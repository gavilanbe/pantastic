import assert from 'node:assert/strict';
import fs from 'node:fs';
// Las cuentas: que cuadren al céntimo con todo lo que puede entrar, que cada propina tenga su porqué, que la despensa
// tenga sitio, que los hitos del Taller sean de quien ya los había pagado, que el equipo cobre y libre como se dice
// y que la noche dé una razón para mañana que mañana sea verdad.
const SRC=new URL('../src/',import.meta.url);
/** Las tres que mueve otra función, y la apunta quien la llama. */
const CON_PERMISO=['P(id).obras[i]','c.gasto = (c.gasto','gana = (n) =>'];
const NOMBRE=/hucha\.|\bentra\(|\bsale\(|today\.(income|tips|stall|orders|reparto|fonda|pipa|feria|hornos|ayer|zurron|post|club|recados|sobres|suelo|almanaque|ausente|prizes|bank)\b|today\[/;
const C=`window.C={anda(s,h=.05){game.step(s,h,false);},hasta(f,s=20){let n=0;while(n++<s*20&&!f())game.step(.05,.05,false);return !!f();},
 suma:l=>Object.values(l||{}).reduce((a,b)=>a+b,0),
 /** Se oye entero a quien esté hablando: jugando de verdad, a media mañana Brinco deja un encargo y mientras habla no se mueve nada. */
 calla(){for(let i=0;i<30&&document.body.classList.contains('in-talk');i++){for(const t of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(t,{key:'e',bubbles:true}));C.anda(.3);}},
 solo(h=10){const {S,R}=game;C.calla();S.ordTip=1;S.tut=7;for(const k of ['lana','tejo','brinco','charca','pua','zarza'])S.met[k]=true;R.spawns=[];R.stroll=[];R.routine=[];R.orders=[];R.repT=[];R.migaT=1e9;R.finds=[];game.time(h);C.anda(.3);},
 /** Entra alguien, pide ese pan y se le da. Devuelve lo que ha dejado y por qué. */
 vende(id,o={}){const {S,R}=game,n0=R.today.tips,m0=S.money;R.spawns=[{t:R.time,want:id,...(o.nb?{nb:o.nb}:{seed:o.seed||11})}];if(!C.hasta(()=>R.cust.some(c=>c.st==='wait'&&c.want===id),30))return 'no llega';const c=R.cust.find(c=>c.st==='wait'&&c.want===id);c.wish=null;Object.assign(c,o.c||{});if(o.wait!=null)c.wait=o.wait;
  R.shelf[id]=[{q:o.q??3,...(o.pan||{})}];const caja=S.money-m0;game.serve(c,false,null,false,{id,quick:true,extra:o.extra||0,perfect:!!o.perfect});const r={l:c.porque?.l||[],n:c.porque?.n??null,tips:R.today.tips-n0,caja:S.money-m0-caja,gesto:c.porque?.gesto};C.hasta(()=>!R.cust.includes(c),25);return r;},
 async noche(){game.endDay();for(let i=0;i<200&&!document.querySelector('[data-sleep]');i++){await new Promise(r=>setTimeout(r,20));game.step(.05,.05,false);}return !!document.querySelector('[data-sleep]');},
 async manana(){document.querySelector('[data-sleep]').click();const d=game.S.day;for(let i=0;i<300&&!(game.S.day===d+1&&game.mode==='play');i++){await new Promise(r=>setTimeout(r,20));game.step(.05,.05,false);game.rodando?.salta?.();}C.anda(.3);return game.S.day===d+1;}};`;
const abre=async({p,load},q)=>{await load(q);await p.evaluate(C);await p.evaluate(async()=>{const m=n=>import('./src/'+n+'.js');Object.assign(C,{H:await m('hucha'),P:await m('propinas'),A:await m('abasto'),T:await m('hitos'),Q:await m('equipo'),D:await m('data'),N:await m('cierre')});});};

export async function cuentasChecks(o){
  const {p,press,step,check}=o;
  // ---- nadie mueve una moneda sin decir de qué ----
  const mudas=[];for(const f of fs.readdirSync(SRC).filter(f=>f.endsWith('.js'))){const t=fs.readFileSync(new URL(f,SRC),'utf8');for(const m of t.matchAll(/\b[sS]\.money\s*[-+]=/g)){const z=t.slice(Math.max(0,m.index-260),m.index+420);if(!NOMBRE.test(z)&&!CON_PERMISO.some(x=>z.includes(x)))mudas.push(f+': '+t.slice(m.index-50,m.index+90).replace(/\s+/g,' '));}}
  assert.deepEqual(mudas,[],'Todo lo que toca la hucha dice de qué es (hucha.js)');

  await abre(o,'?test&rich&up&day=8');await p.evaluate(()=>C.solo());
  // ---- las propinas ----
  const ventas=await p.evaluate(()=>[C.vende('barra',{wait:0,perfect:true,extra:3}),C.vende('hogaza',{wait:60,q:2,seed:12}),C.vende('barra',{wait:0,q:3,seed:13,pan:{finish:'crunch'}}),C.vende('barra',{wait:70,q:1,seed:14}),C.vende('mollete',{wait:0,q:3,seed:15,nb:'lana'}),C.vende('barra',{wait:0,q:3,seed:16,c:{madruga:true}}),C.vende('barra',{wait:2,q:3,seed:17,c:{guardado:1,propi:[['vuelta',3]]}}),C.vende('barra',{wait:0,q:2,seed:18,pan:{old:true}})]);
  for(const [i,v] of ventas.entries())assert.ok(v.l,'Venta '+i+': '+v);
  await check('Cada moneda de propina tiene su porqué, y el papelito suma lo que cae en la orza',`()=>{const v=${JSON.stringify(ventas)};for(const [i,x] of v.entries()){const s=x.l.reduce((a,q)=>a+q.n,0);if(s!==x.tips||s!==x.n)return i+': '+JSON.stringify(x);for(const q of x.l)if(!C.P.PORQUE[q.k]||!q.tx||!(q.n>0)||q.n!==Math.round(q.n))return i+' '+JSON.stringify(q);if(x.l.length&&!x.gesto)return i+' sin gesto';}return true;}`);
  await check('Al cerrar, los porqués suman las propinas del día',()=>C.suma(game.R.today.por)===game.R.today.tips&&game.R.today.tips>0||JSON.stringify([game.R.today.por,game.R.today.tips]));
  assert.equal(ventas[3].tips,0,'Un pan soso servido tarde no deja nada: '+JSON.stringify(ventas[3]));
  assert.ok(ventas[6].l.some(q=>q.k==='vuelta'),'Quien vuelve a por lo suyo lo agradece');
  await check('No hay azar: lo mismo deja siempre lo mismo',()=>{const {S,R}=game,c={wait:0,nb:null},una=()=>JSON.stringify(C.P.cuenta({S:{...S,agusto:{}},R,c,id:'barra',loaf:{q:3},price:12,service:{perfect:true,extra:3},match:true,casa:{flores:.4,musica:1}}).l);const a=una();for(let i=0;i<30;i++)if(una()!==a)return a+' / '+una();return true;});
  await check('Lo que pone la casa se junta venta a venta y cae entero',()=>{const S={...game.S,agusto:{}};let n=0;for(let i=0;i<20;i++)n+=C.P.cuenta({S,R:game.R,c:{wait:99},id:'barra',loaf:{q:2},price:4,casa:{flores:.3}}).l.filter(q=>q.k==='flores').reduce((a,q)=>a+q.n,0);return n===6||'20 por .3 son 6 y salen '+n;});

  // ---- la masa y la despensa ----
  await check('La masa pide más cuando salen más, y lo dice un solo sitio',()=>{const {pideMasa}=C.A;for(const id in C.D.BREADS){let a=0;for(let n=4;n<=14;n++){const s=C.suma(pideMasa(id,n));if(n<=5&&s!==C.suma(C.D.BREADS[id].ing))return id+' '+n;if(s<a)return id+' mengua en '+n;a=s;}if(C.suma(pideMasa(id,10))<=C.suma(pideMasa(id,6)))return id+' cuesta lo mismo con diez';}return true;});
  await check('Lo que se amasa sale de la despensa, ni más ni menos',()=>{const {S,R}=game;for(const k in S.ing)S.ing[k]=20;R.carry=null;const n=game.sim.info().n,q=C.A.pideMasa('hogaza',n);if(!game.sim.dough('hogaza'))return 'no amasa';for(const k in S.ing)if(20-S.ing[k]!==(q[k]||0))return k+' '+S.ing[k];return true;});
  await p.evaluate(()=>{const g=game;g.R.carry=null;g.pan.carryAnchor.clear();g.pan.carry=false;const mas=900-g.S.money;g.S.money+=mas;g.R.today.opening+=mas;g.S.tr.despensa=0;});
  await check('En la despensa caben dos docenas de cada cosa',()=>{const {S}=game;S.ing.harina=20;const d=S.money;game.sim.buy('harina',1);const n=S.ing.harina;for(let i=0;i<9;i++)game.sim.buy('harina',1);return C.A.cabe(S)===24&&S.ing.harina<=24&&S.money<=d||JSON.stringify([n,S.ing.harina,C.A.cabe(S)]);});
  await check('Quien ya tenía de más, se lo queda',()=>{const {S}=game;S.ing.harina=71;const d=S.money;game.sim.buy('harina',1);return S.ing.harina===71&&S.money===d&&C.A.hueco(S,'harina')===0||JSON.stringify([S.ing.harina,S.money,d]);});
  await check('Cada balda es una docena más',()=>{const {S}=game,l=[1,2,3,4].map(n=>{S.tr.despensa=n;return C.A.cabe(S);});S.tr.despensa=0;return JSON.stringify(l)==='[36,48,60,60]'||JSON.stringify(l);});

  // ---- el cierre ----
  const cierre=await p.evaluate(async()=>{
    const {S,R}=game,{ENTRA,SALE,entra,sale}=C.H,t=R.today;let n=3;const da=k=>{n+=4;S.money+=n;entra(R,k,n);},quita=k=>{n+=2;S.money-=n;sale(R,k,n);};
    // De todo lo que puede entrar y salir, un poco. Las ventas, las propinas y el puesto ya son de verdad.
    for(const k in ENTRA)if(!['income','tips','stall'].includes(k))da(k);S.money+=2000;t.opening+=2000;for(const k in SALE)quita(k);
    S.staff={lenador:true,brasa:true};S.desde={brasa:1};game.stock('hogaza',4,2);C.seis=R.time;await C.noche();document.querySelector('.cuenta').open=true;
    const N=S.night,txt=document.querySelector('.cuenta').innerText.replace(/\s+/g,' '),c=C.H.cuadra(N.today,{cambio:N.net,jornales:N.wg});
    return {resto:N.resto,net:N.net,real:S.money-t.opening,E:c.E,X:c.X,faltan:[...Object.values(ENTRA),...Object.values(SALE)].filter(x=>!txt.includes(x)&&x!=='El puesto'),txt,wg:N.wg,puesto:N.stall};});
  assert.equal(cierre.resto,0,'No queda nada en «Lo demás»: '+JSON.stringify(cierre));assert.equal(cierre.net,cierre.real,'El neto es lo que se ha movido la hucha');assert.equal(cierre.E-cierre.X,cierre.net,'Entra menos sale es el neto');
  assert.deepEqual(cierre.faltan,[],'Cada cosa sale por su nombre: '+cierre.txt);assert.ok(cierre.txt.includes('Entra '+cierre.E)&&cierre.txt.includes('Sale '+cierre.X),cierre.txt);
  await check('Lo que se lee es una frase por cosa y una sola razón para mañana',()=>{const l=document.querySelectorAll('.paso li').length,z=document.querySelectorAll('.razon');return l>=1&&l<=3&&z.length===1&&z[0].innerText.trim().length>8&&[...document.querySelectorAll('.paso .ve,.razon .ve')].every(x=>x.children.length)||[l,z.length,z[0]?.innerText].join(' / ');});
  await p.evaluate(()=>C.manana());

  // ---- quien se fue sin lo suyo, vuelve ----
  await abre(o,'?test&rich&up&day=10');await p.evaluate(()=>C.solo(18));
  await p.evaluate(()=>{const {R,S}=game;S.up.miga=false;R.shelf={};R.spawns=[{t:R.time,nb:'tejo',want:'hogaza'}];C.hasta(()=>R.cust.some(c=>c.nb==='tejo'&&c.st==='wait'),40);const c=R.cust.find(c=>c.nb==='tejo');if(c){c.wish=null;c.want='hogaza';c.wait=c.max+99;}C.hasta(()=>R.today.fue?.length,6);});
  await check('Se apunta quién se ha ido sin lo suyo',()=>JSON.stringify(game.R.today.fue)==='[["tejo","hogaza"]]'||JSON.stringify([game.R.today.fue,game.R.cust.map(c=>c.nb+c.st)]));
  await p.evaluate(()=>C.noche());
  await check('La noche lo cuenta por su nombre y dice que volverá',()=>{const t=document.querySelector('.noche').innerText;return /Tejo se ha ido sin su hogaza/.test(t)&&/Tejo vuelve mañana a por su hogaza/.test(document.querySelector('.razon').innerText)||t;});
  await p.evaluate(()=>C.manana());
  await check('Y vuelve, y viene a por eso',()=>{const l=game.R.spawns.filter(s=>s.guardado);return l.length===1&&l[0].nb==='tejo'&&l[0].want==='hogaza'||JSON.stringify([game.S.vuelve,l]);});

  // ---- el equipo ----
  await p.evaluate(()=>{const {S}=game;S.staff={lenador:true,brasa:true,chispa:true,leva:true};S.up.miga=true;S.desde={};});
  await check('Cobran la mitad fija y la mitad a partes, y nunca más que antes',()=>{const {S}=game,Q=C.Q,poco={today:{income:0}},algo={today:{income:600}},mucho={today:{income:9000}};S.day=12;for(const id of Q.enNomina(S)){const w=id==='miga'?20:C.D.STAFF[id].wage,[a,b,c]=[poco,algo,mucho].map(r=>Q.jornal(S,r,id));if(a!==Math.round(w/2)||c!==w||b<a||b>w)return id+' '+[w,a,b,c];}return true;});
  await check('De lunes a jueves libra una persona cada día, y ese día no cobra',()=>{const {S}=game,Q=C.Q,l=[];for(let d=15;d<=21;d++){S.day=d;const id=Q.libra(S);l.push(id);if(id&&(Q.trabaja(S,id)||Q.jornal(S,{today:{income:900}},id)))return id+' cobra';}return JSON.stringify(l)===JSON.stringify(['brasa','chispa','miga','leva',null,null,null])||JSON.stringify(l);});
  await check('A quien acaba de entrar no se le da libre todavía',()=>{const {S}=game;S.day=15;S.desde={brasa:13};const no=C.Q.libra(S);S.desde={brasa:11};const si=C.Q.libra(S);S.desde={};return no===null&&si==='brasa'||no+' '+si;});
  await p.evaluate(()=>{const {S}=game;S.day=14;game.vida.next();});await step(.3);
  await check('El lunes no está Brasa, pero ha dejado la leña hecha, lo dice Madre y viene a comprar',()=>{const e=game.vida.equipo(),R=game.R;return game.S.day===15&&!e.brasa&&!!e.leva&&!!e.miga&&R.fire>.9&&R.spare===2&&R.spawns.some(s=>s.equipo==='brasa')&&(R.avisos.some(a=>/libra/.test(a.html))||game.RIN.hablando())||JSON.stringify([game.S.day,!!e.brasa,R.fire,R.spare,R.avisos.map(a=>a.html)]);});
  await p.evaluate(()=>{game.vida.next();});await step(.3);
  await check('Y el martes vuelve a su puesto',()=>game.S.day===16&&!!game.vida.equipo().brasa&&!game.R.repT.length);

  // ---- los hitos, para quien ya los había pagado ----
  // Jugando de verdad el día se abre con su plano, y hasta que no acaba no se mueve nada: se le espera.
  const abreDeVerdad=async()=>{await p.goto(o.url);await p.waitForFunction(()=>window.game?.ready,null,{timeout:60000});for(let i=0;i<60&&await p.evaluate(()=>window.game.mode!=='play');i++){await p.keyboard.press('e');await p.waitForTimeout(200);}await p.waitForFunction(()=>!document.body.classList.contains('en-toma'),null,{timeout:60000});};
  const S=JSON.parse(fs.readFileSync(new URL('./partidas/dia9.json',import.meta.url),'utf8'));S.tr={horno:9,ferment:6,mostrador:8,lena:6,bandejas:6,fama:4};S.night=null;S.mid=null;S.ing.harina=88;S.total={sold:900,earned:25600};delete S.desde;
  await p.route('**/vacia',r=>r.fulfill({contentType:'text/html',body:''}));await p.goto(o.url+'vacia');await p.evaluate(S=>{localStorage.setItem('pantastic-s0',JSON.stringify({v:1,S,hist:[]}));localStorage.setItem('pantastic-cur','0');},S);
  await abreDeVerdad();
  await p.evaluate(C);await p.evaluate(async()=>{const m=n=>import('./src/'+n+'.js');Object.assign(C,{T:await m('hitos'),A:await m('abasto'),D:await m('data')});game.step(.5);});
  await check('Quien ya tenía los niveles tiene todos los hitos, y se ven puestos',()=>{const {hito,HITOS}=C.T,mal=[];for(const id in HITOS)for(const n in HITOS[id])if(!hito(id,+n))mal.push(id+n);const h=game.W.hitos;if(!h.ojo||!h.luna||!h.cesta)mal.push('no se ven '+[h.ojo,h.luna,h.cesta]);return !mal.length||mal.join(' ');});
  await check('No ha perdido ni la harina que tenía ni los carteles que pagó',()=>game.S.ing.harina===88&&game.S.tr.fama===4&&!C.D.TRACK_ORDER.includes('fama')&&!!C.D.TRACKS.fama||JSON.stringify([game.S.ing.harina,game.S.tr]));
  await check('Su masa le cunde lo mismo que ayer: solo las bandejas que ponga de nuevas piden más',()=>{const {S}=game,b=C.suma(C.D.BREADS.hogaza.ing),n=game.sim.info().n,a=C.suma(game.sim.pide('hogaza')),t=S.tr.bandejas;S.tr.bandejas=t+4;const c=C.suma(game.sim.pide('hogaza'));S.tr.bandejas=t;return n>5&&S.rinde===n&&a===b&&c>b||JSON.stringify([n,S.rinde,a,b,c]);});
  await check('Lo que ya daba el traspaso sigue ahí',()=>{return game.S.pmYa===10||game.S.pmYa;});
  await check('Cada mueble gana algo cada tres niveles, y hay al menos cinco que cambian cómo se trabaja',()=>{const {HITOS,proximo}=C.T;let n=0;for(const id in HITOS){for(const k in HITOS[id]){const h=HITOS[id][k];if(!h.n||!h.da||!h.grito)return id+k;if(+k<=C.D.TRACKS[id].max)n++;}if(proximo(id,2)?.n!==HITOS[id][3].n)return id+' no lo anuncia';}return n>=12||n+' hitos';});
  await check('La guinda es de los niveles que traen algo, y ningún nivel cuesta más de lo que costaba',()=>{const {GUINDA,TRACKS,costeNivel}=C.D,{HITOS}=C.T,antes={horno:[50,1.6],bandejas:[80,1.8],ferment:[40,1.6],mostrador:[60,1.65],lena:[35,1.55]};if(Object.keys(HITOS).sort().join()!==Object.keys(GUINDA).sort().join())return 'no son los mismos muebles';for(const id in GUINDA){if(GUINDA[id].join()!==Object.keys(HITOS[id]).join())return id+': '+GUINDA[id]+' / '+Object.keys(HITOS[id]);for(let n=0;n<TRACKS[id].max;n++){const p=Math.round(antes[id][0]*antes[id][1]**n/5)*5;if(costeNivel(id,n)>p)return `${id} ${n+1}: ${costeNivel(id,n)} y costaba ${p}`;}}return true;});

  // ---- con las manos y la cabeza llenas, se cierra la página ----
  const entra=async()=>{await abreDeVerdad();await p.evaluate(C);};
  await p.evaluate(()=>{const g=game;C.solo(11);g.carry('barra','baked',3);g.R.oven[0]={id:'hogaza',n:6,stage:'baking',t:16,q:2,look:0,knead:1};g.tp(4.35,-3.3);C.anda(.3);g.vida.accion()?.fn?.();C.hasta(()=>g.R.otra&&g.R.carry?.id==='hogaza'&&!g.pan.tarea,8);C.anda(1);});
  await check('Con el rodete, la segunda bandeja va en la cabeza',()=>game.R.otra?.id==='barra'&&game.R.carry?.id==='hogaza'||JSON.stringify([game.R.otra,game.R.carry]));
  await p.evaluate(()=>{game.R.ayer=['mollete','barra'];game.R.naranjo=0;const g=game;g.R.spawns=[{t:g.R.time+300,seed:5,equipo:'brasa'}];dispatchEvent(new Event('pagehide'));});await entra();
  await check('Al volver a abrir siguen las dos, la cesta de ayer y quien iba a venir',()=>game.R.otra?.id==='barra'&&game.R.carry?.id==='hogaza'&&JSON.stringify(game.R.ayer)==='["mollete","barra"]'&&!game.R.naranjo&&game.R.spawns.some(s=>s.equipo==='brasa')||JSON.stringify([game.R.otra?.id,game.R.carry?.id,game.R.ayer,game.R.naranjo,game.R.spawns.length]));
  await p.evaluate(()=>{const g=game;g.tp(-1.05,-3);C.anda(.3);const a=g.vida.accion();a?.fn?.();C.hasta(()=>!g.R.otra&&g.R.carry?.id==='barra'&&g.pan.carryAnchor.visible,8);C.anda(.6);});
  await check('Dejada la primera, la de la cabeza baja a las manos',()=>!game.R.otra&&game.R.carry?.id==='barra'&&game.R.shelf.hogaza?.length>=6||JSON.stringify([game.R.otra?.id,game.R.carry?.id,Object.fromEntries(Object.entries(game.R.shelf).map(([k,l])=>[k,l.length])),game.vida.accion()?.text]));
  await check('Siempre hay algo a la vista que cuesta más de lo que hay, también lo que piden en los pueblos',async()=>{const {aLaVista}=await import('./src/cierre.js'),S={...game.S,tr:{horno:4,bandejas:3,ferment:3,mostrador:3,lena:3}},l=aLaVista(S,9);if(!l.some(x=>x.p>2000&&x.k==='hito'))return JSON.stringify(l.map(x=>[x.n,x.p]));const P=game.S.pueblos.eras,a=JSON.stringify(P);P.k=62;P.obras=[1,1,0,0,0];const o=aLaVista(S,9).find(x=>x.k==='pueblo'&&x.id==='eras');Object.assign(P,JSON.parse(a));return o?.n==='el horno de Las Eras'&&o.p===3250&&l.every(x=>x.n&&x.da&&!/\.\./.test(x.da))||JSON.stringify([o,l.map(x=>x.da)]);});
  await check('Con el Taller acabado, a la vista queda lo próximo que pedirán fuera, y se dice que aún no lo piden',async()=>{const {aLaVista,razon}=await import('./src/cierre.js'),{TRACKS,UPG_ORDER,STAFF_ORDER}=await import('./src/data.js'),si=l=>Object.fromEntries(l.map(k=>[k,true])),S={...game.S,money:2900,build:[],vuelve:null,deNoche:null,razon:{d:game.S.day-1,k:'libra'},tr:Object.fromEntries(Object.keys(TRACKS).map(k=>[k,TRACKS[k].max])),up:si(UPG_ORDER),staff:si(STAFF_ORDER)},P=game.S.pueblos,a=JSON.stringify(P);for(const id in P){P[id].k=id==='eras'?40:0;P[id].obras=id==='eras'?[1,1,0,0,0]:[0,0,0,0,0];}
    const l=aLaVista(S,9),z=razon(S,game.R,{net:300},9),rico={...S,money:4000,razon:null},y=razon(rico,game.R,{net:300},9);for(const id in P)Object.assign(P[id],JSON.parse(a)[id]);return l.length===1&&l[0].aun===1&&l[0].p===3250&&(z.k!=='lejos'||z.txt==='Te faltan 350 para el horno de Las Eras.'&&/Aún no/.test(z.sub))&&(y.k!=='lejos'||y.txt==='Ya tienes para el horno de Las Eras.')&&!/llega/.test(z.k+y.k)||JSON.stringify([l,z,y]);});
  // ---- rebobinar: se entra directo, sin pasar por la portada ----
  const G=await p.evaluate(()=>JSON.parse(JSON.stringify(game.S)));await p.goto(o.url+'vacia');
  await p.evaluate(S=>{S.mid=null;S.post={...S.post,cena:{nb:'lana'},plan:'bulk'};localStorage.setItem('pantastic-s0',JSON.stringify({v:1,S,hist:[]}));localStorage.setItem('pantastic-cur','0');sessionStorage.setItem('pantastic-go','0');},G);
  await p.goto(o.url);await p.waitForFunction(()=>window.game?.ready,null,{timeout:60000});
  await check('Volver a empezar una mañana con el plato de anoche en el banco también arranca',()=>game.mode==='play'&&!!game.R.avisos);
}
