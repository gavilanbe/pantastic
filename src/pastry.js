// Mesa de trabajo vista desde arriba. Una unidad de mundo equivale al radio
// de la bola de masa. Se conserva la malla de reposo para cada nueva pasada.
import {makeFinishes} from './forming.js';
import * as T from 'three';
import { doughSurface } from './doughSurface.js';
import { rnd, renderer } from './gfx.js';
import { DOUGH_TINT } from './breads.js';
const {sin,cos,PI,sqrt}=Math;
const random = rnd(4382);

function surface(w,h,paint) {
  const c=document.createElement('canvas'); c.width=w;c.height=h;
  paint(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  return t;
}
function timber(g,w,h) {
  const row=h/9;
  for(let i=0;i<9;i++){
    const y=i*row;
    const gradient=g.createLinearGradient(0,y,0,y+row);
    const hue=27+random()*5, v=62+random()*6;
    for(const [t,l] of [[0,36],[.01,49],[.022,v+9],[.036,v],[.55,v+3],[.975,v],[1,46]])gradient.addColorStop(t,`hsl(${hue} 63% ${l}%)`);
    g.fillStyle=gradient;g.fillRect(0,y,w,row+1);
    for(let n=0;n<115;n++){
      const x=random()*w,b=y+random()*row;
      g.beginPath();g.moveTo(x-550,b+3);
      g.bezierCurveTo(x-70,b-28*random(),x+90,b+15*random(),x+400,b-5);
      g.lineWidth=.4+random()*3; g.strokeStyle=random()<.6?'#803c1713':'#fff1c116';g.stroke();
    }
    const cx=random()*w;
    for(let j=1;j<=6;j++){
      g.beginPath();g.ellipse(cx,y+.48*row,j*11,j*2.7,.06,0,PI*2);
      g.strokeStyle='#7d381c25';g.stroke();
    }
  }
  g.save();g.translate(w/2,h/2);
  for(const d of [276,287,389,401]) {
    g.beginPath();g.arc(0,0,d,0,PI*2);g.strokeStyle='#83462657';g.lineWidth=2;g.stroke();
  }
  for(let i=0;i<80;i++){
    g.fillStyle='#65351362';g.fillRect(-1.6,390,3,i%5?7:16);g.rotate(PI/40);
  }
  for(let i=0;i<22500;i++){
    const t=random()*PI*2,r=140+random()**1.8*440;
    const x=cos(t)*r*1.12,y=sin(t)*r*(.8+.16*cos(5*t));
    g.fillStyle=`rgba(255,251,232,${.06+random()*.43})`;
    const size=random()**4*4+.65;
    g.beginPath();g.arc(x,y,size,0,2*PI);g.fill();
  }
  g.restore();
}
function gingham(g,w,h){
  g.fillStyle='#fff5d5';g.fillRect(0,0,w,h);g.fillStyle='rgba(193,48,41,.52)';
  for(let i=0;i<w;i+=70){g.fillRect(i,0,34,h);g.fillRect(0,i,w,34);}
  g.strokeStyle='#fff3d4';g.lineWidth=5;g.setLineDash([14,8]);g.strokeRect(12,12,w-24,h-24);
}
function grain(g,w,h) {
  g.fillStyle='#fff8e9';g.fillRect(0,0,w,h);
  for(let i=0;i<11500;i++){
    g.fillStyle=random()<.42?'#8f592d47':'#e0b56d60';
    g.fillRect(random()*w,random()*h,random()*1.7+.3,.3+random()*1.3);
  }
}
function fade(g,w,h){
  const grad=g.createRadialGradient(w/2,h/2,1,w/2,h/2,w/2);
  for(const [k,a] of [[0,.82],[.52,.62],[.78,.41],[1,0]])grad.addColorStop(k,`rgba(87,38,19,${a})`);
  g.fillStyle=grad;g.fillRect(0,0,w,h);
}
let atelier;
function assemble(){
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-4,4,3,-3,.1,32);
  camera.position.z=12;scene.background=new T.Color('#b57a44');
  const sun=new T.DirectionalLight('#fff3dc',2.24);
  sun.position.set(-4,6,6);
  scene.add(sun,new T.HemisphereLight('#fff8e9','#ffb984',1.73));
  function put(geo,material,x,y,z,parent=scene){
    const o=new T.Mesh(geo,material.isMaterial ? material : new T.MeshStandardMaterial({roughness:.88,...material}));
    parent.add(o);o.position.set(x,y,z);return o;
  }
  const shadeTex=surface(128,128,fade);
  const ellipse=(x,y,w,h,z=.005,parent,opacity=1)=>{
    const sh=put(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({transparent:true,map:shadeTex,opacity,depthWrite:false}),x,y,z,parent);
    return sh;
  };
  const top=surface(2048,2048,timber);
  top.wrapS=top.wrapT=T.RepeatWrapping; top.repeat.set(3,3);
  put(new T.PlaneGeometry(33,33),{map:top},0,0,0);
  const cloth=new T.Group();scene.add(cloth);cloth.rotation.z=-.42;
  ellipse(.08,-.09,3.8,5.7,.015,cloth);
  put(new T.BoxGeometry(2.84,4.7,.02),{map:surface(768,768,gingham)},0,0,.03,cloth);
  function cup(r,paint,filling,dots) {
    const group=new T.Group();scene.add(group);
    ellipse(.08,-.17,r*2.7,r*2.7,.01,group);
    const rim=(rad,thick,c,z)=>put(new T.TorusGeometry(rad,thick,10,64),{color:c},0,0,z,group);
    put(new T.CircleGeometry(r,56),{color:paint},0,0,.08,group);
    rim(r,.065,paint,.19);rim(r-.065,.019,'#fff6df',.22);
    const mix=put(new T.SphereGeometry(r*.855,40,32),{color:filling},0,0,.081,group);
    mix.scale.z=.135;
    const specks=new T.InstancedMesh(new T.SphereGeometry(.021,7,5),new T.MeshStandardMaterial({color:dots}),130);
    const o=new T.Object3D();
    for(let i=0;i<130;i++){
      const a=random()*6.28,d=random()**.5*r*.79;
      o.position.set(d*cos(a),d*sin(a),.105+.14*sqrt((r*.86)**2-d*d));
      o.rotation.z=random()*6.28;o.scale.set(.84,1+random()*1.9,.86);
      o.updateMatrix();specks.setMatrixAt(i,o.matrix);
    }
    group.add(specks);
    return group;
  }
  const flour=cup(.71,'#337b72','#fff4d8','#eedabc'),seed=cup(.48,'#d67537','#ad6a30','#ffd174');
  const pin=new T.Group();scene.add(pin);
  function cylinder(r,len,x,col){
    const t=put(new T.CylinderGeometry(r,r,len,36),{color:col},x,0,0,pin);t.rotation.z=PI/2;return t;
  }
  const wood=cylinder(.235,2.52,0,'#dfa363');
  wood.material.map=surface(256,256,(g,w,h)=>{
    g.fillStyle='#fffad9';g.fillRect(0,0,w,h);
    for(let i=0;i<190;i++){g.fillStyle='#9e4a2415';g.fillRect(random()*w,random()*h,1.4,130);}
  });
  for(const j of [-1,1]){
    cylinder(.087,.21,j*1.34,'#92543e');
    cylinder(.114,.34,j*1.585,'#b64431');cylinder(.128,.07,j*1.75,'#893029');
    cylinder(.24,.028,j*1.19,'#9b6236');
  }
  ellipse(.04,-.16,4.7,.87,-.33,pin,.8);
  const dough=new T.Group();scene.add(dough);
  const shadow=ellipse(.04,-.115,2.39,2.34,.04,dough);
  const geo=new T.SphereGeometry(1,88,60);
  const ball=put(geo,{color:'#ffe5ae',map:surface(512,512,grain),roughness:.91},0,0,.29,dough);
  const flecks=new T.InstancedMesh(new T.SphereGeometry(.02,7,5),new T.MeshStandardMaterial({color:'#b57741'}),140);
  dough.add(flecks);
  const m=new T.Object3D();
  for(let i=0;i<140;i++){
    const a=random()*6.28,r=sqrt(random())*.92,k=random()*.86+.65;
    m.position.set(cos(a)*r,sin(a)*r,sqrt(1-r*r));
    m.rotation.z=a*7;m.scale.set(k*.72,k*1.45,.7);m.updateMatrix();flecks.setMatrixAt(i,m.matrix);
  }
  const finish=makeFinishes(scene,ball,ellipse);
  const morph=doughSurface(ball,flecks);
  let line=0,petals=0,petalDepth=0;
  function deform(k){
    const {x,y,squish:pulse,roll,form=0}=k;
    const f=form*form*(3-2*form);
    const shape=k.finish==='crunch'?1:k.finish==='tender'?-.43:0;
    const sx=(1+pulse)*(.96+.18*roll+(line+.18*shape)*f),sy=(1+pulse)*(.92-.08*roll-(line*.76+.12*shape)*f);
    const height=.65/((1+Math.hypot(x,y)*.26)*(1+roll*.37))*(1-pulse*.8);
    morph(k,sx,sy,height,petals,petalDepth*f);
    shadow.position.set(.085+.33*x,-.12+.33*y,.04);
    shadow.scale.set(sx+Math.abs(x)*.39,sy+Math.abs(y)*.39,1);
  }
  return {
    scene,camera,
    set(id){
      line=['barra','trenza','semillas'].includes(id)?.65:['chapata','coca','nueces','lazo'].includes(id)?.36:0;
      petals=({margarita:6,calabaza:8,estrella:5})[id]||0;
      petalDepth=id==='estrella'?.31:id==='margarita'?.16:.085;
      ball.material.color.set(DOUGH_TINT[id]||'#ffdda1');
      flecks.count=['trenza','margarita','semillas','nueces','centeno','chapata'].includes(id)?92:0;
      flecks.material.color.set(id==='margarita'?'#ffcb71':id==='chapata'?'#748242':'#8c4a26');
    },
    update(k,unit){
      const w=innerWidth/(2*unit), h=innerHeight/(2*unit);
      if(camera.right!==w || camera.top!==h){
        Object.assign(camera,{left:-w,right:w,top:h,bottom:-h});camera.updateProjectionMatrix();
      }
      camera.position.x=k.jolt*cos(k.elapsed*115);camera.position.y=k.jolt*sin(k.elapsed*88);
      const edge=Math.min(w-.2,4.55);
      flour.position.set(edge-.07,h*.46,.06);
      seed.position.set(edge-.06,h*.46-1.42,.06);
      cloth.position.set(-edge-.31,h*.6,0);
      if(k.stage==='roll'){
        pin.position.set(k.pin,0,1.22);pin.rotation.z=PI/2;
        wood.rotation.y=k.pin*3;
      }else{
        pin.position.set(-edge+.1,-.28,.48);pin.rotation.z=1.14;wood.rotation.y=.33;
      }
      dough.scale.setScalar(Math.min(1,.32+k.elapsed*3.1));
      finish(k,dough);
      if(dough.visible)deform(k);
    }
  };
}
export function pastryScene(id){
  atelier ||= assemble();atelier.active=true;atelier.set(id);return atelier;
}

// Se reparte la preparación entre huecos de la animación del título.
// Si se empieza una receta antes de terminar, manda la interacción.
const idle=()=>new Promise(resolve=>requestAnimationFrame(()=>{
  if(window.requestIdleCallback)requestIdleCallback(resolve,{timeout:350});
  else setTimeout(resolve,0);
}));
export async function preparePastry(){
  await idle();
  if(atelier)return;
  const view=atelier=assemble();
  const maps=new Set();
  view.scene.traverse(o=>{if(o.material?.map)maps.add(o.material.map);});
  for(const tex of maps){
    await idle();
    if(view.active)return;
    renderer.initTexture(tex);
  }
  await idle();
  if(!view.active)await renderer.compileAsync(view.scene,view.camera);
}
