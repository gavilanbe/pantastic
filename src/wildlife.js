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
