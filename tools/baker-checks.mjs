export async function bakerChecks({p,load,press,step,check}){
  await load('?test&rich&day=3');
  await check('Los zapatos se apoyan en el obrador, el umbral y la plaza',()=>{
    const sample=z=>{game.tp(0,z);game.step(.04);return game.pan.root.position.y;};
    const inside=sample(-2.6),door=sample(.86),outside=sample(1.7);
    return inside===.1&&inside>door&&door>outside&&outside===0;
  });
  await check('Las cuatro siluetas de Pan admiten todos los adornos y gafas',async()=>{
    const {makeChar,PAN_LOOK,updateChar}=await import('./src/chars.js');
    for(const hair of ['melena','media','coletas','recogido']){
      for(const acc of [null,'diadema','gorro','panuelo','gorra','boina','paja','flor','lazo']){
        for(const glasses of [null,'redondas','rojas']){
          const ch=makeChar({...PAN_LOOK,hair,acc,glasses});
          ch.speed=3;ch.yawTo=2.15;
          updateChar(ch,.03);ch.root.updateMatrixWorld(true);
          let ok=true,meshes=0;
          ch.root.traverse(o=>{
            if(!o.isMesh)return;
            meshes++;
            if(!o.matrixWorld.elements.every(Number.isFinite))ok=false;
            if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
            if(!Number.isFinite(o.geometry.boundingSphere.radius))ok=false;
          });
          if(!ok||meshes>18||!ch.head.children.length)return false;
        }
      }
    }
    return true;
  });
  await check('Quienes amasan comparten geometría entre copias y conservan sus propias expresiones',async()=>{
    const {makeChar,PAN_LOOK,ISART_LOOK,updateChar}=await import('./src/chars.js');
    const pan=makeChar(PAN_LOOK),other=makeChar(PAN_LOOK),isart=makeChar(ISART_LOOK);
    const geos=ch=>[...ch.F.mallas.values()].map(m=>m.userData.g);
    if(geos(pan).some((g,i)=>g!==geos(other)[i])||pan.faceMat===other.faceMat||geos(pan)[0]===geos(isart)[0])return false;
    for(const ch of [pan,isart]){
      const caras=new Set(),u=ch.u;
      const lee=()=>[...u.uAb.value.toArray(),...u.uBoca.value.toArray(),...u.uCeja.value.toArray(),u.uExt.value.x].map(v=>v.toFixed(1)).join();
      ch.blinkT=99;ch.sinManias=true;
      for(const ex of ['idle','happy','sad','wow','wink','duda','enfado']){
        ch.blinkT=99;ch.say(ex,9);for(let i=0;i<40;i++)updateChar(ch,.02);if(ch._ex!==ex)return false;caras.add(lee());
      }
      ch.exprT=0;ch.act('knead');updateChar(ch,.02);
      if(caras.size!==7||ch._ex!=='focused')return false;
    }
    return other._ex!=='enfado';
  });
  await check('La melena acompaña los giros sin saltar al pasar de π a −π',async()=>{
    const {makeChar,PAN_LOOK,updateChar}=await import('./src/chars.js');
    const ch=makeChar(PAN_LOOK),pelo=ch.muelles.filter(m=>/^pelo/.test(m.b.name));
    ch.sinManias=true;ch.yaw=ch.yawTo=Math.PI-.001;for(let i=0;i<150;i++)updateChar(ch,.02);
    const q0=pelo.map(m=>m.b.quaternion.clone()),giro=()=>Math.max(...pelo.map((m,i)=>m.b.quaternion.angleTo(q0[i])));
    ch.yaw=ch.yawTo=-Math.PI+.001;updateChar(ch,.03);
    if(!pelo.length||giro()>.06)return false;
    ch.yawTo=-1.4;ch.speed=2.6;let mas=0;
    for(let i=0;i<14;i++){updateChar(ch,.02);mas=Math.max(mas,giro());}
    return mas>.03&&mas<1.3;
  });
  await p.emulateMedia({reducedMotion:'reduce'});
  await check('Con movimiento reducido se omite el balanceo del pelo',async()=>{
    const {makeChar,PAN_LOOK,updateChar}=await import('./src/chars.js');
    const ch=makeChar(PAN_LOOK);
    ch.speed=3;ch.yawTo=2;
    for(let i=0;i<10;i++)updateChar(ch,.02);
    // Sin inercia: cada mechón está donde lo pone la pose.
    return ch.muelles.length>0&&ch.muelles.every(m=>m.v.lengthSq()<.5);
  });
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.evaluate(()=>{game.tp(-1.71,9.52,.5);game.step(.04);game.key('e');game.step(1)});
  await p.click('#turn-look');await step(.8);
  await check('El giro del probador permite ver el perfil',()=>Math.abs(Math.sin(game.pan.yaw))>.95);
  await p.mouse.move(176,264);await p.mouse.down();await p.mouse.move(301,264,{steps:5});await p.mouse.up();
  await step(.8);
  await check('Arrastrar muestra la espalda y mantiene el probador abierto',()=>game.ui.modalOpen&&Math.cos(game.pan.yaw)<-.96);
  await p.click('[data-sl="head"]');
  await p.click('.rp[data-id="nada"]');
  await check('Pan puede quitarse la diadema',()=>!game.pan.L.acc);
  await p.click('.rp[data-id="diadema"]');
  await check('La diadema se recupera gratis y se conserva el giro',()=>game.pan.L.acc==='diadema'&&Math.cos(game.pan.yawTo)<-.96&&!document.querySelector('#w-buy'));
  await press('Escape');await step(1);
  await check('Cerrar el probador devuelve la orientación',()=>Math.abs(Math.sin(game.pan.yaw-.5))<.02);
  await p.evaluate(()=>{game.tp(-.7,5.5);game.step(.4)});
  await press('c');await step(.5);
  await p.click('#pose');await step(.2);
  await check('Pan guiña el ojo para la foto',()=>game.pan._ex==='wink');
  await p.click('#pose');await step(.2);
  await check('La celebración levanta ambos brazos',()=>game.pan._ex==='happy'&&(()=>{game.pan.root.updateMatrixWorld(true);const y=o=>o.matrixWorld.elements[13];return game.pan.palmas.every(a=>y(a)>y(game.pan.arms[0])+.12)})());
  await p.click('#pose');await step(.2);
  await check('La pose de sorpresa se mantiene hasta cerrar la cámara',()=>game.pan._ex==='wow');
  await press('Escape');await step(.15);
  await check('Salir de la cámara libera la pose',()=>!game.pan.posture&&game.pan.action!=='postal');
}
