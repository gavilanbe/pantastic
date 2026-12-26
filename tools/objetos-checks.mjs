import assert from 'node:assert/strict';

// Los pasos de un sitio a otro y las cosas que hay por el camino: cómo empieza y
// cómo acaba el día, la puerta del obrador, lo que llega al buzón y la calle.

/** Deja el pueblo quieto y a su hora, para que nada se cruce en lo que se mide. */
const calma=(p,h=10,x='')=>p.evaluate(([h,x])=>{
  const g=game,R=g.R;Object.assign(g.S,{tut:9,olu:1,ordTip:1,volaron:1,pmTip:1,ffTip:1,steamTip:true});R.spawns=[];R.repT=[];R.routine=[];R.forage=[];for(const s of R.stroll)g.scene.remove(s.ch.root);R.stroll=[];R.avisos.length=0;R.senala=null;R.weather='sol';R.migaT=1e9;
  g.time(h);new Function('g',x)(g);g.step(.4);
},[h,x]);
/** Triángulos de mundo en un fotograma: ni la interfaz, que va a su ritmo, ni las sombras. */
const PESO=`async()=>{const {renderer:r}=await import('./src/gfx.js'),f=r.renderBufferDirect;let n=0;r.renderBufferDirect=function(c,s,...q){const a=r.info.render.triangles;f.call(this,c,s,...q);if(s===game.scene)n+=r.info.render.triangles-a;};r.info.autoReset=false;game.fotograma();r.info.autoReset=true;r.renderBufferDirect=f;return n;}`;
const hasta=(p,step)=>async(f,seg=14,a)=>{for(let i=0;i<seg*5;i++){if(await p.evaluate(f,a))return true;await step(.2);}return false;};

// ---------- el amanecer ----------
/** La harina de la tabla: cuánto surco oscuro hay en la mitad del dibujo y en la del título. */
const SURCOS=`()=>{const o=game.scene.children.find(o=>o.isMesh&&o.renderOrder===2&&o.material.map?.image?.width===720);if(!o)return null;const c=o.material.map.image,d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let a=0,b=0;
  for(let y=0;y<c.height;y+=4)for(let x=0;x<c.width;x+=4){const i=(y*c.width+x)*4;if(d[i+3]>200&&d[i]<40)y<c.height*.46?a++:b++;}return [a,b];}`;
export async function amanecerChecks({p,load,press,step,check}){
  const llega=hasta(p,step),surcos=()=>p.evaluate(`(${SURCOS})()`);
  const nuevo=async(q,x='')=>{await load(q);await p.evaluate(x=>{Object.assign(game.S,{tut:9,olu:1,ordTip:1,volaron:1});new Function('g','S',x)(game,game.S);game.vida.next();},x);};
  await load('?test');
  await check('Los títulos y los dibujos de todo un mes caben en la tabla',async()=>{
    const {escribeDedo,dibuja}=await import('./src/dedo.js'),{episode}=await import('./src/airmail.js'),mal=[];
    for(let i=1;i<=56;i++){
      const t=episode(i),pts=[...dibuja(t.index??i,360,175,302,2.6).flat(),...escribeDedo(t.title,360,455,576,244,.55).flat()];
      if(!pts.length||pts.some(([x,y])=>!(x>14&&x<706&&y>8&&y<652)))mal.push(i+' '+t.title);
    }
    return mal.length?mal.join(' · '):true;
  });
  await nuevo('?test&rich&up&day=6&tomas');await step(.30);
  assert.deepEqual(await surcos(),[0,0],'Empieza con la harina lisa');
  // El dedo va siempre por dentro de la tabla, y nunca a saltos.
  const dedo=await p.evaluate(()=>{
    const l=[];for(let i=0;i<150&&game.rodando?.escrito<2;i++){game.step(1/60,1/60,false);l.push(game.pan.manosA[0].toArray());}
    let salto=0;for(let i=1;i<l.length;i++)salto=Math.max(salto,Math.hypot(...l[i].map((v,k)=>v-l[i-1][k])));
    return {n:l.length,salto,x:[Math.min(...l.map(q=>q[0])),Math.max(...l.map(q=>q[0]))],z:[Math.min(...l.map(q=>q[2])),Math.max(...l.map(q=>q[2]))]};
  });
  assert.ok(dedo.n>60&&dedo.x[0]>-.30&&dedo.x[1]<.66&&dedo.z[0]>-5.42&&dedo.z[1]<-4.52,'El dedo no se sale de la tabla '+JSON.stringify(dedo));
  assert.ok(dedo.x[1]-dedo.x[0]>.35&&dedo.salto<.30,'Y se pasea por ella sin saltar '+JSON.stringify(dedo));
  const [arriba,abajo]=await surcos();assert.ok(arriba>60&&abajo>120,'Queda surcado el dibujo y el título: '+arriba+' '+abajo);
  await check('Quien no ve oye el día y su título',()=>{const t=document.querySelector('.so-lee')?.textContent;return t===`Día 7. ${game.rodando.titulo}`||t;});
  await p.waitForTimeout(90);await step(1.1);
  await check('Levanta la vista: cara y tabla caben en la pantalla',async()=>{
    const {toScreen}=await import('./src/gfx.js'),a=toScreen(game.pan.x,1.62,game.pan.z),b=toScreen(.188,1.06,-4.97);
    return a.x>innerWidth*.2&&a.x<innerWidth*.8&&a.y>0&&a.y<innerHeight*.8&&b.y>a.y&&b.y<innerHeight||JSON.stringify([a,b]);
  });
  assert.ok(await llega(()=>!game.rodando&&game.mode==='play',4),'Sopla y se abre el obrador');
  // Entra andando: ni un salto entre un fotograma y el siguiente.
  await check('Entra en el obrador a su paso',()=>{
    const P=game.pan;let a=[P.x,P.z],m=0,d=0;for(let i=0;i<100;i++){game.step(1/60,1/60,false);const q=Math.hypot(P.x-a[0],P.z-a[1]);m=Math.max(m,q);d+=q;a=[P.x,P.z];}
    return d>.8&&m<.07&&!P.goto||JSON.stringify({d,m});
  });
  await check('No queda harina, ni rótulo, ni cámara prestada',()=>!game.scene.children.some(o=>o.isMesh&&o.material.map?.image?.width===720)&&!document.querySelector('.so-lee')&&!game.cam.libre&&!game.pan.manosA&&game.W.trasera.visible&&game.W.rodillo.visible);
  // En vertical, y saltándolo con el dedo.
  await p.setViewportSize({width:390,height:844});await nuevo('?test&rich&up&day=9&tomas');assert.ok(await llega(()=>game.rodando?.escrito===2,5),'También se escribe en vertical');await step(.3);
  await check('En vertical también se ven la cara y lo escrito',async()=>{
    const {toScreen}=await import('./src/gfx.js'),a=toScreen(game.pan.x,1.62,game.pan.z),b=toScreen(-.2,1.06,-4.97),c=toScreen(.58,1.06,-4.97);
    return game.rodando?.escrito===2&&a.y>0&&a.y<innerHeight*.75&&Math.min(b.x,c.x)>-60&&Math.max(b.x,c.x)<innerWidth+60||JSON.stringify([game.rodando?.escrito,a,b,c]);
  });
  await p.mouse.click(200,400);assert.ok(await llega(()=>!game.rodando&&game.mode==='play'&&!game.cam.libre,3),'Un toque lo pasa');
  // Sin tanto movimiento: el día se dice, no se escribe.
  await p.setViewportSize({width:1280,height:720});await p.emulateMedia({reducedMotion:'reduce'});await nuevo('?test&rich&up&day=6&tomas');await step(.3);
  await check('Con el movimiento reducido no hay escena y Madre lo cuenta igual',()=>!game.rodando&&game.mode==='play'&&!game.cam.libre&&(game.R.avisos.length>0||game.RIN.hablando())||JSON.stringify([game.rodando?.nombre,game.mode,game.R.avisos.length]));
  await p.emulateMedia({reducedMotion:null});
}

