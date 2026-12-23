// Primer plano en el mismo contexto WebGL que el pueblo. La escena se monta
// al asomarse por primera vez y se reutiliza sin una segunda cámara de juego.
import * as T from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {G,group,mesh,tableView,mat,basic,rnd,bend,see} from './gfx.js';
import {makeBread,releaseSprinkles} from './breads.js';
import {packProp} from './scenery.js';
import {garnish} from './acabados.js';
import {BAKE} from './batches.js';
const {sin,cos,PI}=Math,tau=PI*2;
const sat=x=>Math.max(0,Math.min(x,1));
const face=[PI/2,0,0],side=[0,0,PI/2];
const brick=['#c75632','#a6402b','#dd7142','#bb4c37','#e48950'];
const cream='#ffe2a6',teal='#1c746d',walnut='#622727',honey='#e88535';
const brass=mat('#ffb749',{metal:.24,rough:.27});
const enamel=mat(teal,{rough:.35});
const shell=m=>typeof m==='string'?mat(m):m;
const piece=(parent,g,m,p,r,s)=>mesh(g,shell(m),{parent,p,r,s,cast:false,recv:false});
const box=(g,p,s,m,r)=>piece(g,G.box(...s),m,p,r);
const orb=(g,p,s,m,r)=>piece(g,G.sph(1,14,9),m,p,r,s);
const pole=(g,p,w,h,m,r,w2=w)=>piece(g,G.cyl(w,w2,h,22),m,p,r);
const tor=(g,p,w,h,m,r)=>piece(g,G.tor(w,h,7,30),m,p,r);
const glow=(color,opacity=1,add=false)=>new T.ShaderMaterial({
  uniforms:{tint:{value:new T.Color(color)},opacity:{value:opacity}},depthWrite:false,transparent:true,
  blending:add?T.AdditiveBlending:T.NormalBlending,
  vertexShader:'varying vec2 v; void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;uniform vec3 tint;uniform float opacity;void main(){float a=1.-smoothstep(.15,1.,length(v));gl_FragColor=vec4(tint,opacity*a);\n#include <colorspace_fragment>\n}'
});
const ellipse=(g,p,w,h,m)=>piece(g,G.plane(1,1),m,p,[-PI/2,0,0],[w,h,1]);
function buildVault(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,46);
  scene.background=new T.Color('#361520');
  const copy=new T.MeshBasicMaterial(),quad=new FullScreenQuad(copy);
  const structure=group({parent:scene}),r=rnd(186);
  const shade=glow('#3e1114',.84);
  // Solera, bóveda y aparejo del fondo.
  box(structure,[0,-.35,-1],[18,.7,20],walnut);
  for(let j=0;j<8;j++)for(let i=-5;i<=5;i++){
    box(structure,[i*1.36+(j%2)*.68,-.08,-3.22+j*1.43],[1.355,.195,1.423,.026],['#a35339','#a85a3b','#99432b'][(i+j+6)%3]);
  }
  box(structure,[0,3,-4.12],[13,7,.54],walnut);
  for(let j=0;j<11;j++)for(let i=-5;i<=5;i++){
    const m=['#763029','#65252a','#8e3523','#5b2526'][~~(r()*4)];
    box(structure,[i*1.23+(j%2)*.616,.253+j*.512,-3.82],[1.207,.49,.3,.065],m);
  }
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)for(let k=0;k<8;k++){
      const a=i/5*1.32;
      box(structure,[s*2.88*cos(a),.38+2.96*sin(a),-3.85+k*.57],[.52,.8,.558,.04],brick[(i+k)%4],[0,0,s*a]);
    }
    for(let j=0;j<9;j++){
      box(structure,[s*5.58,.29+j*.568,-.31],[5.3,.57,.6,.05],brick[(j+3)%5]);
      for(let k=0;k<4;k++)box(structure,[s*(3.46+k*1.15+(j%2)*.41),.29+j*.568,.03],[1.14,.55,.31,.05],brick[(j+k)%5]);
    }
    box(structure,[s*3.06,.32,.16],[.88,.59,.63,.085],'#934030');
    box(structure,[s*3.06,.14,.26],[1,.25,.68,.054],enamel);
    box(structure,[s*3.06,.62,.27],[.97,.145,.69,.038],brass);
    box(structure,[s*3.06,.82,.22],[.9,.26,.7],teal);
    for(let j=-1;j<2;j++)orb(structure,[s*3.06+j*.24,.82,.574],[.074,.074,.035],brass);
    for(let j=0;j<10;j++){
      box(structure,[s*4.6,.035,1+j*.68],[2.98,.11,.665,.04],honey);
    }
    box(structure,[s*4.7,.12,.9],[3.16,.19,1.28],cream);
  }
  // Piedras trapezoidales de terracota con juntas y tres filetes de latón.
  // Cierre de la bóveda por detrás de la clave, visible en vertical.
  for(let i=0;i<4;i++)box(structure,[0,3.55+i*.365,-.62],[3.32-i*.51,.43,1.28,.071],brick[(i+2)%5]);
  pole(structure,[0,5.1,-.82],.61,1.63,'#863729');
  tor(structure,[0,4.78,-.82],.62,.077,brass,face);
  const frame=group({parent:structure,p:[0,.95,.27]});
  frame.scale.y=.82;
  const n=19;
  const stone=(inner,outer,z,d,angle,color)=>{
    const shape=new T.Shape(),a=PI/n/2-.009;
    shape.moveTo(-sin(a)*inner,cos(a)*inner);
    shape.lineTo(sin(a)*inner,cos(a)*inner);shape.lineTo(sin(a)*outer,cos(a)*outer);
    shape.lineTo(-sin(a)*outer,cos(a)*outer);shape.closePath();
    const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelSegments:2,bevelSize:.034,bevelThickness:.04});
    piece(frame,geo,color,[0,0,z],[0,0,angle]);
  };
  for(let j=-9;j<=9;j++){
    const a=PI*j/n;
    stone(2.64,3.39,-.42,j===0?.97:.81,a,j===0?cream:brick[(j+12)%5]);
    if(j)orb(frame,[-sin(a)*3.04,cos(a)*3.04,.438],[.063,.063,.039],brass);
  }
  for(const [w,h,color] of [[2.615,.047,brass],[3.448,.098,walnut],[3.49,.045,honey]])
    piece(frame,G.tor(w,h,8,66,PI),color,[0,0,.37]);
  // Espigas en relieve y placa de la casa.
  pole(frame,[0,3.03,.6],.42,.09,brass,face);
  pole(frame,[0,3.03,.66],.36,.1,enamel,face);
  orb(frame,[0,3.03,.73],[.3,.223,.118],honey);
  for(let j=-1;j<=1;j++)orb(frame,[j*.091,3.139,.82],[.029,.073,.02],cream,[0,0,-.45]);
  for(let j of [-1,1])orb(frame,[j*.114,3.011,.846],[.023,.039,.019],walnut);
  piece(frame,G.tor(.056,.013,6,12,PI),walnut,[0,3,.853],[0,0,PI]);
  // Tarros de gres y espigas junto a la boca.
  for(const s of [-1,1]){
    const jar=group({parent:structure,p:[s*3.84,.22,.85]});
    pole(jar,[0,.44,0],.367,.74,enamel,null,.31);
    for(const y of [.11,.24,.63,.85])tor(jar,[0,y,0],.308+y*.076,.027,y>.7?brass:cream,face);
    for(let j=-2;j<=2;j++)orb(jar,[sin(j*.369)*.34,.436,cos(j*.369)*.34],[.041,.118,.049],cream,[0,0,.48]);
    if(s===1){
      pole(jar,[0,.9,0],.35,.098,honey);orb(jar,[0,1.01,0],[.104,.126,.104],brass);
      pole(jar,[0,-.035,0],.47,.098,walnut);
    }else for(let j=-2;j<=2;j++){
      const sprig=group({parent:jar,p:[0,.77,0],r:[.02,j*.5,j*.24]});
      pole(sprig,[0,.58,0],.014,1.25,cream);
      for(let k=0;k<8;k++)orb(sprig,[(k%2?1:-1)*.055,.79+k*.09,0],[.057,.128,.045],k%2?honey:'#ffce51',[0,0,k%2?-.49:.49]);
    }
  }
  packProp(structure);
  const sun=new T.DirectionalLight('#fff1dd',1.64);
  sun.position.set(-3,6,4);scene.add(sun,new T.HemisphereLight('#fff0dc','#e78057',1.48));
  const flameLight=new T.PointLight('#ff8c35',31,7,1.55);
  flameLight.position.set(0,1.06,-1.92);scene.add(flameLight);
  const flames=makeFire(scene);
  const peel=group({parent:scene});
  box(peel,[0,.14,0],[4.12,.18,2.44,.084],'#88462d');
  box(peel,[0,.209,0],[4.08,.115,2.42,.056],'#e8a64d');
  for(let k=-2;k<=2;k++)
    box(peel,[0,.267,k*.466],[3.98,.018,.461,.012],['#fabf65','#efae58','#f7b963'][Math.abs(k)]);
  // Pala y mango de olivo con abrazadera de latón.
  for(let j=-1;j<=1;j+=2){
    box(peel,[j*1.952,.28,0],[.097,.08,2.33,.035],'#dfa654');
    for(let k=0;k<4;k++)orb(peel,[j*(1.9-.096*k),.164,1.223],[.023,.023,.019],brass);
  }
  box(peel,[0,.188,2.45],[.385,.24,2.8,.12],walnut);
  box(peel,[0,.194,1.28],[.62,.25,.51,.055],brass);
  for(const j of [-1,1])orb(peel,[j*.201,.325,1.36],[.05,.029,.05],walnut);
  for(let i=0;i<9;i++)box(peel,[0,.194,1.79+i*.118],[.4,.267,.119,.047],i%2?cream:'#b52f28');
  for(let i=0;i<105;i++){
    const x=(r()-.5)*3.81,z=(r()-.5)*2.29;
    orb(peel,[x,.28,z],[.008+r()*.02,.004,.006+r()*.011],i%3?cream:'#c87630');
  }
  packProp(peel);
  const under=ellipse(scene,[0,.022,0],5.42,3.68,shade);
  const batch=group({parent:peel}),frost=makeSteam(scene),shine=goldenFlash(peel);
  const tint=new T.Color(),warm=new T.Color('#f5ca87'),char=new T.Color('#431d18');
  let saved,steam,t0=-1,puff=-3;
  const finishes=[];
  function load(b,t){
    saved=b;t0=t;steam=b.steam;puff=-3;
    releaseSprinkles(batch);batch.clear();
    for(const m of finishes)m.dispose();
    finishes.length=0;
    const cols=b.n>6?4:b.n>4?3:2,rows=Math.ceil(b.n/cols);
    const long=['barra','trenza','chapata','semillas','nueces','coca'].includes(b.id);
    const proto=makeBread(b.id);garnish(proto,b);
    const bounds=new T.Box3().setFromObject(proto),size=bounds.getSize(new T.Vector3());
    const centre=bounds.getCenter(new T.Vector3());
    const zoom=Math.min(3.66/cols/size.x,2.03/rows/size.z,long?4.5:3.26);
    // Material local para que el tostado no alcance el pan del escaparate.
    const skins=new Map();
    proto.traverse(o=>{
      if(!o.isMesh)return;
      o.castShadow=o.receiveShadow=false;
      if(!skins.has(o.material)){
        const coat=o.material.clone();skins.set(o.material,coat);
        coat.userData.base=o.material.color.clone();finishes.push(coat);
      }
      o.material=skins.get(o.material);
    });
    for(let i=0;i<b.n;i++){
      const row=Math.floor(i/cols),count=Math.min(cols,b.n-row*cols);
      const x=(i%cols-(count-1)*.5)*3.87/cols,z=(row-(rows-1)*.5)*2.18/rows;
      const under=ellipse(batch,[x,.289,z+.019],size.x*zoom*1.28,size.z*zoom*1.48,shade);
      const angle=.086*sin(i*7.31)+(long?-.105:i*.42);
      under.rotation.order='YXZ';under.rotation.y=angle;
      const nest=group({parent:batch,p:[x,.291,z],r:[0,angle,0]});
      const loaf=i===b.n-1?proto:proto.clone(true);
      nest.add(loaf);loaf.scale.multiplyScalar(zoom);
      loaf.position.set(-centre.x*zoom,-bounds.min.y*zoom,-centre.z*zoom);
    }
  }
  return {scene,camera,quad,copy,show(b,depth,heat,t,gentle,sway,out=0){
    if(saved!==b)load(b,t);
    if(steam!==b.steam){steam=b.steam;puff=t;}
    const aspect=innerWidth/innerHeight,tm=gentle?0:t;
    const narrow=sat((1.18-aspect)/.63),rise=sat(b.t/11);
    const age=t-t0;
    const bell=gentle?0:sat((b.t-BAKE.gold0)/.68);
    const pop=sin(bell*PI);
    const target=.85+narrow*.49+out*.07;
    const dist=Math.max(innerHeight<431?10.9:9.46,6.45/aspect+1.6)+Math.max(-depth,0)*.46-.18*pop+(gentle?0:.64*(1-sat(age*3.3))**3);
    camera.aspect=aspect;
    camera.position.set(gentle?0:(.115*sin(t*.71)+sway*.56),target+dist*.352,dist*.936);
    camera.lookAt(0,target,.06);camera.updateProjectionMatrix();
    peel.position.z=.39-depth*.88+(gentle?0:.39*(1-sat(age*3.7))**3)+out*out*2.15;
    peel.position.y=.022+.012*cos(tm*3.2)+sin(out*PI*.72)*.32+.046*pop;
    peel.rotation.y=gentle?0:sway*.13;
    peel.rotation.x=gentle?0:-.021*depth-.072*pop-.115*out;
    peel.rotation.z=gentle?0:sway*.032-.046*out;
    shine(b.t,t,steam===2,gentle);
    under.position.z=peel.position.z;under.rotation.order='YXZ';under.rotation.y=peel.rotation.y;
    const gold=sat((b.t-2)/12),burn=sat((b.t-BAKE.gold1)/6);
    tint.setRGB(1,1,1).lerp(warm,gold*.27).lerp(char,burn*.98);
    for(const m of finishes){
      m.color.copy(m.userData.base).multiply(tint);
      m.emissive.setRGB(.49,.37,.295).multiplyScalar((1-gold)*.69);
      m.emissive.r+=pop*.085;m.emissive.g+=pop*.029;
      m.roughness=b.steam===2?.37:.76;
    }
    for(const nest of batch.children)if(nest.isGroup)nest.scale.set(.91+rise*.09,(b.id==='barra'?1.34:1)*(.68+.32*rise),.92+.08*rise);
    const power=.26+.85*heat;
    flameLight.intensity=power*(24+2.4*sin(tm*14)+2.6*sin(tm*6.7));
    flames(tm,power);frost(tm,gentle?-1:t-puff,burn,peel.position.z,gentle);
  },clear(){saved=null;}};
}

