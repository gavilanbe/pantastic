// Bordes entre gestos, cambios de ventana y guardados en mitad de una acción.
export async function tirones({load, p, step, check}) {
  await load('?test&rich&day=2');
  await check('Volver a pulsar durante el último rebote no crea un tirón extra', () => {
    const tecla = tipo => dispatchEvent(new KeyboardEvent(tipo, {key:'e'}));
    for (const [tipo,n] of [['normal',4],['fast',2],['chef',5]]) {
      game.amasa('barra', null, tipo); game.step(1.2);
      const k = game.K.chef;
      for (let i=0; i<n; i++) {
        tecla('keydown'); game.step(.52); tecla('keyup'); game.step(.34);
      }
      tecla('keydown'); game.step(1.6); tecla('keyup');
      if (k.valores.length !== n || k.i !== n || k.fase !== 'moldea') return JSON.stringify([tipo,k.i,k.fase,k.valores]);
      tecla('keydown'); tecla('keyup'); game.step(2.2);
      if (game.mode !== 'play' || !game.R.carry || document.querySelector('#hands')) return false;
      game.R.carry = game.pan.carry = null;
    }
    return true;
  });
  await check('Se puede empezar al abrirse la mesa y repetir tras una rotura',()=>{
    const send=(type)=>dispatchEvent(new KeyboardEvent(type,{key:'e'}));
    game.amasa('centeno',null,'fast');
    const k=game.K.chef;
    send('keydown');
    for(let i=0;i<120&&k.fase!=='rota';i++)game.step(.04);
    if(k.fase!=='rota')return false;
    send('keyup');send('keydown');game.step(1.38);send('keyup');game.step(1.4);
    if(k.i!==2||k.fase!=='moldea')return false;
    send('keydown');send('keyup');game.step(2.4);
    game.R.carry=game.pan.carry=null;
    return game.mode==='play';
  });
  await p.evaluate(()=>{game.amasa('hogaza');game.step(1.1);});
  await p.keyboard.down('e'); await step(.35); await p.keyboard.press('ArrowLeft');
  await check('Soltar otra tecla no interrumpe el tirón',()=>game.K.chef.fase==='tira');
  await p.evaluate(()=>dispatchEvent(new Event('blur')));await p.keyboard.up('e');await step(.6);
  await check('Perder el foco devuelve la masa sin consumir un intento',()=>game.K.chef.fase==='lista' && game.K.chef.i===0);
  await p.keyboard.down('e');await step(.5);await p.keyboard.up('e');
  await step(.08);await p.keyboard.down('e');await step(.84);await p.keyboard.up('e');await step(.6);
  await check('Mantener la tecla durante el rebote inicia el tirón siguiente',()=>game.K.chef.i===2);
  await check('Otro dedo y la cancelación del gesto no bloquean la mesa',()=>{
    const send=(type,id,x=500)=>document.querySelector('#c').dispatchEvent(new PointerEvent(type,{bubbles:true,pointerType:'touch',pointerId:id,clientX:x,clientY:360}));
    const k=game.K.chef;
    send('pointerdown',1);send('pointermove',1,511);game.step(.45);send('pointerdown',2);send('pointerup',2);
    if(k.fase!=='tira'||k.r<.3||game.K.dedo!==1)return false;
    send('pointercancel',1);game.step(.6);
    if(k.i!==2||k.fase!=='lista')return false;
    document.body.classList.add('toggleHold');
    for(let i=0;i<2;i++){
      send('pointerdown',1);send('pointerup',1);game.step(.5);
      send('pointerdown',1);send('pointerup',1);game.step(.6);
    }
    return k.fase==='moldea'&&k.valores.length===4;
  });
  await p.setViewportSize({width:390,height:844});await step(.6);
  const a=await p.evaluate(()=>game.K.chef.finish);
  await p.locator('#hands .cambia').last().click();await step(.4);
  await check('Las dos flechas y la confirmación caben en la pantalla vertical',()=>[...document.querySelectorAll('#hands .cambia,#hands .acepta')].every(b=>{
    const r=b.getBoundingClientRect();return r.left>=0 && r.top>=0 && r.right<=innerWidth && r.bottom<=innerHeight && document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b;
  }));
  await p.click('#hands .acepta');await step(2);
  await check('Dar forma termina la bandeja',()=>game.mode==='play' && game.R.carry?.id==='hogaza');
  if(await p.evaluate(()=>game.R.carry.finish)===a)throw Error('No cambió el acabado');
}

