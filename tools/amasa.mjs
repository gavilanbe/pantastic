// Amasa como lo haría quien juega: mantiene la tecla, suelta en su punto y da
// forma. Corre dentro de la página. Devuelve lo que ha pasado en cada tirón.
export const amasa=(p,o={})=>p.evaluate(async o=>{
  // De la muestra elegida a la masa hay un telón de harina.
  for(let i=0;i<120&&!game.K?.chef;i++){game.step(.02);if(i%20===19)await new Promise(r=>setTimeout(r));}
  const k=game.K?.chef;if(!k)return null;
  const tecla=(tipo,key)=>dispatchEvent(new KeyboardEvent(tipo,{key,bubbles:true}));
  // Cada tanto se suelta el hilo: lo que espere un temporizador también corre.
  const hasta=async(f,n=400)=>{for(let i=0;i<n&&!f();i++){game.step(.02);if(i%40===39)await new Promise(r=>setTimeout(r));}return f();};
  const punto=o.punto??.9,vistos=[];
  for(let v=0;v<8;v++){
    if(!await hasta(()=>['lista','moldea','fuera'].includes(k.fase)))return {error:'no llega',fase:k.fase,vistos};
    if(k.fase!=='lista')break;
    game.step(.1);tecla('keydown','e');
    await hasta(()=>k.r>=punto||k.fase!=='tira');vistos.push(+k.r.toFixed(2));
    tecla('keyup','e');game.step(.05);
  }
  const sale={vistos,valores:[...k.valores],calidad:k.quality,fase:k.fase};
  if(o.parar)return sale;
  game.step(.3);
  if(o.acabado&&k.finish!==o.acabado)tecla('keydown','ArrowRight');
  sale.acabado=k.finish;tecla('keydown','e');tecla('keyup','e');
  await hasta(()=>game.mode==='play');game.step(.9);
  return sale;
},o);
/** Corta por lo sano con la amasadora (Esc) y acepta la forma. */
/** Delante del tablero: coge esa muestra y a la masa. */
export const elige=async(p,id)=>{await p.evaluate(id=>{const b=()=>document.querySelector(`.rcard[data-id=${id}]`);if(!b().classList.contains('sel'))b().click();game.step(.3);},id);await p.keyboard.press('e');await p.evaluate(()=>game.step(.3));};
export const aMaquina=async(p)=>{await p.evaluate(()=>{for(let i=0;i<120&&!game.K?.chef;i++)game.step(.02);game.step(.9);});await p.keyboard.press('Escape');await p.evaluate(()=>game.step(.4));await p.keyboard.press('e');await p.evaluate(()=>{for(let i=0;i<200&&game.mode!=='play';i++)game.step(.02);game.step(.9);});};

/** Firma el pan con el teclado, a pulso: tantos cortes como se pidan, y al horno. */
export const firma=(p,o={})=>p.evaluate(async o=>{
  const k=game.K?.chef;if(!game.K?.firma)return {error:'no hay firma',modo:game.mode,toma:game.rodando?.nombre,faena:game.faena.a?.nombre,hoja:!!game.ui.modalOpen,habla:!!game.ui.dialogOpen,lleva:game.R.carry&&[game.R.carry.id,game.R.carry.stage],hornos:game.R.oven.map(b=>b?.id),x:game.pan.x,z:game.pan.z};
  const tecla=(tipo,key)=>dispatchEvent(new KeyboardEvent(tipo,{key,bubbles:true})),fases=[];
  const hasta=async(f,n=400)=>{for(let i=0;i<n&&!f();i++){game.step(.02);if(fases.at(-1)!==k.fase)fases.push(k.fase);if(i%40===39)await new Promise(r=>setTimeout(r));}return f();};
  if(!await hasta(()=>k.fase==='dibuja'))return {error:'no llega a dibujar',fase:k.fase};
  for(let v=0;v<(o.cortes??2);v++){
    // De lado a lado: primero se coloca la cuchilla, luego se corta.
    const ida=v%2?'ArrowLeft':'ArrowRight',vuelta=v%2?'ArrowRight':'ArrowLeft';
    tecla('keydown',vuelta);await hasta(()=>false,30);tecla('keyup',vuelta);
    tecla('keydown','e');tecla('keydown',ida);await hasta(()=>false,40);tecla('keyup','e');tecla('keyup',ida);await hasta(()=>false,8);
    tecla('keydown','ArrowDown');await hasta(()=>false,12);tecla('keyup','ArrowDown');
  }
  const cortes=k.trazos.length;tecla('keydown','Enter');tecla('keyup','Enter');
  await hasta(()=>game.mode==='play'&&k.fase==='fuera',1200);game.step(1);
  return {cortes,fases,fase:k.fase};
},o);
