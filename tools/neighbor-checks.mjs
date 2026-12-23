export async function neighborChecks({p,load,check}){
  await load('?test&rich&up&day=2');
  await check('Los 15 personajes y las ocho especies de visitantes tienen un modelo articulado con geometría compartida',async()=>{
    const {makeChar,updateChar,randomLook,MIGA_LOOK,releaseCharacter}=await import('./src/chars.js');
    const {STAFF,NEIGH,PIPA_LOOK,TRASTO_LOOK,ESPINO}=await import('./src/data.js');
    const {XI}=await import('./src/ui.js');
    const named=[MIGA_LOOK,PIPA_LOOK,TRASTO_LOOK,ESPINO.look,...Object.values({...NEIGH,...STAFF}).map(x=>x.look).filter(Boolean)];
    const visitors=new Map();
    for(let i=1;i<200;i++){
      const v=randomLook(i);visitors.set(v.sp,v);
      if(v.sp==='rana'&&v.acc&&v.acc!=='lazo')return false;
    }
    if(visitors.size!==8||new Set(named.map(x=>x.persona)).size!==15)return false;
    for(const look of [...named,...visitors.values()]){
      const ch=makeChar(look),other=makeChar(look);
      if(ch.faceMat.map!==other.faceMat.map||ch.faceMat===other.faceMat)return false;
      if(look.persona&&!XI.face[look.persona]?.talk)return false;
      const geometry=x=>{const ids=[];x.root.traverse(o=>{if(o.isMesh)ids.push(o.geometry.id)});return ids;};
      if(geometry(ch).join()!==geometry(other).join()||geometry(ch).length>14)return false;
      for(const action of ['wave','give','dance','joy','cross','expect','knead']){
        ch.act(action);ch.speed=action==='give'?2.8:0;ch.yawTo+=2;
        for(let i=0;i<13;i++)updateChar(ch,1/30);
        ch.root.updateMatrixWorld(true);
        let ok=true;ch.root.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))ok=false;});
        if(!ok)return false;
      }
      releaseCharacter(ch);releaseCharacter(other);
    }
    return true;
  });
  await check('Los pasos distinguen a las especies y las orejas amortiguan el giro al parar',async()=>{
    const {makeChar,updateChar,releaseCharacter}=await import('./src/chars.js');
    const {NEIGH}=await import('./src/data.js');
    const phases=new Set();
    for(const {look} of Object.values(NEIGH)){
      const ch=makeChar(look);ch.speed=1.6;ch.phase=0;ch.t=0;ch.blinkT=6;
      for(let i=0;i<25;i++)updateChar(ch,.02);
      phases.add(ch.phase.toFixed(2));
      if(look.sp==='liebre'){
        const ear=ch.head.userData.ear1;
        if(Math.abs(ear.rotation.x-ear.userData.rest.x)<.045)return false;
        ch.speed=0;ch.yaw=3.1414;ch.yawTo=-3.1414;
        for(let i=0;i<40;i++)updateChar(ch,.02);
        if(Math.abs(ear.rotation.y)>.01||ch.manner.walk>.01)return false;
      }
      releaseCharacter(ch);
    }
    return phases.size===7;
  });
  await check('El saludo de Pipa se activa una vez al acercarse y cede ante el trabajo',async()=>{
    const {makeChar,updateChar}=await import('./src/chars.js');
    const {PIPA_LOOK}=await import('./src/data.js');
    const ch=makeChar(PIPA_LOOK);ch.lookAt=game.pan;
    for(let i=0;i<22;i++)updateChar(ch,.02);
    if(ch.arms[1].rotation.z<1.3)return false;
    ch.act('give');updateChar(ch,.02);
    if(ch.manner.hello||ch.action!=='give')return false;
    for(let i=0;i<70;i++)updateChar(ch,.02);
    return !ch.manner.hello;
  });
  await p.emulateMedia({reducedMotion:'reduce'});
  await check('En modo tranquilo se omite la inercia de orejas y cola',async()=>{
    const {makeChar,updateChar}=await import('./src/chars.js');
    const {NEIGH}=await import('./src/data.js');
    const ch=makeChar(NEIGH.zarza.look);ch.speed=3;ch.yawTo=2;
    const ear=ch.head.userData.ear1;
    const saved=ch.tail.quaternion.clone();
    for(let i=0;i<20;i++)updateChar(ch,.02);
    return ear.rotation.equals(ear.userData.rest)&&ch.tail.quaternion.equals(saved);
  });
  await p.emulateMedia({reducedMotion:'no-preference'});
  await check('Al cruzarse en la plaza, saluda sin dejar de andar ni repetir el gesto',()=>{
    game.R.spawns=[];game.tp(-3.5,4.7);game.spawn('pua');
    const customer=game.R.cust.at(-1),ch=customer.ch;
    ch.x=-2.2;ch.z=4.2;ch.yaw=ch.yawTo=-1.57;
    game.step(.16);
    const first=customer.passed&&ch.lookAt===game.pan&&ch.manner.crossing>0&&ch.x<-2.4&&ch.speed>0;
    game.step(2.4);
    return first&&customer.passed&&!ch.manner.crossing;
  });
  await load('?test&rich&up&day=2');
  await check('Los zapatos cruzan el umbral, la bolsa se mantiene vertical y se suelta al terminar',async()=>{
    const {walkingHeight}=await import('./src/world.js');
    const {THREE}=await import('./src/gfx.js');
    game.R.spawns=[];game.R.migaT=200;
    game.spawn('brinco');const c=game.R.cust.at(-1),ch=c.ch;
    game.S.met.brinco=true;c.wish=null;game.S.up.terraza=0;game.stock(c.want,3,3);
    game.step(17);
    if(c.st!=='wait'||ch.root.position.y!==walkingHeight(ch.x,ch.z)||ch.root.position.y<.09)return false;
    game.serve(c,true);game.step(.09);
    if(ch.root.scale.y!==ch.scale)return false;
    game.step(.77);
    if(!ch.bag||c.loaf!==ch.bag)return false;
    let upright=true;
    for(let i=0;i<34;i++){
      game.step(.05);
      const q=ch.bag.getWorldQuaternion(new THREE.Quaternion());
      if(new THREE.Vector3(0,1,0).applyQuaternion(q).y<.85)upright=false;
    }
    game.step(41);
    return upright&&!ch.bag;
  });
}
