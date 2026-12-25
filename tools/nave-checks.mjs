import assert from 'node:assert/strict';
// El obrador por dentro: que los muebles digan la verdad, que lo comprado se vea,
// que la leña venga por brazadas, que la fachada venda lo que hay y que todo viva solo.
const M=(n)=>`await import('/src/${n}.js')`;
// Sin el encargo a domicilio que a veces cae de mañana: su charla se comería la tecla.
const abre=async({p,load},q)=>{await load(q);await p.evaluate(()=>{game.S.ordTip=1;});};

export async function naveChecks({p,load,press,step,check}){
  await abre({p,load},'?test&rich&day=8');
  await p.evaluate(()=>{game.R.spawns=[];game.R.cust=[];game.tp(1.6,-2.6,0);Object.assign(game.S.ing,{harina:0,integral:2,centeno:6,azucar:12});});await step(3);
  await check('La grada enseña lo que hay en la despensa',()=>{const n='harina integral centeno azucar'.split(' ').map(id=>game.W.grada[id].n).join();return n==='0,1,2,3'||n;});
  await p.evaluate(()=>{game.S.ing.harina=5;});await step(2.2);
  await check('Lo que llega cae en su plato sin avisar a nadie',()=>{const g=game.W.grada.harina;return g.n===2&&g.malla.count===2||g.n+' '+g.malla.count;});
  await check('Un fardo anunciado espera a caer',()=>{const G=game.W.grada.nueces;game.S.ing.nueces=0;game.step(1);G.trae();game.S.ing.nueces=5;game.step(.6);const antes=G.malla.count;G.cae(1);game.step(1.2);return antes===0&&G.malla.count===2||antes+' '+G.malla.count;});
  await check('La raya de tiza se escribe y se borra',`async()=>{const G=game.W.grada.harina,m=(()=>{let r;game.scene.traverse(o=>{const t=o.material?.map,c=t?.userData?.canvas;if(c?.width===1024&&c.height===640)r=t;});return r;})(),v=()=>{const d=m.userData.g.getImageData(330,20,180,90).data;let n=0;for(let i=0;i<d.length;i+=4)n+=d[i];return n;};G.raya(null);const a=v();G.raya(4);const b=v();G.raya(null);const c=v();return Math.abs(b-a)>2e4&&Math.abs(c-a)<Math.abs(b-a)*.1||[a,b,c].join(' ');}`);
  await check('El plato de lo que se ha acabado llama a Pan, y solo una vez',()=>{const g=game,v=[],oye=g.pan.oye;g.S.ing.nueces=0;g.step(1);g.pan.oye=(...a)=>{v.push(a);return oye(...a);};for(let i=0;i<3;i++){g.tp(1.5,-2.4,1.57);g.step(.4);g.tp(4.6,-2.2,1.57);g.step(.4);}g.pan.oye=oye;const p=g.W.grada.nueces.plato;return v.filter(a=>Math.abs(a[0]-p[0])<.01&&Math.abs(a[1]-p[2])<.01).length===1||JSON.stringify(v);});
  // La rejilla es el sitio de las bandejas de siempre.
  await p.evaluate(()=>{game.tp(4.95,-.45,1.57);game.carry('hogaza','baked');game.step(.1);});
  await check('Delante de la rejilla se deja la bandeja',()=>game.vida.accion()?.text==='Dejar la bandeja'||game.vida.accion()?.text||'nada');
  await press('e');await step(1.2);
  await check('Recién salido del horno, se enfría en ella',`async()=>{const J=${M('rejilla')},i=game.R.cart.findIndex(Boolean);return i>=0&&!game.R.carry&&game.W.cartSlots[i].holder.children.length>0&&J.tibio(i)>.8||'piso '+i+' '+J.tibio(i);}`);
  await step(50);await check('Y al rato ya no humea',`async()=>(${M('rejilla')}).tibio(game.R.cart.findIndex(Boolean))===0`);
  await press('e');await step(1);await check('Se vuelve a coger',()=>game.R.carry?.id==='hogaza'&&!game.R.cart.some(Boolean)||JSON.stringify([game.R.carry,game.R.cart,game.vida.accion()?.text,game.mode,game.ui.modalOpen,game.ui.dialogOpen,Math.round(game.R.time)]));
  await p.evaluate(()=>{game.R.carry=null;game.pan.carry=false;game.pan.carryAnchor.clear();});
  // La cámara se sienta: no persigue a Pan por el obrador.
  const foco=(x,z)=>p.evaluate(async([x,z])=>{const g=await import('/src/gfx.js');game.tp(x,z,0);game.step(3);return g.camTarget.x;},[x,z]);
  const a=await foco(1.0,-2.6),b=await foco(3.0,-2.6),c=await foco(-3.6,-1.6);
  assert.ok(Math.abs(a-b)<.35,'De un lado a otro del obrador la cámara apenas se mueve: '+a+' '+b);assert.ok(a-c>1.4,'Al pasar a la tienda cambia de asiento: '+a+' '+c);
  const cabe=()=>p.evaluate(async()=>{const g=await import('/src/gfx.js');game.tp(4.95,-.45,1.57);game.step(3);return innerWidth-g.toScreen(6.4,1,-.4).x;});
  for(const [width,height] of [[1280,720],[1440,900],[1024,768]]){await p.setViewportSize({width,height});const s=await cabe();assert.ok(s>-6,`La rejilla cabe en ${width}×${height}: ${s}`);}
  await p.setViewportSize({width:1280,height:720});
  // El suelo recuerda por dónde se pisa.
  await check('El suelo se gasta y se guarda',`async()=>{const N=${M('nave')};for(let i=0;i<60;i++){game.pan.x=1.2+Math.sin(i*.4)*.5;game.pan.z=-2.6+Math.cos(i*.4)*.4;game.step(.1);}const a=N.guardaHuella();N.cargaHuella(a,game.S.day);const b=N.guardaHuella();N.cargaHuella(null,1);const c=N.guardaHuella();N.cargaHuella(a,game.S.day);return !!a&&JSON.stringify(a)===JSON.stringify(b)&&JSON.stringify(a)!==JSON.stringify(c)||'igual';}`);
  await check('El obrador va por etapas',`async()=>{const N=${M('nave')},e=(day,up,tr)=>N.etapa({day,up,tr});return [e(1,{},{}),e(5,{},{}),e(5,{reforma:true},{}),e(5,{reforma:true},{horno:5})].join()==='0,1,2,3';}`);
}

