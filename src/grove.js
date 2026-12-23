// Vegetación de Migas. Cada conjunto se talla al cargar en coordenadas
// locales. Los colores y la sombra entre hojas quedan en los vértices.
import {THREE as T, canvasTex, rnd, mat, mesh, group, scene} from './gfx.js';
import {tileInstances} from './scenery.js';
const {cos,sin,PI}=Math,turn=PI*2,colors=new Map();
function ink(c){
  if(c.isColor)return c;
  if(!colors.has(c))colors.set(c,new T.Color(c));
  return colors.get(c);
}
export class Carving {
  xyz=[];rgb=[];idx=[];
  point(x,y,z,c,f=1){
    this.xyz.push(x,y,z);
    const col=ink(c);
    return this.rgb.push(col.r*f,col.g*f,col.b*f)/3-1;
  }
  geometry(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3));
    g.setIndex(this.idx);g.computeVertexNormals();g.computeBoundingSphere();
    return g;
  }
  mount(parent,opts={}){
    const {cast=false,sway=0,rough=.86,rim=.18,side=T.FrontSide}=opts;
    return mesh(this.geometry(),mat('#fff',{vc:true,sway,rough,rim,side}),{parent,cast});
  }
  // Anillos de sección variable, sin costura en los polos.
  oval(x,y,z,w,h,d,c,n=8,m=5,twist=0,lobes=0,top=c){
    const ca=cos(twist),sa=sin(twist),shade=new T.Color();
    const start=this.point(x,y-h,z,c,.65);
    for(let j=1;j<m;j++){
      const v=PI*(j/m-.5),f=sin(v),r=cos(v);
      shade.copy(ink(c)).lerp(ink(top),(f+1)*.5);
      for(let i=0;i<n;i++){
        const a=i*turn/n,k=r*(1+lobes*(.55*sin(a*5+v*2)+.32*sin(a*3+v)+.3*cos(4*v+1)));
        const dx=cos(a)*w*k,dz=sin(a)*d*k;
        const u=this.point(x+ca*dx-sa*dz,y+h*(f+k*lobes*.41*sin(3*a+1)),z+ca*dz+sa*dx,shade,.89+.18*f+lobes*.4*sin(a*4+v*3));
        const l=i===n-1?u-n+1:u+1;
        if(j===1)this.idx.push(start,u,l);
        else this.idx.push(u-n,u,l-n,l-n,u,l);
      }
    }
    const end=this.point(x,y+h,z,top,1.08);
    for(let i=0;i<n;i++)this.idx.push(end-n+i,end,end-n+(i+1)%n);
  }
  stem(x,y,z,bx,by,bz,r,R,c,n=6){
    const dir=new T.Vector3(bx-x,by-y,bz-z).normalize();
    const side=new T.Vector3(Math.abs(dir.y)>.96?1:0,Math.abs(dir.y)>.96?0:1,0).cross(dir).normalize();
    const out=new T.Vector3().crossVectors(side,dir);
    for(let i=0;i<n;i++){
      const a=i*turn/n,u=cos(a),v=sin(a);
      const dx=u*side.x+v*out.x,dy=u*side.y+v*out.y,dz=u*side.z+v*out.z;
      const p=this.point(x+dx*r,y+dy*r,z+dz*r,c,.68+.085*sin(a*3));
      this.point(bx+dx*R,by+dy*R,bz+dz*R,c,1+.09*sin(a*3));
      const q=i===n-1?p-2*n+2:p+2;
      this.idx.push(p,p+1,q,q,p+1,q+1);
    }
  }
  // Hoja plegada. La arista de la nervadura recoge la luz.
  leaf(x,y,z,a,len,rise,w,c,curl=.045){
    const u=cos(a),v=sin(a);
    const pt=(f,s,h,b)=>this.point(x+u*f*len-v*s*w,y+rise*f+h,z+v*f*len+u*s*w,c,b);
    const root=pt(0,0,0,.54),l=pt(.42,1,curl,.81),r=pt(.42,-1,curl,.68);
    const m=pt(.54,0,curl+w*.43,1.12),tip=pt(1,0,0,1.19);
    this.idx.push(root,l,m,l,tip,m,m,tip,r,root,m,r);
  }
  bloom(x,y,z,r,c,tilt=.64,rot=0,count=6,eye='#ffad23'){
    const s=sin(tilt),k=cos(tilt);
    for(let i=0;i<count;i++){
      const a=turn*i/count+rot,u=cos(a),v=sin(a);
      const p=(f,w,h,b)=>{
        const dx=r*(f*u-w*v),dz=r*(f*v+w*u);
        return this.point(x+dx,y+dz*(-s)+k*h*r,z+dz*k+s*h*r,c,b);
      };
      const a0=p(.04,0,0,.56),l=p(.54,.27,.12,1),t=p(.88,.19,.24,1.15),b=p(.98,0,.29,1.16),q=p(.88,-.19,.24,1),e=p(.54,-.27,.12,.87),m=p(.57,0,.23,1.06);
      this.idx.push(a0,l,m,l,t,m,t,b,m,b,q,m,q,e,m,e,a0,m);
    }
    if(eye)this.oval(x,y+r*.17*k,z+r*.17*s,r*.326,r*.266,r*.31,eye,6,3);
  }
  clump(x,y,z,h,a,c,n=7){
    for(let j=0;j<n;j++){
      const k=h*(.75+.28*cos(j*3));
      this.leaf(x,y,z,a+j*2.4,k*(.5+.55*j/n),k*(1-.63*j/n),k*.176,c,k*.21);
    }
  }
}

