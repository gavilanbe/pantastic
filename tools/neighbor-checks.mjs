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
        ch.cinta=true;ch.act(action);ch.speed=action==='give'?2.8:0;ch.yawTo+=2;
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
      const ch=makeChar(look);ch.phase=0;ch.t=0;ch.blinkT=6;ch.sinManias=true;ch.act('escucha');ch.action=null;
      for(let i=0;i<60;i++)updateChar(ch,.02);
      const orejas=ch.muelles.filter(m=>m.oreja),quietas=orejas.map(m=>m.b.quaternion.clone());
      const giro=()=>Math.max(...orejas.map((m,i)=>m.b.quaternion.angleTo(quietas[i])));
      ch.phase=0;ch.cinta=true;ch.speed=1.6;ch.yawTo=2.6;let mas=0;
      for(let i=0;i<25;i++){updateChar(ch,.02);if(orejas.length)mas=Math.max(mas,giro());}
      phases.add(ch.phase.toFixed(2)+(ch.H.cola1?'c':'')+orejas.length);
      if(look.sp==='liebre'){
        if(!orejas.length||mas<.05)return 'orejas quietas '+mas;
        // Parar y cruzar de π a −π no puede dar un latigazo: se compara con una gemela que no cruza.
        const par=[makeChar(look),makeChar(look)];
        for(const c of par){c.semilla=1;c.phase=c.t=0;c.blinkT=9;c.maniaT=99;c.sinManias=true;c.yaw=c.yawTo=3.1414;for(let i=0;i<150;i++)updateChar(c,.02);}
        par[1].yawTo=-3.1414;
        const [ma,mb]=par.map(c=>c.muelles.filter(m=>m.oreja));
        for(let i=0;i<12;i++){par.forEach(c=>updateChar(c,.02));if(Math.max(...ma.map((m,i)=>m.b.quaternion.angleTo(mb[i].b.quaternion)))>.04)return 'latigazo';}
        par.forEach(releaseCharacter);
        ch.speed=0;for(let i=0;i<60;i++)updateChar(ch,.02);
        if(ch.mv>.01)return 'no para';
      }
      releaseCharacter(ch);
    }
    return phases.size===7||'pasos iguales: '+[...phases];
  });
  await check('El saludo de Pipa se activa una vez al acercarse y cede ante el trabajo',async()=>{
    const {makeChar,updateChar}=await import('./src/chars.js');
    const {THREE}=await import('./src/gfx.js');
    const {PIPA_LOOK}=await import('./src/data.js');
    const ch=makeChar(PIPA_LOOK),y=()=>ch.palmas[1].getWorldPosition(new THREE.Vector3()).y;
    for(let i=0;i<10;i++)updateChar(ch,.02);
    ch.root.updateMatrixWorld(true);const abajo=y();
    ch.lookAt=game.pan;
    for(let i=0;i<22;i++)updateChar(ch,.02);
    ch.root.updateMatrixWorld(true);
    if(!(ch.hola>0)||y()<abajo+.2)return false;
    ch.act('give');updateChar(ch,.02);
    if(ch.hola>0||ch.action!=='give')return false;
    for(let i=0;i<120;i++)updateChar(ch,.02);
    return !(ch.hola>0);
  });
  await p.emulateMedia({reducedMotion:'reduce'});
  await check('En modo tranquilo se omite la inercia de orejas y cola',async()=>{
    const {makeChar,updateChar}=await import('./src/chars.js');
    const {NEIGH}=await import('./src/data.js');
    const ch=makeChar(NEIGH.zarza.look);
    updateChar(ch,.02);
    const saved=ch.muelles.map(m=>m.b.quaternion.clone());
    ch.cinta=true;ch.speed=3;ch.yawTo=2;
    for(let i=0;i<20;i++)updateChar(ch,.02);
    return saved.length>2&&ch.muelles.every((m,i)=>m.v.lengthSq()<1e-9||m.b.quaternion.angleTo(saved[i])<.35)&&ch.muelles.filter(m=>m.oreja).every((m)=>m.v.lengthSq()<1);
  });
  await p.emulateMedia({reducedMotion:'no-preference'});
  await check('Al cruzarse en la plaza, saluda sin dejar de andar ni repetir el gesto',()=>{
    game.R.spawns=[];game.tp(-3.5,4.7);game.spawn('pua');
    const customer=game.R.cust.at(-1),ch=customer.ch;
    ch.x=-2.2;ch.z=4.2;ch.yaw=ch.yawTo=-1.57;
    game.step(.16);
    const first=customer.passed&&ch.lookAt===game.pan&&ch.cruce>0&&ch.x<-2.4&&ch.speed>0;
    game.step(2.4);
    return first&&customer.passed&&!(ch.cruce>0);
  });
  await load('?test&rich&up&day=2');
  await check('Los zapatos cruzan el umbral, la bolsa se mantiene vertical y se suelta al terminar',async()=>{
    const {walkingHeight}=await import('./src/world.js');
    const {THREE}=await import('./src/gfx.js');
    game.R.spawns=[];game.R.migaT=200;
    game.spawn('brinco');const c=game.R.cust.at(-1),ch=c.ch;
    game.S.met.brinco=true;c.wish=null;game.S.up.terraza=0;game.stock(c.want,3,3);
    for(let i=0;i<40&&c.st!=='wait';i++)game.step(1);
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
