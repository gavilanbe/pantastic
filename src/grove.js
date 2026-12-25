// Vegetación de Migas. Cada conjunto se talla al cargar en coordenadas
// locales. Los colores y la sombra entre hojas quedan en los vértices.
import {THREE as T, mat, mesh, group, scene, levanta} from './gfx.js';
import {pieza, materia} from './pueblo.js';
export {floresPrado as wildflowers} from './aceras.js';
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

// El naranjo del día: un lazo en el tronco y dos naranjas maduras que cuelgan de la
// copa. Lo que hacen al pasar y al sacudirlo está en naranjo.js.
export function makeRibbon(W){
  // `g` dice si hoy quedan por coger; `c` es lo que se ve colgado, que sigue ahí mientras dura el gesto.
  const g=group({parent:scene}),c=group({parent:scene}),lazo=pieza('lazotronco',{parent:c,rol:'fresco'});
  const frutas=[-1,1].map((d,i)=>({d,giro:d*.7+i,m:pieza('naranjadia',{parent:c,rol:'fresco'})}));
  g.visible=c.visible=false;W.pickTree={g,c,lazo,frutas};
}
export function ripeTree(W,S){
  // Los puntos de llegada dejan libre el tronco, las mesas y los carteles.
  const places=[[8.7,12.0,8.7,13.2],[-11.5,1.2,-11.57,2.4],[15.3,3.2,15.29,4.43],[-15.4,12.4,-15.4,13.55]];
  const o=W.pickTree,[x,z,atX,atZ]=places[(S.day-1)%places.length],arbol=W.arboles.find(a=>Math.hypot(a.x-x,a.z-z)<.1),e=arbol.s*1.05;
  Object.assign(o,{x,z,atX,atZ,arbol,e});
  o.g.position.set(x,0,z);o.c.position.set(x,0,z);o.g.visible=o.c.visible=S.orangeDay!==S.day;
  o.c.add(o.lazo);o.lazo.visible=true;o.lazo.position.set(0,.56*e*levanta(x,z),0);o.lazo.rotation.set(0,.12,0);o.lazo.scale.setScalar(e);
  for(const f of o.frutas){
    // El rabito nace donde la copa mide 1,6 de alto; de ahí para abajo, cuelga.
    const a=f.d*.54,r=1.115*e;
    Object.assign(f,{hx:sin(a)*r,hy:1.60*e,hz:cos(a)*r,x:sin(a)*r,z:cos(a)*r,vx:0,vz:0,y:0,vy:0,r0:1.085*e,cae:0,toca:1.2+f.d});
    o.c.add(f.m);f.m.visible=true;f.m.material=materia('fresco');
  }
}
