// Lo que pasa solo: cada cosa cabe en su hora, empieza, acaba y no deja nada; se corta por donde sea sin romper
// nada; dos días no son iguales; nadie está dos veces; la calle responde a Pan y las casas dicen la verdad.
import assert from 'node:assert/strict';
import { VIGIA } from './calle-checks.mjs';

/** Se mete en la página: __solo.prepara(id) busca dónde y cuándo cabría y __solo.pasa(id) la deja pasar entera. */
const SOLO=async()=>{
  const C=await import('./src/casualidades.js'),{cat,gorriones,mariposas}=await import('./src/life.js'),{vivos}=await import('./src/chars.js'),{scene}=await import('./src/gfx.js'),{W}=await import('./src/world.js'),{geometria}=await import('./src/pueblo.js'),{seVe}=await import('./src/calle.js'),g=game,V=__calle,gente=V.gente;
  // El vigía de la calle mira también a los que trae el director.
  V.gente=()=>[...gente(),...C.enCasualidad().map(ch=>[ch,'casual:'+C.enMarcha().join('+'),ch.casual||{}])];
  const Z=window.__solo={C,seVe,ruido:new Set()};
  const SEDE={primavera:29,verano:9,otoño:16,invierno:23},ESE={deshielo:29,organillo:14};
  // Lo que alguna necesita y en una partida de prueba no está: una masa ya subida, la amasadora, la rayuela pintada.
  const masa=()=>{if(g.R.ferm.some(b=>b&&b.t>=b.need))return;g.carry('hogaza','dough');g.tp(2.5,-4.2,0);g.step(.1,1/30,false);g.key('e');g.step(1.6,1/30,false);for(const b of g.R.ferm)if(b)b.t=b.need;g.step(.1,1/30,false);};
  const ARREGLA={toctoc:masa,gata:masa,duelo(){W.mixer.visible=true;},rayuela(){if(!g.S.losas?.some(d=>d.n===0)){(g.S.losas||=[]).push({n:0,s:1,d:g.S.day});g.vida.fijos();}}};
  const PUESTOS={calle:[[0,5],[-3,5.4],[4,5],[-5.2,5.4],[7,4.6],[-9,5],[11,4.6],[0,3.2],[-12,4.6],[2,7]],obrador:[[0,-3],[-2.6,-2.2],[2.6,-2.4],[-4,-3],[4.2,-3],[0,-1]]};
  Z.dia=(d)=>{if(g.S.day===d&&g.R)return;g.S.day=d-1;g.vida.next();g.S.tut=9;g.S.ordTip=1;g.R.orders.length=0;for(let i=0;i<40&&(g.ui.dialogOpen||g.ui.modalOpen||g.rodando||g.mode!=='play');i++){if(g.ui.modalOpen)g.ui.closeModal();g.rodando?.salta?.();if(g.ui.dialogOpen)g.key('e');g.step(.1,1/30,false);}};
  /** Ese día otra vez desde el principio, sin memoria de lo que ya pasó. */
  Z.estreno=(d)=>{g.S.casual=null;g.S.day=-99;Z.dia(d);g.vida.fijos();g.step(.2,1/30,false);};
  Z.calla=()=>{for(let k=0;k<6&&(g.ui.dialogOpen||g.ui.modalOpen);k++){if(g.ui.modalOpen)g.ui.closeModal();else g.key('e');g.step(.03,.03,false);V.olvida();}};
  Z.vete=async(z)=>{if((g.R.zone||null)===(z||null))return true;g.travel(z);for(let i=0;i<200&&((g.R.zone||null)!==(z||null)||g.mode!=='play');i++){await new Promise(r=>setTimeout(r,30));g.step(.1,1/30,false);}g.step(1,1/30,false);return (g.R.zone||null)===(z||null);};
  /** Todo lo que se ve y no es gente, con su sitio. Lo que se mueve solo se aprende antes y se deja aparte. */
  const peces=new Set();
  Z.foto=()=>{if(W.rio?.g)for(const o of W.rio.g.children)if(o.isGroup&&o.children[0]?.userData?.pez!==undefined||W.rio.salto?.g?.g===o)o.traverse(q=>peces.add(q));const m=new Map(),fuera=new Set([...[...vivos].map(c=>c.root),...(g.R.forage||[]).map(f=>f.m),scene.getObjectByName('calle')]),v=(o)=>{if(fuera.has(o)||o.isMesh&&o.parent===scene&&!o.position.lengthSq())return;const p=o.position,q=o.quaternion,s=o.scale;m.set(o,[p.x,p.y,p.z,q.x,q.y,q.z,q.w,s.x,s.y,s.z,o.visible?1:0]);for(const c of o.children)v(c);};v(scene);return m;};
  // Para que un fallo se entienda: el nombre con el que se le conoce en el mundo.
  const apodos=new Map(),apoda=(v,n,h)=>{if(!v||typeof v!=='object'||h>3)return;if(v.isObject3D){if(!apodos.has(v))apodos.set(v,n);return;}if(ArrayBuffer.isView(v)||v instanceof Map||v instanceof Set||v.isMaterial||v.isBufferGeometry||v.isTexture)return;for(const k of Object.keys(v))apoda(v[k],n+'.'+k,h+1);};
  const mallas=(o)=>{let n=0;o.traverse(q=>{n+=!!q.isMesh;});return n;};
  const nombre=(o)=>{if(!apodos.size){apoda(W,'W',0);apoda(gorriones(),'gorrión',0);apoda(mariposas(),'mariposa',0);apoda(cat,'gata',0);for(const o of scene.children){if(!o.isGroup||apodos.has(o))continue;const n=[];o.traverse(q=>{if(q.isMesh)n.push(q.geometry);});if(n.includes(geometria('postigo'))||n.includes(geometria('persiana')))apodos.set(o,'casa');else if(n.length>20&&n.length===mallas(cat.g))apodos.set(o,'gata');}}let s='';for(let p=o;p&&p!==scene;p=p.parent){const a=apodos.get(p);if(a)return a+'/'+s;s=(p.name||p.type.replace('Mesh','m').replace('Group','g')+[...(p.parent?.children||[])].indexOf(p))+'/'+s;}const q=o.position;return s+(o.isMesh?'<'+o.geometry.type.replace('Geometry','')+(o.geometry.attributes?.position?.count||'')+' '+(o.material?.type||'').replace(/Mesh|Material/g,'')+' '+[q.x,q.y,q.z].map(v=>v.toFixed(1))+'>':'');};
  // Los que van a su aire se mueven aunque no pase nada. Lo que cuelga de «calle» es de los paseantes; lo fundido en el origen, la suciedad del obrador.
  const AIRE=/^(calle|gata|gorrión|mariposa|casa|W\.(hh|mh|fishSh|gallo|vista|ducks|twilight|sails|horno|sign|rozan|llamas|buzon|cuerda|cartel|corteza|fermDial|cazos|manojos|ganchos)|W\.huerta\.(aves|caracola)|W\.rio\.(rana|garza)|W\.(molino|rio)\.g\/|W\.molino\.(chorro|escoba))/;
  Z.compara=(a,b)=>{const mal=[];for(const [o,y] of b){if(Z.ruido.has(o))continue;const x=a.get(o);if(!x){let p=o.parent;if(!b.has(p)||a.has(p))mal.push([o,'de más '+nombre(o)]);continue;}const i=x.findIndex((v,i)=>Math.abs(v-y[i])>(i>2&&i<10?.07:.03));if(i>=0)mal.push([o,'movido '+nombre(o)+'['+i+'] '+x[i].toFixed(3)+'→'+y[i].toFixed(3)]);}const figuras=new Set([...vivos].map(c=>c.root)),raiz=(o)=>{while(o.parent&&o.parent!==scene)o=o.parent;return o;};for(const o of a.keys())if(!b.has(o)&&!Z.ruido.has(o)&&!figuras.has(raiz(o))&&!peces.has(o))mal.push([o,'falta '+nombre(o)]);return mal.filter(([,n])=>!AIRE.test(n.replace(/^(movido|de más|falta) /,'')));};
  Z.aprende=(s)=>{const a=Z.foto();for(let i=0;i<s*30;i++){g.step(1/30,1/30,false);if(i%30===29)for(const [o] of Z.compara(a,Z.foto())){Z.ruido.add(o);if(o.isMesh&&o.parent===scene)for(const q of scene.children)if(q.geometry===o.geometry)Z.ruido.add(q);}}for(const o of scene.children)if(Number.isNaN(o.position.x))Z.ruido.add(o);};
  Z.libres=()=>[cat.ocupado&&'la gata',gorriones().some(b=>b.ocupado)&&'un gorrión',mariposas().some(f=>f.ocupado)&&'una mariposa',C.enCasualidad().length&&'una figura',C.sueltos().length&&'algo en el suelo',g.pan.manosA&&'las manos de Pan'].filter(Boolean).join(', ');
  /** Busca hora, tiempo y sitio en los que el director podría elegirla. Devuelve cómo, o null. */
  Z.prepara=async(id,{vacia=true,dia:pide}={})=>{
    const f=C.ficha(id),donde=f.donde||'calle',dia=pide||ESE[id]||SEDE[(f.estacion||['verano'])[0]];Z.dia(dia);if(!await Z.vete(donde==='calle'||donde==='obrador'?null:donde))return null;const R=g.R;C.cortaCasualidades();ARREGLA[id]?.();
    const c0=g.R.zone?[[g.pan.x,g.pan.z]]:[],P=g.R.zone?[...c0,...[0,2,-2,4,-4,6,-6].flatMap(z=>[0,-3,3,-6,6,-9,9].map(x=>[c0[0][0]+x,c0[0][1]+z]))]:PUESTOS[donde];
    for(const clima of f.clima||['sol','lluvia','viento'])for(const [a,b] of f.horas||[[9,18]])for(const h of [a+.25,(a+b)/2,b-.5]){
      R.weather=clima;R.spawns.length=0;R.orders.length=0;if(vacia&&!f.con){for(const s of [...R.stroll,...R.cust])s.ch.root.removeFromParent();R.stroll.length=R.cust.length=R.routine.length=0;R.slots.fill(null);}g.time(h);R.spawns.length=0;Z.calla();
      for(const [x,z] of P){g.tp(x,z,0);g.step(.7,1/30,false);R.spawns.length=0;Z.calla();if(C.cabria(id))return {id,dia,clima,h:+h.toFixed(2),x:+x.toFixed(1),z:+z.toFixed(1)};}
    }return null;
  };
  /** La lanza y la deja pasar; con `corta`, la para a esa altura. */
  Z.pasa=async(id,{corta,tope=60}={})=>{
    const R=g.R;for(let i=0;i<900&&!C.cabria(id);i++){g.step(1/30,1/30,false);R.spawns.length=0;}const antes=Z.foto(),n0=[...R.stroll],e=g.vida.lanza(id);let t=0;V.olvida();const max=corta??tope;
    while(e.viva&&t<max){g.step(1/30,1/30,false);t+=1/30;if(!R.zone)V.cuadro(1/30);if(R.time>19.3*60)R.time=19.3*60;R.spawns.length=0;if(g.ui.dialogOpen||g.ui.modalOpen)Z.calla();}
    const sola=!e.viva;if(corta!=null)C.cortaCasualidades();const V1=corta!=null?(V.casos.length=0,V.olvida(),true):V.limpio();
    // Lo que echó a volar o rodar acaba de caer, y los prestados vuelven a lo suyo.
    for(let i=0;i<45;i++){g.step(1/30,1/30,false);if(!R.zone)V.cuadro(1/30);}if(corta!=null)V.casos.length=0;
    // Y lo que tres segundos después sigue moviéndose es que se mueve solo; un lote entero apagado es que no sale en cuadro.
    const despues=Z.foto(),dudas=Z.compara(antes,despues),l=Z.libres();for(let i=0;i<90&&dudas.length;i++)g.step(1/30,1/30,false);const luego=Z.foto(),va=new Set(Z.compara(despues,luego).map(q=>q[0])),mal=dudas.filter(([o,n])=>!va.has(o)&&(luego.has(o)||n.startsWith('falta'))&&!(o.isMesh&&o.parent===scene&&(/\[10\]/.test(n)||/^C(one|ylinder)Geometry$/.test(o.geometry.type)))).map(q=>q[1]),raros=R.stroll.filter(s=>s.prestado||s.ch.guion?.casual).map(s=>s.nb);
    return {t:+t.toFixed(1),sola,vigia:V1===true?'':V1,resto:mal.slice(0,6),n:mal.length,libres:l,raros,gente:R.stroll.length-n0.length};
  };
};
const DIA='?test=1&rich&up&vida=mano&day=';
/** Avisos del vigía que son el chiste: se escurre, sale de debajo de un toldo, se lo come. */
const SABIDO={resbalon:/^RESBALA/,toldo:/^ENCIMA/,barralarga:/^(DE LA NADA|SE EVAPORA)/,migas:/^SE EVAPORA/,muneco:/^(DE LA NADA|SE EVAPORA)/,deshielo:/^(DE LA NADA|SE EVAPORA)/};
export async function casualidadesChecks({p,load,check}){
  if(process.env.RESTO)return resto({p,abre:(d)=>abre(d),load,check});
  async function abre(d){await load(DIA+d);await p.evaluate(`(${VIGIA})()`);await p.evaluate(`(${SOLO})()`);await p.evaluate(async()=>{game.S.tut=9;await (await import('./src/casualidades.js')).abreVida();game.R.weather='sol';for(const id of game.S.recipes)game.stock(id,6);});}
  await abre(9);
  const lista=await p.evaluate(()=>__solo.C.casualidades().map(id=>({id,donde:__solo.C.ficha(id).donde||'calle'})));
  const de=(d)=>lista.filter(q=>q.donde===d).map(q=>q.id),solo=process.env.SOLAS?.split(',');
  assert.ok(de('calle').length>=15,'Quince cosas en la calle como poco: '+de('calle').length);
  assert.ok(de('obrador').length>=10,'Diez detalles en el obrador: '+de('obrador').length);
  for(const z of ['huerta','rio','molino','fonda','home'])assert.ok(de(z).length>=3,z+': '+de(z).length);
  // ---------- una a una ----------
  // Lo que al vigía le parece raro y es el chiste: patina sentado, se aprietan bajo el toldo, un pan entero que pasa a ser dos mitades.
  const UNA=['farolero','muneco','deshielo'];
  const fallos=[],prueba=async(id,dia)=>{
    const r=await p.evaluate(async([id,dia,una])=>{
      const Z=__solo;if(dia)Z.estreno(dia);const como=await Z.prepara(id,{dia});if(!como)return {id,no:1};Z.ruido.clear();Z.aprende(6);const r=await Z.pasa(id),c=[];
      for(const k of [.12,.45,.8]){if(una)Z.estreno(como.dia);if(!await Z.prepara(id,{dia})){c.push('no cabe otra vez');break;}Z.aprende(2);const q=await Z.pasa(id,{corta:Math.max(.5,r.t*k)});c.push(q.libres||q.raros.join()||q.resto.join(' ; ')||'');}return {...como,...r,cortes:c};
    },[id,dia,UNA.includes(id)]);
    if(process.env.CUENTA)console.log(JSON.stringify(r));const v=r.no?'':r.vigia.split(' | ').filter(q=>q&&!SABIDO[id]?.test(q)).join(' | '),suyo=/^(de más|falta|movido) (muneco|dibujo)/,queda=r.resto?.filter(q=>!suyo.test(q)),
      m=r.no?'no cabe en ningún sitio':!r.sola?'no acaba en '+r.t+' s':r.t>42?'dura '+r.t+' s':v?v:r.libres?'se queda con '+r.libres:r.raros.length?'no devuelve a '+r.raros:queda.length?'deja '+queda.join(' ; '):r.cortes.flatMap(q=>q.split(' ; ')).filter(q=>q&&!suyo.test(q)).join(' · ');
    if(m)fallos.push(id+(dia?' (día '+dia+')':'')+': '+m);
  };
  for(const d of ['obrador','calle','huerta','rio','molino','fonda','home'])for(const id of de(d)){if(solo&&!solo.includes(id))continue;if(id==='muneco')for(const dia of [22,23,24,25,26,27,28])await prueba(id,dia);else await prueba(id);}
  assert.ok(!fallos.length,fallos.length+' de '+lista.length+'\n   '+fallos.join('\n   '));if(solo)return;
  await check('Cada una de las '+lista.length+' cabe en su hora, acaba sola, se corta por donde sea y no deja nada',()=>true);
  await resto({p,abre,load,check});
}

