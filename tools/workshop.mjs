// Recorridos reproducibles en perfiles de Chromium desechables. Cada uno es
// independiente: corren varios a la vez y al final se cuentan todos los fallos.
//   node tools/workshop.mjs [nombre…] [--par=5] [--semilla=7] [--foto] · --lista los enumera
// Con el ordenador muy cargado, ESPERA=60000 da más margen a que abra la página.
// El azar va sembrado para que un fallo se pueda repetir; cambia la semilla para buscar otros.
import {tirones,firmaDedo,trigal,tarros,continuidad} from './continuidad-checks.mjs';
import {villageChecks} from './village-checks.mjs';
import {performanceChecks} from './performance-checks.mjs';
import {spotlightChecks,trayChecks,hearthChecks} from './spotlight-checks.mjs';
import {openingChecks} from './opening-checks.mjs';
import {agendaChecks} from './agenda-checks.mjs';
import {tallerChecks} from './taller-checks.mjs';
import {trailsChecks} from './trails-checks.mjs';
import {paperChecks} from './paper-checks.mjs';
import {migasChecks,migasReservas,migasFiesta} from './migas-checks.mjs';
import {bakerChecks} from './baker-checks.mjs';
import {interfaceChecks} from './interface-checks.mjs';
import {neighborChecks} from './neighbor-checks.mjs';
import {pasosChecks} from './pasos-checks.mjs';
import {characterChecks} from './character-checks.mjs';
import {craftChecks,fieldChecks,orchardChecks,radioChecks,fingerChecks} from './craft-checks.mjs';
import {tactoChecks,tactoCampo,tactoMusica,tactoCalma} from './tacto-checks.mjs';
import {postChecks} from './post-checks.mjs';
import {oloresChecks} from './olores-checks.mjs';
import {domingosChecks} from './domingos-checks.mjs';
import {verbenaChecks,tombolaChecks,feriaDedo} from './verbena-checks.mjs';
import {albaChecks} from './alba-checks.mjs';
import {amanecerChecks,umbralChecks,cartasChecks,anochecerChecks,acerasChecks} from './objetos-checks.mjs';
import {obrasChecks,veladaChecks,dormidosChecks} from './noche-checks.mjs';
import {mostradorChecks,atiende} from './mostrador-checks.mjs';
import {ratitoChecks,lataChecks,vitrinaChecks,catalogoChecks,cartelChecks,camaraChecks,albumChecks} from './casa-checks.mjs';
import {delantalChecks,puertasChecks,estarChecks,camaChecks,armarioChecks,primeraChecks,cartaChecks} from './encasa-checks.mjs';
import {muestrasChecks,muestrasDedo} from './muestras-checks.mjs';
import {debocaChecks} from './deboca-checks.mjs';
import { masasChecks, sucesosChecks, tajoChecks, amasadoraChecks } from './masas-checks.mjs';
import { mercadoChecks, mercadoDedo } from './abasto-checks.mjs';
import {pizarraChecks,pizarraDedo} from './pizarra-checks.mjs';
import {apuntadosChecks,hayhoyChecks,hayhoydedoChecks,mediaChecks} from './hayhoy-checks.mjs';
import {truequeChecks,ollaChecks,cestasChecks,sacosChecks,zurronDedo} from './zurron-checks.mjs';
import {comarcaChecks,carroChecks,carroPrisa,carroDedo} from './comarca-checks.mjs';
import { hablarChecks, andaresChecks, entregasChecks, sueltasChecks, gradaChecks, mesaChecks } from './escenas-checks.mjs';
import { naveChecks, mejorasChecks, lenaChecks, fachadaChecks, vivosChecks } from './nave-checks.mjs';
import { calleChecks } from './calle-checks.mjs';
import { paseantesChecks, curruscosChecks, cocheChecks } from './pregon-checks.mjs';
import { casualidadesChecks } from './casualidades-checks.mjs';
import { ratonChecks, dominoChecks, gavillaChecks, tejoChecks, campoDedo } from './molino-checks.mjs';
import { riberaChecks } from './ribera-checks.mjs';
import { cuentasChecks } from './cuentas-checks.mjs';
import { engrudoChecks, engrudoDedo, engrudoGuarda, hojaChecks, radioPan, tizaPua, octavillasChecks } from './carteles-checks.mjs';
import { aprendizChecks, talegasChecks } from './clientela-checks.mjs';
import { genioChecks } from './genio-checks.mjs';
import {amasa,aMaquina,elige,firma} from './amasa.mjs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const pruebas={
 calle:calleChecks, cuentas:cuentasChecks,
 aprendiz:aprendizChecks, talegas:talegasChecks, genio:genioChecks,
 paseantes:paseantesChecks,curruscos:curruscosChecks,coche:cocheChecks,
 casualidades:casualidadesChecks,
 async primerdia({p,load,press,step,check}){
  await load();
  await step(.5);
  await p.click('#next-stop');
  await step(1);
  await check('La guía lleva a la mesa',()=>game.faena.a?.nombre==='muestras' && document.querySelectorAll('.rcard').length===2);
  await press('e');
  await step(.5);
  const primera=await amasa(p);
  assert.equal(primera.valores.length,4);
  assert.ok(primera.valores.every(v=>v===1),'Soltar a tiempo es un tirón perfecto: '+primera.vistos);
  await check('Cuatro tirones a tiempo dan masa de seda y gastan los ingredientes',()=>game.R.carry?.knead===1&&game.S.ing.harina===6&&game.S.fairground.stars===1);
  await p.click('#next-stop',{timeout:2500}); await step(2);
  await check('Fermentadora',()=>game.R.ferm[0] && !game.R.carry);
  await step(25); await press('e'); await step(.8);
  await check('La masa sube',()=>game.R.carry?.stage==='proofed');
  await p.click('#next-stop');await step(1.4);
  await check('Horno encendido',()=>game.R.oven[0]&&!game.R.carry);
  await p.evaluate(()=>game.step(7-game.R.oven[0].t));
  await press('v'); await press('v');
  await check('Vapor, sin duplicar sellos',()=>game.R.oven[0].steam===2 && game.S.club.stamps===1);
  await step(10); await press('e'); await step(.7);
  await check('La corteza cruje y se desbloquea el lazo',()=>game.R.carry?.crisp && game.R.carry.q===3 && game.S.recipes.includes('lazo') && game.S.money===40);
  await p.click('#next-stop');await step(2.5);
  await check('Cuatro barras en el mostrador',()=>game.R.shelf.barra?.length===4 && game.R.shelf.barra.every(x=>x.crisp));
  await step(12);
  await check('Lana llega',()=>game.R.slots.some(c=>c?.st==='wait'));
  await p.click('#next-stop');await step(1.8);
  for(let i=0;i<16 && await p.evaluate(()=>game.ui.dialogOpen);i++)await press('e');
  const visto=await atiende(p);assert.ok(visto.fases.includes('unta'),'La primera venta se unta: '+visto.fases);await step(.7);
  await check('Primera venta, con la prima de vapor',()=>game.R.today.sold===1 && game.R.today.income===5);
 },
 async rutas({p,load,press,step,check}){
  await load('?test=1&rich&up&day=4&score');
  const locations=await p.evaluate(()=>{
    document.querySelector('#btn-map').click();
    const names=[...document.querySelectorAll('.pin')].map(b=>b.textContent);
    game.ui.closeModal();return names;
  });
  for (const name of locations) {
    const result=await p.evaluate(name=>{
      for(let i=0;i<30&&(game.ui.modalOpen||game.ui.dialogOpen||game.rodando);i++){if(game.ui.modalOpen)game.ui.closeModal();game.rodando?.salta();if(game.ui.dialogOpen)game.key('e');game.step(.1);}
      game.tp(1.6,-2.6); game.step(.05);
      document.querySelector('#btn-map').click();
      const pin=[...document.querySelectorAll('.pin')].find(b=>b.textContent===name);
      if(!pin)return null;
      pin.click(); const start=game.pan.moveTo;
      game.step(8);return {start,end:[game.pan.x,game.pan.z],action:document.querySelector('#prompt:not(.hide)')?.innerText};
    },name);
    assert.ok(result?.start && Math.hypot(result.end[0]-1.6,result.end[1]+2.6)>.3,'Ruta a '+name);
  }
 },
 async trenza({p,load,press,step,check}){
  await load('?test=1&rich&day=2&score');
  await p.evaluate(()=>{game.S.firma=null;game.tp(4.35,-3.3);game.carry('trenza','proofed');game.step(.05)});
  await press('e');await step(2.6);
  await check('La trenza no pide firma: se pinta de huevo sola y va al horno',()=>game.mode==='play'&&game.R.oven[0]?.id==='trenza');
  await step(3); // la pala tiene que volver a su sitio: mientras está en las manos, la pulsación se pierde
  await step(1.6); // la pala vuelve a su rincón
  await p.evaluate(()=>{game.R.oven.fill(null);game.R.carry=null;game.tp(4.35,-3.3);game.carry('hogaza','proofed');game.step(.05)});
  await press('e');
  await check('La primera hogaza pide la firma',()=>game.mode==='knead'&&game.K.firma===true);
  const f=await firma(p,{cortes:3});
  assert.equal(f.cortes,3,JSON.stringify(f));
  assert.ok(['horno','tejado','cierra'].every(x=>f.fases.includes(x)),'Se ve hornear y llega al tejado: '+f.fases);
  await check('La firma queda guardada y la hogaza en el horno',()=>game.S.firma.length===3&&game.R.oven.some(b=>b?.id==='hogaza'));
  await p.evaluate(()=>{game.R.oven.fill(null);game.R.carry=null;game.tp(4.35,-3.3);game.carry('barra','proofed');game.step(.05)});
  await press('e');await step(.5);await press('e');await step(1.3);
  await check('Las demás veces, con un toque el corte sale de las manos',()=>game.mode==='play'&&game.R.oven.some(b=>b?.id==='barra')&&game.S.cnt.tajos>=2);
  await press('g'); const time=await p.evaluate(()=>game.R.time); await step(5);
  assert.equal(await p.evaluate(()=>game.R.time),time,'El mapa detiene el reloj');
  await press('Escape');
  await press('j');
  await check('Tres retos y tres recetas',()=>document.querySelectorAll('.challenge').length===3 && document.querySelectorAll('.special').length===3);
 },
 // Comprar lo que falta a media receta. Lo que manda: se pide solo lo que falta, sin saldo no se cobra ni se
 // queda en negativo, irse no gasta, se cobra y se entrega una vez y no se pierde lo que se iba a amasar.
 async colmado({p,load,press,step,check}){
  await load();
  await p.evaluate(()=>{ game.S.ing.harina=0; game.S.money=0; game.S.debe=20; game.step(.2); });
  await p.click('#next-stop'); await step(1.6);
  await p.click('.rcard[data-id="barra"]');await step(.4);
  await press('e');await step(2.6);
  await check('Sin saldo ni fiado, Pipa no lo suelta',()=>game.S.money===0 && !game.S.ing.harina && game.S.debe===20 && game.faena.a?.nombre==='muestras');
  await press('Escape');await step(1);
  await check('Irse no gasta nada',()=>!game.faena.a && game.S.money===0 && game.S.debe===20 && !game.S.ing.harina);
  await p.evaluate(()=>{game.S.money=30;game.S.debe=0;game.tp(-.4,-4.5);game.step(.05);});
  await step(.6);await press('e');await step(.5);
  if(!await p.evaluate(()=>document.querySelector('.rcard.sel')?.dataset.id==='barra'))await p.click('.rcard[data-id="barra"]');
  await step(.4);await press('e');await press('e');await step(.1);
  await check('Pide solo lo que falta, y dos toques no lo cobran dos veces',()=>game.S.ing.harina===2 && game.S.ing.levadura===4 && game.S.money===30-2*game.sim.ingPrice('harina'));
  await step(3);
  await check('Y sigue en la receta, con existencias',()=>document.querySelector('.rcard.sel')?.dataset.id==='barra' && !document.querySelector('.rcard.sel.no') && game.S.ing.harina===2);
  await press('Escape');await step(1);
  await p.setViewportSize({width:390,height:844});await step(.1);
  await p.click('#btn-lib');
  await check('Ocho pestañas accesibles en vertical',()=>{
    const tabs=[...document.querySelectorAll('.btab')];
    return tabs.length===8 && tabs.every(t=>{const b=t.getBoundingClientRect();return b.x>=0&&b.y>=0&&b.right<=innerWidth});
  });
  await press('Escape');
  await p.click('#btn-pause');
  await p.click('[data-q="media"]'); await step(.05);
  await p.click('[data-q="alta"]'); await step(.05);
  await p.check('#p-relax'); await p.click('#p-go');
  await p.setViewportSize({width:1280,height:720});
  await p.evaluate(()=>{
    game.S.up.horno2=true;
    game.tp(4.35,-3.3);
    for(const id of ['barra','hogaza']) {
      game.carry(id,'proofed'); game.step(.1); game.key('e'); game.step(.75);
    }
    game.step(51);
  });
  await check('Modo tranquilo en las dos bocas',()=>game.R.oven.every(b=>b && b.t>=14 && b.t<=22) && document.querySelectorAll('#batches .ready').length===2);
  await p.click('#btn-pause'); await p.uncheck('#p-relax'); await p.click('#p-go');
  await step(18);
  await check('El horno normal vuelve a tostar',()=>game.R.oven.every(b=>b.t>=28));
 },
 async retos({p,load,press,step,check}){
  await load();
  const club=await p.evaluate(async()=>{
    const {earnStamp,startClub}=await import('./src/club.js');
    const {S,R}=game;
    const run=(...keys)=>keys.forEach(k=>earnStamp(S,R,k));
    run('sale','sale','sale','gold','steam','steam');
    S.day++; startClub(S);
    run('knead','fast','fast','fast');
    for(const id of ['barra','barra','hogaza'])earnStamp(S,R,'kinds',id);
    S.day++; startClub(S);
    run('neighbor','neighbor','score','gold');
    return [S.club.stamps,S.money,S.recipes.slice(-3)];
  });
  assert.deepEqual(club,[9,75,['lazo','margarita','trenza']]);
 },
 mostrador:mostradorChecks,
 trueque:truequeChecks,
 olla:ollaChecks,
 cestas:cestasChecks,
 sacos:sacosChecks,
 zurrondedo:zurronDedo,
 deboca:debocaChecks,
 muestras:muestrasChecks,
 muestrasdedo:muestrasDedo,
 mercado:mercadoChecks,
 mercadodedo:mercadoDedo,
 pizarra:pizarraChecks,
 pizarradedo:pizarraDedo,
 apuntados:apuntadosChecks,
 hayhoy:hayhoyChecks,
 hayhoydedo:hayhoydedoChecks,
 media:mediaChecks,
 alba:albaChecks,
 verbena:verbenaChecks,
 tombola:tombolaChecks,
 feriadedo:feriaDedo,
 async amasados({p,load,press,step,check}){
  await load('?test=1&rich&day=2');
  await p.evaluate(()=>{game.tp(-.4,-4.5);game.step(.05);});
  await press('e');await step(.4);await press('1');await elige(p,'barra');
  await aMaquina(p);
  await check('Exprés asistida a máquina',()=>game.R.carry.fast&&game.R.carry.n===3);
  await p.evaluate(()=>{game.tp(2.5,-4.2);game.step(.1);game.key('e');game.step(.7);});
  await check('Fermentación exprés',()=>game.R.ferm[0].need<5);
  await p.evaluate(()=>{game.tp(-.4,-4.5);game.step(.05);});
  await press('e');await step(.4);await press('3');await elige(p,'hogaza');
  const autor=await amasa(p,{acabado:'tender'});
  assert.equal(autor.valores.length,5,'La hornada de autor lleva cinco tirones');
  await check('Hogaza de autor a mano y con su acabado',()=>game.R.carry?.signature&&game.R.carry.n===4&&game.R.carry.finish==='tender'&&game.S.finishes.hogaza==='tender');
  await p.evaluate(()=>{game.tp(-.4,-4.5);game.R.carry=null;game.pan.carry=null;game.step(.05);game.amasa('centeno');});
  const rota=await amasa(p,{punto:2,parar:true});
  assert.deepEqual(rota.valores,[.2,.2,.2,.2],'Pasarse rompe la masa');
  await check('Romperla no bloquea: se puede dar forma igual',()=>game.K.chef.fase==='moldea'&&Math.abs(game.K.chef.quality-.2)<1e-6);
 },
 async calidad({p,load,press,step,check}){
  await load();
  await check('Auto aligera la escena bajo carga y recupera la resolución',async()=>{
    const {renderer:r,trackFrame,setQuality}=await import('./src/gfx.js');
    setQuality('auto');
    const size=()=>r.domElement.width, full=size();
    const run=(frames,dt)=>{
      for(let i=0;i<frames;i++)trackFrame(dt,true);
      game.step(.05);
      return size();
    };
    const first=run(32,.04), second=run(32,.04), lite=run(32,.04);
    const back=run(2400,1/60);
    setQuality('alta');
    return first<full && second<first && lite<=second && back===full &&
      run(120,.04)===full && r.getContext().getError()===0;
  });
  await check('Los retos dejan el pueblo en reposo y el probador mantiene la cámara activa',async()=>{
    const {renderer:r}=await import('./src/gfx.js');
    const tri=()=>{r.info.reset();game.step(.05);return r.info.render.triangles;};
    game.step(.1);const calle=Math.max(tri(),tri());
    document.querySelector('#btn-club').click();
    // Quedan una foto del pueblo y la capa de delante, sin una sola sombra ni pasada más.
    for(let i=0;i<24;i++){game.step(.1);await 0;}r.info.reset();game.step(.05);
    if(!game.ui.modalOpen||r.info.render.calls>6||calle<40000)return 'llamadas '+r.info.render.calls+' · calle '+calle;
    game.ui.closeModal();game.openWardrobe(false,true);
    const antes=r.info.render.frame;
    game.step(.9);
    const vivo=r.info.render.frame>antes,cerca=!!game.cam.libre&&game.faena.a?.nombre==='armario';
    game.faena.a?.deja();game.step(1.6);
    return cerca && vivo && !game.cam.libre;
  });
  await check('Las cestas agrupan los panes y liberan las instancias al vaciarlas',()=>{
    game.stock('margarita',6);
    const b=game.W.basketGroups.find(b=>b.id==='margarita');
    const parts=b.items.children.slice();
    if(!parts.length||!parts.every(o=>o.isInstancedMesh&&o.count>=6))return false;
    let disposed=0;
    for(const o of parts)o.addEventListener('dispose',()=>disposed++);
    game.R.shelf.margarita.length=0;game.stock('margarita',0);
    return disposed===parts.length && b.items.children.length===0;
  });
 },
 tirones, firmadedo:firmaDedo, trigal, tarros, continuidad,
 rendimiento:performanceChecks,
 correo:postChecks,
 oficio:craftChecks,
 campo:fieldChecks,
 huerta:orchardChecks,
 radio:radioChecks,
 dedo:fingerChecks,
 tacto:tactoChecks,tactocampo:tactoCampo,tactomusica:tactoMusica,tactocalma:tactoCalma,
 vecinos:neighborChecks,
 personajes:characterChecks,
 obrador:bakerChecks,
 interfaz:interfaceChecks,
 migas:migasChecks,
 reservas:migasReservas,
 fiesta:migasFiesta,
 papel:paperChecks,
 hilos:trailsChecks,
 olores:oloresChecks,
 domingos:domingosChecks,
 masas:masasChecks,sucesos:sucesosChecks,tajo:tajoChecks,amasadora:amasadoraChecks,
 obras:obrasChecks,
 velada:veladaChecks,
 delantal:delantalChecks,puertas:puertasChecks,estar:estarChecks,cama:camaChecks,armario:armarioChecks,primera:primeraChecks,carta:cartaChecks,
 ratito:ratitoChecks,lata:lataChecks,vitrina:vitrinaChecks,catalogo:catalogoChecks,cartel:cartelChecks,camara:camaraChecks,album:albumChecks,
 dormidos:dormidosChecks,
 hablar:hablarChecks,andares:andaresChecks,pasos:pasosChecks,entregas:entregasChecks,sueltas:sueltasChecks,grada:gradaChecks,mesa:mesaChecks,
 agenda:agendaChecks,
 comarca:comarcaChecks,
 carro:carroChecks,
 carroprisa:carroPrisa,
 carrodedo:carroDedo,
 taller:tallerChecks,
 raton:ratonChecks,domino:dominoChecks,gavilla:gavillaChecks,tejo:tejoChecks,campodedo:campoDedo,
 pueblo:villageChecks,
 amanecer:amanecerChecks,umbral:umbralChecks,cartas:cartasChecks,anochecer:anochecerChecks,aceras:acerasChecks,
 bandejas:trayChecks,
 nave:naveChecks,mejoras:mejorasChecks,brazada:lenaChecks,fachada:fachadaChecks,vivos:vivosChecks,
 horno:hearthChecks,
 ribera:riberaChecks,
 engrudo:engrudoChecks,engrudodedo:engrudoDedo,engrudoguarda:engrudoGuarda,hoja:hojaChecks,radiopan:radioPan,tizapua:tizaPua,octavillas:octavillasChecks,
 elegir:({browser,url})=>spotlightChecks(browser,url),
 portada:({browser,url})=>openingChecks(browser,url),
};

