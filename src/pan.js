// Pan. El dibujo de la cara usa las coordenadas del meridiano delantero.
// El volumen y la silueta se construyen en el mismo espacio que sus articulaciones.
import {THREE as T,mat,G,mesh,group,blob,canvasTex,clamp} from './gfx.js';
import { combineGeometry } from './scenery.js';

const TAU=Math.PI*2;
const faceInk='#432031';
function oval(g,x,y,w,h,paint,angle=0){
  g.beginPath();g.ellipse(x,y,w,h,angle,0,TAU);g.fillStyle=paint;g.fill();
}
function fill(g,d,c){g.fillStyle=c;g.fill(new Path2D(d));}
function pen(g,d,c,w){g.lineWidth=w;g.strokeStyle=c;g.stroke(new Path2D(d));}
function wash(g,x,y,w,h,c){
  g.save();g.translate(x,y);g.scale(w,h);
  const a=g.createRadialGradient(0,0,.03,0,0,1);
  a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=a;g.fillRect(-1,-1,2,2);
  g.restore();
}
export function paintBaker(g,L,ex,gaze){
  const isart=L.who==='isart',focused=ex==='focused',wink=ex==='wink';
  const beard=L.beardC||'#7a5238';
  const happy=ex==='happy',blink=ex==='blink',wow=ex==='wow',sad=ex==='sad',talk=ex==='talk';
  const scale=g.canvas.width/512;g.scale(scale,scale);g.lineCap='round';g.lineJoin='round';
  const base=g.createLinearGradient(0,60,0,210);
  base.addColorStop(0,'#d78968');base.addColorStop(.31,'#ffcea8');
  base.addColorStop(.68,'#ffcdab');base.addColorStop(1,'#e69377');
  g.fillStyle=base;g.fillRect(0,0,512,256);
  g.translate(128,0);
  wash(g,0,133,91,70,'#ffe9c5bc');
  for(const s of [-1,1]){
    g.save();g.scale(s,1);
    wash(g,53,144,36,22,happy?'#f0504fca':'#f46b64ba');
    wash(g,54,143,23,11,'#ff797280');
    wash(g,39,113,24,17,'#b5604854');
    for(const [x,y,r] of [[22,143,1.3],[29,147,1.6],[35,143,1.1],[43,148,1.55],[48,144,1.25],[53,149,1.05]])
      oval(g,x,y,r,r*.9,'#b94b3387');
    oval(g,56,141,3.8,1.45,'#ffddd9ca',-.21);
    oval(g,63,140,1.5,1.2,'#fff6ddd6');
    // La ceja sube o se acerca al centro al cambiar de ánimo.
    g.save();g.translate(39,wow?87:happy?93:95);g.rotate(sad?.48:wow?.06:focused?-.34:-.11);
    if(isart)g.scale(1.16,1.42);
    fill(g,'M-13 1Q-11 -7 2 -5Q12 -4 17 2Q5 -2 -8 3Q-13 5 -13 1',isart?L.browC||'#583523':'#64302a');g.restore();
    g.translate(38,wow?121:122);
    if(isart)g.scale(.86,.87);
    if(blink||happy||(wink&&s===1)){
      pen(g,(happy||wink)?'M-13 2 Q-1 -16 15 1':'M-14 3 Q0 12 16 1',faceInk,5.3);
      if(!isart)pen(g,(happy||wink)?'M12 -1q6 0 8 -4':'M12 3q7 1 8 -2',faceInk,3.3);
    }else{
      if(wow)g.scale(1.05,1.12);
      if(sad)g.rotate(.15);
      const shape=new Path2D('M-16 0 C-16 -23 15 -24 17 -3 C19 21 -10 24 -15 9Q-16 5 -16 0');
      g.fillStyle='#fffbeb';g.fill(shape);
      g.save();g.clip(shape);g.translate(-1.5+s*gaze*4.3,focused?4:0);
      const iris=g.createLinearGradient(0,-12,0,17);
      iris.addColorStop(0,'#261626');iris.addColorStop(.52,'#57252b');iris.addColorStop(.87,'#a94e27');iris.addColorStop(1,'#ef9540');
      oval(g,0,0,14.4,18.3,faceInk);oval(g,0,0,12.9,16.9,iris);
      oval(g,0,-1.7,9,13,'#281522');
      pen(g,'M-7 12Q0 17 6 13','#ffbd5db8',2.4);
      oval(g,-s*5.2,-7,4.4,4.7,'#fffff8');oval(g,s*6.4,6.6,2.4,2.4,'#fffde8');
      oval(g,-s*1.1,-.8,1.25,1.25,'#fff7e6');g.restore();
      if(!isart)fill(g,'M-16 4 C-20 -20 1 -26 15 -15 Q19 -13 23 -18 Q23 -11 17 -10 Q22 -9 24 -12 Q23 -6 18 -6L17 2 C13 -18 -11 -19 -16 4',faceInk);
      pen(g,'M-8 16Q0 19 8 15','#9e483b9c',1.45);
      if(sad)oval(g,10,14,5,2.8,'#ceefff');
    }
    g.restore();
  }
  wash(g,0,140,14,9,'#ed836299');
  pen(g,'M-3.5 141 Q-1 144 3 141','#bc5d43',1.9);
  if(!isart){oval(g,-7,139,2.4,2.4,'#dd872b');oval(g,-7.7,138,1.15,1.15,'#fffbd9');}
  // Un rastro irregular de harina en la mejilla.
  fill(g,'M52 157 Q49 152 58 153 Q59 149 64 151Q70 148 69 152Q67 157 60 156Q55 159 52 157','#fff8dcde');
  for(const [x,y,r] of [[48,155,1.4],[67,146,1.2],[55,161,1.3],[64,158,.85]])oval(g,x,y,r,r,'#fffaf2d0');
  if(isart&&(L.beard||'corta')==='corta'){
    const chin=new Path2D('M-144 115 Q-107 138 -75 151 C-42 165 -35 143 0 147 C35 143 42 165 75 151 Q107 138 144 115L144 264H-144Z');
    g.fillStyle=beard;g.fill(chin);g.save();g.clip(chin);
    for(let i=0;i<34;i++)for(let j=0;j<7;j++){
      const x=-130+i*8+3*Math.sin(i+j),y=149+8*j+3*Math.cos(i-j);
      oval(g,x,y,1.09,2.8,(i+j)%3?'#3b1a1849':'#ffce8149',x*.006);
    }
    g.restore();
    oval(g,0,161,23,17,'#fac198');
  }else if(isart&&L.beard==='bigote'){
    for(const s of [-1,1]){
      g.save();g.scale(s,1);fill(g,'M0 148C7 138 21 153 29 144Q27 160 0 151Z',beard);g.restore();
    }
  }
  if(wow||talk||happy||wink){
    const lips=new Path2D(wow?'M-8 161C-9 146 9 146 8 161C8 174 -8 174 -8 161':
      happy?'M-20 153 Q-2 158 20 152 Q14 177 0 176 Q-14 175 -20 153':'M-15 156Q1 158 15 155 C13 172 -11 177 -15 156');
    g.fillStyle='#6b2432';g.fill(lips);
    g.save();g.clip(lips);oval(g,0,happy?175:170,13,7,'#ff8179');
    if(!wow)oval(g,-2,152,19,8,'#fffbef');g.restore();g.strokeStyle='#7d302e';g.lineWidth=2.1;g.stroke(lips);
  }else if(sad)pen(g,'M-11 164Q-2 152 11 163','#913d35',4);
  else if(focused)pen(g,'M-7 160 Q-2 156 7 159','#853531',4);
  else{
    pen(g,'M-15 156 Q0 170 16 155','#793035',4.1);
    pen(g,'M-17 157 l3 -3','#a7493d',2.3);
    oval(g,0,166,5,1.35,'#f89d84');
  }
}
let skull;
export function panSkull(){
  return skull??=blob((x,y,z,v)=>{
    const cheek=Math.exp(-((y+.22)**2)*14);
    return v.set(x*(.421+.019*cheek-.034*Math.max(0,-y)),y*.376,z*(.391+.023*cheek)+.014*Math.max(0,-y));
  },{ws:48,hs:32});
}

