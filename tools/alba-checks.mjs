import assert from 'node:assert/strict';

// La mañana: el día se escribe en la harina, se puede pasar con cualquier tecla
// y todo queda como estaba antes de empezar.
export async function albaChecks({p,load,press,step,check}){
  const nuevo=async(q,x='')=>{await load(q);await p.evaluate(x=>{Object.assign(game.S,{tut:9,olu:1,ordTip:1,volaron:1});new Function('g','S',x)(game,game.S);game.vida.next();},x);};
  const libre=()=>{const W=game.W,P=game.pan;return !game.rodando&&!game.cam.libre&&W.trasera.visible&&W.corteza.eje.visible&&W.rodillo.visible&&!P.manosA&&!P.guion&&!P.mirada&&!P.goma&&!P.peana&&game.mode==='play'||{toma:game.rodando?.nombre,libre:!!game.cam.libre,mode:game.mode};};
  await nuevo('?test=1&rich&up&day=6&tomas');
  await check('El día empieza en la tabla de la mesa',()=>game.rodando?.nombre==='alba'&&!!game.cam.libre&&game.S.day===7);
  await step(2.7);
  await check('Pan ha escrito el dibujo y el título',()=>game.rodando?.escrito===2&&/VOLAR/i.test(game.rodando.titulo)||game.rodando?.escrito);
  await step(1.6);await check('Sopla y ya está en el obrador',libre);
  await step(1.2);await check('Entra andando y se pone donde empieza siempre',()=>Math.hypot(game.pan.x-1.6,game.pan.z+2.6)<.04||[game.pan.x,game.pan.z]);
  // Lo que dura su voz va por el reloj de verdad: se espera a oírla, no se mira en un instante fijo.
  await step(2);await p.evaluate(async()=>{const oye=()=>game.R.avisos.length===0&&game.RIN.hablando();for(let i=0;i<150&&!oye();i++){game.step(.1);await new Promise(r=>setTimeout(r,60));}game.oye=oye();});
  await check('Madre dice qué tiene de particular',()=>game.oye);
  // Con una tecla de andar basta para pasar.
  await nuevo('?test=1&rich&day=8&tomas');await step(.5);
  await p.evaluate(()=>{const t=k=>window.dispatchEvent(new KeyboardEvent(k,{key:'d',bubbles:true,cancelable:true}));t('keydown');t('keyup');});
  await step(.6);await check('Cualquier tecla pasa al día',libre);
  await step(3);await check('Y no se escribe después de haberse ido',()=>game.mode==='play'&&!game.cam.libre);
  // Lo que se ha construido de noche espera a que acabe.
  await nuevo('?test=1&rich&day=4&tomas',"S.build=['jardin'];");await step(1.5);
  await check('La obra terminada espera su turno',()=>game.rodando?.nombre==='alba'&&game.mode==='reveal'&&!game.faena.a);
}
