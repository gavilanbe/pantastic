export async function characterChecks({p,load,press,step,check}){
  await p.setViewportSize({width:1280,height:720});
  await load('?test&rich&up&day=2');
  await p.evaluate(()=>{
    game.R.spawns=[];game.tp(-.9,-3.3);
    game.R.migaT=90; // Evita que la ayudante cobre al cerrar el panel.
    for(const n of ['lana','tejo','brinco','charca','pua','zarza'])game.spawn(n);
    for(const c of game.R.cust)game.stock(c.want,1); // Con su pan en la cesta nadie se apunta en el papel.
    game.step(23);
    for(const c of game.R.slots){
      game.S.met[c.nb]=false;game.stock(c.want,4);
    }
    game.step(.05);
  });
  const ordered=()=>{
    const rects=[...document.querySelectorAll('.order-note')].map(e=>e.getBoundingClientRect()).sort((a,b)=>a.y-b.y);
    const choca=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
    return rects.length===4 && rects.every((r,i)=>r.width>0&&r.left>=0 && r.right<=innerWidth &&
      r.top>0 && r.bottom<innerHeight && rects.every((o,j)=>j<=i||!choca(r,o)));
  };
  await p.waitForTimeout(380);
  await check('Los cuatro pedidos caben y se pueden distinguir en el mostrador',ordered);
  await p.setViewportSize({width:390,height:844});await step(.94);await p.waitForTimeout(140);await step(.1);
  await check('Los bocadillos se reorganizan en una pantalla de 390 px',ordered);
  await p.evaluate(()=>{
    const c=game.R.slots[2];
    window.cust=c;
    c.bub.querySelector('button').id='guest-choice';
  });
  await p.click('#guest-choice');await step(1.95);
  await check('Al tocar un pedido habla su dueño y se aparta la interfaz',()=>{
    const c=window.cust;
    window.before=[c.ch.t,game.R.time,c.wait];
    return game.ui.dialogOpen && game.S.met[c.nb] && document.querySelectorAll('.friendship .filled').length===3 &&
      getComputedStyle(document.querySelector('#hud')).visibility==='hidden';
  });
  await step(.5);
  await check('El personaje se mueve mientras el reloj y la paciencia siguen en pausa',()=>{
    const [t,now,wait]=window.before;
    return window.cust.ch.t>t && game.R.time===now && window.cust.wait===wait && document.querySelector('#dlg-face img').naturalWidth>0;
  });
  await p.evaluate(()=>{
    const text=()=>document.querySelector('#dlg-text').textContent;
    window.intro=text();
    while(document.querySelector('#dialog.speaking'))game.ui.dlgNext();
    game.ui.dlgNext();
  });
  await press('ArrowLeft');
  await check('Se puede releer una frase sin adelantar la venta',()=>document.querySelector('#dlg-text').textContent===window.intro && !game.ui.modalOpen);
  await p.evaluate(()=>{
    game.ui.dlgNext();
    if(document.querySelector('#dialog.speaking'))game.ui.dlgNext();
    game.ui.dlgNext();
  });
  await step(1);
  await check('Tras el saludo, quien se sube al cajón es quien había pedido',()=>{
    const s=game.faena.a?.estado?.(),c=window.cust;
    return !game.ui.dialogOpen&&s?.nb===c.nb&&c.st==='mostrador'&&c.sube>0&&!!c.ch.lookAt&&Math.abs(c.ch.yaw-Math.PI/2)<.6||JSON.stringify([s,c.st,c.sube,c.ch.yaw]);
  });
  await press('Escape');await step(1.1);
  await check('Cancelar el pedido devuelve la cámara al obrador y mantiene la cola',()=>!game.ui.modalOpen &&
    !game.ui.dialogOpen && !game.faena.a && !game.cam.libre && !window.cust.sube && window.cust.st==='wait' && !!window.cust.bub && game.W.reg.visible);
  await p.setViewportSize({width:844,height:390});await step(1);await p.waitForTimeout(120);await step(.1);
  await check('Los pedidos tampoco se solapan en horizontal',ordered);
  await load('?test&rich&day=2');
  await p.evaluate(()=>{game.R.weather='sol';game.R.spawns=[];game.time(13);game.tp(15.3,6.45);game.step(.2);game.espinoTalk();game.step(1);});
  await p.waitForTimeout(400);
  await check('Don Espino se presenta con retrato propio en el estanque',()=>{
    const dlg=document.getElementById('dialog'),r=dlg.getBoundingClientRect();
    return dlg.querySelector('img')?.naturalWidth>0 && r.top>=0&&r.bottom<=innerHeight && !dlg.querySelector('.friendship i');
  });
  await p.setViewportSize({width:1280,height:720});
  await p.emulateMedia({reducedMotion:'reduce'});
  await load('?test&rich&day=2');
  await p.evaluate(()=>{
    game.R.spawns=[];game.spawn('lana');game.stock(game.R.cust[0].want,1);game.step(23);
    const c=game.R.slots.find(Boolean);game.S.met[c.nb]=false;game.serve(c,false);
  });
  await check('Movimiento reducido muestra la frase entera y conserva los controles',()=>game.ui.dialogOpen&&!document.querySelector('#dialog.speaking') &&
    document.querySelector('#dlg-text').textContent.length>0&&getComputedStyle(document.querySelector('#dialog')).animationName==='none');
  await press('e');await press('e');
  if(await p.evaluate(()=>game.ui.modalOpen))await press('Escape');
  await p.emulateMedia({reducedMotion:'no-preference'});
  await load('?test&rich&day=2');
  await p.evaluate(()=>{game.S.metEspino=true;game.key('l');});
  await p.click('[data-tab=vecinos]');
  await p.waitForTimeout(380);
  await check('El álbum lleva los ocho retratos de verdad, no dibujos',()=>[...document.querySelectorAll('.album img')].filter(el=>el.naturalWidth>=200&&el.src.startsWith('data:image/webp')).length===8);
  await p.click('.album [data-id=espino]');await press('e');
  await check('Espino recuerda la bolsa de pan, sin gastar ninguna ración',()=>document.querySelector('.scrapbook .quote').textContent.includes('bolsa') && !game.R.fedDucks);
  await p.click('.album [data-id=lana]');
  await p.evaluate(()=>{window.savedPoints=game.S.pts.lana;window.known=game.S.recipes.length;});
  await press('e');await press('e');
  await check('Releer la receta desbloqueada no repite la recompensa',()=>document.querySelector('.scrapbook .quote').textContent.includes('molletes') &&
    game.S.pts.lana===window.savedPoints && game.S.recipes.length===window.known);
  await press('l');
}