const args=process.argv.slice(2),par=Number(args.find(a=>a.startsWith('--par='))?.slice(6)||5);
if(args.includes('--lista')){console.log(Object.keys(pruebas).join(' '));process.exit(0);}
const semilla=Number(args.find(a=>a.startsWith('--semilla='))?.slice(10)||7);
const nombres=args.filter(a=>!a.startsWith('--')),cola=(nombres.length?nombres:Object.keys(pruebas)).map(n=>{assert.ok(pruebas[n],'No existe el recorrido '+n);return n;});
// tools/luces.mjs va de pasajero en los recorridos: mira la cámara y guarda cada toma la primera vez que sale.
const LUZ=process.env.LUCES&&JSON.parse(process.env.LUCES),vistas=new Map();if(LUZ)fs.writeFileSync(LUZ.dir+'/tomas.jsonl','');
const luces=LUZ&&(async(ctx,ruta)=>{const {mira}=await import('./luces.mjs');await ctx.exposeFunction('__luces',t=>{if(vistas.has(t.clave))return;const n=(vistas.get(t.nombre)||0)+1;vistas.set(t.nombre,n);vistas.set(t.clave,1);const archivo=t.nombre+'-'+n+'.jpg';fs.writeFileSync(LUZ.dir+'/'+archivo,Buffer.from(t.foto.split(',')[1],'base64'));delete t.foto;fs.appendFileSync(LUZ.dir+'/tomas.jsonl',JSON.stringify({archivo,ruta,...t})+'\n');});await ctx.addInitScript(mira,{hora:LUZ.hora,solo:LUZ.solo});});
const port=20001+Math.floor(Math.random()*20000),t0=Date.now(),fallos=[];
const server=spawn(process.execPath,[fileURLToPath(new URL('./serve.mjs',import.meta.url)),String(port)]);
const abiertos=[];
try {
  await once(server.stdout,'data');
  const cache=process.env.HOME+'/Library/Caches/ms-playwright';
  const exe=fs.existsSync(cache) ? fs.readdirSync(cache).filter(x=>x.startsWith('chromium_headless_shell-')).sort()
    .map(x=>cache+'/'+x+'/chrome-headless-shell-mac-arm64/chrome-headless-shell').filter(x=>fs.existsSync(x)).pop() : undefined;
  // Un solo navegador: los sombreadores ya compilados sirven para todos los recorridos.
  const abre=async()=>{const b=await chromium.launch({executablePath:exe,args:process.platform==='darwin'?['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']:['--enable-unsafe-swiftshader']});abiertos.push(b);return b;};
  const url='http://127.0.0.1:'+port+'/';
  async function recorrido(nombre,browser){
    const ctx=await browser.newContext({viewport:LUZ?{width:LUZ.w,height:LUZ.h}:{width:1280,height:720}}),p=await ctx.newPage(),errors=[],hechos=[],t=Date.now();
    p.setDefaultTimeout(Number(process.env.ESPERA)||12000);
    await ctx.addInitScript(n=>{let s=n>>>0;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};},semilla);
    if(luces)await luces(ctx,nombre);
    p.on('pageerror',e=>errors.push(e.message+' '+(e.stack||'').split('\n').slice(1,5).map(l=>l.trim().replace(/http:.*?src/,'src')).join(' < ')));
    p.on('console',e=>{ if(e.type()==='error')errors.push(e.text()); });
    // El primer encargo se presenta solo a los pocos segundos de reloj, y taparía cualquier cosa que se esté mirando.
    const load=async(q='?test=1')=>{await p.goto(url+q);await p.waitForFunction(()=>window.game?.ready,null,{timeout:Number(process.env.ESPERA)||30000});await p.evaluate(()=>{if(game.S?.day>1)game.S.ordTip=1;});};
    const step=t=>p.evaluate(t=>game.step(t),t);
    const position=()=>p.evaluate(()=>[game.pan.x,game.pan.z]);
    const press=async k=>{await p.keyboard.press(k);await step(.05);};
    // El aviso de cambio de tamaño llega después: sin esperarlo, el paso siguiente aún mide la ventana vieja.
    const talla=p.setViewportSize.bind(p);p.setViewportSize=async v=>{await talla(v);await p.evaluate(({width,height})=>new Promise(r=>{let n=0;const f=()=>innerWidth===width&&innerHeight===height&&++n>2||n>60?r():requestAnimationFrame(f);f();}),v);};
    // Una comprobación puede devolver un texto: es el motivo del fallo.
    const check=async(what,fn)=>{const r=await p.evaluate(`(async()=>{const r=await (${fn})();return typeof r==='string'?{motivo:r}:!!r;})()`);assert.ok(r===true,what+' · '+(r?.motivo||(await position()).join(',')));hechos.push(what);};
    try{
      await pruebas[nombre]({p,load,press,step,check,browser,url});
      assert.deepEqual(errors,[]);
      console.log(`✓ ${nombre} · ${hechos.length} · ${((Date.now()-t)/1000).toFixed(1)} s`);
    }catch(e){
      fallos.push(nombre);
      console.log(`✗ ${nombre} · tras «${hechos.at(-1)||'nada'}»\n   ${String(e.message).split('\n').slice(0,6).join('\n   ')}\n   ${(e.stack||'').split('\n').filter(l=>/tools\//.test(l)).slice(0,2).map(l=>l.trim()).join('\n   ')}${errors.length?'\n   errores: '+errors.slice(0,3).join(' | ').slice(0,600):''}`);
      if(args.includes('--foto'))await p.screenshot({path:'shots/fallo-'+nombre+'.png'}).catch(()=>{});
    }
    await ctx.close();
  }
  const b=await abre();
  await Promise.all(Array.from({length:Math.min(par,cola.length)},async()=>{for(let n;(n=cola.shift());)await recorrido(n,b);}));
  console.log(fallos.length?`\n${fallos.length} recorridos con fallos: ${fallos.join(', ')}`:'\nTodo en orden',`· ${((Date.now()-t0)/1000).toFixed(0)} s`);
} finally { await Promise.all(abiertos.map(b=>b.close())); server.kill(); }
process.exit(fallos.length?1:0);