export async function mejorasChecks({p,load,press,step,check}){
  await abre({p,load},'?test&rich&up&day=8');
  await p.evaluate(()=>{game.R.spawns=[];game.R.cust=[];game.tp(1.6,-2.6,0);});await step(1);
  await check('Al abrir la partida no se estrena nada',`async()=>(${M('mejoras')}).porEstrenar()===0`);
  await p.click('#btn-lib');
  await p.evaluate(()=>{for(const id of ['horno','bandejas','ferment','mostrador','fama'])game.S.tr[id]=3;game.S.staff.lenador=true;game.vida.obra();});await step(2.5);
  await check('Con el libro abierto, lo comprado espera',`async()=>{const T=${M('mejoras')};return T.porEstrenar()===5&&game.W.taller.azulejos.count===0||T.porEstrenar()+' '+game.W.taller.azulejos.count;}`);
  await press('Escape');await step(9);
  await check('Al cerrarlo se estrena uno a uno, hasta el último',`async()=>{const T=${M('mejoras')},W=game.W.taller;return T.porEstrenar()===0&&W.azulejos.count===3&&W.latas.count===3&&W.nivel.ferment===3&&W.nivel.mostrador===3&&W.percha.visible||JSON.stringify([T.porEstrenar(),W.azulejos.count,W.latas.count,W.nivel]);}`);
  await check('Los carteles de la fama salen a la calle',()=>{const T=game.W.taller,r=T.carteles.geometry.drawRange;return r.count===3*T.hoja||r.count;});
  await check('Cada mejora crece hasta su tope sin salirse',`async()=>{const T=${M('mejoras')},W=game.W.taller;for(const [id,n] of [['horno',10],['bandejas',8],['ferment',10],['mostrador',10],['fama',12]]){T.setTrack(id,99);if(W.nivel[id]!==n)return id+' '+W.nivel[id];}return W.azulejos.count===10&&W.latas.count===8;}`);
  await check('Quien la trae en las manos la deja en su sitio sin otro estreno',`async()=>{const T=${M('mejoras')},W=game.W.taller;T.setTrack('horno',2);game.S.tr.horno=2;game.vida.obra();game.S.tr.horno=3;game.vida.obra();const cola=T.porEstrenar(),p=W.sitio('horno',2).p;W.pon('horno',3);const M=W.azulejos.matrixWorld.clone();W.azulejos.updateWorldMatrix(true,false);const v=M.clone();W.azulejos.getMatrixAt(2,v);const q=game.pan.root.position.clone().setFromMatrixPosition(v.premultiply(W.azulejos.matrixWorld));return cola===1&&T.porEstrenar()===0&&W.azulejos.count===3&&Math.hypot(q.x-p[0],q.y-p[1],q.z-p[2])<.02||[cola,T.porEstrenar(),W.azulejos.count,q.x,q.y,q.z].join(' ');}`);
  await check('Hay una losa por cliente que se puede atender',()=>game.W.taller.losas.count===game.W.slots.length);
  // La leña de Brasa es la que hay.
  await p.evaluate(()=>{game.sim.staff('brasa');game.S.wood=2;});await step(.2);
  await check('El montón de Brasa son los troncos que quedan',()=>game.W.taller.monton.count===2||game.W.taller.monton.count);
}

