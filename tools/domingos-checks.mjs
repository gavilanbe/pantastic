import assert from 'node:assert/strict';
// Lo que pasa los domingos: la saca, lo que contesta Hogaza, el banco y la repisa llena.
export async function domingosChecks({p,load,press,step,check}){
  const hasta=async(f,seg=14)=>{for(let i=0;i<seg*5;i++){if(await p.evaluate(f))return true;await step(.2);}return false;};
  const baja=(k)=>p.keyboard.down(k),sube=(k)=>p.keyboard.up(k);
  const domingo=async(extra='',dia=7)=>{await load('?test&rich&up&tomas&day='+dia);await p.evaluate((x)=>{const g=game,{R,S}=g;g.ui.closeModal();R.spawns=[];R.cust=[];R.orders=[];R.repT=[];R.mail=null;for(const a of Object.keys(R.shelf))R.shelf[a]=[];S.tut=9;g.time(10);new Function('g','R','S',x)(g,R,S);g.step(.3);},extra);};
  // ---- la saca ----
  await domingo("g.stock('hogaza',2,3);g.stock('barra',3,3);g.tp(7.9,2.4,0);");
  await press('e');assert.ok(await hasta(()=>game.faena.a?.nombre==='saca',3),'En el buzón cuelga la saca los domingos');
  await step(.6);await press('Escape');await step(.8);
  await check('Dejarlo a medias no gasta pan',()=>!game.faena.a&&game.R.shelf.barra.length===3&&game.R.shelf.hogaza.length===2&&!game.S.sacas);
  await press('e');await step(.6);await press('ArrowRight');await step(.3);await press('e');await step(.2);
  await baja('e');await step(.7);await sube('e');await step(.6);
  await check('Soltar a medias no lo deshace del todo',()=>game.faena.a?.nombre==='saca'&&!game.S.sacas);
  await baja('e');await step(1.7);await sube('e');await step(1.4);await press('e');
  assert.ok(await hasta(()=>!game.faena.a,6),'Se echa y se acabó');
  await check('Sale una hogaza hacia Hogaza, y solo una',()=>game.S.sacas===1&&game.S.sacaDia===7&&game.R.shelf.barra.length+game.R.shelf.hogaza.length===4&&game.pan.manosA===null);
  await step(.5);await check('Un pan por domingo',()=>game.ui.guia?.label!=='saca'&&!/Mandarle/.test(document.querySelector('#prompt')?.textContent||''));
  await check('La respuesta tarda dos días',()=>{const S=game.S,d=S.day;S.day=8;const a=game.cartaDeHoy(S);S.day=9;const b=game.cartaDeHoy(S);S.day=d;return a===null&&b?.resp===0;});
  // ---- con la bandeja en brazos y sin nada en las cestas ----
  await domingo("g.tp(7.9,2.4,0);g.carry('barra','baked',3);g.R.carry.n=1;");
  await press('e');await step(.7);await press('e');await step(.1);await baja('e');await step(1.8);await sube('e');await step(1.4);await press('e');await hasta(()=>!game.faena.a,6);
  await check('El último de la bandeja también vale',()=>game.S.sacas===1&&!game.R.carry);
  await domingo("g.tp(7.9,2.4,0);");await press('e');await step(.3);
  await check('Sin pan no hay saca que valga',()=>!game.faena.a&&!game.S.sacas&&game.mode==='play');
  // ---- el correo ----
  await load('?test&rich&up&tomas&day=9');
  await p.evaluate(()=>{const S=game.S;S.tut=9;S.sacas=1;S.sacaDia=9;S.rec={};S.resp=[];S.propias=0;game.vida.next();for(let i=0;i<30&&(game.ui.modalOpen||game.ui.dialogOpen);i++){game.ui.closeModal();game.key('e');game.step(.1);}game.vida.next();for(let i=0;i<30&&(game.ui.modalOpen||game.ui.dialogOpen);i++){game.ui.closeModal();game.key('e');game.step(.1);}});
  await check('A los dos días hay carta suya en el buzón',()=>game.S.day===11&&game.R.mail?.resp===0);
  await p.evaluate(()=>game.openMail());assert.ok(await hasta(()=>game.ui.modalOpen,3),'La carta se abre');await press('e');await step(.3);
  await check('Leída, no se repite y se puede releer',()=>game.S.resp.length===1&&game.S.resp[0]===0&&!game.R.mail&&game.cartaDeHoy(game.S)===null);
  await p.evaluate(()=>{const S=game.S;S.rec={zarza:S.day-1};});
  await check('Zarza devuelve las que Hogaza se escribió a sí misma',()=>{const S=game.S,a=game.cartaDeHoy(S);return a?.propia===0;});
  // ---- el banco ----
  await domingo("g.tp(3.1,2.0,3.1);",8);await press('e');assert.ok(await hasta(()=>game.faena.a?.nombre==='banco',2),'En la puerta hay un banco donde sentarse');
  await step(1.6);await check('Pan se sienta',()=>game.pan.sit===true);
  await press('e');await hasta(()=>!game.faena.a,4);
  await check('Y se levanta sin quedarse enganchado',()=>!game.pan.sit&&!game.pan.manosA&&!game.pan.guion&&game.mode==='play');
  await domingo("S.fin=10;S.hornadas=1;g.reabuela();g.stock('hogaza',2,3);g.tp(3.1,2.4,3.1);",14);await press('e');
  assert.ok(await hasta(()=>game.faena.a?.nombre==='banco',2),'Los domingos después del final, Hogaza está en el banco');
  await step(3);await check('Le das un pan de los tuyos',()=>game.R.shelf.hogaza.length===1);
  for(let i=0;i<10&&await p.evaluate(()=>!!game.faena.a&&!game.S.domDia);i++){await press('e');await step(.8);}
  await check('Ha hablado contigo',()=>game.S.domingos===1&&game.S.domDia===14);
  await press('Escape');await hasta(()=>!game.faena.a,5);
  await check('Te levantas y ella se queda',()=>!game.pan.sit&&game.mode==='play'&&!game.pan.manosA);
  await domingo("S.fin=10;S.hornadas=1;g.reabuela();g.tp(3.1,2.4,3.1);",14);await press('e');await step(.4);await press('Escape');await hasta(()=>!game.faena.a,5);
  await check('Escape desde el primer segundo también suelta',()=>!game.pan.sit&&game.mode==='play'&&!game.pan.guion);
  // ---- la repisa llena ----
  for(const sigue of [true,false]){
    await domingo("g.time(18.6);S.rec={lana:3,tejo:5,brinco:6,charca:8,pua:9,zarza:11,ulular:12};g.ponRepisa();g.step(.3);g.siete();",12);
    assert.ok(await hasta(()=>game.rodando?.nombre==='siete',2),'Con las siete, se mira la repisa');
    if(sigue){for(let i=0;i<60&&await p.evaluate(()=>!!game.rodando);i++)await step(.5);}else{await step(1);await press('Escape');await step(1.2);}
    await check(sigue?'La escena acaba sola y se sigue jugando':'Y se puede pasar',()=>!game.rodando&&game.mode==='play'&&!game.cam.libre&&!game.pan.manosA&&!game.pan.guion&&document.querySelector('#hud')&&!document.querySelector('#hud').classList.contains('hide'));
  }
}