// Llamas volumétricas y brasas en lotes, sin texturas animadas.
function makeFire(scene){
  const logs=group({parent:scene}),r=rnd(304);
  for(let i=0;i<9;i++){
    const stick=group({parent:logs,p:[-2.27+i*.57,.21,-2.16+r()*.29],r:[.06,r()*.58-.31,0]});
    pole(stick,[0,0,0],.198,1.3,'#45151b',face);
    pole(stick,[0,0,.659],.149,.021,'#a1391e',face);
    tor(stick,[0,0,.673],.093,.011,'#f77a26');
    for(let k=0;k<4;k++)box(stick,[r()*.2-.1,.178,r()*.96-.43],[.06,.023,.24,.011],'#ff8b16',[0,r()*.46,0]);
  }
  packProp(logs);
  const geo=new T.LatheGeometry([[0,0],[.28,.025],[.32,.19],[.24,.39],[.11,.65],[.06,.77],[0,1.08]].map(([x,y])=>new T.Vector2(x,y)),10);
  const v=geo.attributes.position;
  for(let i=0;i<v.count;i++)v.setX(i,v.getX(i)+.126*sin(v.getY(i)*5.56)*v.getY(i));
  geo.computeVertexNormals();
  const colors=[['#ffac29','#fa4516'],['#ffef64','#ff8717'],['#fffbd1','#ffe152']];
  const jets=colors.map(([base,tip])=>{
    const fire=new T.ShaderMaterial({
      uniforms:{base:{value:new T.Color(base)},tip:{value:new T.Color(tip)}},
      vertexShader:`varying float height;varying float facing;
        void main(){
          height=position.y;facing=abs(normalize(normalMatrix*mat3(instanceMatrix)*normal).z);
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        }`,
      fragmentShader:`uniform vec3 base,tip;varying float height,facing;
        void main(){
          gl_FragColor=vec4(mix(base,tip,smoothstep(.04,1.08,height+.31*(1.-facing))),1.);
          #include <colorspace_fragment>
        }`
    });
    const f=new T.InstancedMesh(geo,fire,17);f.frustumCulled=false;scene.add(f);return f;
  });
  const sparks=new T.InstancedMesh(G.ico(1,0),basic('#ffca43'),57);
  scene.add(sparks);sparks.frustumCulled=false;
  const ember=glow('#ff9515',.46,true);
  piece(scene,G.plane(8,3.8),ember,[0,1,-1.47]);
  const m=new T.Matrix4(),scale=new T.Vector3();
  return(t,power)=>{
    for(let i=0;i<17;i++){
      const h=power*(.96+.34*sin(i*7.7+t*4)+.14*sin(i+t*11));
      for(let j=0;j<3;j++){
        const w=1.24-.37*j;
        m.makeRotationZ(.18*sin(t*4.4+i*2.7)).scale(scale.set(w,h*w,w));
        m.setPosition(-2.39+i*.296,.29,-2.42+j*.24+cos(i)*.08);
        jets[j].setMatrixAt(i,m);
      }
    }
    for(const f of jets)f.instanceMatrix.needsUpdate=true;
    for(let i=0;i<sparks.count;i++){
      const age=(i*.478+t*(.4+.12*sin(i)))%1,rad=.029*(1-age);
      sparks.setMatrixAt(i,m.makeScale(rad,rad*2,rad).setPosition(2.31*sin(i*31.6)+.13*sin(age*7),.49+age*2.49,-1.73+.32*cos(i)));
    }
    sparks.instanceMatrix.needsUpdate=true;
    ember.uniforms.opacity.value=.4*power;
  };
}
function goldenFlash(peel){
  const sparks=new T.InstancedMesh(G.ico(1,0),basic('#fff394'),18);
  peel.add(sparks);sparks.frustumCulled=false;
  const m=new T.Matrix4(),v=new T.Vector3();
  return (bake,t,crisp,gentle)=>{
    const gold=bake-BAKE.gold0;
    sparks.visible=!gentle&&gold>=0&&bake<=BAKE.gold1&&(crisp||gold<1);
    if(!sparks.visible)return;
    for(let i=0;i<18;i++){
      const u=gold<1?gold:(t*.83+i*.467)%1;
      const s=(gold<1?.051:.018)*sin(u*PI);
      m.makeRotationZ(sin(i+t*2)*.34).scale(v.set(s,s*2.4,s));
      sparks.setMatrixAt(i,m.setPosition(1.69*sin(i*7.26),.55+u*(.74+.34*cos(i)),cos(i*4.38)*1.13));
    }
    sparks.instanceMatrix.needsUpdate=true;
  };
}
function makeSteam(scene){
  const mist=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{tint:{value:new T.Color()},opacity:{value:0}},
    vertexShader:`varying float density;
      void main(){
        density=max(0.,(normalMatrix*normal).z);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying float density;uniform vec3 tint;uniform float opacity;
      void main(){
        float d=clamp(density,0.,1.);
        gl_FragColor=vec4(tint,opacity*d*d*d);
        #include <colorspace_fragment>
      }`
  });
  const vapor=new T.InstancedMesh(G.sph(1,10,8),mist,42);
  scene.add(vapor);vapor.frustumCulled=false;
  const m=new T.Matrix4();
  return(t,puff,burn,z,gentle)=>{
    const surge=puff>=0&&puff<1.46;
    vapor.visible=!gentle;
    if(gentle)return;
    mist.uniforms.tint.value.set(burn>.4?'#432839':'#fffbea');
    mist.uniforms.opacity.value=surge?.22:burn>.4?.29:.098;
    for(let i=0;i<vapor.count;i++){
      const j=i%6,age=surge?sat((puff-j*.044)/1.21):(t*.69+i*.68)%1;
      const s=(surge?.338:burn>.4?.17:.064)*sin(age*PI);
      const x=1.62*sin(i*5.31)+sin(t*3+i)*.141;
      m.makeScale(s,s*(surge?1:1.75),s).setPosition(x,.48+age*(surge?1.52+.64*cos(i*4.29):1.15),z+cos(i)*.8);
      vapor.setMatrixAt(i,m);
    }
    vapor.instanceMatrix.needsUpdate=true;
  };
}
let vault;
export function hearthArt(){
  vault ||= buildVault();
  const old=bend.k.value,mask=see.p.value.w;
  bend.k.value=0;tableView(vault);
  function paint(...args){see.p.value.w=0;vault.show(...args);}
  paint.close=()=>{tableView(null);bend.k.value=old;see.p.value.w=mask;vault.clear();};
  return paint;
}