export async function firmaDedo({p,load,press,step,check}) {
  await p.setViewportSize({width:390,height:844});
  await load('?test&rich&day=2&score');
  await p.evaluate(()=>{game.S.firma=null;game.tp(4.35,-3.3);game.carry('hogaza','proofed');game.step(.2);});
  await press('e');await step(2);
  const {x,y}=await p.evaluate(async()=>{const {toScreen}=await import('./src/gfx.js');return toScreen(.19,1.33,-4.90);});
  await p.mouse.move(x-45,y);await p.mouse.down();
  for(let i=1;i<=8;i++){await p.mouse.move(x-45+11*i,y);await step(.05);}
  await p.mouse.up();await step(.8);
  await check('Al horno se puede tocar después de dibujar un corte',()=>{
    const b=document.querySelector('#hands.firma .vale');
    if(!b)return false;
    const r=b.getBoundingClientRect();
    return game.K.chef.trazos.length===1 && r.width>0 && document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b;
  });
  await p.click('#hands.firma .vale');await step(14);
  await check('El corte queda guardado y la hogaza llega al horno',()=>game.S.firma?.length===1 && game.R.oven.some(b=>b?.id==='hogaza'));
  // Quien no toca las flechas ni el ratón: solo la E.
  await p.setViewportSize({width:1280,height:720});
  await load('?test&rich&day=2&score');
  await p.evaluate(()=>{game.S.firma=null;game.tp(4.35,-3.3);game.carry('hogaza','proofed');game.step(.2);});
  await press('e');await step(2);
  await check('El botón de cortar está a la vista antes del primer corte',()=>document.querySelector('#hands.firma .corta')?.getBoundingClientRect().width>40);
  for(let i=0;i<3;i++){await p.keyboard.down('e');await step(.75);await p.keyboard.up('e');await step(.5);}
  await check('Con la E sola salen tres cortes separados',()=>{const t=game.K.chef.trazos;return t.length===3&&t.every(l=>Math.hypot(l[0][0]-l.at(-1)[0],l[0][1]-l.at(-1)[1])>.4)&&Math.abs(t[0][0][1]-t[1][0][1])>.12;});
  await press('Enter');await step(14);
  await check('Y queda guardada igual',()=>game.S.firma?.length===3 && game.R.oven.some(b=>b?.id==='hogaza'));
  // La primera masa deja un rato: se barre mientras sube.
  await load('?test');await p.evaluate(()=>{game.S.tut=1;game.carry('barra','dough');game.tp(2.5,-4.2);game.step(.2);});
  await press('e');await step(.4);await p.waitForTimeout(1200);await step(.4);
  await check('Mientras sube la primera masa hay harina que barrer y la guía lleva a ella',async()=>{const {guidance}=await import('./src/walk.js');return game.S.tut===2&&game.R.dirt.length===3&&guidance(game.S,game.R)?.label==='Barrer';});
  await step(13);
  await check('En cuanto sube, la guía vuelve a la fermentadora',async()=>{const {guidance}=await import('./src/walk.js');return guidance(game.S,game.R)?.label==='Fermentadora';});
}

