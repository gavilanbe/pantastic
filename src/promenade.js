// Lugares de paso y luces de la tarde en Migas.
import {THREE as T,mat,G,mesh,scene,group,rnd} from './gfx.js';
import {block,place,pot,rod,ball,rim,lantern,cream,red,honey,sea,dark,oak,cedar} from './still.js';
import {Carving} from './grove.js';
import {montaNoche,pasoNoche} from './noche.js';
const {cos,sin,PI}=Math,tau=PI*2;

export function parkSeat(parent){
  for(const d of [-1,1]){
    const x=d*.627;
    rod(parent,[x,.42,.189],[x,.667,.124],.029,'#30474a');
    rod(parent,[x,.667,.124],[x,.712,-.278],.034,'#30474a');
    block(parent,x,.707,-.047,.118,.069,.51,oak,.016,[-.076,0,0]);
    ball(parent,x,.76,-.312,.051,.056,.049,honey);
    for(const y of [.72,.919])ball(parent,x,y,-.261,.023,.023,.013,honey);
    block(parent,x,.058,0,.131,.078,.571,'#30474a');
  }
  block(parent,0,.933,-.267,.364,.08,.019,honey,.011);
  for(let i=-1;i<=1;i++)ball(parent,i*.082,.935,-.249,.013,.028,.011,dark,[0,0,-.55]);
}

function riverWalk(){
  // Pasarela sobre el desagüe, antes del cambio de zona. Las barandillas
  // terminan en la orilla para dejar libre el cruce al naranjo.
  const g=place(scene,2,0,13.43);
  const channel=new Carving(),r=rnd(53128);
  for(let j=-10;j<56;j++){
    const x=(j-22)*.381,z=.117*sin(x*1.83)+Math.max(0,Math.abs(x)-7.93)**2*.338;
    for(const [i,d] of [-.61,-.543,-.411,.135,.479,.568,1.14,1.51].entries()){
      const y=[.008,.079,.053,.046,.046,.047,.061,.009][i];
      const c=['#80ad4c','#cdb578','#92d792','#51c6be','#45a2bd','#49a6c4','#51b9ae','#b2b368'][i];
      const q=channel.point(x,y,d+z,c);
      if(i&&j>-10)channel.idx.push(q-9,q-8,q-1,q-1,q-8,q);
    }
  }
  // Piedras y vegetación después de cerrar la cuadrícula del arroyo.
  for(let j=-10;j<56;j++){
    const x=(j-22)*.381,z=.117*sin(x*1.83)+Math.max(0,Math.abs(x)-7.93)**2*.338;
    if(Math.abs(x)<.915)continue;
    const h=.077+r()*.13;
    channel.oval(x,.072,z-.557,.213,h,.111+r()*.133,'#a08b69',8,4,0,.094,'#d7c698');
    if(j%2===0)channel.clump(x,.097,z-.625,.34,j,'#78a746',6);
    if(j%4===0)channel.bloom(x,.303,z-.64,.142,j%3?'#ffc34b':'#ff9677',.51,j);
    for(let i=0;i<2;i++)channel.oval(x+r()*.56,.056,z+r()*.927-.203,.069+r()*.202,.008,.015,'#ceffea',6,2);
  }
  channel.mount(g);
  for(let i=0;i<13;i++){
    const z=-.751+i*.151,y=.104+.044*cos((z-.13)*3.18);
    block(g,0,y,z,1.71,.104,.143,i%3?'#d48a4a':'#e5a564',.014);
    for(const s of [-1,1])ball(g,s*.624,y+.054,z,.021,.011,.021,dark);
  }
  for(const s of [-1,1]){
    const x=s*.775;
    for(const z of [-.657,.177,.997]){
      pot(g,x,.396,z,.072,.088,.772,cedar,9);pot(g,x,.781,z,.089,.092,.063,honey,9);
      rim(g,x,.575,z,.078,.026,cream);
      if(z<0)lantern(g,x,.81,z,.736);
    }
    for(let i=0;i<12;i++){
      const pt=j=>[x,.635-.151*sin(j*PI/6)**2,-.657+j*.138];
      rod(g,pt(i),pt(i+1),.027,cream);
    }
  }
}

