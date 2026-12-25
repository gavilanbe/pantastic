// Siluetas de gorriones y mariposas. Las alas conservan sus pivotes,
// las marcas del plumaje viajan en la malla del cuerpo.
import {group,mesh,mat,scene,THREE} from './gfx.js';
import {Carving} from './grove.js';
const finches=[];
export function sparrow(i){
  const k=i%2;
  if(!finches[k]){
    const f=new Carving(),w=new Carving();
    const back=k?'#96462b':'#6b4d44',crest=k?'#dc8b47':'#b2916c';
    f.oval(0,.122,-.015,.109,.115,.138,back,10,7,0,0,crest);
    f.oval(0,.108,.056,.097,.097,.105,'#fbd99d',9,5,0,0,'#fff1c3');
    f.oval(0,.211,.075,.096,.092,.098,back,10,6,0,0,crest);
    f.oval(0,.266,.035,.071,.061,.058,crest,7,4);
    f.oval(0,.194,.166,.032,.024,.051,'#ffb21f',7,4);
    for(const d of [-1,1]){
      f.oval(d*.065,.197,.12,.028,.032,.038,'#ffe5b5',6,4,d*.7);
      f.oval(d*.061,.223,.139,.018,.021,.019,'#301e24',6,4);
      f.oval(d*.062,.23,.154,.007,.008,.008,'#fff',5,3);
      f.oval(d*.024,.134,-.159,.032,.024,.115,back,6,4,-d*.099);
      f.oval(d*.024,.139,-.223,.029,.017,.041,'#ffdab6',6,3,-d*.099);
      f.oval(d*.044,.021,.051,.023,.019,.054,'#d58b39',6,3);
    }
    w.oval(0,0,-.015,.034,.064,.117,'#513738',8,5,0,0,back);
    for(let j=0;j<2;j++)w.oval(0,.025-j*.03,-.034*j,.037,.011,.078,j?crest:'#ffe3aa',6,3);
    finches.push([f.geometry(),w.geometry()]);
  }
  const [chest,wing]=finches[k],g=group({parent:scene}),m=mat('#fff',{vc:true,rim:.2});
  mesh(chest,m,{parent:g});
  const wings=[-1,1].map(d=>mesh(wing,m,{parent:g,p:[d*.091,.137,0],cast:false}));
  return {g,wings};
}
export function butterfly(i){
  const b=new Carving(),body=new Carving();
  body.oval(0,0,0,.014,.017,.078,'#4e2c32',7,5);
  body.oval(0,.009,.052,.022,.021,.022,'#3b2425',7,4);
  for(const d of [-1,1])body.stem(0,.01,.063,.034*d,.04,.113,.004,.002,'#4e2c32',4);
  const c=['#ffab1c','#ff5381','#41d9cf','#fffad3','#bf76ff','#eda633'][i%6];
  for(const [x,z,r,a] of [[.087,.041,.086,-.36],[.068,-.049,.057,.27]]){
    b.oval(x,0,z,r,.009,r*.767,'#462642',10,4,a);
    for(const d of [-1,1])b.oval(x*.887,d*.006,z,r*.824,.007,r*.629,c,9,4,a);
    b.oval(x+r*.749,.009,z,.012,.007,.011,'#fff4c2',6,3);
    b.oval(x+r*.563,.009,z+r*.39,.009,.007,.009,'#fff4c2',5,3);
  }
  const g=group({parent:scene}),m=mat('#fff',{vc:true,rim:.26,side:THREE.DoubleSide});
  body.mount(g,{cast:false});
  const shape=b.geometry();
  const wl=mesh(shape,m,{parent:g,cast:false,s:[-1,1,1]}),wr=mesh(shape,m,{parent:g,cast:false});
  return {g,wl,wr};
}
const {sin,cos,max,min,hypot,atan2,PI,random}=Math;
/**
 * Gorriones que saltan, picotean y se cambian de percha si alguien se arrima.
 * perchas: [[x, y, z]…] en el plano de `padre`. Devuelve su paso: (dt, t, { px, pz, fuera, sfx }).
 */
