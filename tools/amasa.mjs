// Amasa como lo haría quien juega: mantiene la tecla, suelta en su punto y da
// forma. Corre dentro de la página. Devuelve lo que ha pasado en cada tirón.
export const amasa=(p,o={})=>p.evaluate(o=>{
  const k=game.K?.chef;if(!k)return null;
  const tecla=(tipo,key)=>dispatchEvent(new KeyboardEvent(tipo,{key,bubbles:true}));
  const hasta=(f,n=400)=>{for(let i=0;i<n&&!f();i++)game.step(.02);return f();};
  const punto=o.punto??.9,vistos=[];
  for(let v=0;v<8;v++){
    if(!hasta(()=>['lista','moldea','fuera'].includes(k.fase)))return {error:'no llega',fase:k.fase,vistos};
    if(k.fase!=='lista')break;
    game.step(.1);tecla('keydown','e');
    hasta(()=>k.r>=punto||k.fase!=='tira');vistos.push(+k.r.toFixed(2));
    tecla('keyup','e');game.step(.05);
  }
  const sale={vistos,valores:[...k.valores],calidad:k.quality,fase:k.fase};
  if(o.parar)return sale;
  game.step(.3);
  if(o.acabado&&k.finish!==o.acabado)tecla('keydown','ArrowRight');
  sale.acabado=k.finish;tecla('keydown','e');tecla('keyup','e');
  hasta(()=>game.mode==='play');game.step(.9);
  return sale;
},o);
/** Corta por lo sano con la amasadora (Esc) y acepta la forma. */
export const aMaquina=async(p)=>{await p.evaluate(()=>game.step(.9));await p.keyboard.press('Escape');await p.evaluate(()=>game.step(.4));await p.keyboard.press('e');await p.evaluate(()=>{for(let i=0;i<200&&game.mode!=='play';i++)game.step(.02);game.step(.9);});};
