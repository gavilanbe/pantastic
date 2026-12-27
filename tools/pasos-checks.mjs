/** Cómo se mueve Pan: lo que pesa, lo que pisa y lo que hace cuando nadie le pide nada. Se mide el cuerpo, no el dibujo. */
export async function pasosChecks({p,load,press,step,check}){
  const limpia=(h=10)=>p.evaluate(h=>{
    const g=game,S=g.S,R=g.R,P=g.pan;Object.assign(S,{tut:9,olu:1,ordTip:1,volaron:1,pmTip:1,ffTip:1,steamTip:true});R.migaT=1e9;R.spawns=[];R.cust=[];R.dirt.length=0;R.avisos.length=0;R.weather='sol';g.time(h);
    Object.assign(P,{sit:false,action:null,goto:null,mania:null,maniaT:99});R.carry=null;if(P.carry){P.carry=false;P.carryAnchor.clear();}g.tp(1.6,-2.4,0);g.step(.6);
    // Los gestos de estar parada van al azar: aquí se mide el paso, no hacia dónde mira de reojo.
    if(P.late)Object.assign(P.late,{q:null,ev:1e9});
    const V=P.root.position.constructor,{hypot,atan2,sin,cos,abs,max,min}=Math,rel=a=>atan2(sin(a),cos(a));
    window.M={rel,
      tecla(l,d){for(const k of [].concat(l))dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{key:k,bubbles:true}));},
      // La bola del pie y el talón: al pisar resbala lo que resbale el que menos se mueva.
      suela(i){const pe=P.H['pie'+i],pu=P.H['puntera'+i],al=P.med.reposo['pie'+i][1];return [pu?pu.getWorldPosition(new V()):pe.localToWorld(new V(0,-al,.078)),pe.localToWorld(new V(0,-al,-.062))];},
      /** Juega `seg` y cuenta: lo que resbalan los pies en el suelo, lo que recorre, lo que gira y el mayor salto en un fotograma. */
      mira(seg,cada){
        const r={pies:0,anda:0,gira:0,salto:0,cabeza:[],tabla:[],cara:[]};let a=null;
        for(let i=0,n=Math.round(seg*60);i<n;i++){
          g.step(1/60,1/60,false);P.root.updateWorldMatrix(true,true);if(cada?.(i/60,r)===false)break;
          const q={x:P.x,z:P.z,y:P.yaw+(P.giro||0),s:[0,1].map(M.suela),en:P.pisada.pies.map(e=>!e.aire&&!P.flotando)};
          if(a){const d=hypot(q.x-a.x,q.z-a.z);r.anda+=d;r.salto=max(r.salto,d);r.gira+=abs(rel(q.y-a.y));for(const k of [0,1])if(q.en[k]&&a.en[k])r.pies+=min(...[0,1].map(j=>hypot(q.s[k][j].x-a.s[k][j].x,q.s[k][j].z-a.s[k][j].z)));}
          const c=P.H.cabeza.getWorldPosition(new V()),f=P.H.cabeza.localToWorld(new V(0,0,1)).sub(c);r.cabeza.push(c.y);r.cara.push(f.y/f.length());if(P.carry)r.tabla.push(P.carryAnchor.getWorldPosition(new V()).y);a=q;
        }return r;},
      alza:l=>max(...l)-min(...l),media:l=>l.reduce((a,b)=>a+b,0)/l.length,
    };
  },h);
  await load('?test&rich&up&day=8');await limpia();

  await check('Con la bandeja trabaja el cuerpo y la bandeja va a nivel',()=>{
    const g=game;g.tp(-1,-1.7,Math.PI/2);g.carry('barra','baked');g.step(.5);M.tecla('d',1);g.step(.35);const r=M.mira(.8);M.tecla('d',0);
    return M.alza(r.cabeza)>.07&&M.alza(r.tabla)<.05&&r.pies<r.anda*.12&&r.anda>2||JSON.stringify([M.alza(r.cabeza),M.alza(r.tabla),r.pies,r.anda]);
  });
  await check('Al parar se asienta, levanta la cara y no patina',()=>{
    const antes=M.mira(.02).cara[0],a=M.mira(.30),b=M.mira(.8);window.parada=M.media(b.cara.slice(-12));return a.anda<.9&&a.pies+b.pies<.12&&window.parada>-.18||JSON.stringify([antes,a.anda,a.pies+b.pies,window.parada]);
  });
  await check('Lo que lleva no se mete en los muebles: se lo pasa al costado',()=>{
    const g=game,P=g.pan,mal=[],lado=()=>Math.abs(P.libra?.k||0);for(const [n,x,z,k] of [['mostrador',.6,-1.8,'a'],['mesa',.6,-2.6,'w']]){g.tp(x,z,k==='a'?-Math.PI/2:Math.PI);g.carry('barra','baked');g.step(.4);M.tecla(k,1);g.step(1.2);const l=lado();M.tecla(k,0);g.step(.5);if(l<.9||lado()<.9)mal.push(n+' '+l.toFixed(2)+' '+lado().toFixed(2));}
    // Y al volver a tener sitio, otra vez delante.
    M.tecla('s',1);g.step(.9);M.tecla('s',0);g.step(.7);if(lado()>.1)mal.push('no vuelve '+lado().toFixed(2));return !mal.length||mal.join(' · ');
  });
  await check('De espaldas a quien juega, la bandeja asoma por el lado donde cabe',()=>{
    const g=game,P=g.pan,mal=[];for(const [n,x,z,ok] of [['centro',1,1.8,f=>Math.abs(f)>.6],['pegada al mostrador',-1.05,1.9,f=>f<-.6]]){g.tp(x,z,Math.PI);g.carry('barra','baked');g.step(.4);M.tecla('w',1);g.step(.7);const f=P.porta.fi;M.tecla('w',0);if(!ok(f))mal.push(n+' '+f.toFixed(2));}
    M.tecla('s',1);g.step(.7);if(Math.abs(P.porta.fi)>.12)mal.push('de cara '+P.porta.fi.toFixed(2));M.tecla('s',0);g.step(.3);return !mal.length||mal.join(' · ');
  });

  await limpia();
  await p.evaluate(()=>{const g=game;g.tp(2.2,-3.6,Math.PI);g.carry('barra','dough');g.step(.4);});await press('e');
  await check('Deja la masa, cierra la fermentadora y se vuelve hacia quien juega',()=>{
    const g=game,P=g.pan;if(!g.R.ferm.some(Boolean))return 'no se ha metido';const r=M.mira(4.2),c=Math.atan2(g.camera?.position.x-P.x||0,(g.camera?.position.z??12)-P.z),de=Math.abs(M.rel(P.yaw-c));
    return !(g.R.fermOpen>.02)&&!g.W.fermDoor.tope&&de<1.35&&r.salto<.16||JSON.stringify([g.R.fermOpen,!!g.W.fermDoor.tope,de,r.salto]);
  });
  await p.evaluate(()=>{const g=game;g.tp(2.2,-3.6,Math.PI);g.carry('brioche','dough');g.step(.4);});await press('e');
  await check('Y si se echa a andar, lo deja al momento',()=>{
    const g=game,P=g.pan;for(let i=0;i<300&&!P.vuelve;i++)g.step(1/60,1/60,false);if(!P.vuelve)return 'no se vuelve';const x=P.x;M.tecla('d',1);g.step(.22);const v=P.speed,d=P.x-x;M.tecla('d',0);g.step(.1);
    return v>2.4&&d>.15&&!P.vuelve&&!g.W.fermDoor.tope||JSON.stringify([v,d,P.vuelve,!!g.W.fermDoor.tope]);
  });

  await limpia();
  await check('Una vuelta de alegría se pisa: gira entera y los pies no barren',()=>{
    const g=game,P=g.pan;g.tp(1.4,-1.6,.3);g.step(.6);P.act('gira');const r=M.mira(1.3);return r.gira>5.6&&r.pies<.30&&!P.giro||JSON.stringify([r.gira,r.pies,P.giro]);
  });
  await check('Contra un mueble empuja con todo el cuerpo y se planta; al final del pueblo, mira más allá',()=>{
    const g=game,P=g.pan,mal=[];g.tp(-.6,-1.8,-Math.PI/2);g.step(.4);const y0=P.H.cabeza.getWorldPosition(new P.root.position.constructor()).y;M.tecla('a',1);let m=0,atras=0,y1=9;const r=M.mira(1.2,()=>{m=Math.max(m,P.topa||0);const s=P.pisada.pies;atras=Math.max(atras,Math.abs(s[0].x-s[1].x));y1=Math.min(y1,P.H.cabeza.getWorldPosition(new P.root.position.constructor()).y);});
    if(m<.9||atras<.16||y0-y1<.05)mal.push('no empuja '+[m,atras,y0-y1].map(v=>v.toFixed(2)));M.mira(1);if(P.topa>.05||!['jarras','cruza'].includes(P.estar.n))mal.push('no se planta '+P.topa.toFixed(2)+' '+P.estar.n);
    M.tecla('a',0);M.tecla('d',1);g.step(.3);if(P.speed<2.4||P.topa>.05)mal.push('tarda en soltarse '+P.speed.toFixed(1));M.tecla('d',0);g.step(.3);/* entre .10 y .13 según en qué punto del paso le pille el mueble */if(r.pies>.15)mal.push('patina '+r.pies.toFixed(2));
    g.tp(23.4,4.6,Math.PI/2);g.step(.4);M.tecla('d',1);let ve=0;m=0;M.mira(1.2,()=>{m=Math.max(m,P.topa||0);if(P.mania)ve=1;});M.tecla('d',0);if(m>.1||!ve)mal.push('en el borde '+m.toFixed(2)+' '+ve);g.step(.3);P.mania=null;return !mal.length||mal.join(' · ');
  });
  await check('A nadie se le atraviesa: lo rodea sin perder paso, y Miga arrima el carrete',async()=>{
    const g=game,P=g.pan,{paso}=await import('/src/calle.js'),mal=[],cruza=(n,ch,k,seg,min)=>{let d=9;M.tecla(k,1);const r=M.mira(seg,()=>{d=Math.min(d,Math.hypot(ch.x-P.x,ch.z-P.z));});M.tecla(k,0);g.step(.3);if(d<min||r.anda<seg*3.9||r.salto>.1)mal.push(n+' '+[d,r.anda,r.salto].map(v=>v.toFixed(2)));return d;};
    g.tp(-1.6,4.2,Math.PI/2);const l=g.vida.pasea('lana',.4,4.2).ch;g.step(.3);cruza('de frente',l,'d',.9,.44);g.tp(.4,2.6,0);g.step(.3);cruza('por detrás',l,'s',.8,.44);
    // Cara a cara y andando los dos: cada una por su lado, sin bailar.
    for(const s of [1,-1])for(const de of [-.25,-.05,.15]){l.ruta=null;g.tp(-2.6*s,4.4,Math.PI/2*s);g.step(.2);l.x=2.6*s;l.z=4.4+de;l.ruta=null;const x0=P.x,k=s>0?'d':'a';let d=9,x=l.x,z=l.z;M.tecla(k,1);M.mira(1,()=>{l.x=x;l.z=z;paso(l,-3.2*s,4.4+de,1/60,2.3);x=l.x;z=l.z;d=Math.min(d,Math.hypot(x-P.x,z-P.z));});M.tecla(k,0);g.step(.3);const va=(P.x-x0)*s;if(d<.52||va<4)mal.push('cara a cara '+[s,de,d,va].map(v=>v.toFixed(2)));}
    g.S.up.miga=true;g.vida.obra();const m=g.vida.equipo().miga;g.tp(-.92,-1.6,Math.PI);g.step(.6);const x=m.x;cruza('Miga',m,'w',.68,.31);if(x-m.x<.1)mal.push('Miga no se arrima');M.tecla('s',1);g.step(.9);M.tecla('s',0);g.step(1.4);if(Math.abs(m.x-x)>.01||Math.abs(g.W.stool.position.x-x)>.01)mal.push('Miga no vuelve a su sitio');
    return !mal.length||mal.join(' · ');
  });
  await limpia();await check('La bandeja vacía no se esfuma: si se va con prisa, la manda debajo del mostrador',()=>{
    const g=game,P=g.pan;for(const hacia of ['d','s']){g.tp(-.7,-2.7,-Math.PI/2);g.carry('barra','baked');g.step(.4);M.tecla('e',1);M.tecla('e',0);g.step(.35);const e=g.scene.children.find(o=>o.userData.items&&o.visible);if(!e)return 'sin bandeja que vaciar';
      M.tecla(hacia,1);let x=9,y=9,lejos=0,salto=0,a=null;for(let i=0;i<120&&e.parent;i++){g.step(1/60,1/60,false);if(!e.parent)break;x=e.position.x;y=e.position.y;if(a)salto=Math.max(salto,e.position.distanceTo(a));a=e.position.clone();lejos=Math.max(lejos,Math.hypot(P.x-x,P.z-e.position.z));}M.tecla(hacia,0);
      if(e.parent||x>-1.15||y>.75||salto>.4)return hacia+': '+JSON.stringify([!!e.parent,x,y,lejos,salto]);g.step(1);}return !P.tarea||'sigue con las manos ocupadas';});
  await limpia();
  await check('Quieta no se queda de cera ni repite la misma espera',()=>{
    const g=game,P=g.pan;g.tp(1.2,-1.6,.2);P.maniaT=1e9;const l=[];let t=99;M.mira(46,()=>{const E=P.estar;if(E?.n&&E.t<t)l.push(E.n);t=E?.n?E.t:99;});
    return l.length>4&&new Set(l).size>2&&l.every((n,i)=>!i||n!==l[i-1])||l.join(' ');
  });
  await limpia();await check('Lo quemado no se huele con gusto: aparta la cara y le sopla el tizne',()=>{
    const g=game,P=g.pan,v=new Set(),caras=[];g.carry('hogaza','baked');g.R.carry.burnt=true;let t=0,antes='';M.mira(45,()=>{const n=P.estar.n;v.add(n);if(P.expr!==antes&&(P.exprT||0)>0)caras.push(P.expr);antes=P.expr;t=n==='tizna'?1:t?t+1:0;return t<120;});
    return v.has('tizna')&&!v.has('aspira')&&!caras.includes('huele')&&!caras.includes('happy')&&caras.filter(c=>c==='enfado').length===1||[...v,'·',...caras].join();});
  await limpia();
  await check('Bajo la lluvia se abraza y cada poco hace otra cosa',()=>{
    const g=game,P=g.pan;g.R.weather='lluvia';g.tp(-4,4.8,.2);P.maniaT=1e9;const v=new Set();M.mira(50,()=>{if(P.A?.llq)v.add(P.A.llq.n);return v.size<3;});g.R.weather='sol';g.step(1);
    return v.size===3||[...v].join();
  });

  // Los patos: mientras Don Espino marca, ella lleva el compás con los brazos recogidos.
  await limpia(13);await p.evaluate(()=>{const g=game;g.S.metEspino=true;g.S.duckBag=9;g.R.fedDucks=0;g.step(.3);g.tp(14.2,6.3,1);g.step(.1);g.espinoTalk();});
  await check('Ante el coro no espera con los brazos en cruz',()=>{
    const g=game,P=g.pan,V=P.root.position.constructor;let n=0,m=0,peor=0;for(let i=0;i<60*16&&n<150;i++){g.step(1/60,1/60,false);const F=g.faena.a;if(F?.nombre!=='coro'||F.estado?.().fase!=='toca')continue;if(++m<40)continue;n++;const h=[0,1].map(k=>P.palmas[k].getWorldPosition(new V()));peor+=Math.hypot(h[0].x-h[1].x,h[0].z-h[1].z)>.86*P.scale?1:0;}
    g.faena.a?.deja?.(true);g.step(1);return n>60&&peor<n*.35||JSON.stringify([n,peor,g.faena.a?.nombre]);
  });

  // El carro de Pipa se marcha calle abajo y ella está en medio.
  await load('?test&rich&up&day=8&carro');await limpia(9);
  await p.evaluate(async()=>{const g=game,{vivos}=await import('./src/chars.js'),c=window.CARRO=[...vivos].find(c=>c.L.persona==='pipa'),S=g.W.pipaSpot;for(let i=0;i<260&&!(i>20&&!c.speed&&Math.hypot(c.x-S[0],c.z-S[1])<.05);i++)g.step(.25);g.step(3);g.time(13.98);});
  await check('Si el carro de Pipa la pilla, se quita de un salto: nadie la cambia de sitio',()=>{
    const g=game,P=g.pan;for(let i=0;i<900&&!(CARRO.speed>1.5&&CARRO.x<5);i++)g.step(1/60,1/60,false);g.tp(CARRO.x-1.35,CARRO.z+.15,0);let toca=0;const r=M.mira(2,()=>{if(P.brinco)toca=1;});return toca===1&&r.salto<.14&&r.anda>.3&&r.anda<2.4||JSON.stringify([toca,r.salto,r.anda,P.x,P.z,CARRO.x,CARRO.z]);
  });

  // Con menos movimiento hace lo mismo, sin adornos.
  await p.emulateMedia({reducedMotion:'reduce'});await load('?test&rich&up&day=8');await limpia();
  await p.evaluate(()=>{const g=game;g.tp(2.2,-3.6,Math.PI);g.carry('barra','dough');g.step(.4);});await press('e');
  await check('Con movimiento reducido también cierra y se vuelve',()=>{const g=game,r=M.mira(4.2),de=Math.abs(M.rel(g.pan.yaw));return !(g.R.fermOpen>.02)&&de<1.5&&r.salto<.16||JSON.stringify([g.R.fermOpen,de,r.salto]);});
  await p.emulateMedia({reducedMotion:null});await step(.1);
}