export async function trigal({load,p,step,check}) {
  await p.setViewportSize({width:390,height:844});
  await load('?test&rich&day=10');
  await p.waitForFunction(()=>!!game.W.campo);
  const viaja=async zona=>{
    await p.evaluate(z=>game.travel(z),zona);
    await p.waitForFunction(z=>game.mode==='play'&&game.R.zone===z,zona);
    await step(1);
  };
  await viaja('molino');
  await check('El trigal conserva cada casilla de ambas mitades y también lee el formato antiguo',async()=>{
    const {ponTrigal,guardaTrigal,siega,segadas}=await import('./src/trigal.js');
    const t=game.W.trigal, ks=t.celdas;
    if(game.R.zone!=='molino'||ks.at(-1)<1296||t.resto.count)return false;
    for(const k of ks)siega(t,k);
    const a=guardaTrigal(t),viejo=ks.map(k=>k.toString(36).padStart(2,'0')+'0').join('');
    for(const s of [a,viejo]){
      ponTrigal(t,s,0);
      if(segadas(t)!==ks.length||t.resto.count!==ks.length||guardaTrigal(t)!==a)return false;
      ponTrigal(t,s,2);
      if(t.resto.count||!ks.every(k=>t.meta[k]===2))return false;
    }
    ponTrigal(t,'');const mitad=ks.filter((_,i)=>i%5===0);
    for(const k of mitad)siega(t,k);
    const c=guardaTrigal(t);ponTrigal(t,c,0);
    if(guardaTrigal(t)!==c||t.resto.count!==mitad.length)return false;
    ponTrigal(t,c,4);
    return segadas(t)===0&&t.resto.count===0;
  });
  await check('Segar, atar y salir con la gavilla en vuelo respeta el trigo de sobra',async()=>{
    const {centro,segadas,alcance}=await import('./src/trigal.js');
    const {CADA,siegaEstado}=await import('./src/siega.js');
    const t=game.W.trigal, S=game.S;
    S.gavillas=0; S.haz=CADA-1;
    const pos=centro(t,t.celdas.find(k=>{const [x,z]=centro(t,k);return x<t.ox-5 && x>t.ox-8 && z>t.oz+1 && alcance(t,x,z,0,1.05,1.1).length>8}));
    game.tp(...pos,0);game.step(.1);game.key('e');game.step(.8);
    if(!siegaEstado()?.atadas||S.gavillas!==1||S.haz!==segadas(t)-1)return JSON.stringify([siegaEstado(),S.gavillas,S.haz,segadas(t)]);
    return true;
  });
  await viaja(null);await viaja('molino');
  await check('Al volver se conservan el tajo y la carga del carro',async()=>{
    const {segadas}=await import('./src/trigal.js'),t=game.W.trigal,S=game.S;
    return game.W.molino.n===1 && S.gavillas===1 && segadas(t)>1;
  });
  // Arrancar desde un tarro fuerza también la carga diferida de los modelos del molino.
  const campo=await p.evaluate(async()=>{
    const {saves}=await import('./src/saves.js'),{guardaTrigal}=await import('./src/trigal.js');
    const c=guardaTrigal(game.W.trigal);
    if(!c||!saves.write(0,{...game.S,hero:'isart',trigal:{d:game.S.day,c}}))throw Error('No se guardó el campo');
    localStorage.setItem('pantastic-cfg',JSON.stringify({gentle:true,toggleHold:true}));
    sessionStorage.setItem('pantastic-go','0');
    return c;
  });
  await load('');
  await p.waitForFunction(()=>game.mode==='play'&&game.W.campo);
  await viaja('molino');
  const recuperado=await p.evaluate(async()=>{
    const {guardaTrigal}=await import('./src/trigal.js');
    return guardaTrigal(game.W.trigal);
  });
  if(campo!==recuperado)throw Error('El campo cambió al recargar la partida');
  await check('Isart reabre el tarro en vertical con la cosecha y los ajustes de accesibilidad',()=>{
    return game.S.hero==='isart' && game.S.gavillas===1 && game.W.molino.n===1 &&
      document.body.matches('.gentle.toggleHold');
  });
  await check('Sin viento, dejar la muela devuelve la carga y al moler se suma también la de Tejo',()=>{
    const z=game.W.zones.molino.st.muela,a=game.S.ing.harina;
    game.R.weather='sol';
    const empieza=()=>{game.tp(...z);game.step(.2);game.key('e');game.step(2.2);return game.faena.a};
    const primera=empieza();
    if(primera?.nombre!=='moler')return 'No se llegó a la muela';
    primera.deja();game.step(.7);
    if(game.S.gavillas!==1||game.W.molino.n!==1||game.S.ing.harina!==a)return 'Se perdió trigo al salir';
    const f=empieza();
    if(f?.nombre!=='moler')return 'No se pudo repetir la molienda';
    for(let i=0;i<320&&f.viva;i++){
      const [w,b0,b1,n]=f.ritmo(),tira=n<1&&w<(b0+b1)/2;
      if(tira!==!!f.fijo){f.pulsa();f.suelta();}
      game.step(.05);
    }
    return !f.viva && game.R.milled && game.S.ing.harina===a+6 && game.S.gavillas===0;
  });
  await p.evaluate(async()=>{
    const {carga}=await import('./src/molino.js');
    game.S.gavillas=1;carga(game.W,1);
  });
  await p.evaluate(()=>{const z=game.W.zones.molino.st.tolva;game.R.weather='viento';game.tp(z[0],z[1]+.65);game.step(.2);game.key('e');game.step(2);});
  await check('Una gavilla con viento da cuatro de harina una sola vez',()=>{
    const f=game.faena.a, antes=game.S.ing.harina;
    if(f?.nombre!=='aspas')return f?.nombre||'No se abrieron las aspas';
    for(let i=0;i<300&&f.viva;i++){
      const e=f.estado();
      if(e.mano&&e.clara){f.pulsa();f.suelta();}
      game.step(.05);
    }
    return !f.viva && game.S.ing.harina===antes+4 && !game.S.gavillas;
  });
}