// ---------- el umbral ----------
export async function umbralChecks({p,load,press,step,check}){
  const llega=hasta(p,step);
  /** Anda con las teclas de verdad y apunta la cámara, el tejado y dónde cae Pan en pantalla. */
  const cruza=async(k,n=110)=>{
    await p.keyboard.down(k);
    const r=await p.evaluate(async n=>{
      const {camera,toScreen}=await import('./src/gfx.js'),W=game.W,r={cam:0,pan:0,cambia:0,fuera:0,oculto:0,x:[1e9,-1e9],y:[1e9,-1e9]};let c0=null,s0=null,ab=W.corteza.abierta;
      for(let i=0;i<n;i++){
        game.step(1/60,1/60,false);const c=camera.position.clone(),s=toScreen(game.pan.x,.8,game.pan.z);
        if(c0){r.cam=Math.max(r.cam,c.distanceTo(c0));r.pan=Math.max(r.pan,Math.hypot(s.x-s0.x,s.y-s0.y));}c0=c;s0=s;
        if(W.corteza.abierta!==ab){r.cambia++;ab=W.corteza.abierta;}
        r.x=[Math.min(r.x[0],s.x),Math.max(r.x[1],s.x)];r.y=[Math.min(r.y[0],s.y),Math.max(r.y[1],s.y)];
      }
      return {...r,z:game.pan.z,a:W.corteza.a,b:W.corteza.b,abierta:W.corteza.abierta,cara:W.corteza.cara.visible,w:innerWidth,h:innerHeight};
    },n);await p.keyboard.up(k);return r;
  };
  const seguido=(r,q)=>{assert.ok(r.cambia===1,q+': el tejado cambia una sola vez, no '+r.cambia);assert.ok(r.cam<.6&&r.pan<18,q+': la cámara acompaña sin saltos '+JSON.stringify(r));assert.ok(r.x[0]>r.w*.2&&r.x[1]<r.w*.8&&r.y[0]>r.h*.2&&r.y[1]<r.h*.8,q+': Pan no se pierde de vista '+JSON.stringify(r));};
  await load('?test&rich&up&day=8');
  for(const [w,h] of [[1280,720],[390,844]]){
    await p.setViewportSize({width:w,height:h});await calma(p,10);await p.evaluate(()=>{game.tp(0,-.6,0);game.step(1);});
    const sale=await cruza('ArrowDown');seguido(sale,'Al salir');assert.ok(sale.z>4&&!sale.abierta&&sale.a<.02&&Math.abs(sale.b-1)<.06&&sale.cara,'Fuera, la hogaza está puesta '+JSON.stringify(sale));
    const entra=await cruza('ArrowUp',120);seguido(entra,'Al entrar');assert.ok(entra.z<0&&entra.abierta&&entra.a>.94&&entra.b<.03&&!entra.cara,'Dentro, está levantada '+JSON.stringify(entra));
  }
  await p.setViewportSize({width:1280,height:720});
  await check('Rondar la puerta no hace parpadear el tejado',()=>{
    // Un paso adelante y otro atrás a cada lado del umbral: como mucho cambia una vez.
    const c=game.W.corteza,l=[];for(const [de,z] of [[4,1.45],[-1,1.8]]){let n=0,ab;game.tp(0,de,0);game.step(.6);ab=c.abierta;for(let i=0;i<300;i++){game.pan.z=z+.18*Math.sin(i*.13);game.step(1/60,1/60,false);if(c.abierta!==ab){ab=c.abierta;n++;}}l.push(n);}
    return l.every(n=>n===1)||'cambia '+l;
  });
  await check('Aparecer dentro o fuera lo deja puesto, sin animación',()=>{
    const c=game.W.corteza;game.tp(0,6,0);game.step(1/60,1/60,false);const f=c.a===0&&c.b===1;game.tp(0,-2,0);game.step(1/60,1/60,false);return f&&c.a===1&&c.b===0||JSON.stringify([c.a,c.b]);
  });
  // Con el tejado puesto no se paga lo que no se ve; al levantarlo está todo.
  const dibuja=()=>p.evaluate(`(${PESO})()`);
  await p.evaluate(()=>{game.tp(0,-2,0);game.step(.5);});const dentro=await dibuja();
  await p.evaluate(()=>{game.tp(0,6,0);game.step(.8);game.tp(0,-2,0);game.step(.5);});const otra=await dibuja();
  assert.ok(Math.abs(dentro-otra)<dentro*.03,'Al volver a entrar se ve lo mismo que antes: '+dentro+' y '+otra);
  await check('Se cruza también con la bandeja, y no se cae nada',()=>{game.carry('barra');game.tp(0,.4,0);game.pan.goto={x:0,z:3.4};for(let i=0;i<150;i++)game.step(1/60,1/60,false);return game.R.carry?.id==='barra'&&game.pan.z>3.2&&Math.abs(game.pan.yaw)<.1&&!game.W.corteza.abierta||JSON.stringify([game.R.carry?.id,game.pan.z,game.pan.yaw]);});
  await check('Las jambas paran: se sale por el arco',async()=>{const {collide}=await import('./src/world.js');const q=collide(2.2,1.0);return Math.hypot(q[0]-2.2,q[1]-1.0)>.1||JSON.stringify(q);});
  // Tocando el suelo de fuera se sale; tocando el de dentro, se entra.
  await p.evaluate(()=>{game.R.carry=null;game.carry('barra');game.R.carry=null;game.tp(0,-.4,0);game.step(.8);});
  const toca=async(x,z)=>{const q=await p.evaluate(async([x,z])=>{const {toScreen}=await import('./src/gfx.js');return toScreen(x,0,z);},[x,z]);await p.mouse.click(q.x,q.y);};
  // Desde el fondo puede no verse la calle entera: se toca lo más lejos que se vea, y otra vez desde allí.
  let fuera=false;for(let i=0;i<3&&!fuera;i++){
    const z=await p.evaluate(async()=>{const {toScreen}=await import('./src/gfx.js');let z=2.5;while(z>.4&&toScreen(.7,0,z).y>innerHeight-24)z-=.1;return z;});
    await toca(.7,z);fuera=await llega(()=>game.pan.z>2.1&&!game.W.corteza.abierta,2.5);
  }
  assert.ok(fuera,'Tocando fuera, sale');await step(1.2);
  // ---- la primera vez que se abre la puerta ----
  await load('?test&day=1&tomas');await p.evaluate(()=>{game.S.umbral=0;game.R.avisos.length=0;game.time(8.2);game.step(.6);});
  await p.keyboard.down('ArrowDown');const visto=await llega(()=>game.rodando?.nombre==='umbral',4);await p.keyboard.up('ArrowDown');
  // Pan empieza junto a la mesa: si algo la para antes de llegar a la puerta, se la deja en el arco.
  if(!visto){await p.evaluate(()=>{game.tp(0,.9,0);game.step(.2);});await p.keyboard.down('ArrowDown');assert.ok(await llega(()=>game.rodando?.nombre==='umbral',4),'El primer día, salir enseña el pueblo');await p.keyboard.up('ArrowDown');}
  await step(1.1);await check('Sale con Madre en brazos',()=>!!game.pan.manosA&&game.pan.z>1.1&&!!game.cam.libre);
  await step(5);
  await check('Al abrirse el plano no quedan bombillas colgando de un puesto que no está',()=>{
    const B=game.W.bombillas,m=new game.pan.root.matrix.constructor(),l=B.sitios.map((b,i)=>{B.m.getMatrixAt(i,m);return [b,m.elements[5]];}).filter(([b])=>b.de===undefined?0:b.z>11);
    return !game.W.percha.visible&&l.length===2&&l.every(([b,s])=>s===0&&b.k===0)||JSON.stringify([game.W.percha.visible,l.map(q=>q[1])]);
  });
  assert.ok(await llega(()=>!game.rodando,14),'Acaba sola');await step(.4);
  await check('Y deja a Pan en la calle, suelta y con La Percha en su sitio',()=>game.S.umbral===1&&game.mode==='play'&&!game.cam.libre&&!game.pan.manosA&&game.pan.z>1.35&&game.W.percha.visible);
  await p.evaluate(()=>{game.tp(0,.6,0);game.step(.3);game.pan.goto={x:0,z:3.2};game.step(1.6);});
  await check('Solo pasa una vez',()=>!game.rodando&&game.pan.z>3);
  await load('?test&day=1&tomas');await p.evaluate(()=>{game.S.umbral=0;game.R.avisos.length=0;game.time(8.2);game.tp(0,1.4,0);game.step(1.2);});
  await press('Escape');assert.ok(await llega(()=>!game.rodando&&game.mode==='play',5),'Escape la pasa');
  await check('Saltársela deja lo mismo',()=>!game.cam.libre&&!game.pan.manosA&&game.W.percha.visible&&game.pan.z>1.35);
}

