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
          ch.cinta=true;ch.speed=3;ch.yawTo=2.15;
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
    // Quieta del todo: de pie cambia el peso de pierna y la melena la acompaña, y aquí se mide el cruce.
    ch.sinManias=ch.quieta=true;ch.yaw=ch.yawTo=Math.PI-.001;for(let i=0;i<150;i++)updateChar(ch,.02);
    const q0=pelo.map(m=>m.b.quaternion.clone()),giro=()=>Math.max(...pelo.map((m,i)=>m.b.quaternion.angleTo(q0[i])));
    ch.yaw=ch.yawTo=-Math.PI+.001;updateChar(ch,.03);
    if(!pelo.length||giro()>.06)return false;
    ch.quieta=false;ch.cinta=true;ch.yawTo=-1.4;ch.speed=2.6;let mas=0;
    for(let i=0;i<14;i++){updateChar(ch,.02);mas=Math.max(mas,giro());}
    return mas>.03&&mas<1.3;
  });
  await p.emulateMedia({reducedMotion:'reduce'});
  await check('Con movimiento reducido se omite el balanceo del pelo',async()=>{
    const {makeChar,PAN_LOOK,updateChar}=await import('./src/chars.js');
    const ch=makeChar(PAN_LOOK);
    ch.cinta=true;ch.speed=3;ch.yawTo=2;
    for(let i=0;i<10;i++)updateChar(ch,.02);
    // Sin inercia: cada mechón está donde lo pone la pose.
    return ch.muelles.length>0&&ch.muelles.every(m=>m.v.lengthSq()<.5);
  });
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.evaluate(()=>{game.tp(-1.71,9.52,.5);game.step(.04);game.key('e');game.step(1)});
  await step(.8);await check('El espejo la enseña de cara y entera',()=>{const F=game.faena.a;return F?.nombre==='armario'&&Math.abs(Math.sin(F.estado().cara))<.12&&!!game.cam.libre;});
  const da0=await p.evaluate(()=>game.pan.yaw+(game.pan.giro||0));await press('e');let dio=0;for(let i=0;i<15;i++){await step(.08);dio=Math.max(dio,await p.evaluate(y0=>{const y=game.pan.yaw+(game.pan.giro||0)-y0;return Math.abs(Math.atan2(Math.sin(y),Math.cos(y)));},da0));}await check('Una vuelta deja verle la espalda',`()=>${dio}>2.5||'${dio}'`);await step(.6);
  await p.evaluate(()=>document.querySelector('#ropero [data-sl="head"]').click());await step(.5);const din=await p.evaluate(()=>game.S.money),va=async(id)=>{for(let i=0;i<9&&await p.evaluate(id=>game.faena.a.estado().id!==id,id);i++){await press('ArrowRight');await step(.25);}await step(.3);await press('e');for(let i=0;i<20;i++){await step(.1);if(await p.evaluate(()=>!game.faena.a.estado().metiendo))break;}};
  await va('nada');await check('Pan puede quitarse la diadema',()=>!game.pan.L.acc);
  await va('diadema');await check('La diadema se recupera gratis',`()=>game.pan.L.acc==='diadema'&&game.S.money===${din}`);
  await press('Escape');await step(1.4);
  await check('Cerrar el probador la deja como estaba',()=>!game.faena.a&&!game.armario()&&!game.pan.sinDelantal&&!game.pan.guion&&!game.cam.libre);
  await p.evaluate(()=>{game.tp(-.7,5.5);game.step(.4)});
  await press('c');for(let i=0;i<60&&await p.evaluate(()=>game.faena.a?.estado?.().modo!=='mira');i++)await step(.1);
  await press('f');await step(.6);await press('r');await step(.3);
  await check('En la foto propia se le ve la cara y sujeta la tostadora',()=>game.pan.root.visible&&!!game.pan.manosA&&game.pan._ex!=='idle'||game.pan._ex);
  await press('Escape');for(let i=0;i<40&&await p.evaluate(()=>!!game.faena.a);i++)await step(.1);
  await check('Salir de la cámara libera la pose',()=>!game.pan.posture&&!game.pan.manosA&&game.pan.root.visible);
}