export async function lenaChecks({p,load,press,step,check}){
  await abre({p,load},'?test&rich&day=8');
  await p.evaluate(()=>{const g=game;g.R.spawns=[];g.R.cust=[];g.S.tr.lena=0;g.S.wood=6;g.R.spare=0;g.R.fire=.5;g.vida.obra();const s=g.W.st.lena;g.tp(s.x,s.z,s.yaw);g.step(.2);});
  await press('e');await step(1);
  await check('Sin mejorar, un tronco cada vez',()=>game.R.carry?.stage==='wood'&&(game.R.carry.n||1)===1&&game.S.wood===5||JSON.stringify(game.R.carry)+game.S.wood);
  await press('e');await step(1.2);await check('Y se devuelve entero',()=>!game.R.carry&&game.S.wood===6||game.S.wood);
  await p.evaluate(()=>{game.S.tr.lena=6;game.vida.obra();game.step(.2);});await press('e');await step(1.2);
  await check('Con la leñera mejorada, una brazada de tres',()=>game.R.carry?.n===3&&game.S.wood===3&&game.pan.carryAnchor.children[0]?.children.length===3||JSON.stringify(game.R.carry));
  await p.evaluate(()=>{const s=game.W.st.horno;game.tp(s.x,s.z,s.yaw);game.step(.2);});await press('e');await step(2);
  await check('Uno al fuego y los demás al cesto',()=>!game.R.carry&&game.R.fire>.6&&game.R.spare===2&&game.W.troncosCesto.filter(l=>l.visible).length===2||[game.R.fire,game.R.spare,game.W.troncosCesto.filter(l=>l.visible).length].join(' '));
  await p.evaluate(()=>{game.R.fire=.2;});await step(3);
  await check('Cuando el fuego baja, se sirve solo del cesto',()=>game.R.fire>.4&&game.R.spare===1&&game.W.troncosCesto.filter(l=>l.visible).length===1||[game.R.fire,game.R.spare].join(' '));
  // Una partida de antes llevaba el tronco sin contar.
  await p.evaluate(()=>{game.S.wood=3;game.R.fire=.5;game.R.spare=0;game.carry('barra','wood');delete game.R.carry.n;const s=game.W.st.lena;game.tp(s.x,s.z,s.yaw);game.step(.2);});await press('e');await step(1.2);
  await check('El tronco de una partida antigua vale por uno',()=>!game.R.carry&&game.S.wood===4||game.S.wood);
}