// ---------- las cartas ----------
/** Vigila lo que se escribe a mano mientras hay una carta delante: palabras, tamaño y si se sale del papel. */
const ESPIA=()=>{const P=CanvasRenderingContext2D.prototype,f=P.fillText;window.tinta=[];P.fillText=function(t,x,y,...r){if(/Patrick Hand/.test(this.font)){const m=this.getTransform(),X=m.a*x+m.c*y+m.e,Y=m.b*x+m.d*y+m.f,e=Math.hypot(m.a,m.b);window.tinta.push({t,s:parseFloat(this.font.match(/([\d.]+)px/)[1]),x0:X/this.canvas.width,x1:(X+this.measureText(t).width*e)/this.canvas.width,y:Y/this.canvas.height});}return f.call(this,t,x,y,...r);};};
export async function cartasChecks({p,load,press,step,check}){
  const llega=hasta(p,step);await p.addInitScript(ESPIA);
  const carta=(from,gift,txt='Ayer me quedé sin la última barra. Hoy madrugo. Guárdame una, que te traigo cuento.')=>p.evaluate(([from,gift,txt])=>{game.R.mail={from,gift,text:txt};window.tinta=[];},[from,gift,txt]);
  /** Todo lo que hay que leer está escrito, dentro del papel y a un tamaño que se lee. */
  const escrita=async(que,min)=>{
    const r=await p.evaluate(()=>{const quiere=[...document.querySelectorAll('.lettersheet .letter p')].flatMap(q=>q.textContent.trim().split(/\s+/)),l=window.tinta.slice(-Math.max(1,window.tinta.length)),hay=new Set(l.map(q=>q.t));
      return {faltan:quiere.filter(t=>!hay.has(t)),fuera:l.filter(q=>quiere.includes(q.t)&&(q.x0<.02||q.x1>.985||q.y<.02||q.y>.99)).map(q=>q.t),letra:Math.min(...l.filter(q=>quiere.includes(q.t)).map(q=>q.s)),n:quiere.length};});
    assert.ok(r.n>3&&!r.faltan.length&&!r.fuera.length&&r.letra>=min,que+': '+JSON.stringify({...r,faltan:r.faltan.slice(0,6),fuera:r.fuera.slice(0,6)}));
  };
  await load('?test&rich&up&day=8');await calma(p,10,'g.R.mail=null');
  await check('Sin carta, el buzón está cerrado y no pide nada',()=>{const B=game.W.buzon;game.tp(7.9,2.4,-1.2);game.step(1.6);return B.a>1.4&&!B.carta.visible&&game.vida.accion()?.station!=='buzon'||JSON.stringify([B.a,B.carta.visible,game.vida.accion()?.text]);});
  await carta('lana',{coins:9});await p.evaluate(()=>{game.tp(4.6,3.2,1.2);game.step(2);});
  await check('Con carta levanta la bandera y asoma el sobre',()=>{const B=game.W.buzon;return B.hay===1&&Math.abs(B.a)<.3&&B.carta.visible||JSON.stringify([B.hay,B.a,B.sale]);});
  await p.evaluate(()=>{window.antes=game.S.money;game.tp(7.9,2.4,-1.2);game.step(.4);});await press('e');await step(.6);
  await check('Se abre en su papel y se puede leer sin verla',()=>{const l=document.querySelector('.lettersheet .letter');return !!document.querySelector('.pliego.p-lana')&&l?.tabIndex===0&&l.getAttribute('aria-label')==='Una carta en el buzón'&&/9 monedas/.test(l.textContent)||document.querySelector('.pliego')?.className;});
  await escrita('La de Lana',12);
  await check('El regalo no se cobra hasta guardarla',()=>game.S.money===window.antes&&!game.R.mail);
  await press('e');await step(.5);
  await check('Guardarla da las monedas una vez y baja la bandera',()=>{game.step(1.4);const B=game.W.buzon;return game.S.money===window.antes+9&&!game.ui.modalOpen&&B.hay===0&&B.a>1.2||JSON.stringify([game.S.money-window.antes,B.hay,B.a]);});
  await press('e');await step(.4);await check('No se puede cobrar otra vez',()=>game.S.money===window.antes+9);
  // Cada vecino escribe en lo suyo, y en vertical también cabe.
  for(const [w,h] of [[1280,720],[390,844]]){
    await p.setViewportSize({width:w,height:h});
    for(const nb of ['tejo','brinco','charca','pua','zarza','ulular']){
      await p.evaluate(()=>{window.harina=game.S.ing.harina||0;});await carta(nb,{ing:'harina',n:3});await p.evaluate(()=>game.openMail());await step(.5);
      await check(`${nb}: su papel, su cara y su regalo (${w})`,()=>{const q=document.querySelector('.pliego'),r=q.getBoundingClientRect();return !!q.dataset.sello&&q.dataset.papel!=='estraza'&&r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1||JSON.stringify([q.dataset.papel,r.toJSON()]);});
      await escrita(nb+' a '+w,11);await press(nb==='pua'?'Escape':'Enter');await step(.2);
      await check(`${nb}: la harina llega a la despensa (${w})`,()=>game.S.ing.harina===window.harina+3&&!game.ui.modalOpen);
    }
  }
  // Las de Hogaza no traen nada dentro, y se guardan para siempre.
  await p.evaluate(()=>{game.S.propias=0;game.R.mail={propia:0};window.antes=game.S.money;window.tinta=[];game.openMail();});await step(.5);
  await check('La que no es para ella viene en el cuaderno',()=>document.querySelector('.pliego')?.dataset.papel==='cuaderno'&&game.S.propias===1);await escrita('La propia, en vertical',11);
  await press('e');await step(.3);await check('Y no trae dinero',()=>game.S.money===window.antes&&game.mode==='play'&&!game.ui.modalOpen);
  await p.setViewportSize({width:1280,height:720});await p.evaluate(()=>{game.openBook('recetas');});await p.click('.kept-mail');await step(.2);
  await check('En la libreta están las dos, una detrás de otra',()=>document.querySelectorAll('.lettersheet .otra').length===2&&!!document.querySelector('.pliego'));
  await escrita('La del horno',12);
  const una=await p.evaluate(()=>document.querySelector('.lettersheet .letter').textContent);await press('ArrowRight');await step(.2);
  assert.notEqual(await p.evaluate(()=>document.querySelector('.lettersheet .letter').textContent),una,'La flecha pasa a la otra carta');
  await press('ArrowLeft');await step(.2);assert.equal(await p.evaluate(()=>document.querySelector('.lettersheet .letter').textContent),una,'Y vuelve');
  await press('Escape');await step(.2);await press('Escape');await step(.2);
  // Se despliega en la mano: tres dobleces, de abajo arriba.
  await load('?test&rich&up&day=8&tomas');await calma(p,10);await carta('lana',{coins:5});await p.evaluate(()=>game.openMail());
  const abre=await p.evaluate(async()=>{
    const {escena}=await import('./src/colgadero.js'),{THREE}=await import('./src/gfx.js'),b=new THREE.Box3(),v=new THREE.Vector3(),l=[];
    for(let i=0;i<34;i++){game.step(.05,.05,i%4===0);let alto=0;b.makeEmpty();escena.traverse(o=>{if(o.isMesh&&o.visible&&o.material.map?.image?.getContext&&o.geometry.attributes.position.count>60){b.setFromObject(o,true);b.getSize(v);if(v.x>200)alto=Math.max(alto,v.y);}});l.push(Math.round(alto));}
    return l;
  });
  const alto=Math.max(...abre),plegada=abre.find(v=>v>0);assert.ok(plegada<alto*.62&&abre.at(-1)>alto*.93,'Llega doblada y se abre entera: '+abre);
  await press('e');assert.ok(await llega(()=>game.mode==='play'&&!game.ui.modalOpen,2),'Se guarda');
}