function verge(x,z,length,dir,seed,kind){
  const flower=new Carving(),r=rnd(seed);
  const colors=kind===1?['#ea6146','#fff4ba','#ffce46']:kind===2?['#8e76d0','#ffe2d8','#9bb9ff']:['#ffc237','#ff872d','#ffffdf'];
  for(let i=0;i<length*5;i++){
    const dx=(i/5-length*.5)+(r()-.5)*.24,dz=(r()-.5)*.481;
    const h=.26+r()*.25;
    flower.clump(dx,0,dz,.174+r()*.152,r()*PI,i%2?'#539954':'#79ab37',6);
    if(i%3===0)continue;
    flower.stem(dx,0,dz,dx+.049,h,dz,.016,.009,'#579042',5);
    if(kind===2&&i%2){
      for(let j=0;j<5;j++)flower.oval(dx+.046+.022*sin(j*3),h-.136+j*.057,dz,.059-j*.006,.049,.052,'#8062bf',5,3,0,0,'#dda9ff');
    }else flower.bloom(dx+.049,h,dz,.091+r()*.074,colors[i%5%3],.47+r()*.78,i,kind===1?5:7);
  }
  const m=flower.mount(scene,{sway:.087,side:T.DoubleSide});
  m.position.set(x,0,z);m.rotation.y=dir;
}

function haystack(){
  const p=place(scene,-16.31,0,-1.62,-.147);
  for(const [x,y,z,turn] of [[-.42,.385,.026,.13],[.248,.364,-.076,.002],[0,.973,-.123,.266]]){
    const bale=place(p,x,y,z,turn);
    pot(bale,0,0,0,.369,.366,1.014,'#e3aa42',14,[PI/2,0,0]);
    for(const v of [-.506,.506]){
      for(let k=1;k<5;k++)rim(bale,0,0,v,.074*k,.019,k%2?'#f8cb58':'#c88738',true);
      ball(bale,0,0,v,.078,.076,.022,'#c5802d');
    }
    for(const v of [-.289,.289])rim(bale,0,0,v,.369,.023,cream,true);
  }
  rod(p,[1.36,.041,.44],[1.04,1.253,.3],.027,cedar);
  for(let i=-1;i<2;i++)rod(p,[1.305+i*.097,.16,.428],[1.268+i*.092,.512,.392],.014,'#665457');
  rod(p,[1.178,.514,.391],[1.36,.514,.391],.021,'#665457');
}

function spring(W){
  // Chorros en arco. El brillo recorre las curvas al llenarse la fuente.
  const g=W.fountainWet,arc=new Carving(),foam=new Carving();
  const path=[];
  for(let j=0;j<8;j++){
    const a=PI*.25*j,dx=cos(a),dz=sin(a);
    const point=t=>[dx*(.496+.667*t),1.275+.778*t-1.6*t*t,dz*(.496+.667*t)];
    for(let k=0;k<11;k++)arc.stem(...point(k/11),...point((k+1)/11),.027,.026,'#8bdceb',5);
    for(let k=0;k<7;k++)foam.oval(dx*1.179+sin(k*2.4)*.123,.466+.023*cos(k),dz*1.179+cos(k*2.4)*.13,.061,.049,.06,'#e5ffff',6,3);
    path.push(point);
  }
  arc.mount(g,{rim:.37});
  foam.mount(g);
  const beads=new T.InstancedMesh(G.sph(1,6,4),mat('#fffef6',{emissive:'#6cdee9',ei:.44}),24);
  beads.frustumCulled=false;beads.visible=false;g.add(beads);
  W.spouts={path,beads,mt:new T.Matrix4()};
}
export function promenade(W){
  riverWalk();haystack();spring(W);montaNoche(W);
  for(const args of [[-12.14,-.452,3.41,0,5,1],[-16.11,-.448,2.8,0,9,3],[-13.73,7.061,2.35,1.52,8,2],[-8.48,10.15,2.275,.45,9,1],[-15.17,9.49,2.67,1.433,6,1],[-18.81,5.97,2.57,.15,9,3],[6.68,8.869,1.19,.47,7,2],[5.16,6.67,1.617,.05,12,1],[3.36,12.81,2.45,.02,3,1],[.19,12.88,1.714,.146,52,2],[15.673,7.61,2.394,1.56,36,2],[17.78,1.946,2.69,.176,93,1],[-6.371,10.735,2.16,-.1,43,1],[14.39,-2.31,1.968,.16,14,2],[7.976,1.219,1.18,1.61,3,3]])verge(...args);
}

export function updatePromenade(W,t,o){
  pasoNoche(W,t,o);
  W.spouts.beads.visible=W.fountainWet.visible&&!o.zone&&!o.gentle;
  if(W.spouts.beads.visible){
    const {path,beads,mt}=W.spouts;
    for(let i=0;i<24;i++){
      const a=(t*1.238+i*.327)%1;
      const [x,y,z]=path[i%8](a);
      beads.setMatrixAt(i,mt.makeScale(.036,.054,.037).setPosition(x,y,z));
    }
    beads.instanceMatrix.needsUpdate=true;
  }
}