async function resto({p,abre,load,check}){
  // ---------- lo que se corta ----------
  await abre(16);
  await check('Al viajar, al rodar una escena y al cerrar no queda nada a medias, y los prestados siguen con lo suyo',async()=>{
    const Z=__solo,g=game,C=Z.C,mal=[],ya=(que,fuera)=>{const l=Z.libres().split(', ').filter(q=>q&&q!==fuera).join(', '),r=g.R.zone?[]:g.R.stroll.filter(s=>s.prestado).map(s=>s.nb);if(C.enMarcha().length||l||r.length)mal.push(que+': '+[C.enMarcha(),l,r].flat().filter(Boolean).join(' '));};
    const pon=async(una,s=7)=>{if(!await Z.prepara(una))throw Error('No cabe '+una+' · '+g.mode+' '+(g.rodando?.nombre||'')+' '+(g.R.time/60).toFixed(1)+' h '+g.R.weather+' '+g.pan.x.toFixed(1)+','+g.pan.z.toFixed(1)+' '+(g.R.zone||'')+' obra '+!!g.W.obra);g.vida.lanza(una);g.vida.lanza('mapa');g.step(s,1/30,false);if(C.enMarcha().length!==2)throw Error('No están las dos: '+C.enMarcha());};
    await pon('hojas');if(!await Z.vete('huerta'))return 'no llega a la huerta';ya('al viajar');await Z.vete(null);g.step(.2,1/30,false);ya('al volver');
    await pon('barralarga');g.asomaMigas();g.step(.6,1/30,false);if(!g.rodando)return 'no se asoma';ya('al rodar','las manos de Pan');for(let i=0;i<200&&g.rodando;i++){g.rodando.salta?.();g.step(.2,1/30,false);}
    await pon('escaparate');g.endDay();g.step(.3,1/30,false);ya('al cerrar');return mal.join(' | ')||true;
  });
  // ---------- la calle y Pan ----------
  await abre(9);
  const pone=()=>p.evaluate(()=>{const Z=__solo,g=game,R=g.R;for(const s of [...R.stroll,...R.cust])s.ch.root.removeFromParent();R.stroll.length=R.cust.length=R.routine.length=R.spawns.length=0;R.weather='sol';g.time(11);g.tp(-.4,4.4,0);window.L=[['lana',1.6,5.1],['brinco',3.2,4.4],['pua',-2.6,4.9],['zarza',-4.4,5.5]].map(([nb,x,z])=>{const s=g.vida.pasea(nb,x,z);s.t=1e6;return s.ch;});g.step(1,1/30,false);Z.calla();});
  await pone();
  await check('El olor de la hornada va de nariz en nariz, no todas a la vez',()=>{
    const g=game,t=new Map();g.vida.huele();for(let i=0;i<30*7;i++){g.step(1/30,1/30,false);for(const ch of L)if(!t.has(ch)&&ch.eco?.nariz>=0)t.set(ch,i/30);}
    const v=[...t.values()];return v.length===4&&v.every((q,i)=>!i||q-v[i-1]>.06)||v.map(q=>q.toFixed(2)).join(', ');
  });
  await check('Si Pan se da un golpe, primero se asustan y luego se ríen, y se les pasa',()=>{
    const g=game;g.step(2,1/30,false);g.vida.tropieza(-.4,4.4);const ri=new Set();for(let i=0;i<75;i++){g.step(1/30,1/30,false);for(const ch of L)if(ch.action==='rie'||ch.eco?.risa>=0)ri.add(ch);}let q=0;for(;q<50&&L.some(ch=>ch.action==='rie'||ch.eco?.risa>=0);q++)g.step(.1,1/30,false);
    return ri.size>=2&&q<50||ri.size+' se ríen'+(q<50?'':' y no paran');
  });
  await check('Con la bandeja por delante le abren paso y luego vuelven a su sitio',()=>{
    const g=game,k=(t)=>dispatchEvent(new KeyboardEvent('key'+t,{key:'d',code:'KeyD',bubbles:true})),ch=L[0];g.tp(-1.4,ch.z+.12,Math.PI/2);g.carry('hogaza');g.step(.3,1/30,false);const z0=ch.z,x0=ch.x;let m=0;
    const que=new Set();k('down');for(let i=0;i<46;i++){que.add([ch.action,ch.talking&&'habla',ch.ademan&&'ademan',ch.guion&&'guion',ch.vuelo&&'vuela',ch.casual?.absorto&&'absorto',ch.sit&&'sentada',ch.speed>.3&&'anda',ch.eco?.paso>=0&&'paso'].filter(Boolean).join('+'));g.step(1/30,1/30,false);m=Math.max(m,Math.hypot(ch.x-x0,ch.z-z0));}k('up');g.step(4,1/30,false);const v=Math.hypot(ch.x-x0,ch.z-z0);return m>.18&&v<.1||`se aparta ${m.toFixed(2)} y se queda a ${v.toFixed(2)} · Pan ${g.pan.x.toFixed(1)},${g.pan.z.toFixed(1)} ella ${x0.toFixed(1)},${z0.toFixed(1)} ${[...que].join(' / ')} modo ${g.mode} ${g.ui.dialogOpen} lleva ${!!g.R.carry}`;
  });
  // ---------- las casas ----------
  await load('?test=1&rich&up&tomas&day=8');
  await check('De noche solo hay luz donde hay alguien, y al cerrar la última en apagarse es la de Ulular',async()=>{
    const g=game,CINCO=['lana','brinco','pua','zarza','ulular'],{luces}=await import('./src/casas.js'),{paradero}=await import('./src/citas.js');g.S.tut=9;g.R.weather='sol';g.R.spawns.length=0;g.time(18.9);g.tp(0,5,0);for(let i=0;i<30*6;i++)g.step(1/30,1/30,false);
    const de=(q)=>luces().filter(l=>CINCO.includes(l.nb)&&l.on===q).map(l=>l.nb),mal=de(true).filter(nb=>paradero(nb)!=='casa');if(mal.length)return 'luz y nadie dentro: '+mal;const fuera=de(false).filter(nb=>paradero(nb)==='casa');if(fuera.length)return 'dentro y a oscuras: '+fuera;
    const t=g.R.today;t.bocas=[['barra','lana'],['hogaza','tejo'],['brioche','pua'],['mollete']];t.sold=4;t.income=36;g.R.orders=[];g.endDay();for(let i=0;i<400&&g.rodando?.nombre!=='anochece';i++){g.step(.1);await new Promise(r=>setTimeout(r,4));}if(g.rodando?.nombre!=='anochece')return 'no anochece';
    const orden=[];let antes=null,k=0;for(;k<40&&g.rodando?.nombre==='anochece';k+=.1){g.step(.1,1/30,false);const on=luces().filter(l=>l.on).map(l=>l.nb);if(antes)for(const nb of antes)if(!on.includes(nb))orden.push(nb);antes=on;if(on.length===1)break;}
    return antes.length===1&&antes[0]==='ulular'&&orden.length>4||`a los ${k.toFixed(0)} s: encendidas ${antes}, se apagan ${orden}`;
  });
  // ---------- la partida ----------
  await abre(9);
  await check('Lo que ya ha pasado hoy y lo pintado en las losas se guardan con la partida, y la oferta de la pizarra no se toca',async()=>{
    const g=game,Z=__solo;Z.estreno(9);g.R.weather='sol';g.S.tiza={dia:9,id:'hogaza',rec:'fresco',l:[]};g.S.losas=[{n:0,s:1,d:9}];g.vida.fijos();g.step(.3,1/30,false);const dibujo=g.scene.children.filter(o=>o.name==='dibujo'&&o.visible).length;
    if(!Z.C.toca||!await Z.prepara('mapa'))return 'no cabe el mapa';const antes=JSON.stringify(g.S.casual||null);if(!Z.C.toca('mapa'))return 'no empieza';Z.C.cortaCasualidades();const S=JSON.parse(JSON.stringify(g.S));
    g.step(1,1/30,false);const otra=Z.C.toca('mapa');Z.C.cortaCasualidades();return dibujo===1&&S.casual.hoy.includes('mapa')&&S.losas.length===1&&S.tiza.id==='hogaza'&&!otra||JSON.stringify({dibujo,casual:S.casual,antes,otra,tiza:S.tiza});
  });
  // ---------- los días ----------
  await load('?test=1&rich&up&vida&day=8');await p.evaluate(`(${VIGIA})()`);await p.evaluate(`(${SOLO})()`);
  await check('Dos críos la siguen un trecho si pasea pan caliente, y disimulan si se vuelve',()=>{
    const g=game,C=__solo.C,k=(t,q)=>dispatchEvent(new KeyboardEvent('key'+t,{key:q,code:'Key'+q.toUpperCase(),bubbles:true}));g.tp(-7,5.3,Math.PI/2);g.carry('hogaza');let e=null,cerca=0;
    // De un lado a otro de la calle, sin dejar de andar.
    let d='d';k('down',d);for(let i=0;i<30*26;i++){if(g.pan.x>7&&d==='d'){k('up','d');k('down',d='a');}if(g.pan.x<-7&&d==='a'){k('up','a');k('down',d='d');}g.step(1/30,1/30,false);if(!e&&C.enMarcha().includes('sequito'))e=C.enCasualidad();if(e&&C.enMarcha().includes('sequito')&&e.length===2&&e.every(c=>Math.hypot(c.x-g.pan.x,c.z-g.pan.z)<3.2))cerca+=1/30;}k('up',d);
    C.cortaCasualidades();return !!e&&cerca>3||(e?'los tuvo cerca '+cerca.toFixed(1)+' s':'no viene nadie');
  });
  await load('?test=1&rich&up&vida&day=8');await p.evaluate(`(${VIGIA})()`);await p.evaluate(`(${SOLO})()`);
  const dias=[];for(let i=0;i<3;i++)dias.push(await p.evaluate(async(primero)=>{
    const g=game,Z=__solo,C=Z.C,V=__calle;await C.abreVida();if(!primero){Z.calla();g.vida.next();for(let k=0;k<60&&(g.ui.dialogOpen||g.ui.modalOpen||g.rodando||g.mode!=='play');k++){Z.calla();g.rodando?.salta?.();g.step(.1,1/30,false);}}g.S.tut=9;g.R.orders.length=0;
    // Pan despacha, sale, entra y pasea: la mitad del día en la calle.
    const R=g.R,SITIOS=[[0,5,16],[0,-3,26],[-3,5.4,12],[4,5,14],[2.6,-2.4,26],[-6,5.2,14],[7,4.6,12],[-2.6,-2.2,26],[0,3.4,14]],dobles=new Set(),inicio=[];let t=0,max=0,antes=[];V.casos.length=0;V.olvida();
    for(let q=0;g.R===R&&!R.ended&&R.time<19.2*60;q++){const [x,z,s]=SITIOS[q%SITIOS.length];g.tp(x,z,0);V.olvida();
      for(let i=0;i<s*30&&!R.ended;i++){g.step(1/30,1/30,false);const n0=V.casos.length;V.cuadro(1/30);t+=1/30;
        // A un vecino que no se ve se le puede traer de donde esté.
        for(let c=V.casos.length;c-->n0;){const q=V.casos[c].split(' '),[a,b,u,w]=q.slice(-4).map(Number);if(q[0]==='SALTA'&&!Z.seVe(a,b,.05)&&!Z.seVe(u,w,.05))V.casos.splice(c,1);}if(g.ui.dialogOpen||g.ui.modalOpen)Z.calla();
        if(i%40===39)for(const c of R.cust)if(c.st==='wait'&&c.t>3){g.stock(c.want,1);g.serve(c,true);break;}
        const m=C.enMarcha().filter(id=>(C.ficha(id).donde||'calle')==='calle');max=Math.max(max,m.length);for(const id of m)if(!antes.includes(id))inicio.push([id,+t.toFixed(1)]);antes=m;
        if(i%15===0){const v=new Map();for(const ch of [...R.stroll.map(s=>s.ch),...R.cust.map(c=>c.ch),...C.enCasualidad(),...Object.values(g.vida.equipo())])if(ch?.root?.parent&&ch.root.visible){const n=ch.L.persona||ch;v.set(n,(v.get(n)||0)+1);}for(const [n,k] of v)if(k>1)dobles.add(n.L?'alguien':n);}
      }}
    const l=V.limpio();return {dia:g.S.day,clima:R.weather,cosas:inicio.map(q=>q[0]),cuando:inicio.map(q=>q[1]),max,dobles:[...dobles],vigia:l===true?'':l,diario:g.S.casual};
  },i===0));
  if(process.env.CUENTA)console.log(JSON.stringify(dias,null,1));
  for(const d of dias){
    const q='Día '+d.dia+' ('+d.clima+'): '+d.cosas.join(' ');assert.ok(d.cosas.length>=(d.clima==='lluvia'?2:4),'Pasan pocas cosas. '+q);assert.equal(new Set(d.cosas).size,d.cosas.length,'Se repite algo. '+q);
    assert.ok(d.max<=2,'Tres a la vez. '+q);assert.ok(d.cuando.every((t,i)=>!i||t-d.cuando[i-1]>4.5),'Sin respiro. '+q+' · '+d.cuando);assert.deepEqual(d.dobles,[],'En dos sitios a la vez. '+q);const v=d.vigia.split(' | ').filter(c=>c&&!(c.match(/casual:(\S+)/)?.[1].split('+')||[]).some(id=>SABIDO[id]?.test(c)));assert.deepEqual(v,[],q);
  }
  for(const [i,d] of dias.entries())if(i){const l=(q)=>q.cosas.filter(id=>id!=='farolero'),a=l(dias[i-1]),b=l(d);assert.ok(b.filter((id,k)=>id===a[k]).length<=b.length/3,'Dos días seguidos iguales: '+a+' / '+b);}
  await check('Tres días de calle: nada se repite en el día, ningún día es como el anterior, dos a la vez como mucho y nadie en dos sitios',()=>true);
}