const barks=new Map(),crowns=new Map();
function hardwood(seed){
  if(barks.has(seed))return barks.get(seed);
  const a=new Carving(),r=rnd(3421+seed),bark='#955332',gold='#ba7241';
  const dx=(r()-.5)*.24;
  a.stem(0,-.04,0,dx,.37,0,.31,.192,bark,10);
  a.stem(dx,.34,0,-dx,.91,.08,.2,.153,gold,10);
  a.stem(-dx,.87,.08,.06,1.84,0,.16,.11,bark,9);
  for(let i=0;i<6;i++){
    const angle=i*turn/6+.195,ux=cos(angle),uz=sin(angle);
    a.stem(dx,.235,0,ux*.51,.012,uz*.51,.139,.032,i%2?gold:bark);
    a.stem(-dx,.8+r()*.36,.07,.87*ux,1.52+r()*.25,.75*uz,.106,.063,i%2?bark:gold);
    a.stem(dx+ux*.18,.36,uz*.18,-dx+ux*.143,.86,.08+uz*.143,.021,.009,'#763f28',4);
    a.clump(.32*ux,.02,.32*uz,.235,angle,i%2?'#7db64c':'#478f5a',6);
  }
  a.oval(-dx,.675,.198,.071,.104,.04,bark);
  a.oval(-dx,.686,.224,.044,.059,.02,'#5a3327');
  for(let i=0;i<4;i++){
    const f=i===0?1:.6;
    const x=-.245+i*.107,z=.29+r()*.12;
    a.stem(x,.02,z,x,.146*f,z,.041,.035,'#ffdea4');
    a.oval(x,.152*f,z,.093*f,.067*f,.094*f,seed%2?'#e26f3e':'#f3ad3a');
    a.oval(x+.03*f,.19*f,z+.05*f,.017,.013,.019,'#fff0c1',5,3);
  }
  const geo=a.geometry();barks.set(seed,geo);return geo;
}
const foliage={
  naranjo:['#176d58','#48a953','#90ca48','#c5dc57'],
  alamo:['#327354','#71b74d','#a7d452','#deed7b'],
  almendro:['#ad515c','#f68995','#ffbdaf','#ffe8d1'],
  cipres:['#135955','#248766','#5bb876','#a4d75b']
};
function canopy(type,seed){
  const key=type+seed;
  if(crowns.has(key))return crowns.get(key);
  const a=new Carving(),proxy=new Carving(),r=rnd(499+seed*196),[deep,mid,lime,sun]=foliage[type];
  const slender=type==='cipres',tall=type==='alamo',pink=type==='almendro';
  function cluster(x,y,z,w,h,d,idx){
    const high=y>(tall?2.45:2.05);
    const base=high?mid:deep, lit=high?lime:mid;
    a.oval(x,y,z,w,h,d,base,13,8,idx*.79,.12,lit);
    proxy.oval(x,y,z,w*1.04,h*1.04,d*1.04,base,8,5);
    // Brotes escalonados que sobresalen de la silueta.
    for(let i=0;i<9;i++){
      const az=i*2.4+idx*.64,lat=r()*1.47-.43,cs=cos(lat),sn=sin(lat),cx=cos(az),cz=sin(az);
      const X=x+cx*cs*w*.881,Y=y+sn*h*.936,Z=z+cz*cs*d*.89;
      const b=(.158+r()*.139)*Math.min(1.02,w+.35);
      const c=sn>.38?lit:base,u=sn>.61?sun:sn>-.12?lime:mid;
      a.oval(X,Y,Z,b,b*.77,b*.95,c,6,4,az,.059,u);
      if(i%2===0||sn>.35){
        for(let k=-1;k<=1;k++){
          const ang=az+k*.82;
          a.leaf(X+cx*b*.42,Y+b*.49,Z+cz*b*.42,ang,b*1.27,b*(.34+sn*.34),b*.318,k===0?u:lit,b*.35);
        }
      }
      if(pink&&i%3===0)a.bloom(X+cx*b*.58,Y+b*.57,Z+cz*b*.78,.102,'#fff5dc',.87,r()*4,5);
    }
  }
  if(slender){
    for(let j=0;j<4;j++)cluster(.06*j,.96+j*.754,0,.565-j*.085,.814-j*.028,.54-j*.076,j);
  }else{
    const w=tall?.796:1;
    for(let i=0;i<5;i++){
      const angle=i*turn/5+seed*.46;
      const size=(.582+r()*.132)*w;
      cluster(.802*w*cos(angle),1.69+r()*.41,.764*w*sin(angle),size,size*(tall?1.17:.90),size,i);
    }
    cluster(-.18,2.38,-.1,.91*w,tall?1.02:.724,.91*w,5);
    cluster(.36,2.49,.31,.645*w,tall?.83:.591,.66*w,6);
    cluster(-.12+seed*.081,tall?3.21:2.874,-.12,.664*w,tall?.862:.55,.669*w,7);
    if(type==='naranjo'){
      // Los frutos cuelgan de la parte visible de las ramas exteriores.
      for(let i=0;i<5;i++){
        const az=i*turn/5+seed*.46;
        for(let j=0;j<3;j++){
          const u=cos(az+(j-1)*.216),v=sin(az+(j-1)*.216);
          const f=j===2?1.318:1.393,x=u*f,y=1.592+j*.213+.114*r(),z=v*f;
          const radius=j===1?.149:.119;
          a.oval(x,y,z,radius,radius*1.06,radius,'#ef5d0c',8,5,0,0,'#ffcf24');
          a.oval(x-.048,y+.062,z+radius*.79,.019,.025,.02,'#fff1a8',5,3);
          a.leaf(x,y+radius,z,az+.85,.167,.044,.058,'#2d8e37',.055);
          a.leaf(x,y+radius,z,az-1.09,.192,.019,.07,'#67ac30',.06);
        }
      }
    }
  }
  const shape=a.geometry(),pos=shape.attributes.position;
  const uv=new T.BufferAttribute(new Float32Array(pos.count*2),2);
  for(let i=0;i<pos.count;i++)uv.setXY(i,.48+pos.getX(i)*.338+pos.getZ(i)*.074,.34*pos.getY(i)-.23*pos.getZ(i));
  shape.setAttribute('uv',uv);shape.userData.silhouette=proxy.geometry();
  crowns.set(key,shape);return shape;
}
const crownM=new Map();
export function orchard(W,x,z,s,kind,seed){
  const type=kind==='alamo'&&[6,8,18,62,73].includes(seed)?'almendro':kind;
  const g=group({parent:scene,p:[x,0,z],s,r:[0,sin(seed*8)*.6,0]});
  mesh(hardwood(seed%3),mat('#fff',{vc:true,rough:.91,rim:.08}),{parent:g,s:kind==='cipres'?.68:1});
  if(!crownM.has(type)){
    const m=mat('#fff',{vc:true,map:foliagePaint(),rough:.94,sway:.013,rim:.204,nocache:true});
    crownM.set(type,m);
    W.leafReg.set(m,type==='naranjo'||type==='cipres'?'ever':'#ffffff');
  }
  mesh(canopy(type,seed%3),crownM.get(type),{parent:g,s:[1,.963+.069*sin(seed),1]});
  W.circles.push([x,z,.42*s]);return g;
}

