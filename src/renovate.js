import { THREE, scene, group, mesh, G, mat } from './gfx.js';
import { starBook } from './stars.js';
export const projects={
  flags:{title:'Banderines',cost:3,perk:'Una moneda extra por cada venta perfecta.',art:'<path d="M5 13Q36 42 75 13" fill="none" stroke="#88503b" stroke-width="4"/><path d="M7 17l18 9-16 20z" fill="#e3574c"/><path d="M30 28h20L40 55z" fill="#ffb823"/><path d="M54 26l18-9-3 29z" fill="#37ad95"/>'},
  garden:{title:'Jardín de cacao',cost:5,perk:'Recibe mantequilla y chocolate cada mañana.',art:'<path d="M22 35h36l-4 22H26z" fill="#af5632"/><path d="M20 38h40" stroke="#ee9453" stroke-width="8"/><path d="M40 34Q8 33 12 9Q32 6 40 34M40 34Q43 10 71 8Q65 33 40 34" fill="#50a464"/><ellipse cx="39" cy="21" rx="11" ry="17" fill="#743726"/><path d="M37 8q-8 12 0 23" stroke="#d5834d" stroke-width="3" fill="none"/>'},
  mill:{title:'Molino de viento',cost:7,perk:'La masa tarda un 25 % menos en subir.',art:'<path d="M27 26h26l5 32H22z" fill="#f3b35e"/><path d="M14 30L40 5l26 25z" fill="#d94232"/><path d="M19 11l42 36M61 11L19 47" stroke="#834635" stroke-width="9"/><circle cx="40" cy="29" r="7" fill="#ffe76c"/>'},
  star:{title:'Sol de horno',cost:9,perk:'Saca un pan más de cada nueva hornada.',art:'<circle cx="40" cy="32" r="28" fill="#d36638"/><path d="M40 2l9 20 21 3-16 15 5 21-19-11-19 11 5-21-16-15 21-3z" fill="#ffd447"/><path d="M34 33q6 8 12 0" fill="none" stroke="#903b26" stroke-width="3" stroke-linecap="round"/>'}
};
const built={};
let vanes;
function ornament(points,depth){
  const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
  return new THREE.ExtrudeGeometry(shape,{depth,bevelSegments:2,bevelSize:.014,bevelThickness:.012});
}
function build(id){
  const root=group({parent:scene});
  function put(geo,col,p,r,s,parent=root){return mesh(geo,mat(col),{parent,p,r,s,cast:false});}
  const pi=Math.PI;
  if(id==='flags'){
    root.position.set(.1,3.54,-5.56);
    const flag=ornament([[-.168,0],[.168,0],[0,-.34]],.015);
    const path=[];
    for(let i=0;i<13;i++){
      const x=(i-6)*.423,y=x*x*.063;
      path.push(new THREE.Vector3(x,y,0));
      put(flag,['#fa6851','#ffa91e','#40b6a4','#fff0ad'][i%4],[x,y,0],[0,0,x*.12]);
    }
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),24,.024,6,false),'#804b34',[0,0,0]);
  }
  if(id==='garden'){
    root.position.set(.3,1.76,-5.47);
    put(G.box(1.75,.28,.45),'#a74729',[0,0,0]);
    put(G.box(1.9,.104,.52),'#f4994e',[0,.12,0]);
    for(let i=0;i<7;i++){
      const x=(i-3)*.244;
      for(const d of [-1,1])put(G.sph(.085,9,6),i%2?'#60a230':'#437732',[x+d*.07,.3,0],[0,0,-.62*d],[.76,2,1]);
      put(G.sph(.099,12,8),i%2?'#7c351f':'#e66c24',[x,.32+i%2*.085,.084],[0,0,.4],[1,1.5,1]);
    }
  }
  if(id==='mill'){
    root.position.set(2.84,2,-5.08);
    put(G.cyl(.21,.32,.61),'#ffdf95',[0,.305,0]);
    put(G.cyl(.043,.39,.39),'#e65634',[0,.792,0]);
    vanes=group({parent:root,p:[0,.61,.41]});
    for(let i=0;i<4;i++){
      const blade=group({parent:vanes,r:[0,0,i*pi/2]});
      put(G.box(.055,.54,.055),'#a35a2b',[0,.26,0],null,null,blade);
      put(G.box(.136,.31,.05),'#ffeca9',[.053,.397,.032],null,null,blade);
      put(G.box(.14,.08,.056),'#ef634a',[.053,.516,.032],null,null,blade);
    }
    put(G.sph(.108),'#faad31',[0,.61,.467]);
  }
  if(id==='star'){
    root.position.set(5.1,3.12,-5.20);
    put(G.cyl(.55,.55,.13,32),'#8e3f22',[0,0,0],[pi/2,0,0]);
    put(G.tor(.50,.034),'#ffbf43',[0,0,.086]);
    const pts=Array.from({length:10},(_,i)=>{
      const r=i%2?.22:.42;return [r*Math.sin(i*pi/5),r*Math.cos(i*pi/5)];
    });
    const sign=put(ornament(pts,.08),'#ffca3f',[0,0,.09]);
    sign.material=mat('#ffd840',{nocache:true});sign.material.emissive.set('#ee7714');
    for(let i=0;i<10;i++)put(G.sph(.035,8,6),'#fffacc',[.5*Math.sin(i*pi/5),.5*Math.cos(i*pi/5),.114]);
  }
  return root;
}
export function syncProjects(S){
  const book=starBook(S);
  for(const id in projects){
    if(book.built[id]&&!built[id])built[id]=build(id);
    if(built[id])built[id].visible=!!book.built[id];
  }
  if(book.built.garden&&book.harvest!==S.day){
    book.harvest=S.day;
    for(const k of ['mantequilla','chocolate'])S.ing[k]=(S.ing[k]||0)+1;
  }
  if(Object.keys(projects).every(k=>book.built[k])&&!S.recipes.includes('estrella'))S.recipes.push('estrella');
}
export function turnMill(dt){
  if(vanes&&built.mill.visible)vanes.rotation.z-=dt*1.6;
}