// ---------- el anochecer ----------
export async function anochecerChecks({p,load,press,step,check}){
  const llega=hasta(p,step);
  const BOCAS=[['barra','lana'],['hogaza','tejo'],['barra','lana'],['brioche','pua'],['mollete'],['barra','zarza'],['hogaza'],['barra','ulular'],['barra','charca']];
  const cierra=async(q,bocas,x='')=>{
    await load(q);
    // El molino, la casa y el río añaden sus lotes en segundo plano.
    // Contarlos antes del cierre para que no parezcan visitantes que se quedan.
    await p.waitForFunction(()=>game.W.hogar&&game.W.campo&&game.W.ribera);
    await calma(p,18.4,x);
    await p.evaluate(b=>{
      const t=game.R.today;t.bocas=b;t.sold=b.length;t.income=b.length*9;
      game.S.money+=t.income;game.R.orders=[];window.gente=game.scene.children.length;game.endDay();
    },bocas);
  };
  await cierra('?test&rich&up&day=8&tomas',BOCAS);
  // Antes Pan recoge y cuelga el delantal.
  assert.ok(await llega(()=>game.rodando?.nombre==='anochece',10),'Al cerrar se rueda la noche');
  // El día sale por la chimenea y cae en casa de quien se lo comió.
  const v=await p.evaluate(async()=>{
    const {light}=await import('./src/gfx.js'),{escena}=await import('./src/colgadero.js'),W=game.W,r={hora:[],noche:[],cifras:[],bulbos:[]},cuenta=()=>document.querySelector('[data-sleep]')?1:0;
    const cifra=()=>{let n=null;escena.traverse(o=>{const t=o.letras?.map(l=>l.ch).join('');if(/^\d+$/.test(t||'')&&Math.abs(o.alto-60)<.1)n=+t;});return n;};
    for(let i=0;i<220&&!cuenta();i++){game.step(.1,1/30,i%6===0);r.hora.push(game.rodando?.hora??-1);r.noche.push(light.night);r.bulbos.push(W.bombillas.sitios.filter(b=>b.k>.5).length);const n=cuenta()?null:cifra();if(n!=null)r.cifras.push(n);await new Promise(q=>setTimeout(q,0));}
    r.fin=cuenta();r.seg=r.hora.length*.1;return r;
  });
  assert.ok(v.fin,'La cuenta sale sola');assert.ok(v.seg>4&&v.seg<13,'Dura lo justo: '+v.seg);
  const horas=v.hora.filter(h=>h>0);assert.ok(horas[0]<18.8&&Math.max(...horas)>20.2&&horas.every((h,i)=>!i||h>=horas[i-1]-.001),'La hora solo avanza, de la tarde a la noche');
  assert.ok(v.noche[3]<.6&&v.noche.at(-1)>.9,'Oscurece mientras tanto: '+v.noche[3]+' → '+v.noche.at(-1));
  assert.ok(new Set(v.bulbos).size>3&&v.bulbos.every((n,i)=>i<4||n>=v.bulbos[i-1]-2)&&v.bulbos.at(-1)>=8,'Las farolas se encienden de una en una: '+[...new Set(v.bulbos)]);
  assert.ok(v.cifras.length>8&&v.cifras[0]<4&&v.cifras.at(-1)===BOCAS.length&&v.cifras.every((n,i)=>!i||n>=v.cifras[i-1]),'La cifra sube pan a pan hasta los del día: '+[...new Set(v.cifras)]);
  await check('El pueblo se queda como lo has dejado: con su calor y su luz',async()=>{const {calorDe}=await import('./src/lumbre.js');const m=calorDe(game.S);return m.lana>0&&game.W.faroles.halos.visible&&game.W.up.farolillos.visible;});
  await check('El neto es lo primero que se lee',()=>{const n=document.querySelector('.neto');return !!n&&/^[+-]\d+$/.test(n.textContent.trim())&&n.getBoundingClientRect().height>30||n?.textContent;});
  await press('e');assert.ok(await llega(()=>game.faena.a?.nombre==='velada',8),'Y de ahí, al banco');
  await check('No queda nadie de la escena por la plaza',()=>!game.rodando&&game.scene.children.length<window.gente+14||game.scene.children.length+' de '+window.gente);
  // Con prisa: un toque lo acelera y no se pierde ni un pan de la cuenta.
  await cierra('?test&rich&up&day=8&tomas',BOCAS);await llega(()=>game.rodando?.nombre==='anochece',10);await step(1.6);await press('e');
  assert.ok(await llega(()=>!!document.querySelector('[data-sleep]'),3),'Un toque lleva a la cuenta');
  await check('La cuenta es la misma',()=>game.S.night.today.sold===9&&/\b9\b/.test(document.querySelector('#modal').innerText)||document.querySelector('#modal').innerText.slice(0,120));
  // Un día sin ventas también acaba, y sin cifra.
  await cierra('?test&rich&day=3&tomas',[]);assert.ok(await llega(()=>!!document.querySelector('[data-sleep]'),9),'Sin vender también anochece');
  await check('Y se dice con calma',()=>/tranquilo/.test(document.querySelector('#modal').innerText)||document.querySelector('#modal .note')?.innerText);
  // Se cierra la pestaña con la cuenta delante: al volver está la cuenta, sin escena y sin cobrar otra vez.
  await cierra('?test&rich&up&day=8&tomas',BOCAS);await llega(()=>!!document.querySelector('[data-sleep]'),14);
  const guardada=await p.evaluate(()=>JSON.stringify([game.S.night,game.S.money]));await load('?test&rich&up&day=8&tomas');
  await p.evaluate(j=>{const [n,m]=JSON.parse(j),S=game.S;S.night=n;S.money=window.caja=m;S.day=n.day-1;game.vida.next();},guardada);
  await p.waitForFunction(()=>!!document.querySelector('[data-sleep]'));await step(.4);
  await check('Al volver con la cuenta a medias está tal cual',()=>!game.rodando&&game.mode==='summary'&&game.S.money===window.caja&&game.S.night.today.sold===9&&/\b9\b/.test(document.querySelector('#modal').innerText));
  // En vertical, y sin tanto movimiento.
  await p.setViewportSize({width:390,height:844});await cierra('?test&rich&up&day=8&tomas',BOCAS);await llega(()=>game.rodando?.nombre==='anochece',10);assert.ok(await llega(()=>!!document.querySelector('[data-sleep]'),14),'En vertical también llega');await step(1.2);
  await check('En vertical, el botón de dormir está en la pantalla',()=>{const r=document.querySelector('[data-sleep]').getBoundingClientRect();return r.top>0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&r.height>=40||JSON.stringify(r.toJSON());});
  await p.setViewportSize({width:1280,height:720});await p.emulateMedia({reducedMotion:'reduce'});await cierra('?test&rich&up&day=8&tomas',BOCAS);
  assert.ok(await llega(()=>!!document.querySelector('[data-sleep]'),14),'Con el movimiento reducido también acaba');await p.emulateMedia({reducedMotion:null});
}