// El pincelado sigue el follaje. Sólo los lóbulos principales generan sombra.
let grain;
function foliagePaint(){
  return grain ||= canvasTex(512,512,g=>{
    g.fillStyle='#edf6ed';g.fillRect(0,0,512,512);
    const r=rnd(170);
    for(let i=0;i<214;i++){
      const x=r()*512,y=r()*512;
      g.save();g.translate(x,y);g.rotate(r()*3);
      g.fillStyle=['#a4cabe','#ccdebd','#c7dcb5','#fffce4','#ffffff','#fffce4'][i%6];
      const size=6+r()*11;
      for(let j=0;j<(i%3?2:1);j++){
        g.rotate(1.67);g.beginPath();g.ellipse(size*.87,0,size,size*(.39+r()*.21),0,0,turn);g.fill();
      }
      g.restore();
    }
  },{repeat:[1,1]});
}

let shrub;
export function hedge(x,z,s){
  if(!shrub){
    const c=new Carving(),r=rnd(222);
    for(let i=0;i<8;i++){
      const u=cos(i*2.39),v=sin(i*2.39),x=u*.68*r(),z=v*.46*r(),y=.25+r()*.23;
      c.oval(x,y,z,.431,.365,.382,'#236653',10,6,i,.104,'#7ebf4d');
      for(let j=0;j<7;j++){
        const a=i+j*2.4;
        c.leaf(x+.186*cos(a),y+.262,z+.18*sin(a),a,.31,.05,.077,j%2?'#97c944':'#5caf55',.078);
      }
      c.bloom(x+u*.205,y+.321,z+v*.132,.129,i%3?'#ffc981':'#ff8297',.36+r(),i);
    }
    shrub=c.geometry();
  }
  mesh(shrub,mat('#fff',{vc:true,rough:.86,rim:.13,sway:.019}),{parent:scene,p:[x,0,z],s,r:[0,x*.19,0]});
}
const flowers=new Map();
export function wildflowers(list,parent=scene){
  if(!list.length)return;
  // El tinte de cada instancia afecta sólo a los pétalos.
  const sprig=new Carving(),head=new Carving();
  sprig.stem(0,.01,0,0,.313,0,.016,.009,'#579648',4);
  sprig.leaf(0,.063,0,.15,.113,.067,.041,'#69af4f');
  sprig.leaf(0,.091,0,3.54,.114,.082,.043,'#94bf53');
  sprig.oval(0,.33,.02,.039,.037,.039,'#ff9120',6,3,0,0,'#ffdc45');
  head.bloom(0,.307,0,.115,'#fff',.64,.36,7,null);
  const matrix=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),sz=new T.Vector3(),c=new T.Color();
  for(const [shape,petals] of [[sprig,false],[head,true]]){
    if(!flowers.has(petals))flowers.set(petals,shape.geometry());
    const batch=new T.InstancedMesh(flowers.get(petals),mat('#fff',{vc:true,sway:.12,rough:.84,rim:.11}),list.length);
    batch.receiveShadow=true;
    list.forEach(([x,z,color,h=.3],i)=>{
      const scale=.9+.26*sin(i*31);
      q.setFromAxisAngle(up,sin(2.45*i)*.93);
      batch.setMatrixAt(i,matrix.compose(v.set(x,0,z),q,sz.set(scale,h/.3,scale)));
      if(petals)batch.setColorAt(i,c.set(color));
    });
    if(parent===scene)parent.add(tileInstances(batch,7,.21));
    else{batch.computeBoundingSphere();batch.boundingSphere.radius+=.25;parent.add(batch);}
  }
}
const up=new T.Vector3(0,1,0);
export function blades(){
  const c=new Carving();
  for(let i=0;i<7;i++){
    const a=turn*i/7,b=i%3?.12:.17;
    c.leaf(0,-.116,0,a,b,.149+.073*sin(i*3.86),.032,i%2?'#6bad46':'#accd50',.064);
  }
  return c.geometry();
}
// Trigo perfilado en dos planos con barbas, hojas y un eje flexible.
// El sembrado conserva los tintes y alturas individuales de cada espiga.
export function ear(){
  const a=new Carving();
  for(let i=0;i<2;i++){
    const u=cos(i*PI*.5),v=sin(i*PI*.5);
    const pt=(x,y,b)=>a.point(x*u,y,x*v,'#ffffff',b);
    const p=pt(-.012,-.45,.49),q=pt(.012,-.45,.51),l=pt(-.01,.22,.93),r=pt(.01,.22,.98);
    a.idx.push(p,q,l,q,r,l);
    for(let j=0;j<4;j++){
      const sign=j%2?1:-1,y=.12+j*.077;
      const A=pt(-sign*.011,y,.716),B=pt(sign*.055,y+.137,1.264),D=pt(-sign*.006,y+.117,1.12);
      a.idx.push(A,B,D);
    }
    a.idx.push(pt(0,-.294,.62),pt(.084,-.18,.79),pt(.12,.041,.88));
    a.idx.push(pt(0,-.127,.69),pt(-.062,-.023,.94),pt(-.095,.108,.97));
  }
  const geo=a.geometry(),norm=geo.attributes.normal;
  for(let i=0;i<norm.count;i++)norm.setXYZ(i,0,1,0);
  return geo;
}

