// La ventana del obrador con sus cortinas, el colgador de los cazos y la luz
// que rebota en la mesa. Lo que se ve por el cristal está en vista.js.
import { THREE, mat, basic, mesh, group, G, canvasTex, light, scene } from './gfx.js';
import { cuelga } from './vaiven.js';
import { hazCristal } from './cristal.js';
import { hazVista } from './vista.js';

function gingham(c) {
  return canvasTex(256,256,g=>{
    g.fillStyle='#fff9db'; g.fillRect(0,0,256,256);
    g.fillStyle=c; g.globalAlpha=.5;
    for(let i=0;i<8;i++){g.fillRect(i*32,0,16,256);g.fillRect(0,i*32,256,16);}
  });
}

export function dressBakery(B, H, Tr = B) {
  const walnut = mat('#884625'), pine=mat('#d58b4f'), milk=mat('#fff4cd'), metal=mat('#493443',{rough:.38}), brass=mat('#ffc557',{rough:.38,metal:.22});
  const box=(parent,p,size,m,r,cast=true)=>mesh(G.box(...size),m,{parent,p,r,cast});
  const red = mat('#ffffff',{map:gingham('#d34439')});
  const w = group({parent:Tr,p:[.3,2.52,-5.955]});
  box(w,[0,0,-.045],[2.65,1.88,.11],walnut);
  dressBakery.vista=hazVista(w);
  hazCristal(w);
  for(const x of [-1.23,0,1.23]) box(w,[x,0,.073],[.078,1.67,.08,.018],milk,null,false);
  for(const y of [-.81,.06,.81]) box(w,[0,y,.07],[2.53,.075,.09,.015],milk,null,false);
  // Cada cortina cuelga de su barra: el aire que entra la hincha y quien pasa la mueve.
  for(const side of [-1,1]){
    const hoja=group({parent:w,p:[side*1.12,.93,.16]});
    for(let i=0;i<3;i++) {
      const curtain=box(hoja,[side*(-.11+.108*i),-.85,0],[.162,1.74,.11],red,null,false);
      curtain.rotation.z=side*-.105;
    }
    box(hoja,[side*.02,-1.26,.066],[.41,.1,.09],brass);
    (dressBakery.cortinas||=[]).push(hoja);
    cuelga(hoja,{x:.3+side*1.12,z:-5.2,largo:1.6,alcance:1.1,pesa:2.2,tope:.16});
  }
  box(w,[0,.82,.127],[2.85,.23,.17],red);
  box(w,[0,-.9,.13],[2.87,.13,.37],pine);
  // Pan de campo, flores y utensilios sobre las baldas.
  const sprig=(parent,x,y,z,s=1)=>{
    const p=group({parent,p:[x,y,z],s});
    mesh(G.cyl(.17,.115,.26,16),mat('#eb7350'),{parent:p,p:[0,.13,0]});
    mesh(G.cyl(.19,.19,.075,16),milk,{parent:p,p:[0,.23,0]});
    for(let i=0;i<8;i++) {
      const a=i*2.4;
      mesh(G.sph(1,8,6),mat(i%2?'#529553':'#89be54'),{parent:p,p:[Math.cos(a)*.14,.36+i%3*.045,Math.sin(a)*.13],r:[.65*Math.sin(a),0,-Math.cos(a)],s:[.073,.203,.062]});
    }
    for(let i=-1;i<=1;i++) mesh(G.ico(.079,1),mat(i===0?'#fff5d5':'#ffb733'),{parent:p,p:[i*.115,i ? .505 : .62,.06]});
  };
  sprig(w,-.9,-.85,.22,.85); sprig(w,.92,-.85,.22,.74);
  const rail=group({parent:Tr,p:[-1.6,2.15,-5.82]});
  box(rail,[0,0,0],[1.44,.07,.07],brass);
  dressBakery.cazos=[];
  for(let i=0;i<3;i++) {
    const x=(i-1)*.43;
    mesh(G.tor(.068,.016,7,12),metal,{parent:rail,p:[x,-.06,0]});
    const q=group({parent:rail,p:[x,-.10,.02]});dressBakery.cazos.push(q);
    cuelga(q,{x:-1.6+x,z:-5.1,largo:.5,alcance:1.1,pesa:1+i*.25,tope:.30});
    box(q,[0,-.20,-.02],[.065,.42,.06],walnut);
    if(i===2)box(q,[0,-.46,.02],[.32,.34,.12],pine);
    else {
      mesh(G.cyl(.205,.154,.118,20),mat(i?'#dc7942':'#4c7e74',{rough:.34}),{parent:q,p:[0,-.49,.03],r:[Math.PI/2,0,0]});
      mesh(G.tor(.19,.015,8,20),brass,{parent:q,p:[0,-.49,.096]});
    }
  }
  const bounce=new THREE.PointLight(0xffc57b,2.2,8,1.5);
  bounce.position.set(.35,2.84,-4.75); scene.add(bounce); dressBakery.rebote=bounce;
  // Pavesas de la boca del horno. Las motas de harina viven en el rayo de sol (resol.js).
  const N=19, motes = new THREE.InstancedMesh(G.ico(1,0),basic('#ffd9a0',{transparent:true,depthWrite:false}),N);
  const m=new THREE.Matrix4();
  motes.frustumCulled=false;B.add(motes);dressBakery.motas=motes;
  const update=(t,hr,fire)=>{
    const night=light.night;
    bounce.intensity=bounce.k??1.1 + night*5.7 + Math.max(0,9-hr)*.65;
    motes.material.opacity=.58+night*.22;
    for(let i=0;i<N;i++){
      const v=(t*.77+i*.75488)%1, r=.018*fire*Math.sin(v*Math.PI);
      motes.setMatrixAt(i,m.makeScale(r,r*1.95,r).setPosition(5.1+Math.cos(i*13+t*3)*.35,1.18+v*1.12,-3.8+.25*v));
    }
    motes.instanceMatrix.needsUpdate=true;
  };
  return update;
}
