// Piezas del pueblo. Comparten geometría y paleta y se funden por celdas con packScenery.
import {THREE,mesh,mat,basic,group,G,canvasTex,rnd} from './gfx.js';
export const PI=Math.PI, cream='#ffe9b6',honey='#f2ae3d', dark='#653622',cedar='#ac5836', oak='#d78948', red='#d94c35', sea='#257976',sage='#609351', ink='#393445';
const surface=c=>c.isMaterial?c:mat(c);
export const place=(parent,x,y,z,ry=0,s=1)=>group({parent,p:[x,y,z],r:[0,ry,0],s});
export function block(parent,x,y,z,w,h,d,c,r=.018,rot,cast=true){
  // En las molduras finas el bisel apenas ocupa un píxel. Mantener el
  // volumen del listón sin dibujar nueve subdivisiones por cara.
  const bevel=r>.012&&Math.min(w,h,d)>.082;
  return mesh(bevel?G.box(w,h,d,r,1):G.zbox(w,h,d,1,1),surface(c),{parent,p:[x,y,z],r:rot,cast:cast&&Math.max(w,h,d)>.141});
}
export function ball(parent,x,y,z,a,b,d,c,rot,cast=true){
  const size=Math.max(a,b,d);
  const geo=size<.094?G.sph(1,6,3):size<.22?G.sph(1,7,4):G.sph(1,8,6);
  return mesh(geo,surface(c),{parent,p:[x,y,z],s:[a,b,d],r:rot,cast:cast&&size>.118});
}
export function pot(parent,x,y,z,top,bot,h,c,n=12,rot,cast=true){
  const tiny=Math.max(top,bot)<.105;
  return mesh(G.cyl(top,bot,h,tiny?Math.min(n,8):n),surface(c),{parent,p:[x,y,z],r:rot,cast:cast&&(!tiny||h>.317)});
}
export function rim(parent,x,y,z,r,t,c,vertical=false){
  return mesh(G.tor(r,t,4,r<.18?10:16),surface(c),{parent,p:[x,y,z],r:[vertical?0:PI/2,0,0],cast:false});
}
export function rod(parent,a,b,r,c,cast=true){
  const u=new THREE.Vector3(...a),v=new THREE.Vector3(...b),dir=v.clone().sub(u);
  const o=mesh(G.cyl(1,1,1,7),surface(c),{parent,p:u.lerp(v,.5).toArray(),s:[r,dir.length(),r],cast});
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());return o;
}
export function panel(parent,x,y,z,w,h,texture,floor=false,lit=false){
  const c=texture.isMaterial?texture:lit?basic('#fff',{map:texture}):mat('#fff',{map:texture,rough:1});
  return mesh(G.plane(w,h,1,floor?Math.max(1,Math.ceil(h*3)):1),c,{parent,p:[x,y,z],r:[floor?-PI/2:0,0,0],cast:false});
}
export function paint(g,c,x,y,w,h,r=0){
  g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
}
export function dot(g,c,x,y,r,b=r){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,b,0,0,PI*2);g.fill();
}
export function label(parent,x,y,z,w,h,title,base=sea,fg=cream){
  const tex=canvasTex(512,128,g=>{
    paint(g,base,0,0,512,128);g.strokeStyle=fg;g.lineWidth=4;g.beginPath();g.roundRect(7,7,498,114,13);g.stroke();
    g.fillStyle=fg;g.font='900 83px "Baloo 2",sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.fillText(title,256,69,443);for(const i of [25,487])dot(g,honey,i,64,6);
  });
  block(parent,x,y,z,w+.055,h+.065,.072,dark,.026);return panel(parent,x,y,z+.04,w,h,tex,false,true);
}
export function petals(parent,x,y,z,r,c,tilt=0){
  const f=place(parent,x,y,z);f.rotation.x=-.75+tilt;
  for(let i=0;i<5;i++){
    const t=i*PI*.4;ball(f,Math.cos(t)*r*.52,Math.sin(t)*r*.52,0,r*.56,r*.4,r*.27,c,[0,0,t],false);
  }
  ball(f,0,0,.24*r,.39*r,.39*r,.29*r,honey,undefined,false);
}
export function plant(parent,x,y,z,s=1,color=cedar,c=red){
  const p=place(parent,x,y,z,0,s);
  pot(p,0,.14,0,.2,.145,.28,color);pot(p,0,.27,0,.215,.215,.065,color);
  pot(p,0,.303,0,.18,.18,.01,dark);rim(p,0,.23,0,.19,.013,cream);
  for(let i=0;i<7;i++){
    const t=2.4*i;
    ball(p,Math.sin(t)*.12,.41+(i%3)*.035,Math.cos(t)*.12,.074,.084,.2,['#408453','#8bb34f','#386e4d'][i%3],[0,t,0],false).rotateX(-.56);
  }
  if(c)for(const d of [-1,0,1]){
    const h=d?.56:.7;
    rod(p,[0,.3,0],[.15*d,h,.05],.012,sage,false);
    petals(p,.15*d,h,.05,.106,d?c:'#fff8cb');
  }
  return p;
}
export function lantern(parent,x,y,z,s=1){
  const p=place(parent,x,y,z,0,s);
  pot(p,0,.034,0,.16,.17,.068,ink);pot(p,0,.245,0,.13,.14,.35,mat('#ffbd56',{emissive:'#ffb13a',ei:.68}),8);
  for(let i=0;i<4;i++)rod(p,[.1*(i&1?1:-1),.065,.1*(i&2?1:-1)],[.09*(i&1?1:-1),.43,.09*(i&2?1:-1)],.014,ink);
  pot(p,0,.468,0,.082,.195,.11,ink,8);pot(p,0,.55,0,.053,.065,.09,honey);rim(p,0,.64,0,.068,.017,ink,true);
}
export function pennants(parent,x,y,z,width,count=9,dip=.26,lit=false){
  const node=t=>[x+width*(t-.5),y-4*dip*t*(1-t),z];
  for(let i=0;i<count;i++){
    rod(parent,node(i/count),node((i+1)/count),.012,dark,false);
    const [u,v]=node((i+.5)/count);
    if(lit){
      rod(parent,[u,v,z],[u,v-.07,z],.013,dark,false);
      ball(parent,u,v-.105,z,.056,.078,.056,mat('#ffe29a',{emissive:'#ffd77d',ei:1}),null,false);
    }else{
      const flag=pot(parent,u,v-.135,z,.148,.008,.28,[red,cream,sea,honey,'#f28a64'][i%5],4,[0,.78,0],false);
      flag.scale.z=.12;flag.rotation.z=.24*Math.sin(i*1.72);
    }
  }
}
export function wellBasket(parent,x,y,z,s=1,produce=red){
  const b=place(parent,x,y,z,0,s);
  pot(b,0,.15,0,.385,.30,.3,'#c27a34',16);
  for(let j=0;j<4;j++)rim(b,0,.065+j*.08,0,.315+j*.024,.022,j===3?cream:'#e59f4f');
  for(let j=0;j<7;j++){
    const t=j*2.4;
    ball(b,j?Math.cos(t)*.23:0,j?.327:.41,j?Math.sin(t)*.23:0,.14,.124,.14,j%4?produce:'#ffd45d');
    ball(b,j?Math.cos(t)*.23:0,j?.45:.54,j?Math.sin(t)*.23:0,.08,.026,.032,sage,[0,t,.32],false);
  }return b;
}
export function paintCloth(color,trim=cream,star=false){
  return canvasTex(384,384,g=>{
    paint(g,color,0,0,384,384);
    for(let i=0;i<12;i++){
      paint(g,'#ffffcb28',i*32,0,16,384);paint(g,'#fff6dc38',0,i*32,384,16);
    }
    for(let i=0;i<4;i++){
      g.save();g.translate(192,192);g.rotate(i*PI/2);
      paint(g,trim,-192,-188,384,7);paint(g,trim,-192,-169,384,2);
      for(let j=-150;j<=150;j+=20)paint(g,trim,j,-178,9,3);
      g.restore();
    }
    if(star)for(let y=64;y<=320;y+=64)for(let x=64;x<=320;x+=64){
      for(let j=0;j<5;j++)dot(g,trim,x+Math.cos(j*1.257)*7,y+Math.sin(j*1.257)*7,4.5);
      dot(g,honey,x,y,4);
    }
  });
}
export function windowScene(){
  return canvasTex(512,320,g=>{
    const sky=g.createLinearGradient(0,0,0,250);sky.addColorStop(0,'#83cef1');sky.addColorStop(1,'#ffecab');paint(g,sky,0,0,512,320);
    dot(g,'#fff4ad',138,74,32);
    for(const [x,y] of [[15,68],[273,45],[413,100]]){
      for(const [dx,dy,r] of [[0,0,33],[43,2,24],[-42,12,22]])dot(g,'#fffdf4',x+dx,y+dy,r);
      paint(g,'#fffdf4',x-55,y+12,115,16,7);
    }
    for(let j=0;j<4;j++){
      const c=['#70abb1','#7eb474','#9fbc55','#eeb152'][j];
      for(let i=0;i<3;i++)dot(g,c,i*310+j%2*137-87,292+36*j+19*Math.sin(i*7+j),290,169);
    }
    const r=rnd(179);for(let i=0;i<27;i++){
      const x=r()*512,y=195+r()*104;
      if(i%3)dot(g,'#377b60',x,y,6+r()*10,20+r()*30);
      else{paint(g,'#fff2bb',x-19,y-22,39,24);paint(g,'#c15432',x-23,y-34,47,16,5);paint(g,dark,x-5,y-12,9,13,3);}
    }
  });
}