export function bandada(padre,perchas,n=3){
  const L=Array.from({length:n},(_,i)=>{const s=sparrow(i);padre.add(s.g);s.g.position.set(...perchas[i]);s.g.rotation.y=(i-1)*.7;return {...s,en:i,a:null,t:3+i*4,u:0};}),lerp=(a,b,u)=>a+(b-a)*u;
  const paso=(dt,t,{px,pz,fuera,sfx})=>L.forEach((b,i)=>{
    b.g.visible=!fuera;if(fuera)return;const q=b.g.position,al=a=>b.wings.forEach((w,k)=>{w.rotation.z=a==null?0:(k?-1:1)*(-1.25+.85*a);w.scale.set(1,a==null?1:2.4,1);});b.t-=dt;
    if(b.a==null){
      const S=perchas[b.en];q.set(...S);b.sal=max(0,(b.sal||0)-dt*4);q.y+=.05*sin(b.sal*PI);al(null);b.g.rotation.x=(b.pic=max(0,(b.pic||0)-dt))>0?.4+.5*sin(b.pic*25):0;
      if(random()<dt*.7){b.sal=1;b.g.rotation.y+=(random()-.5)*1.5;}else if(random()<dt*.5)b.pic=.5;
      const D=hypot(px-S[0],pz-S[2]);
      if(D<1.25||b.t<0){
        const l=perchas.map((p,k)=>k).filter(k=>!L.some(z=>(z.a??z.en)===k)&&hypot(px-perchas[k][0],pz-perchas[k][2])>2.4);
        if(l.length){b.a=l[(random()*l.length)|0];b.u=0;b.de=[...S];b.vel=1/max(.6,hypot(perchas[b.a][0]-S[0],perchas[b.a][2]-S[2])/(D<1.25?5.2:3.6));if(D<1.25)sfx?.('whoosh',{v:.10,pitch:1.9});}
        b.t=9+random()*12;
      }
    }else{
      b.u=min(1,b.u+dt*b.vel);const A=b.de,B=perchas[b.a],u=b.u,e=u*u*(3-2*u);
      q.set(lerp(A[0],B[0],e),lerp(A[1],B[1],e)+(.5+.10*hypot(A[0]-B[0],A[2]-B[2]))*sin(PI*u),lerp(A[2],B[2],e));
      b.g.rotation.set(-.35+.6*u,atan2(B[0]-A[0],B[2]-A[2]),0);al(sin(t*36+i));if(u>=1){b.en=b.a;b.a=null;b.sal=1;}
    }
  });
  paso.lista=L;return paso;
}
/** Mariposas que van de flor en flor. sitios: [[x, y, z]…]. Devuelve su paso: (dt, t, { px, pz, fuera, raya }). `raya`: [x, z, x, z] de la cámara a lo que mira, que no se cruza. */
export function mariposas(padre,sitios,n=3){
  const L=Array.from({length:n},(_,i)=>{const b=butterfly(i*2+1);padre.add(b.g);b.g.scale.setScalar(1.15);b.g.position.set(...sitios[i]);return {...b,en:i,a:sitios[i],t:2+i*2,posa:0,f:i*2.1};});
  return (dt,t,{px,pz,fuera,raya})=>L.forEach((b,i)=>{
    b.g.visible=!fuera;if(fuera)return;const q=b.g.position,cerca=hypot(px-q.x,pz-q.z)<1.1;b.t-=dt;if(b.t<0||cerca&&b.posa>.5){b.en=(b.en+1+((random()*(sitios.length-1))|0))%sitios.length;b.a=sitios[b.en];b.t=5+random()*6;}
    const [ax,ay,az]=b.a,dx=ax-q.x,dz=az-q.z,D=hypot(dx,dz),s=min(D,dt*1.15);b.posa+=((D<.12?1:0)-b.posa)*min(1,dt*3);
    if(D>.02){q.x+=dx/D*s+sin(t*2.3+b.f)*.006*(1-b.posa);q.z+=dz/D*s+cos(t*1.9+b.f)*.006*(1-b.posa);if(D>.1)b.g.rotation.y+=atan2(sin(atan2(dx,dz)-b.g.rotation.y),cos(atan2(dx,dz)-b.g.rotation.y))*min(1,dt*3);}
    if(raya){const rx=raya[2]-raya[0],rz=raya[3]-raya[1],l=hypot(rx,rz)||1,x=q.x-raya[0],z=q.z-raya[1],a=(x*rx+z*rz)/l,s=(x*rz-z*rx)/l,k=(s<0?-1:1)*min(1.25-(s<0?-s:s),dt*2.6);if(k*s>0&&a>-.4&&a<l+.7){q.x+=rz/l*k;q.z-=rx/l*k;}}
    q.y+=(ay+(1-b.posa)*(.35+.16*sin(t*3+b.f))-q.y)*min(1,dt*2.4);const al=-.3+sin(t*(17-13*b.posa)+b.f)*(.85-.25*b.posa);b.wl.rotation.z=al;b.wr.rotation.z=-al;
  });
}