export async function fachadaChecks({p,load,press,step,check}){
  await abre({p,load},'?test&rich&up&day=8');
  const CUADRA=`()=>{const c={};for(const h of game.W.cuerda)if(h.id)c[h.id]=(c[h.id]||0)+1;for(const id in c)if(c[id]>(game.R.shelf[id]?.length||0))return id+' '+c[id]+' de '+(game.R.shelf[id]?.length||0);return Object.values(c).reduce((a,b)=>a+b,0)===Math.min(game.W.cuerda.length,Object.entries(game.R.shelf).filter(([k])=>game.W.basketGroups.some(b=>b.id===k)).reduce((a,[,l])=>a+l.length,0))||JSON.stringify(c);}`;
  await p.evaluate(()=>{const g=game;g.R.spawns=[];g.R.cust=[];for(const k in g.R.shelf)g.R.shelf[k].length=0;g.stock('barra',0);g.tp(-1.2,3.6,3.14);g.step(1.5);});
  await check('Sin pan en las cestas, los ganchos están vacíos',()=>game.W.cuerda.every(h=>!h.id));
  await p.evaluate(()=>{game.stock('barra',2);game.stock('hogaza',1);game.step(2.5);});
  await check('La cuerda cuelga lo que hay en las cestas',CUADRA);
  await p.evaluate(()=>{game.R.shelf.barra.length=0;game.step(1.5);});
  await check('Lo vendido se descuelga',CUADRA);
  await p.evaluate(()=>{for(const id of ['barra','hogaza','mollete','centeno'])game.stock(id,6);game.step(2.5);});
  await check('Con las cestas llenas no queda un gancho libre',()=>game.W.cuerda.every(h=>h.id));
  await p.evaluate(()=>{game.R.orders=[];game.time(12);game.step(1);});await check('De día la acera no brilla',()=>game.W.acera.every(o=>!o.visible));
  await p.evaluate(()=>{game.R.orders=[];game.time(19.2);game.step(4);});await check('De noche la luz del obrador sale a la acera',()=>game.W.acera.every(o=>o.visible&&o.material.opacity>.25)||game.W.acera[0].material.opacity);
}