// ---------- la calle ----------
export async function acerasChecks({p,load,press,step,check}){
  const llega=hasta(p,step);await load('?test&rich&up&day=8');await calma(p,10);
  // Pasar corriendo junto a cada cosa la mueve, y luego se queda quieta.
  const roces=await p.evaluate(()=>{
    const W=game.W,P=game.pan,l=[];game.tp(0,5,0);game.step(.3);
    for(const c of W.rozan){
      if(c.si&&!c.si()||c.tipo==='respira'||c.tipo==='bascula')continue;const dx=c.r*.45,n=26;let m=0,q=0;
      for(let i=0;i<n;i++){P.goto=null;P.x=c.x-1.6+i*3.2/n;P.z=c.z+dx;P.yaw=P.yawTo=Math.PI/2;game.step(1/60,1/60,false);m=Math.max(m,Math.abs(c.az||0),Math.abs(c.ax||0),c.p||0);}
      P.x=c.x+6;P.z=c.z;for(let i=0;i<60;i++)game.step(1/30,1/30,false);q=Math.max(Math.abs(c.vx||0),Math.abs(c.vz||0),c.p||0);l.push([c.tipo,c.x.toFixed(1)+','+c.z.toFixed(1),+m.toFixed(3),+q.toFixed(3),c.max||0]);
    }
    return l;
  });
  assert.ok(roces.length>=14,'Hay de sobra que rozar: '+roces.length);
  const sordas=roces.filter(([t,,m])=>m<(t==='tiembla'?.008:.03));assert.ok(!sordas.length,'Todo contesta al pasar: '+JSON.stringify(sordas));
  const locas=roces.filter(([t,,m,q,max])=>max&&m>max+.001||q>1.4);assert.ok(!locas.length,'Y nada se dispara: '+JSON.stringify(locas));
  await check('La valla se vence hacia fuera, suena por palos y se endereza',()=>{
    const f=game.W.roce.valla[Math.floor(game.W.roce.valla.length/2)],P=game.pan,c=Math.cos(f.g),s=Math.sin(f.g);let m=0;
    for(let i=0;i<30;i++){const u=-1.4+i*2.8/30;P.x=f.x+u*c+.35*s;P.z=f.z-u*s+.35*c;game.step(1/60,1/60,false);m=Math.max(m,Math.abs(f.a));}
    P.x=0;P.z=5;for(let i=0;i<90;i++)game.step(1/30,1/30,false);return m>.02&&m<.31&&Math.abs(f.a)<.01||JSON.stringify([m,f.a]);
  });
  await check('La Percha es la tienda entera, no la percha de otro libro',()=>{const g=game.W.percha.children[0].geometry;g.computeBoundingBox();const b=g.boundingBox;return b.max.y>2.4&&b.max.x-b.min.x>2.4||JSON.stringify(b);});
  await check('La tostadora saluda con las palancas cuando ya le has pasado por delante',()=>{
    const E=game.W.esquina,P=game.pan;game.tp(1.6,2.35,0);game.step(2.5);const p0=E.pal[0].position.y,y0=E.tosta.position.y;let antes=0,baja=0,salta=0;
    for(let i=0;i<40;i++){P.goto=null;P.x=1.9+i*.085;P.z=2.35;game.step(1/60,1/60,false);if(P.x<4)antes=Math.max(antes,p0-E.pal[0].position.y);}
    for(let i=0;i<80;i++){game.step(1/60,1/60,false);baja=Math.max(baja,p0-E.pal[0].position.y);salta=Math.max(salta,E.tosta.position.y-y0);}
    return antes<.001&&baja>.1&&salta>.07&&Math.abs(E.pal[0].position.y-p0)<.002&&Math.abs(E.tosta.position.y-y0)<.002||JSON.stringify([antes,baja,salta,E.pal[0].position.y-p0,E.tosta.position.y-y0]);
  });
  await check('La leñera enseña los leños que hay: ni uno menos, hasta veinticuatro',()=>{
    const W=game.W,mal=[];game.tp(8.2,-1.4,0);for(const n of [0,1,5,12,13,20,24,60]){game.S.wood=n;game.R.spare=0;W.woodLogs.forEach((o,i)=>{o.count=Math.max(0,Math.ceil((Math.min(12,n)-i)/3));});game.step(1.2);const v=[...W.woodLogs,...W.lenaMas].reduce((q,o)=>q+(o.visible||o.count?o.count:0),0);if(v!==Math.min(24,n))mal.push(n+'→'+v);}
    return mal.length?mal.join(' '):true;
  });
  // ---- lo que brilla en el suelo ----
  await load('?test&rich&up&day=8');await calma(p,10);
  const hatillo=async(prep='')=>{await p.evaluate(prep=>{const f=game.R.finds[0];window.f=f;window.m=game.W.findMesh[f.i];window.antes=game.S.money+Object.values(game.S.bag||{}).reduce((a,b)=>a+b,0)+Object.values(game.S.ing).reduce((a,b)=>a+b,0);new Function('g',prep)(game);for(const [dx,dz] of [[0,.8],[.8,0],[-.8,0],[0,-.8]]){game.tp(f.x+dx,f.z+dz,Math.atan2(-dx,-dz));game.step(.35);if(/brilla/.test(game.vida.accion()?.text||''))return;}},prep);};
  const tiene=()=>p.evaluate(()=>game.S.money+Object.values(game.S.bag||{}).reduce((a,b)=>a+b,0)+Object.values(game.S.ing).reduce((a,b)=>a+b,0)-window.antes);
  await hatillo();await press('e');const nada=await tiene();await step(.5);
  await check('Pan se agacha y lo sube con las dos manos',()=>window.m.visible&&window.m.position.y>.3&&game.pan.meta?.every(q=>q.w>.5)||JSON.stringify([window.m.visible,window.m.position.y,game.pan.meta?.map(q=>q.w)]));
  await step(1.6);const algo=await tiene();assert.ok(algo>0,'Lleva algo dentro: '+nada+' → '+algo);
  await check('Ya no está en el suelo, ni en la mano, ni en la lista',()=>!window.m.visible&&!game.R.finds.includes(window.f)&&!game.pan.tarea);
  await step(1);assert.equal(await tiene(),algo,'Se cobra una sola vez');
  // Irse a medias no lo pierde.
  await hatillo();await press('e');await step(.25);await p.keyboard.down('ArrowDown');await step(.5);await p.keyboard.up('ArrowDown');await step(1.4);
  assert.ok(await tiene()>0,'Echar a andar a medias no lo pierde');await check('Y no se queda flotando',()=>!window.m.visible&&!game.pan.tarea);
  // Con la bandeja en las manos salta él solo.
  await hatillo("g.carry('barra');");await press('e');await step(1.8);assert.ok(await tiene()>0,'Con las manos ocupadas también');await check('Sin soltar la bandeja',()=>game.R.carry?.id==='barra'&&!window.m.visible);
  // ---- los árboles y el naranjo del día ----
  await load('?test&rich&up&day=8');await calma(p,11);
  await check('Un tope contra el tronco vence la copa, y luego se queda quieta',async()=>{
    const {roceU}=await import('./src/gfx.js'),{geometria}=await import('./src/pueblo.js'),c=game.W.arboles[0],P=game.pan,copa=()=>Math.max(...roceU.value.map(u=>u.z<0?Math.abs(u.w):0));let m=0;
    game.tp(c.x-2.4,c.z+.2,Math.PI/2);game.step(.3);for(let i=0;i<40;i++){P.goto=null;P.x=Math.min(c.x-.5*c.s,c.x-2.4+i*.09);P.z=c.z+.2;game.step(1/60,1/60,false);m=Math.max(m,copa());}
    P.x=c.x-4;for(let i=0;i<150;i++)game.step(1/30,1/30,false);const q=copa(),{position:y,aDat:d}=geometria('naranjo').attributes;let alto=0,bajo=0;for(let i=0;i<d.count;i++){if(y.getY(i)>2.6)alto=Math.max(alto,d.getZ(i));if(y.getY(i)<.8)bajo=Math.max(bajo,d.getZ(i));}
    return m>.2&&m<1.4&&q<.01&&alto>.4&&bajo===0||JSON.stringify([m,q,alto,bajo]);
  });
  await check('Los días de viento una racha cruza el pueblo y dobla lo que cuelga; en calma no queda ninguna',async()=>{
    const {rachaU}=await import('./src/gfx.js'),{racha}=await import('./src/roce.js'),W=game.W,F=W.farolillos,i=F.sitios.findIndex(q=>q[0]<-9),mide=(s)=>{let mx=0,mn=9,a=0;for(let k=0;k<s*30;k++){game.step(1/30,1/30,false);const r=racha(-11.5,1.2);mx=Math.max(mx,r);mn=Math.min(mn,r);a=Math.max(a,F.a[i]);}return [mx,mn,a];};
    game.tp(-11,2.6,0);game.R.weather='viento';game.step(3);const v=mide(6),lejos=racha(-11.5,1.2)-racha(6,1.2);game.R.weather='sol';game.step(6);const c=mide(5);
    return v[0]>.9&&v[1]<.3&&v[2]>.3&&Math.abs(lejos)>.01&&rachaU.value<.01&&c[2]<.16||JSON.stringify([v,lejos,c,rachaU.value]);
  });
  const naranjo=()=>p.evaluate(async()=>{const {ripeTree}=await import('./src/grove.js'),o=game.W.pickTree;game.S.orangeDay=0;ripeTree(game.W,game.S);game.R.senala=null;window.n0=game.S.bag.naranja||0;game.tp(o.atX,o.atZ+.1,Math.PI);game.step(.6);});
  // Lo que pasa mientras dura, fotograma a fotograma, y cómo queda todo al acabar.
  const gesto=(s)=>p.evaluate(async s=>{
    const {roceU,cam}=await import('./src/gfx.js'),{volando}=await import('./src/manos.js'),o=game.W.pickTree,P=game.pan,r={cerca:9,copa:0,manos:0,susto:false,tiembla:0};
    for(let i=0;i<s*60;i++){game.step(1/60,1/60,false);const d=Math.hypot(P.x-o.x,P.z-o.z);if(d<r.cerca){r.cerca=d;r.espalda=Math.cos(P.yaw-Math.atan2(P.x-o.x,P.z-o.z));}r.copa=Math.max(r.copa,...roceU.value.map(u=>u.z<0?Math.abs(u.w):0));r.susto||=P.expr==='susto';r.tiembla=Math.max(r.tiembla,cam.shake||0);
      r.manos=Math.max(r.manos,o.frutas.filter(f=>f.m.parent===game.scene&&[0,1].some(k=>{const e=P.H['palma'+k].matrixWorld.elements;return Math.hypot(e[12]-f.m.position.x,e[13]-f.m.position.y,e[14]-f.m.position.z)<.34;})).length);}
    return {...r,lejos:Math.hypot(P.x-o.x,P.z-o.z),bolsa:(game.S.bag.naranja||0)-window.n0,suelto:[o.lazo,...o.frutas.map(f=>f.m)].filter(m=>m.parent&&(m.parent!==o.c||o.c.visible)).length,tarea:!!P.tarea,vuela:volando()};
  },s);
  await naranjo();await press('e');assert.equal(await p.evaluate(()=>(game.S.bag.naranja||0)-window.n0),2,'Las naranjas son suyas desde que empieza');
  const cul=await gesto(5);
  assert.ok(cul.cerca<.7&&cul.espalda>.95&&cul.copa>.4,'Le da al tronco de espaldas y la copa se cimbrea: '+JSON.stringify(cul));
  assert.ok(cul.manos===2&&cul.susto&&cul.lejos>1.2,'Una le cae en la cabeza y acaba con las dos en las manos: '+JSON.stringify(cul));
  const limpio=(q)=>q.bolsa===2&&!q.suelto&&!q.tarea&&!q.vuela;assert.ok(limpio(cul),'Y todo queda guardado, lazo incluido: '+JSON.stringify(cul));
  await naranjo();await press('e');await step(1.3);await p.keyboard.down('ArrowDown');await step(.7);await p.keyboard.up('ArrowDown');const ida=await gesto(2);assert.ok(limpio(ida),'Echar a andar a medias no pierde nada ni lo deja en el aire: '+JSON.stringify(ida));
  await p.evaluate(()=>document.body.classList.add('gentle'));await naranjo();await press('e');const calmo=await gesto(5);await p.evaluate(()=>document.body.classList.remove('gentle'));
  assert.ok(limpio(calmo)&&calmo.manos===2&&!calmo.susto&&!calmo.tiembla,'En modo tranquilo, ni coscorrón ni sacudida: '+JSON.stringify(calmo));
  // ---- de noche ----
  await p.evaluate(()=>{game.R.carry=null;game.carry('barra');game.R.carry=null;});await calma(p,19.4);
  const luz=await p.evaluate(async()=>{
    const {farolDatos,CAL,farolU}=await import('./src/gfx.js'),W=game.W,en=(x,z)=>{const i=Math.floor((x-CAL.x0)/(CAL.w/CAL.nx)),j=Math.floor((z-CAL.z0)/(CAL.h/CAL.nz));return farolDatos[(i+j*CAL.nx)*4];};
    game.tp(0,5,0);game.step(3);const b=W.bombillas.sitios.filter(b=>b.s===1),debajo=b.map(q=>en(q.x,q.z)),oscuro=farolDatos.reduce((n,v,i)=>n+(i%4===0&&v<40),0)/(farolDatos.length/4),u=farolU.k.value;game.time(12);game.step(1.5);
    return {debajo,oscuro,u,dia:farolU.k.value,halo:W.faroles.halos.visible,k:b.map(q=>q.k)};
  });
  assert.ok(luz.debajo.length>=6&&luz.debajo.every(v=>v>90)&&luz.oscuro>.5&&luz.u>1,'De noche cada farola tiene su charco: '+JSON.stringify(luz));
  assert.ok(luz.dia===0&&!luz.halo&&luz.k.every(k=>k===0),'De día no hay ni luz ni gasto '+JSON.stringify(luz));
  await calma(p,19.4);await p.evaluate(()=>{game.tp(0,5,0);game.step(2);});
  await check('Al pasar por debajo, la bombilla se mece y su charco se va con ella',()=>{
    const b=game.W.bombillas.sitios[1],P=game.pan;let m=0,c=0;for(let i=0;i<40;i++){P.x=b.x-1.8+i*.09;P.z=b.z+.2;game.step(1/60,1/60,false);m=Math.max(m,Math.abs(b.az)+Math.abs(b.ax));c=Math.max(c,Math.hypot(b.foco.x-b.x,b.foco.z-b.z));}return m>.03&&c>.05||JSON.stringify([m,c]);
  });
  // ---- lo que se recorta de lejos no se echa en falta ----
  await calma(p,11);
  const pesa=await p.evaluate(async peso=>{const ojo=(0,eval)('('+peso+')');
    const {renderer:r}=await import('./src/gfx.js'),{modo}=await import('./src/lejos.js'),l={};
    const foto=()=>{const g=r.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight,d=new Uint8Array(w*h*4);game.fotograma(1e-6);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,d);return d;};
    for(const [n,x,z] of [['plaza',0,5.2],['este',11.6,4.6],['campo',-9.5,2.2]]){game.tp(x,z,0);game.step(1.6);const v=modo.v;modo.v='nunca';const a=await ojo(),A=foto();modo.v=v;const b=await ojo(),B=foto();let q=0;for(let i=0;i<A.length;i+=4)if(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])>110)q++;l[n]={entera:a,corta:b,cambia:q/(A.length/4)};}
    return l;
  },PESO);
  for(const [n,q] of Object.entries(pesa)){assert.ok(q.corta<q.entera*.78&&q.corta<820000,'De lejos pesa menos en '+n+': '+JSON.stringify(q));assert.ok(q.cambia<.012,'Y se ve igual en '+n+': '+JSON.stringify(q));}
  assert.ok(await llega(()=>game.mode==='play',1));
}