// El lazo acompaña a las dos naranjas maduras. La copa comparte su malla
// con el resto del pueblo y se mueve con el mismo viento.
export function makeRibbon(W){
  const g=group({parent:scene}),a=new Carving();
  for(const d of [-1,1]){
    a.oval(.164*d,.887,.234,.178,.134,.078,'#c32227',11,7,.13,.057,'#ff5545');
    a.oval(.187*d,.88,.296,.107,.055,.034,'#8e2924',9,5);
    a.stem(0,.866,.225,.218*d,.527,.323,.064,.089,'#ff4631',6);
    a.oval(.201*d,.561,.335,.072,.036,.07,'#ffb428',6,4);
  }
  a.oval(0,.88,.32,.115,.118,.068,'#de302a',11,6,0,0,'#ff7662');
  a.oval(0,.886,.375,.071,.071,.022,'#f98b22',9,5,0,0,'#ffe871');
  a.mount(g);
  const fruit=new Carving();
  for(const d of [-1,1]){
    const x=d*.578,y=1.521+.083*d;
    fruit.oval(x,y,1.161,.195,.205,.195,'#ed5f04',12,7,0,0,'#ffce17');
    fruit.leaf(x,y+.194,1.16,.22,.21,.062,.083,'#a4d940');
    fruit.leaf(x,y+.195,1.16,3.04,.26,.026,.097,'#70a527');
    fruit.oval(x-.052,y+.085,1.32,.031,.042,.022,'#fff79a',6,4);
  }
  const ripe=fruit.mount(g);
  const glint=new Carving();
  for(const d of [-1,1]){
    const x=d*.772,y=1.749+d*.103;
    glint.oval(x,y,1.3,.019,.113,.016,'#fff4a8',6,4);
    glint.oval(x,y,1.3,.092,.019,.016,'#fffde5',6,4);
  }
  const stars=glint.mount(g);
  stars.material=mat('#fffad5',{emissive:'#ffdf77',ei:1.75});
  g.visible=false;
  W.pickTree={g,ripe,stars};
}
export function ripeTree(W,S){
  // Los puntos de llegada dejan libre el tronco, las mesas y los carteles.
  const places=[[7.5,12.0,7.5,13.2],[-11.5,1.2,-11.57,2.4],[15.3,3.2,15.29,4.43],[-15.4,12.4,-15.4,13.55]];
  const o=W.pickTree,[x,z,atX,atZ]=places[(S.day-1)%places.length];
  Object.assign(o,{x,z,atX,atZ});
  o.g.position.set(x,0,z);o.g.visible=S.orangeDay!==S.day;
}
export function stirTree(W,t,gentle){
  const tree=W.pickTree;
  if(!tree.g.visible)return;
  tree.ripe.rotation.z=gentle?0:sin(t*2.7)*.039;
  tree.stars.visible=gentle||sin(t*3.1)>-.53;
  tree.stars.position.y=gentle?0:.051*sin(t*4.85);
}