const shapes=new Map();
const geometry=(id,fn)=>{
  if(!shapes.has(id))shapes.set(id,fn());
  return shapes.get(id);
};
const ball=(parent,col,p,s,r,ws=Math.max(...s)<.043?8:12)=>
  mesh(G.sph(1,ws,ws<12?5:ws<15?7:10),mat(col),{parent,p,s,r});
const ring=(parent,col,p,radius,tube,rot,s)=>mesh(G.tor(radius,tube,6,radius<.1?18:24),mat(col),{parent,p,r:rot,s});

// Sección elíptica variable sobre una curva. El ancho puede terminar en punta.
// Los mechones y pliegues comparten sus vértices entre todas las prendas.
function sweep(path,normal,steps=14,n=10){
  const points=path.map(([x,y,z])=>new T.Vector3(x,y,z));
  const curve=new T.CatmullRomCurve3(points);
  const widths=new T.SplineCurve(path.map(p=>new T.Vector2(p[3],p[4]??p[3])));
  const pos=[],ix=[],N=new T.Vector3(...normal).normalize();
  for(let i=0;i<=steps;i++){
    const t=i/steps,P=curve.getPoint(t),D=curve.getTangent(t),size=widths.getPoint(t);
    const U=new T.Vector3().crossVectors(D,N).normalize(),V=new T.Vector3().crossVectors(U,D);
    for(let j=0;j<n;j++){
      const a=j*TAU/n,k=i*n+j,l=i*n+(j+1)%n;
      const p=P.clone().addScaledVector(U,Math.sin(a)*Math.max(.0005,size.x)).addScaledVector(V,Math.cos(a)*Math.max(.0005,size.y));
      pos.push(p.x,p.y,p.z);if(i<steps)ix.push(k,l,k+n,l,l+n,k+n);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setIndex(ix);geo.computeVertexNormals();return geo;
}
function strand(parent,id,path,normal,col,steps,n){
  const geo=geometry(id,()=>sweep(path,normal,steps,n));
  return mesh(geo,mat(col),{parent});
}
const tint=(hex,factor)=>new T.Color(hex).multiplyScalar(factor);
const darkHair='#48231c',red='#d52f34',gold='#faac30',cream='#fff0ce';
const heavyHats=new Set(['gorra','boina','gorro','panuelo','paja']);


// Superficie continua de la nuca a las puntas. Ondulaciones y reflejos
// siguen las mechas, aun cuando la cabeza gira.
function waves(length){
  const profile=[[.146,.35],[.278,.314],[.377,.234],[.437,.146],[.466,.045],
    [.472,-.069*length],[.451,-.157*length],[.46,-.252*length],[.497,-.357*length],
    [.486,-.428*length],[.427,-.485*length],[.368,-.498*length],[.31,-.457*length],
    [.271,-.367*length],[.332,-.146*length],[.325,.12]];
  const cols=64,pts=[],tris=[];
  for(let i=0;i<profile.length;i++)for(let j=0;j<=cols;j++){
    const [r,h]=profile[i],a=3.12*(j/cols-.5),t=clamp((i-3)/8,0,1);
    const wave=11.4*a+.51*Math.sin(5.5*a);
    const ridge=.52+.48*Math.cos(wave);
    const tips=.031*Math.cos(wave)+.038*Math.sin(6*a+1);
    const curl=t*.084*Math.sin(6*t+1.4*a);
    const dir=a+curl;
    const depth=(.039*ridge+.008*Math.cos(a*18))*(.6+.4*t);
    const radius=r+depth;
    pts.push(Math.sin(dir)*radius,h-t*t*t*tips,-.039-Math.cos(dir)*radius);
    if(i&&j){
      const k=i*(cols+1)+j;
      tris.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  geo.setIndex(tris);geo.computeVertexNormals();return geo;
}

// La parte alta y los rizos se agrupan por separado para que el pelo acompañe los giros.
const wigs=new Map();
function locks(style,hat,mobile){
  // La raíz es idéntica en los cuatro peinados.
  const key=mobile?'caida'+style+(style==='recogido'&&hat):'raiz'+hat;
  if(wigs.has(key))return wigs.get(key);
  const base=group(),front=[0,0,1];
  function lock(path,N,value=1,steps=15,n=12){
    const g=sweep(path,N,steps,n);
    const m=mesh(g,mat('#fff'),{parent:base});
    m.userData.ink=value;
    m.userData.rings=n;
  }
  const short=style==='recogido'||style==='coletas';
  if(!mobile){
    const cap=blob((x,y,z,v)=>{
      const phi=Math.atan2(x,z),a=Math.abs(phi),side=clamp((a-.75)/.6,0,1);
      const curtain=side*side*(3-2*side);
      const t=(.915+curtain*.96+.57*clamp((a-1.6)/1.3,0,1))*Math.acos(clamp(y,-1,1))/Math.PI;
      const r=Math.sin(t)*(1+.009*Math.sin(phi*19+t*1.1));
      return v.set(.465*r*Math.sin(phi),.012+(hat?.408:.443)*Math.cos(t),-.04+.458*r*Math.cos(phi));
    },{ws:54,hs:20});
    const scalp=mesh(cap,mat('#fff'),{parent:base});scalp.userData.ink=.72;
    // Flequillo con raya lateral. Los mechones se cruzan y afinan en las sienes.
    lock([[-.173,.313,.123,.005],[-.103,.325,.28,.092,.068],[.028,.268,.368,.086,.061],[.168,.215,.365,.071,.054],[.276,.191,.312,.046,.039],[.35,.206,.239,.002]],front,1.34,21);
    lock([[-.118,.365,.148,.002],[.066,.344,.265,.073,.054],[.242,.265,.275,.08,.063],[.357,.166,.221,.067,.053],[.407,.053,.177,.024,.021],[.413,.011,.133,.001]],front,1.08,18);
    lock([[-.167,.34,.147,.002],[-.197,.299,.262,.074,.061],[-.282,.219,.292,.074,.057],[-.357,.15,.235,.051,.041],[-.402,.14,.164,.002]],front,1.2);
    lock([[-.149,.299,.258,.003],[-.154,.258,.329,.035,.021],[-.128,.21,.362,.024,.017],[-.076,.164,.383,.001]],front,1.37,11,8);
    for(const s of [-1,1]){
      lock([[s*.31,.202,.18,.018],[s*.38,.126,.202,.067,.05],[s*.382,.035,.219,.043,.039],[s*.381,-.045,.23,.037,.034],[s*.356,-.13,.207,.004]], [s*.6,0,.8],1.16);
      lock([[s*.19,.307,.14,.004],[s*.35,.248,.122,.069,.061],[s*.426,.131,.068,.07,.07],[s*.446,.04,.031,.053,.058],[s*.437,-.116,-.053,.009]],[s,0,.1],.93);
    }
    if(!hat){
      lock([[.105,.409,-.035,.007],[.064,.479,-.001,.023,.023],[-.011,.51,.026,.016,.018],[-.067,.488,.052,.001]],front,1.3,10,8);
      lock([[.081,.415,-.07,.009],[.143,.47,-.025,.016,.014],[.191,.469,.003,.001]],front,1.1,8,7);
    }
  }else if(!short){
    const length=style==='media'?.67:1;
    const main=mesh(waves(length),mat('#fff'),{parent:base});
    main.userData.ink=1;main.userData.waves=true;
    for(const s of [-1,1]){
      lock([[s*.36,.18,-.038,.002],[s*.426,.073,-.059,.063,.071],
        [s*.446,-.124*length,-.092,.087,.074],[s*.429,-.25*length,-.046,.106,.08],
        [s*.46,-.38*length,.014,.078,.073],[s*.412,-.462*length,.066,.068,.064],
        [s*.354,-.43*length,.072,.002]], [s*.78,0,.62],1.18,20,11);
      // Dos mechones se recogen desde las sienes.
      lock([[s*.388,.147,-.093,.01],[s*.427,.097,-.213,.072,.048],
        [s*.35,.055,-.397,.076,.056],[s*.18,.003,-.504,.061,.05],
        [s*.03,-.014,-.535,.048,.036],[s*-.054,-.057,-.511,.003]],
        [s*.4,.26,-.77],1.47,18,10);
    }
  }else if(style==='coletas'){
    for(const s of [-1,1]){
      for(let j=-1;j<2;j++){
        const x=s*(.516+j*.047);
        lock([[s*.41,.03,-.05,.001],[s*.48,-.09,-.061,.077],[x,-.21,-.064+j*.05,.094,.1],
          [x+s*.018,-.331+j*.026,-.074+j*.055,.076,.085],[x+s*.083,-.377+j*.03,-.017,.002]],
          [0,0,1],1+.18*j,14,10);
      }
    }
  }else if(!hat){
    for(let i=0;i<6;i++){
      const a=i*TAU/6,dx=Math.sin(a),dz=Math.cos(a);
      lock([[0,.29,-.18,.003],[dx*.12,.391,-.17+dz*.12,.084],[dx*.12,.505,-.17+dz*.12,.095],[dx*.07,.57,-.17+dz*.064,.069],[0,.543,-.17,.003]],[0,1,.07],1+.19*Math.cos(i*2.3),12,9);
    }
  }
  if(!base.children.length){wigs.set(key,null);return null;}
  base.updateMatrixWorld(true);
  const geometry=combineGeometry(base.children),color=geometry.attributes.color;
  let start=0;
  for(const piece of base.children){
    const pos=piece.geometry.attributes.position,n=piece.userData.rings;
    for(let j=0;j<pos.count;j++){
      if(piece.userData.waves){
        const t=Math.floor(j/65)/11,a=3.12*((j%65)/64-.5);
        const strand=11.4*a+.51*Math.sin(5.5*a);
        const light=.88+.35*Math.cos(strand)+.09*Math.sin(2*strand+.8);
        const tint=light*(.67+.4*t),shine=Math.exp(-(((t-.73+.025*Math.cos(9*a))/.061)**2))*.52*light;
        color.setXYZ(start+j,tint+shine,tint+shine*.79,tint+shine*.62);
        continue;
      }
      const t=j/pos.count,u=n?Math.cos(TAU*(j%n)/n):0;
      const sheen=n?.84+.23*u+.05*Math.sin(2*TAU*(j%n)/n):1;
      const h=pos.getY(j),streak=(h-.027-Math.sin(pos.getX(j)*9)*.026)/.061;
      const value=piece.userData.ink*sheen*(.88+.20*Math.sin(t*Math.PI));
      const bang=(h-.27+pos.getX(j)*.19)/.027;
      const shine=(Math.exp(-streak*streak)*.87+Math.exp(-bang*bang)*.67)*Math.max(0,u);
      color.setXYZ(start+j,value+shine,value+shine*.79,value+shine*.66);
    }
    start+=pos.count;piece.geometry.dispose();
  }
  wigs.set(key,geometry);return geometry;
}

export function spectacles(head,id){
  const redFrames=id==='rojas';
  if(!redFrames&&id!=='redondas')return;
  const frame=redFrames?'#c9455a':'#e9dcc2';
  for(const s of [-1,1]){
    mesh(G.tor(.113,redFrames?.016:.012,7,30),mat(frame,{rough:.35}),{
      parent:head,p:[s*.194,.044,.38],r:[-.1,s*.42,0]});
    // La patilla se curva sobre la oreja y termina bajo el cabello.
    strand(head,'temple'+s,[[s*.291,.044,.335,.01],[s*.337,.046,.319,.013],
      [s*.408,.029,.223,.012],[s*.443,.021,.131,.011],[s*.431,-.018,.074,.005]],
      [0,1,0],frame,12,7);
    ball(head,gold,[s*.319,.045,.333],[.015,.014,.013]);
  }
  strand(head,'bridge',[[-.095,.049,.424,.012],[-.045,.067,.426,.012],
    [0,.072,.428,.012],[.045,.067,.426,.012],[.095,.049,.424,.012]],[0,0,1],frame,12,8);
}

export function isartDetails(head,L){
  for(const s of [-1,1]){
    ball(head,'#f8ae86',[s*.416,-.056,.088],[.058,.083,.061]);
    ball(head,'#dc795b',[s*.437,-.052,.128],[.032,.046,.026]);
  }
  ball(head,'#f69772',[0,-.045,.401],[.041,.029,.028]);
  const bandana=L.acc==='panuelo';
  const hat=group({parent:head,p:[0,bandana?-.039:-.056,bandana?.038:0],s:bandana?[.832,.883,.855]:.93});
  headdress(hat,L.acc);
}
export function panHair(head,L){
  const style=L.hair||'melena',hat=heavyHats.has(L.acc);
  const hair=L.hairC&&L.hairC!=='#33211c'?L.hairC:darkHair;
  const hairMat=mat(hair,{vc:true,rough:.66,rim:.155,side:T.DoubleSide});
  mesh(locks(style,hat,false),hairMat,{parent:head});
  const lower=locks(style,hat,true);
  if(lower){
    const fall=mesh(lower,hairMat,{parent:head});
    if(style==='melena'||style==='media'){
      const tie=group({parent:head});
      tie.add(fall);
      for(const s of [-1,1]){
        ball(tie,red,[s*.072,-.027,-.555],[.076,.064,.035],[0,0,s*.14]);
        ball(tie,'#ffb591',[s*.107,-.011,-.585],[.012,.013,.008]);
        strand(tie,'hair-tie'+s,[[0,-.015,-.55,.006],[s*.038,-.092,-.54,.034,.014],[s*.085,-.174,-.527,.031,.011],[s*.131,-.18,-.509,.002]],[0,0,1],red,9,7);
      }
      ball(tie,gold,[0,-.032,-.59],[.04,.04,.027]);
      head.userData.fall=tie;
    }else head.userData.fall=fall;
  }
  if(style==='coletas')for(const s of [-1,1]){
    ring(head,red,[s*.464,-.061,-.053],.091,.022,[1.56,0,s*.42]);
    ball(head,gold,[s*.495,-.04,.043],[.043,.044,.035]);
  }
  if(style==='recogido'&&!hat)ring(head,red,[0,.385,-.17],.16,.031,[1.57,0,0]);
  for(const s of [-1,1]){
    ball(head,'#f9b68c',[s*.407,-.052,.128],[.067,.092,.075]);
    ball(head,'#df805e',[s*.424,-.049,.174],[.041,.055,.033]);
    ball(head,gold,[s*.436,-.096,.18],[.027,.027,.027]);
    ring(head,gold,[s*.445,-.165,.17],.06,.014,[0,s*.74,-s*.13]);
    ball(head,'#fff2a1',[s*.465,-.208,.158],[.012,.013,.012]);
  }
  ball(head,'#ffb08c',[0,-.049,.405],[.024,.018,.017]);
  ball(head,'#ffc347',[-.032,-.051,.413],[.011,.011,.01]);
  if(L.acc==='diadema')ribbon(head);else if(L.acc)headdress(head,L.acc);
}
function ribbon(head){
  // Cinta de tela y nudo en un lado. El trigo de latón queda en el lado opuesto.
  const curve=[[-.42,-.01,-.16,.01,.015],[-.437,.102,-.066,.025,.055],[-.37,.284,.018,.035,.075],[-.195,.422,.073,.035,.074],[0,.458,.106,.031,.064],[.217,.407,.071,.032,.069],[.383,.272,.016,.034,.07],[.437,.102,-.066,.025,.055],[.42,-.01,-.16,.008,.01]];
  strand(head,'band',curve,[0,0,1],red,28,12);
  for(const s of [-1,1]){
    const trim=curve.slice(1,-1).map(([x,y,z],i)=>[x*1.044,y*1.044,z+s*.05,(i===0||i===6)?.0001:.005]);
    strand(head,'bandline'+s,trim,[0,0,1],'#ffb478',28,6);
  }
  const knot=group({parent:head,p:[-.335,.374,.124],r:[-.34,-.42,.58]});
  for(const s of [-1,1]){
    const curl=group({parent:knot,r:[.1*s,-.16*s,-s*.33]});
    ball(curl,red,[s*.098,.078,-.01],[.101,.092,.069],[0,0,-s*.31],16);
    ball(curl,'#a0222a',[s*.088,.068,.04],[.053,.021,.022],[0,0,s*.5]);
    ball(curl,'#ffeed0',[s*.122,.122,.052],[.017,.017,.01]);
    ball(curl,cream,[s*.168,.067,.032],[.012,.012,.01]);
  }
  ball(knot,'#f34236',[0,.023,.036],[.072,.067,.058]);
  strand(knot,'tail',[[0,.03,0,.01],[-.103,-.041,-.027,.049,.021],[-.178,-.076,.007,.052,.017],[-.237,-.064,.022,.001]],[0,0,1],red,11,8);
  ball(knot,'#ffa17b',[-.02,.051,.084],[.026,.009,.009],[0,0,.32]);
}


// Los sombreros apoyan sobre el flequillo. La banda también tapa la unión del moño.
function headdress(head,id){
  const hat=group({parent:head,p:[0,.315,-.022],r:[-.085,.02,-.058]});
  if(id==='gorro'){
    mesh(G.cyl(.285,.32,.151,32),mat(cream),{parent:hat,p:[0,.062,0]});
    ring(hat,'#ffb045',[0,.023,0],.313,.014,[1.57,0,0]);
    for(let i=0;i<7;i++){
      const a=i*TAU/7;
      ball(hat,'#fff9e9',[.21*Math.cos(a),.183,.21*Math.sin(a)],[.148,.158+.019*Math.cos(a*2),.148]);
    }
    ball(hat,'#fff9e9',[0,.218,0],[.209,.181,.21]);
    ball(hat,red,[0,.06,.313],[.064,.065,.016]);
    ball(hat,'#ffc252',[0,.06,.33],[.045,.027,.01],[0,0,.26]);
  }else if(id==='boina'){
    hat.rotation.z=-.233;hat.position.y=.36;
    ball(hat,'#514465',[0,.025,0],[.463,.157,.45],null,24);
    ring(hat,'#392c47',[0,-.041,0],.37,.042,[1.57,0,0]);
    ball(hat,'#392c47',[.028,.187,0],[.03,.04,.031]);
    ball(hat,gold,[.238,.01,.392],[.046,.046,.017],[0,.49,0]);
  }else if(id==='paja'){
    hat.position.y=.319;
    ball(hat,'#e1a255',[0,.061,0],[.386,.226,.389],null,24);
    ring(hat,'#be4d32',[0,.076,0],.376,.019,[1.57,0,0],[1,1,1.9]);
    ball(hat,'#f6cf83',[0,.005,.033],[.644,.048,.595],null,32);
    ring(hat,'#c78542',[0,0,.03],.619,.012,[1.57,0,0],[1.03,.954,1]);
  }else if(id==='gorra'){
    hat.position.set(0,.326,.003);
    ball(hat,'#e5af7e',[0,.005,-.012],[.448,.236,.442],null,24);
    ball(hat,'#87542e',[0,.238,-.016],[.045,.024,.044]);
    ball(hat,'#a96437',[0,-.005,.394],[.353,.04,.235],[.072,0,0],20);
    ball(hat,'#ffe7b0',[0,.085,.401],[.074,.071,.021],[-.42,0,0]);
    ball(hat,'#cd613b',[0,.085,.424],[.048,.032,.015],[-.42,0,.24]);
  }else if(id==='panuelo'){
    hat.position.set(0,.117,-.092);hat.rotation.x=-.715;
    const hood=geometry('hood',()=>new T.SphereGeometry(1,36,14,0,TAU,0,1.54));
    mesh(hood,mat('#d83833'),{parent:hat,s:[.507,.436,.481]});
    ring(hat,red,[0,.016,0],.49,.029,[1.57,0,0],[1.03,.983,1]);
    for(let i=0;i<14;i++){
      const a=i*TAU/14;
      ball(hat,cream,[Math.sin(a)*.492,.124,Math.cos(a)*.462],[.022,.022,.021]);
    }
    for(const s of [-1,1])ball(hat,red,[s*.101,.057,-.504],[.144,.064,.043],[.04,s*.47,s*.54]);
    ball(hat,'#ef4e36',[0,.02,-.515],[.071,.072,.054]);
  }else if(id==='flor'){
    const clip=group({parent:head,p:[.361,.215,.267],r:[-.33,.64,-.25]});
    for(let i=0;i<6;i++)ball(clip,'#ff8aa3',[Math.cos(i*TAU/6)*.079,Math.sin(i*TAU/6)*.079,0],[.056,.058,.032]);
    ball(clip,gold,[0,0,.03],[.058,.061,.041]);
  }else if(id==='lazo'){
    const clip=group({parent:head,p:[.245,.399,.153],r:[-.23,.36,-.45]});
    for(const s of [-1,1]){
      ball(clip,'#ec557b',[s*.102,.036,0],[.117,.12,.064]);
      ball(clip,'#ffb6bc',[s*.121,.014,.046],[.078,.045,.026]);
    }
    ball(clip,'#ff799b',[0,0,.04],[.073,.074,.049]);
  }
}


// Lienzo del mandil. La trama, el dobladillo a cuadros y las puntadas van en
// una sola textura para mantenerlos legibles al alejar la cámara.
let linen,linenShape;
function pinafore(body){
  if(!linen)linen=mat('#fff',{rough:.96,rim:.18,map:canvasTex(512,160,g=>{
    g.fillStyle='#ffefd2';g.fillRect(0,0,512,160);
    for(let i=0;i<512;i+=6){
      g.fillStyle=i%12?'#fff6dc88':'#bb804914';g.fillRect(i,0,3,160);
    }
    for(let j=0;j<4;j++)for(let i=0;i<64;i++){
      g.fillStyle=['#fff9e0','#f19d76','#c54230'][j%2+i%2];
      g.fillRect(i*8,115+j*8,8,8);
    }
    g.fillStyle='#c95439';g.fillRect(0,108,512,3);g.fillRect(0,150,512,4);
    g.strokeStyle='#c98958';g.lineWidth=2;g.setLineDash([6,4]);g.strokeRect(5,9,502,146);
    const fade=g.createLinearGradient(0,0,0,105);
    fade.addColorStop(0,'#812f2452');fade.addColorStop(.4,'#e68c4903');fade.addColorStop(1,'#ffb37c0a');
    g.fillStyle=fade;g.fillRect(0,0,512,107);
    for(const s of [-1,1]){
      g.save();g.translate(256,0);g.scale(s,1);
      const shadow=g.createLinearGradient(83,0,173,0);
      shadow.addColorStop(0,'#f8deb100');shadow.addColorStop(.6,'#ffe5be00');
      shadow.addColorStop(.8,'#b6774730');shadow.addColorStop(1,'#fff6ca00');
      g.fillStyle=shadow;g.fillRect(80,0,100,160);
      g.restore();
    }
  })});
  if(!linenShape){
    const x=36,y=7,g=new T.PlaneGeometry(1,1,x,y),p=g.attributes.position;
    for(let i=0;i<=y;i++)for(let j=0;j<=x;j++){
      const t=i/y,a=(j/x-.5)*3.54;
      const r=.264+.039*t+.009*Math.sin(Math.PI*t)+.012*t*Math.cos(a*7);
      const h=.494-.259*t+.04*t*Math.pow(Math.abs(a)/1.77,9)+.005*t*Math.cos(8*a);
      p.setXYZ(i*(x+1)+j,Math.sin(a)*r,h,Math.cos(a)*r);
    }
    g.computeVertexNormals();linenShape=g;
  }
  mesh(linenShape,linen,{parent:body});
  // Pan dorado cosido en el centro.
  const bun=group({parent:body,p:[0,.393,.302],r:[-.145,0,.13]});
  ball(bun,'#a64c27',[0,0,0],[.105,.068,.025]);
  ball(bun,'#f1a32b',[0,.006,.007],[.096,.058,.027]);
  for(let i=-1;i<=1;i++)ball(bun,'#ffdfa1',[i*.042,.027-Math.abs(i)*.005,.03],[.01,.026,.008],[0,0,-.52],8);
  for(const s of [-1,1])ball(bun,'#743625',[s*.039,-.012,.03],[.009,.01,.006],null,8);
  strand(bun,'smile',[[-.018,-.015,.034,.004],[0,-.023,.035,.005],[.018,-.015,.034,.004]],[0,0,1],'#763319',5,5);
}

export function workwear(L,body,arms,legs){
  const shirt=L.stripes?'#de5242':L.tee||'#fff5dc',denim=L.legs||L.peto||'#5f8fc4',size=L.who==='isart'?1.045:1;
  const uniform=group({parent:body,s:[size,1,size]});
  pinafore(uniform);
  const tie=L.who==='isart'?'#317768':'#dd342e';
  // Pañuelo anudado y extremos sueltos.
  ring(uniform,tie,[0,.703,0],.174,.043,[1.41,0,.034],[1.13,1.07,1.02]);
  ring(uniform,tie,[0,.722,0],.138,.049,[1.62,0,-.056],[1.1,1,1]);
  ball(uniform,tie,[.035,.681,.191],[.082,.042,.044],[-.3,0,-.26]);
  const knot=group({parent:uniform,p:[.045,.672,.233],r:[-.35,.05,.06]});
  for(const s of [-1,1]){
    strand(knot,'scarf'+s,[[0,0,.002,.006],[s*.049,-.041,.006,.034,.016],[s*.068,-.074,.023,.026,.011],[s*.083,-.103,.029,.001]],[0,0,1],tie,8,8);
    ball(knot,cream,[s*.058,-.057,.029],[.022,.005,.006],[0,0,.59*s],8);
  }
  ball(knot,tie,[0,-.007,.009],[.044,.042,.034]);
  const shoe=L.shoe||'#fff5e3';
  for(let i=0;i<2;i++){
    const s=i*2-1;
    // Mangas abullonadas, puño, pulgar y costura del pantalón.
    ball(arms[i],shirt,[0,-.057,0],[.101,.113,.105]);
    ring(arms[i],L.tee||cream,[0,-.136,0],.079,.021,[1.57,0,0]);
    ring(arms[i],tint(shirt,.7),[0,-.112,0],.086,.008,[1.57,0,0]);
    if(L.stripes)ring(arms[i],cream,[0,-.055,0],.101,.011,[1.57,0,0]);
    ball(arms[i],L.skin,[-s*.044,-.284,.06],[.044,.054,.042],[.1,0,-s*.42],10);
    // Mocasines de trabajo con suela de goma, cordones cruzados y trabilla.
    mesh(G.cyl(.093,.095,.044,16),mat(tint(denim,1.31)),{parent:legs[i],p:[0,-.103,0]});
    ring(legs[i],tint(denim,.64),[0,-.123,0],.089,.007,[1.57,0,0]);
    ball(legs[i],shoe,[0,-.183,.038],[.106,.074,.142]);
    ball(legs[i],'#ae5c32',[0,-.226,.036],[.112,.037,.15]);
    ball(legs[i],'#f4b35e',[0,-.214,.037],[.113,.037,.152]);
    ball(legs[i],tie,[0,-.149,-.081],[.026,.041,.018]);
    for(const t of [-1,1])ball(legs[i],L.shoe==='#3a3440'?cream:'#d5894b',[0,-.131,.114],[.056,.008,.009],[.25,t*.44,0],9);
    ball(uniform,'#9b4c23',[s*.104,.621,.193],[.034,.035,.017]);
    ball(uniform,gold,[s*.104,.626,.2],[.03,.031,.022]);
    ball(uniform,cream,[s*.11,.635,.218],[.009,.009,.006],null,8);
  }
  ring(uniform,cream,[0,.497,0],.263,.026,[1.57,0,0],[1,1,1.22]);
  ring(uniform,'#df744a',[0,.484,0],.286,.005,[1.57,0,0]);
  const bow=group({parent:uniform,p:[0,.471,-.276],r:[0,0,.09]});
  for(const s of [-1,1]){
    ball(bow,cream,[s*.108,.008,-.012],[.107,.071,.047],[0,.03,s*.34]);
    ball(bow,'#e8b786',[s*.086,.008,-.048],[.069,.026,.013],[0,0,s*.34]);
    strand(bow,'bow'+s,[[0,.013,0,.004],[s*.058,-.064,-.025,.037,.012],[s*.096,-.147,.003,.038,.015],[s*.139,-.159,.022,.002]],[0,0,-1],cream,10,7);
  }
  ball(bow,'#ffe2ac',[0,0,-.044],[.049,.057,.044]);
}


// Las puntas siguen a la cabeza con retardo. Se mide el giro en el arco
// corto para que cruzar ±π no dé un latigazo al pelo.
export function animateHair(ch,dt,mv,s,c,still){
  const u=ch.head.userData,rot=u.fall.rotation;
  const yaw=ch.root.rotation.y+ch.headYaw;
  const delta=yaw-(u.lastYaw??yaw);
  u.lastYaw=yaw;
  if(still){rot.set(0,0,0);return;}
  if(dt<=0)return;
  const turn=clamp(Math.atan2(Math.sin(delta),Math.cos(delta))/dt,-7,7);
  const reach=ch.L.hair==='coletas'?1.24:1;
  const k=1-Math.exp(-dt*12);
  const toss=clamp((ch.body.scale.y-1)*.52,-.045,.07);
  rot.x+=k*(.069*mv+(.023*mv*s*c)+toss-.31*ch.body.rotation.x-rot.x);
  rot.y+=k*(-.016*turn+.029*mv*c-rot.y);
  rot.z+=k*(reach*(.012*Math.sin(ch.t*2.1)+.105*s*mv+.009*turn)-rot.z);
}