export async function vivosChecks({p,load,press,step,check}){
  await abre({p,load},'?test&rich&up&day=8');
  await p.evaluate(()=>{const g=game;g.R.spawns=[];g.R.cust=[];g.time(11);g.tp(1.4,-2.6,0);});await step(4);
  await check('El horno bosteza al empezar y se le pasa',`async()=>{const V=${M('vivos')},H=game.W.horno;game.step(4);const si=V.bosteza!==undefined&&(V.bosteza(),H.animo==='bosteza');game.step(2.6);return si&&H.animo!=='bosteza'||H.animo;}`);
  await check('Lo que cuelga se mece cuando pasa Pan',`async()=>{const V=${M('vaiven')};game.tp(3.4,-3.8,-1.57);game.step(5);const quieto=V.meneo();let m=0;for(let i=0;i<24;i++){game.pan.x-=.16;game.step(.04);m=Math.max(m,V.meneo());}return m>.12&&m>quieto*3||quieto+' '+m;}`);
  // La ventana es el marcador: el pueblo posa como está, y posar no desordena nada.
  await check('Por la ventana se ve Migas más hecha que ayer',`async()=>{const V=${M('vista')},P=${M('pueblo')},g=game,z=Object.fromEntries(Object.keys(P.ZONAS).map(k=>[k,0])),ahora={...P.calor.ahora},color=()=>{const c=V.mira();return (Math.max(...c)-Math.min(...c))/Math.max(...c);},corre=n=>{while(n-->0)g.step(.5);};
    P.ponCalor(z,true);V.aPosar();corre(9);const crudo=color();for(const k in z)z[k]=1;P.ponCalor(z);corre(16);const hecho=color();P.ponCalor(ahora,true);V.aPosar();corre(8);return hecho>crudo*1.4||crudo+' '+hecho;}`);
  await check('Posar deja el sol, la curva y a la gente donde estaban',`async()=>{const V=${M('vista')},G=${M('gfx')},g=game;const k=G.bend.k.value,w=G.see.p.value.w;V.aPosar();g.step(.05);g.step(.05);return G.bend.k.value===k&&Math.abs(G.see.p.value.w-w)<.2&&Math.abs(G.sun.target.position.x-G.camTarget.x)<.5&&g.pan.root.visible&&g.W.sails.visible&&G.renderer.getRenderTarget()===null;}`);
  await check('Al caer la noche también anochece en la ventana',`async()=>{const V=${M('vista')},g=game,luz=()=>V.mira().reduce((a,b)=>a+b);const dia=luz();g.R.orders=[];g.time(19.3);for(let i=0;i<9;i++)g.step(.5);const noche=luz();g.time(11);for(let i=0;i<9;i++)g.step(.5);return noche<dia*.75&&luz()>noche*1.2||[dia,noche,luz()].join(' ');}`);
  // Con lluvia, el gato está dentro y en el cristal corren las gotas.
  await p.evaluate(()=>{game.R.weather='lluvia';game.tp(1.4,-2.6,0);});await step(4);
  await check('Si llueve, el gato duerme en la fermentadora',`async()=>{const {cat}=${M('life')};return cat.dentro&&cat.g.visible&&cat.g.position.y>2||[cat.dentro,cat.g.position.y].join(' ');}`);
  await check('Y desde ahí no se le puede acariciar',()=>{game.tp(3,-4.3,3.14);game.step(.3);return !/gato|acaricia/i.test(game.vida.accion()?.text||'');});
  await check('Dentro se encienden las lámparas y no cae una gota',`async()=>{const G=${M('gfx')};return game.W.nave.noche>.3&&G.light.night<.1&&G.secano.v===true||[game.W.nave.noche,G.light.night,G.secano.v].join(' ');}`);
  await check('El cristal se empaña',`async()=>(${M('cristal')}).enCristal()[0]>.8`);
  await p.evaluate(()=>{game.R.weather='sol';});await step(6);
  await check('Al escampar vuelve a la plaza y se seca el cristal',`async()=>{const {cat}=${M('life')},{enCristal}=${M('cristal')};return !cat.dentro&&cat.g.position.y<1&&enCristal()[0]<.05||[cat.dentro,cat.g.position.y,enCristal()].join(' ');}`);
  // Chispa va y vuelve en su bici, y la deja donde estaba.
  const bici=()=>p.evaluate(()=>{const b=game.W.taller.bici,c=game.vida.equipo().chispa;return {x:b.position.x,z:b.position.z,ve:b.visible,choca:game.W.taller.choca[0],monta:!!c?.sit,calle:!!c?.root.parent,cx:c?.x};});
  await p.evaluate(()=>{const g=game;g.sim.staff('chispa');g.R.weather='sol';g.time(12);g.tp(-1.2,2.6,3.14);for(const id of ['barra','hogaza','mollete'])g.stock(id,6);g.R.repT=[0];});
  const casa=await bici();assert.ok(casa.ve&&Math.abs(casa.x+8.55)<.01,'Aparcada junto a la farola: '+JSON.stringify(casa));
  let q;for(let i=0;i<60;i++){await step(.5);q=await bici();if(q.monta)break;}
  assert.ok(q.monta&&q.choca<-100,'Chispa se monta y su sitio queda libre: '+JSON.stringify(q));
  await step(1.6);q=await bici();assert.ok(q.x>-7.5&&Math.hypot(q.x-q.cx)<.5,'La bici rueda con él encima: '+JSON.stringify(q));
  for(let i=0;i<70;i++){await step(.5);q=await bici();if(!q.monta&&Math.abs(q.x+8.55)<.01&&q.ve)break;}
  assert.ok(!q.monta&&q.ve&&Math.abs(q.x+8.55)<.01&&q.choca>-9,'Vuelve y la aparca: '+JSON.stringify(q));
  await step(12);await check('Y se marcha a pie',()=>!game.vida.equipo().chispa.root.parent);
  await p.evaluate(()=>{for(const id of ['barra','hogaza','mollete'])game.stock(id,6);game.R.repT=[0];});for(let i=0;i<60;i++){await step(.5);if((await bici()).monta)break;}
  await check('Si acaba el día a medio reparto, la bici vuelve sola a su sitio',`async()=>{game.step(1);(${M('oficiales')}).recogeCuadrilla();const b=game.W.taller.bici,c=game.vida.equipo().chispa;return b.visible&&Math.abs(b.position.x+8.55)<.01&&!c.sit&&!c.guion&&!c.root.parent;}`);
}