export async function tarros({load,p,check}) {
  await load();
  await check('Un archivo truncado no ocupa un hueco', async()=>{
    const {saves}=await import('./src/saves.js');
    return saves.import(JSON.stringify({pantastic:1,S:{v:1,day:8}}))===-2 && saves.free()===0;
  });
  await check('Sin espacio para deshacer, el original no se borra',async()=>{
    const {saves}=await import('./src/saves.js');
    saves.write(0,game.S);
    const set=Storage.prototype.setItem;
    try {
      Storage.prototype.setItem=()=>{throw new DOMException('Lleno','QuotaExceededError')};
      return !saves.remove(0)&&saves.read(0).S.day===game.S.day;
    }finally{Storage.prototype.setItem=set;}
  });
  await check('Si falla la recuperación se puede volver a intentar', async()=>{
    const {saves}=await import('./src/saves.js');
    if(!saves.remove(0))return false;
    const set=Storage.prototype.setItem;
    try {
      Storage.prototype.setItem=()=>{throw new DOMException('Lleno','QuotaExceededError')};
      if(saves.undo()!==-1||saves.tirado()!==0)return false;
    }finally{Storage.prototype.setItem=set;}
    return saves.undo()===0&&saves.read(0).S.day===game.S.day;
  });
  await p.addInitScript(()=>{
    for(const name of ['sessionStorage','localStorage'])Object.defineProperty(window,name,{
      get(){throw new DOMException('Almacenamiento deshabilitado','SecurityError')}
    });
  });
  await load('');
  await check('Sin acceso al almacenamiento también se puede entrar',()=>game.mode==='title'&&!!game.PORTADA);

}

export async function continuidad({load,check}) {
  await load();
  await check('El ajuste rápido distingue una caída mantenida de los parones sueltos',async()=>{
    const {FrameBudget}=await import('./src/cadence.js');
    const b=new FrameBudget();
    for(let i=0;i<7;i++)if(b.add(1/30))return false;
    b.add(1/60);
    for(let i=0;i<7;i++)if(b.add(1/30))return false;
    if(!b.add(1/30)||b.level!==1)return false;
    for(let i=0;i<8;i++)b.add(i%2 ? .18 : .07);
    if(b.level!==2)return false;
    for(let i=0;i<7;i++)b.add(1/25);
    b.restart();
    if(b.add(1/25)||b.level!==2)return false;
    for(let i=0;i<1800;i++)b.add(1/60);
    return b.level===0;
  });
  await check('La calidad automática aguanta pausas aisladas y responde a atascos sostenidos',async()=>{
    const {FrameBudget}=await import('./src/cadence.js');
    const b=new FrameBudget();
    for(let i=0;i<8;i++){b.add(.38);b.add(.016);}
    if(b.level!==0)return false;
    for(let i=0;i<15;i++)b.add(.17);
    if(b.level!==3)return false;
    for(let i=0;i<2600;i++)b.add(1/60);
    return b.level===0;
  });
  await check('El relieve de la masa coincide con la referencia de Three al estirar y romper',async()=>{
    const {lamina}=await import('./src/lamina.js'), m=lamina(0xff0000), g=m.m.geometry;
    try {
      for(const k of [0,.24,.63,.94])for(const parte of [0,.6,1]){
        m.forma(k,.81,.9,.42,.3,1,parte,[[.11,.02,.8],[-.11,.02,.2]]);
        const n=g.attributes.normal.array.slice();
        g.computeVertexNormals();
        if(!g.attributes.normal.array.every((v,i)=>Math.abs(v-n[i])<1e-6))return false;
      }
      return true;
    }finally{m.suelta();}
  });
}
