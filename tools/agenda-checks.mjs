// La visita acompaña a Pan desde el almanaque hasta la entrega.
export async function agendaChecks({p,load,press,step,check}){
  await p.setViewportSize({width:1280,height:780});
  const day=async()=>{
    await load('?test&rich&day=2');
    await p.evaluate(()=>{game.R.spawns=game.R.spawns.filter(s=>s.visit);game.step(.66)});
  };
  const arrive=()=>p.evaluate(()=>{game.time(9);game.step(18)});
  await day();
  await check('El almanaque sustituye la nota y deja libre el mostrador',()=>
    document.querySelector('#cal #goal #leaf')&&!document.querySelector('#goal-t,#dc-antojo')&&
    !document.querySelector('#hud').innerText.includes('Tejo')&&!document.querySelector('#keys').getClientRects().length);
  await p.click('#leaf');
  await check('Una sola ficha y ninguna reserva falsa antes de hornear',()=>{
    const s=document.querySelector('.agenda').innerText;
    return s.split('Tejo').length===2&&s.includes('9:00')&&!s.includes('Reservar')&&!s.includes('Preparar una hornada');
  });
  await p.click('.thread-job');
  await p.click('[data-make]');await step(3);
  await check('La invitación abre la receta correspondiente',()=>document.querySelector('.rcard.sel')?.dataset.id==='hogaza');
  await press('e');await step(.4);
  await p.evaluate(()=>{for(let i=0;i<120&&!game.K?.chef.montado;i++)game.step(.03);});
  await check('El amasado propone el acabado de la visita',()=>game.K.chef.finish==='crunch');
  await day();
  await p.evaluate(()=>{
    game.stock('hogaza',3,2);
    const a=game.R.shelf.hogaza;
    a[0].old=true;a[1].finish='crunch';a[2].finish='tender';
  });
  await p.click('[data-stock=hogaza]');
  const cesta=()=>p.evaluate(()=>game.faena.a?.nombre==='cesta'&&game.faena.a.estado().fase==='elige');
  for(let i=0;i<60&&!await cesta();i++)await step(.05);await step(.3);
  await check('La cesta distingue la pieza que cumple el encargo de Tejo',()=>{const s=game.faena.a.estado();return s.n===3&&s.suyos.filter(Boolean).length===1&&s.tipos.includes('ayer')||JSON.stringify(s);});
  await press(String(1+await p.evaluate(()=>game.faena.a.estado().suyos.indexOf(true))));await step(.5);await press('e');
  await step(.6);for(let i=0;i<60&&!await cesta();i++)await step(.05);await press('q');await step(.6);await press('u');
  await check('La cesta aparta la pieza elegida y la visita ya no ofrece amasarla',()=>
    game.R.shelf.hogaza.length===2&&game.R.today.pin.loaf.finish==='crunch'&&!document.querySelector('[data-make]'));
  await p.click('[data-pin=""]');
  await check('Soltar la pinza devuelve exactamente una hogaza',()=>!game.R.today.pin&&game.R.shelf.hogaza.length===3);
  await p.click('[data-pin=hogaza]');await press('Escape');
  await check('U se cierra sin abrir otra pantalla',()=>!game.ui.modalOpen);
  await arrive();
  await press('i');
  await check('La visita que espera no se repite como cliente pendiente',()=>{
    const text=document.querySelector('.agenda').innerText;
    return text.split('Tejo').length===2&&document.querySelector('.thread-job').innerText.includes('Atender');
  });
  await press('Escape');
  await p.evaluate(()=>{game.R.cust.find(c=>c.visit).wait=1000;game.step(3)});
  await check('Al marcharse sin comprar, la reserva vuelve a la cesta',()=>game.R.today.visit.missed&&!game.R.today.pin&&game.R.shelf.hogaza.length===3);
  await press('u');
  await check('Una visita pasada no sigue pidiendo que amases ni reserves',()=>!document.querySelector('[data-make],[data-pin],[data-serve]'));
  await p.setViewportSize({width:390,height:844});await day();
  await p.evaluate(()=>game.stock('hogaza',1));
  await press('i');await p.click('.thread-job');await p.click('[data-pin=hogaza]');await press('e');
  await arrive();await p.waitForTimeout(330);
  await check('En vertical se puede tocar la reserva aunque el cliente quede fuera de cámara',()=>{
    const b=document.querySelector('.kept .order-note')?.getBoundingClientRect();
    return b&&b.width>40&&b.x>=0&&b.right<=innerWidth&&b.y>80&&b.bottom<innerHeight-60;
  });
  await p.click('.kept .order-note');await step(5);
  await check('Tocar la nota de la visita entrega solo el pan reservado',()=>game.R.today.sold===1&&game.R.today.visit.done&&!game.R.today.pin);
  await p.setViewportSize({width:568,height:320});
  await load('?test&rich&up&day=4');await step(1);
  await p.click('.deliveries');
  await check('El paquete va al primer encargo, incluso en apaisado',()=>document.activeElement?.matches('.ticket-job')&&
    document.querySelectorAll('.ticket-job').length===game.R.orders.filter(o=>!o.done).length);
  await check('La agenda cabe sin desplazamiento horizontal',()=>['.agenda','.agenda-body','.agenda footer'].every(sel=>{
    const el=document.querySelector(sel);return el.scrollWidth<=el.clientWidth+1;
  }));
  await p.setViewportSize({width:1280,height:720});
}
