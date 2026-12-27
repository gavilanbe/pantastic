// El remanso de Don Espino. El lecho, la orilla y las plantas usan el
// mismo contorno. Cada pato nada en coordenadas locales del estanque.
import {THREE as T, rnd, mat, basic, mesh, group, G, canvasTex, scene, light} from './gfx.js';
import {Carving} from './grove.js';
import {pasoMigas, come, suelta, limpiaMigas} from './migas.js';
import {place, block, ball, rod, pot, rim, lantern, red, cream, honey, dark, oak, cedar, sea} from './still.js';
const {cos,sin,PI}=Math,tau=PI*2;
const shore=(a,t=1)=>{
  const k=t*(1+.057*cos(3*a+.3)+.046*sin(5*a+.4)+.036*cos(7*a-1.6));
  return [2.713*k*cos(a),2.052*k*sin(a)];
};
function basin(p,state){
  const n=96, count=11;
  const sculpt=new Carving(),uv=[];
  const base=sculpt.point(0,.097,0,'#1c8199');uv.push(0,0);
  const swatch=['#1b7b95','#2086a1','#268daa','#2796ae','#2ba7bb','#36b5bc','#52c6be','#75d8bd','#a4e5be','#c9edc3','#79c498'];
  const radii=[.15,.28,.39,.5,.61,.71,.815,.9,.946,.98,1.005];
  for(let j=0;j<count;j++){
    const f=radii[j];
    for(let i=0;i<n;i++){
      const a=i*tau/n,[x,z]=shore(a,f);
      const q=sculpt.point(x,.097,z,swatch[j],.93+.14*cos(a*3+f)-.09*sin(a*8-f*4)),l=i===n-1?q+1-n:q+1;
      uv.push(f*cos(a),f*sin(a));
      if(!j)sculpt.idx.push(base,l,q);
      else sculpt.idx.push(q-n,l,q,q-n,l-n,l);
    }
  }
  const geo=sculpt.geometry();
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const water=mat('#fff',{vc:true,rough:.56,rim:.12,nocache:true});
  // Reflejos de cielo, anillos en los bajíos y destellos en la corriente.
  // Se dibujan en una única pasada, también en el modo de bajo consumo.
  const patch=water.onBeforeCompile;
  water.customProgramCacheKey=()=> 'migas-laguna-1';
  water.onBeforeCompile=function(sh){
    patch.call(this,sh);
    sh.uniforms.uStream=state.clock;sh.uniforms.uRain=state.rain;
    sh.vertexShader='varying vec4 vBrook;\n'+sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vBrook=vec4(position.xz,uv);');
    sh.fragmentShader='varying vec4 vBrook; uniform float uStream; uniform float uRain;\n'+
    sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=vBrook.xy;
      float t=uStream;
      float ripple=sin(5.*p.y+1.91*t+1.1*sin(3.2*p.x+t))+.31*sin(13.*p.x+12.*p.y-t);
      float bank=length(vBrook.zw)+.011*ripple;
      float crest=sin(28.*p.y+1.7*sin(3.5*p.x+p.y*1.25+t*.52)+t*1.85+1.3*ripple);
      float w=sin(8.6*p.x+11.*p.y+t*.87)+.47*sin(4.5*p.y+t);
      float cloud=sin(p.x*3.+ripple*.34-t*.21)+.53*cos(4.8*p.y+sin(p.x*4.)+.24*ripple);
      diffuseColor.rgb+=vec3(.039,.10,.135)*smoothstep(.42,.56,cloud);
      diffuseColor.rgb+=vec3(.015,.043,.049)*(crest+.6*ripple);
      float ray=smoothstep(.78,.97,crest)*smoothstep(.72,1.36,w);
      float foam=(1.-smoothstep(.002,.012,abs(bank-.962)))*smoothstep(-.4,.29,w)
           +.5*(1.-smoothstep(.001,.009,abs(bank-.909)))*smoothstep(.4,.96,-w);
      diffuseColor.rgb+=vec3(.75,.91,1.)*(ray*.78+foam*.85);
      if(uRain>.1){
        vec2 st=p*3.1;
        float age=fract(t*1.8+dot(floor(st),vec2(.738,.451)));
        diffuseColor.rgb+=.37*(1.-age)*(1.-smoothstep(.008,.04,abs(length(fract(st)-.5)-age*.46)));
      }
    `);
  };
  mesh(geo,water,{parent:p,cast:false});
  return water;
}
function banks(p){
  const rock=new Carving(),grass=new Carving(),r=rnd(10226);
  const ledges=[[.988,.029,'#94684b'],[.993,.133,'#a36b51'],[1.004,.177,'#e1aa6e'],[1.029,.184,'#f4cd8a'],[1.058,.173,'#ced96f'],[1.084,.144,'#92c352'],[1.117,.035,'#69a447'],[1.143,-.011,'#609746']];
  for(let j=0;j<ledges.length;j++){
    for(let i=0;i<96;i++){
      const [radius,y,c]=ledges[j],a=i*tau/96,[x,z]=shore(a,radius);
      const dy=.042*cos(a*6.0)+.024*sin(a*13);
      const v=rock.point(x,y+(j===7?0:dy),z,c,.98+.085*cos(6*a));
      const b=i===95?v-95:v+1;
      if(j)rock.idx.push(v-96,b,v,v-96,b-96,b);
    }
  }
  // Piedras de musgo, parches de juncos y flores de iris. Se deja una
  // pequeña playa al pie del banco y otra frente a la senda del río.
  for(let j=0;j<51;j++){
    const a=j*tau/51+.057*r(),[x,z]=shore(a,1.017);
    const bare=sin(a)>.94||cos(a)>.92||cos(a)<-.972;
    const h=(.113+r()*.225)*(bare?.56:1),b=.158+r()*.212;
    const c=['#a89884','#cab59b','#b2a898','#968b81','#d1b894'][j%5];
    if(j%6!==3){
      rock.oval(x,.098,z,b*.83,h,b,c,8,5,a,.113,j%3===0?'#abbe63':'#f3d9b8');
      if(!bare&&j%3===0)rock.oval(x+.026,h+.069,z,b*.702,h*.32,b*.74,'#67ac45',8,4,a,.079,'#bad642');
    }
    const [sx,sz]=shore(a+.082,.971);
    rock.oval(sx,.098,sz,b*.52,h*.54,b*.56,'#9b795a',7,4,a,.085,'#efd29a');
    if(bare)continue;
    grass.clump(x*1.043,.12,z*1.045,.266+r()*.26,a,j%3?'#388765':'#7ab739');
    if(j%4<=1){
      for(let i=0;i<3;i++){
        const X=x*1.067+(r()-.5)*.25,Z=z*1.074+(r()-.5)*.25,H=.274+r()*.262;
        grass.stem(X,.11,Z,X,H,Z,.013,.011,'#478e47',4);
        grass.bloom(X,H,Z,.077+r()*.058,['#fff8df','#ffbc39','#ae9dff','#ff8169'][Math.floor(j/4)%4],.45+r()*.55,i+.23);
      }
    }
  }
  for(const a of [-2.84,-2.62,-2.26,-.97,-.66,.47,2.38,2.16]){
    const [x,z]=shore(a,.966);
    for(let i=0;i<4;i++){
      const X=x+r()*.241-.12,Z=z+r()*.22-.1,dx=r()*.206-.103,h=(.516+r()*.432)*(z>0?.68:1);
      grass.stem(X,.096,Z,X+dx,h,Z,.019,.012,'#698c35',5);
      grass.oval(X+dx,h,Z,.041,.134,.041,'#8e4625',6,5,0,0,'#dc9141');
      for(let k=0;k<4;k++)grass.leaf(X,.087,Z,i+1.6*k,r()*.263+.12,h*(.45+r()*.31),.053,k%2?'#4c9d47':'#a2c83f',.112);
    }
  }
  rock.mount(p,{cast:true,rim:.11});
  grass.mount(p,{sway:.057,rim:.14,side:T.DoubleSide});
  const lilies=new Carving();
  for(const [x,z,r,a] of [[-1.61,.91,.27,.54],[-1.28,1.23,.17,2.2],[1.18,1.345,.247,3],[1.68,1.1,.16,2],[2.25,.214,.19,1],[-2.21,-.37,.175,5],[-2.12,-.719,.21,.7],[1.88,-1.099,.19,2]]){
    const q=lilies.point(x,.116,z,'#418744');
    for(let j=0;j<17;j++){
      const th=a+j*.358;
      const i=lilies.point(x+cos(th)*r,.138+.012*sin(4*th),z+sin(th)*r,'#9ac748');
      if(j)lilies.idx.push(q,i,i-1);
    }
    if(r>.2){
      lilies.bloom(x,.154,z,r*.675,'#f16a9a',.15,a,8);
      lilies.bloom(x,.178,z,r*.488,'#ffdedb',.18,a+.34,7);
    }
  }
  lilies.mount(p,{rim:.18});
}

// Un palomar flotante con el mismo tejado de terracota que el obrador.
function shelter(p,W){
  const h=place(p,.856,0,-1.613,-.23,.92);
  for(let j=0;j<8;j++){
    const x=(j-3.5)*.184;
    block(h,x,.26,.061,.18,.083,1.03,j%3===1?'#e4aa64':oak,.012);
    for(const z of [-.38,.503])ball(h,x,.303,z,.016,.009,.016,dark);
  }
  for(const x of [-.644,.643])for(const z of [-.32,.456]){
    pot(h,x,.211,z,.064,.073,.408,cedar,9);rim(h,x,.36,z,.069,.018,cream);
    pot(h,x,.423,z,.064,.064,.036,honey,10);
  }
  block(h,0,.586,-.056,1,.628,.751,'#ffdb8d',.045);
  for(let j=0;j<6;j++)block(h,0,.363+j*.102,-.043,1.015,.082,.752,j%2?'#ffc766':'#ffd788',.013);
  // Hastial y puerta de arco.
  for(let j=0;j<5;j++)block(h,0,.894+j*.096,-.045,1.04-j*.204,.112,.716,'#ffe9b5',.012);
  for(const d of [-1,1]){
    block(h,d*.345,1.086,-.035,.887,.082,1.015,dark,.014,[0,0,d*-.688]);
    for(let j=0;j<6;j++){
      const z=-.483+j*.177;
      block(h,d*.337,1.142,z,.9,.091,.181,j%2?'#e35638':'#f47641',.026,[0,0,d*-.688]);
    }
    block(h,d*.34,1.113,.504,.92,.116,.094,cream,.033,[0,0,-d*.688]);
    block(h,d*.458,.596,.347,.071,.556,.071,sea);
  }
  rod(h,[0,1.423,-.583],[0,1.423,.556],.066,red);
  ball(h,0,1.422,.564,.074,.074,.074,honey);
  for(const [u,col,z] of [[.285,sea,.346],[.213,'#442630',.365]]){
    block(h,0,.467,z,u*2,.312,.045,col,.012);
    ball(h,0,.613,z,u,u,.035,col);
  }
  block(h,0,.318,.424,.574,.058,.278,cream);
  for(const d of [-1,1])ball(h,.28*d,.56,.407,.028,.028,.019,honey);
  ball(h,0,1.066,.36,.113,.113,.04,sea);
  rim(h,0,1.066,.385,.117,.022,honey,true);
  rod(h,[-.204,1.436,.032],[-.204,1.854,.032],.021,dark);
  // Veleta con forma de pato.
  ball(h,-.205,1.786,.032,.144,.082,.071,honey);
  ball(h,-.112,1.879,.034,.084,.085,.081,'#ffe286');
  ball(h,-.103,1.892,.108,.014,.014,.011,dark);
  ball(h,-.032,1.86,.037,.063,.029,.045,red);
  lantern(h,-.574,.304,.193,.536);
  const lamp=mat('#ffd558',{emissive:'#ffb53b',ei:.3,nocache:true});
  W.lamps.push(lamp);ball(h,0,1.066,.41,.084,.085,.023,lamp);
}

function falls(p,state){
  const r=rnd(521),cliff=new Carving(),fern=new Carving();
  const g=place(p,-.853,0,-1.685,.23);
  for(const d of [-1,1]){
    for(let i=0;i<5;i++){
      const x=d*(.37+(i%2)*.188+r()*.115),z=-.124+(i%3)*.286,y=.618-.093*i;
      cliff.oval(x,y-.19,z,.269+r()*.117,.265,.296,'#876b60',8,5,x,.134,'#d7b797');
      cliff.oval(x,y+.017,z,.225,.114,.231,'#518c43',8,4,z,.15,'#afd351');
      if(i%2===0)fern.clump(x,y+.06,z,.314+r()*.241,i,'#7cba34');
    }
    cliff.oval(d*.216,.287,-.109,.467,.515,.414,'#715752',9,6,d,.12,'#ba9b82');
    cliff.oval(d*.232,.74,-.105,.409,.15,.382,'#54943f',9,4,d,.084,'#aad16b');
    for(let j=0;j<4;j++)fern.bloom(d*(.38+r()*.26),.776+r()*.16,.04+r()*.244,.107,j%2?'#f397a1':'#fff4c4',.71,r()*5);
  }
  cliff.mount(g,{cast:true});
  fern.mount(g,{sway:.039,side:T.DoubleSide});
  // Lámina que se curva al abandonar la piedra. La espuma corre por sus UV.
  const sheet=new Carving(),uv=[];
  const arc=[[-.01,.881],[.165,.861],[.29,.839],[.377,.729],[.442,.535],[.496,.322],[.54,.136],[.665,.112]];
  for(let i=0;i<arc.length;i++)for(let j=0;j<9;j++){
    const [z,y]=arc[i];
    const v=sheet.point((j-4)*(.052+i*.002),y+.009*cos(j*3),z+.025*sin(j),j===0||j===8?'#fbffff':'#7bdfed');
    uv.push(j/8,1-i/7);
    if(i&&j)sheet.idx.push(v-10,v-1,v,v,v-9,v-10);
  }
  const geo=sheet.geometry();geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  state.flow=canvasTex(128,256,c=>{
    c.fillStyle='#87e6ef';c.fillRect(0,0,128,256);
    for(let k=0;k<52;k++){
      const x=r()*128,y=r()*256,h=r()*85+9;
      c.fillStyle=k%3?'#ebffff94':'#ffffffd9';
      for(const d of [0,-256]){c.beginPath();c.roundRect(x,d+y,2+r()*6,h,4);c.fill();}
    }
  },{repeat:[1,1]});
  mesh(geo,mat('#fff',{map:state.flow,vc:true,rough:.4,emissive:'#438e94',ei:.36}),{parent:g,cast:false});
  const froth=new Carving();
  for(let j=0;j<27;j++){
    const h=.053+r()*.053;
    froth.oval((r()-.5)*.81,.062+r()*.09,(r()-.5)*.22,h,h*.73,h,'#c4f6ed',6,4,0,0,'#fff');
  }
  state.foam=froth.mount(g);state.foam.position.set(0,.067,.568);
}

const model=new Map();
const plumes={
  macho:['#bb997a','#1c5453','#2ca071','#764131','#ffbd1a','#384858'],
  hembra:['#a86738','#a15c34','#d4924e','#ffcf81','#ff9726','#7f452d'],
  blanco:['#ffebc5','#ffe6be','#fffdf2','#fffbec','#ff9116','#ddb57a'],
  pollo:['#fdb52b','#ffbc28','#fff485','#ffe67b','#f79224','#f3a229']
};
function plumage(type){
  if(model.has(type))return model.get(type);
  const [base,dark,top,bib,bill,tip]=plumes[type];
  const body=new Carving(),face=new Carving(),fin=new Carving();
  const mallard=type==='macho',chick=type==='pollo',cream=type==='blanco';
  body.oval(0,.139,-.043,.237,.194,.359,base,14,9,0,0,cream?'#fff':chick?top:'#ffe0ad');
  body.oval(0,.162,.169,.207,.168,.184,bib,11,7);
  for(const d of [-1,1]){
    body.oval(d*.062,.204,-.32,.087,.079,.161,tip,8,5,d*.13,0,cream?'#fff':base);
    body.oval(d*.064,.248,-.389,.077,.068,.099,base,7,5,d*.29,0,cream?'#fff':top);
  }
  body.oval(0,.27,.15,.135,.194,.132,dark,10,6);
  if(mallard)body.oval(0,.313,.152,.151,.081,.152,'#fff9e2',10,5);
  // Mejillas anchas, ojos de cristal y pico en dos piezas.
  face.oval(0,0,0,.191,.184,.185,dark,15,10,0,0,top);
  face.oval(-.031,.15,-.044,.078,.073,.102,top,9,5);
  face.oval(.048,.15,-.033,.067,.052,.082,top,9,5);
  if(!mallard)face.oval(0,-.044,.039,.181,.122,.152,chick?'#ffe170':'#ffe0a4',11,7,0,0,cream?'#fffef2':chick?'#fff59b':'#ffce87');
  face.oval(0,-.061,.193,.094,.035,.092,'#b75126',10,5);
  face.oval(0,-.033,.195,.107,.041,.105,bill,11,6,0,0,'#ffcc42');
  for(const d of [-1,1]){
    face.oval(d*.129,.026,.13,.033,.044,.035,'#281629',8,6);
    face.oval(d*.135,.044,.156,.012,.014,.013,'#fffef4',6,4);
    face.oval(d*.142,-.033,.136,.031,.016,.018,mallard?'#fdad55':'#f9926f',7,4,d*.84);
    face.oval(d*.038,-.001,.23,.008,.006,.011,'#a95928',5,3);
  }
  fin.oval(0,0,-.032,.062,.105,.209,base,10,6,0,0,cream?'#fff':chick?'#fff98b':'#dbab72');
  for(let j=0;j<3;j++)fin.oval(0,.047-j*.045,-.111+j*.032,.062,.041,.108-j*.011,
    mallard&&j===0?'#306c9c':cream?'#fff9e5':j===1?tip:bib,7,4);
  const shapes=[body.geometry(),face.geometry(),fin.geometry()];
  model.set(type,shapes);return shapes;
}
let wake;
function ripples(){
  return wake ||= canvasTex(256,256,g=>{
    const f=g.createRadialGradient(128,132,18,128,132,74);
    f.addColorStop(0,'#0a385bb8');f.addColorStop(1,'#084b6900');
    g.fillStyle=f;g.fillRect(0,0,256,256);
    g.strokeStyle='#e7ffffec';g.lineCap='round';
    for(let j=0;j<2;j++)for(const d of [-1,1]){
      g.save();g.translate(128,136);g.scale(d,1);
      g.lineWidth=j?2:4;g.beginPath();g.ellipse(0,-j*17,51+j*17,76+j*12,0,-1.1+j*.21,.82-j*.57);
      g.stroke();g.restore();
    }
    for(let i=0;i<7;i++){
      g.beginPath();g.arc(104+sin(i*4.32)*44,18+i*5,1.9+i%3,0,tau);g.stroke();
    }
  });
}
export function duck(p,kind,sc,i){
  const [shape,mask,wing]=plumage(kind);
  const skin=mat('#fff',{vc:true,rough:.68,rim:.25});
  const g=group({parent:p,s:sc});
  const body=group({parent:g});
  mesh(shape,skin,{parent:body,cast:false});
  const neck=group({parent:body,p:[0,.295,.144]}),head=mesh(mask,skin,{parent:neck,p:[0,.148,.057],cast:false});
  const wings=[-1,1].map(s=>mesh(wing,skin,{parent:body,p:[s*.203,.199,-.047],r:[0,.18*s,-.18*s],cast:false}));
  const wet=mat('#fff',{map:ripples(),transparent:true,opacity:.91,rough:1,rim:0});
  wet.depthWrite=false;
  const ring=mesh(G.plane(1.48,1.48),wet,{parent:p,r:[-PI/2,0,0],cast:false});
  const a=1.1+i*tau/3;
  return {g,ring,body,neck,head,wings,kind,sc,a,x:cos(a),z:sin(a)*.69,yaw:0,dab:0,dabT:2.4+i*3};
}
export function swim(d,t,i,speed,dip,flap){
  const {g,ring,sc}=d;
  g.position.set(d.x,.083+.013*sin(t*3+i),d.z);
  g.rotation.y=d.yaw;g.rotation.z=.049*sin(t*2.7+i*2);
  d.body.rotation.x=dip*.956+.04*sin(t*2.2+i);
  d.neck.rotation.x=.11*sin(t*1.95+i)-dip*.16;
  d.head.rotation.y=sin(t*1.3+i)*.396;
  d.head.rotation.z=.085*sin(2.4*t+i)+flap*.2;
  for(let k=0;k<2;k++)d.wings[k].rotation.z=(k?1:-1)*(-.23+flap*(.67+.46*sin(t*23)));
  ring.position.set(d.x,.111,d.z);
  ring.rotation.z=d.yaw;
  ring.scale.setScalar(sc*(.928+.07*sin(3.43*t+i)+.09*speed));
}
export function pondGarden(W){
  const p=group({parent:scene,p:[12,0,8.6]});
  const s=W.lagoon={clock:{value:0},rain:{value:0},wave:0,mesa:0,dx:0,dz:1};
  W.pond=basin(p,s);banks(p);shelter(p,W);falls(p,s);
  const band=s.band=group({parent:p});
  W.ducks.push(duck(band,'macho',1.16,0),duck(band,'hembra',1.08,1),duck(band,'blanco',1.025,2));
  W.ducklings=Array.from({length:6},(_,i)=>duck(band,'pollo',.586,i));
  W.ducklings.forEach(d=>d.g.visible=d.ring.visible=false);
  W.duckFeedT=0;
  W.pondPos=[12,8.6];W.pondRadius=2.76;
  W.circles.push([12,8.6,W.pondRadius]);
}
export function greetDucks(W,x,z){
  const s=W.lagoon,n=Math.max(.001,Math.hypot(x-12,z-8.6));
  s.wave=5.8;s.watch=true;s.fromX=x;s.fromZ=z;s.dx=(x-12)/n;s.dz=(z-8.6)/n;
}
export function updatePond(W,dt,o){
  const s=W.lagoon;
  if(!o.gentle)s.clock.value+=dt;
  const t=s.clock.value;
  s.rain.value=+!!o.rain;
  s.flow.offset.y=t*1.05;
  s.foam.position.y=.069+.017*sin(t*5);s.foam.scale.x=1+.088*sin(t*4.3);
  W.duckFeedT=Math.max(0,W.duckFeedT-dt);
  s.wave=Math.max(0,s.wave-dt);
  if(s.coro){limpiaMigas(W);return s.coro(dt,t,swim);}
  pasoMigas(W,dt,o);
  const feeding=W.duckFeedT>0,visit=feeding||s.wave>0,banco=feeding&&!(s.wave>0); // sin nadie en la orilla, el pan viene del banco
  for(let i=0;i<3;i++){
    const d=W.ducks[i];if(d.fuera){suelta(d);continue;}if(come(W,d,i,dt,t,o,swim))continue;
    // Tres carriles en un anillo común. Se conserva la separación al
    // dirigirse hacia la orilla, en lugar de cruzar el refugio.
    d.a+=dt*(o.gentle?.113:.281);
    const a=d.a+.125*sin(d.a*2+i);
    let x=1.59*cos(a),z=.806*sin(a)+.073;
    if(visit){
      const vx=banco?.971:s.dx,vz=banco?-.24:s.dz;
      const shift=(i-1)*.92;
      x=1.417*(vx*cos(shift)-vz*sin(shift));
      z=.812*(vz*cos(shift)+vx*sin(shift))+.081;
    }
    const dx=x-d.x,dz=z-d.z,r=Math.hypot(dx,dz);
    const k=Math.min(1,dt*(visit?1.39:.99),dt*(visit?1.42:.746)/Math.max(r,.01));
    d.x+=dx*k;d.z+=dz*k;
    const target=visit&&r<.29?Math.atan2(banco?1:s.dx,banco?-.3:s.dz):Math.atan2(dx,dz);
    const diff=target-d.yaw;
    d.yaw+=Math.atan2(sin(diff),cos(diff))*(1-Math.exp(-dt*5.71));
    d.dabT-=dt;
    if(d.dabT<=0){d.dabT=5.81+i*.686;d.dab=1.48;}
    d.dab=Math.max(0,d.dab-dt);
    const dip=visit?0:sin(PI*d.dab/1.48);
    const flap=visit&&r<.36?Math.max(0,sin(3*t+i*1.92)):0;
    swim(d,t,i,r*k/Math.max(dt,.001),o.gentle?0:dip,o.gentle?0:flap);
  }
  // Distancia real entre polluelos, independiente de la frecuencia de dibujo.
  let prev=W.ducks[1];
  for(let i=0;i<W.ducklings.length;i++){
    const d=W.ducklings[i];if(!d.g.visible)break;if(d.fuera){suelta(d);continue;}
    if(come(W,d,i,dt,t,o,swim)){prev=d;continue;}
    const dx=prev.x-d.x,dz=prev.z-d.z,r=Math.hypot(dx,dz),gap=i?.388:.557;
    const step=Math.min(1,dt*6)*Math.max(-.11,r-gap)/Math.max(.01,r);
    d.x+=step*dx;d.z+=step*dz;
    const diff=Math.atan2(dx,dz)-d.yaw;
    d.yaw+=Math.atan2(sin(diff),cos(diff))*(1-Math.exp(-dt*6.92));
    swim(d,t,i+3,.52,0,0);prev=d;
  }
}

