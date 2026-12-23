// Carpintería, azulejos y vistas del obrador. Las texturas se pintan una sola vez.
import { THREE, mat, basic, mesh, group, G, canvasTex, rnd, light, scene } from './gfx.js';

export function parquet() {
  return canvasTex(1536, 768, (g, w, h) => {
    const random = rnd(57);
    g.fillStyle = '#915736'; g.fillRect(0,0,w,h);
    for (let y=0; y<h; y+=64) {
      for (let x = -random()*270; x<w;) {
        const d = 235 + random()*180;
        g.save();
        g.translate(x,y);
        const wood = g.createLinearGradient(0,0,0,64);
        const hue = 27 + random()*6, l = 61 + random()*9;
        for (const [stop,dl] of [[0,12],[.08,3],[.58,0],[.94,-2],[1,-10]]) wood.addColorStop(stop,`hsl(${hue} 68% ${l+dl}%)`);
        g.fillStyle = wood;
        g.beginPath(); g.roundRect(1,1,d-2,62,4); g.fill(); g.clip();
        // La veta se curva al rodear el nudo.
        const knot = 44+random()*(d-88), ky = 15+random()*34;
        for(let i=0;i<17;i++) {
          const y0 = random()*64;
          g.beginPath(); g.strokeStyle = i%2 ? '#763b2219' : '#ffe3a82b'; g.lineWidth = random()*3+.6;
          for(let j=0;j<=d+7;j+=7) {
            const bend = 9*Math.exp(-(((j-knot)/35)**2))*(1-Math.min(1,Math.abs(y0-ky)/26));
            g.lineTo(j, y0+1.6*Math.sin(j/41+i)+Math.sign(y0-ky)*bend);
          }
          g.stroke();
        }
        g.fillStyle='#77432546';
        if(random()>.32) {
          g.beginPath(); g.ellipse(knot,ky,10,3,-.08,0,7); g.fill();
          g.beginPath(); g.ellipse(knot,ky,19,6,-.05,0,7); g.strokeStyle='#6b381b38'; g.stroke();
        }
        for(const y1 of [12,50]) { g.beginPath(); g.arc(11,y1,1.9,0,7); g.fill(); }
        g.restore(); x+=d;
      }
    }
  });
}

function landscape(night) {
  return canvasTex(512,320,(g,w,h)=>{
    const sky = g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,night?'#252456':'#62c5ef');
    sky.addColorStop(.83,night?'#9561ab':'#fff9ce');
    g.fillStyle=sky; g.fillRect(0,0,w,h);
    const dot=(x,y,r,c)=>{g.fillStyle=c; g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill();};
    const roll=rnd(34);
    if(night) for(let j=0;j<52;j++) dot(roll()*w,roll()*210,roll()*2+1,'#ffecb4');
    else for(const [x,y] of [[30,112],[315,70],[450,145]]) for(let j=0;j<6;j++) dot(x+j*22,y+roll()*12,roll()*18+20,'#fffdf2');
    dot(130,105,46,'#fff5b4');
    if(night) dot(146,92,42,'#514382');
    for(let i=0;i<3;i++){
      g.fillStyle=(night?['#554882','#303266','#1f284d']:['#8dcbba','#69bc85','#b6dd64'])[i];g.beginPath();g.moveTo(0,h);
      for(let x=0;x<=w;x+=4) g.lineTo(x,195+40*i+32*Math.sin(x/110+i*3));
      g.lineTo(w,h);g.fill();
    }
    for (let i=0;i<16;i++){
      const x=roll()*w,y=245+roll()*65; dot(x,y,16+roll()*20,night?'#25234e':i%2?'#57a858':'#8eca63');
    }
    g.fillStyle=night?'#443a60':'#fff3c8';g.fillRect(330,206,92,75);
    g.fillStyle='#c15944';g.beginPath();g.moveTo(314,210);g.lineTo(376,161);g.lineTo(438,210);g.fill();
    g.fillStyle=night?'#ffd976':'#8f5d44';g.fillRect(350,226,18,24);g.fillRect(383,226,18,24);
  });
}

function gingham(c) {
  return canvasTex(256,256,g=>{
    g.fillStyle='#fff9db'; g.fillRect(0,0,256,256);
    g.fillStyle=c; g.globalAlpha=.5;
    for(let i=0;i<8;i++){g.fillRect(i*32,0,16,256);g.fillRect(0,i*32,256,16);}
  });
}

function tileBorder() {
  return canvasTex(1024,256,g=>{
    g.fillStyle='#fff0c7';g.fillRect(0,0,1024,256);
    for(let x=64;x<1024;x+=128) for(let y=64;y<256;y+=128) {
      g.save();g.translate(x,y);
      g.fillStyle='#428276';g.beginPath();g.roundRect(-62,-62,124,124,8);g.fill();
      g.fillStyle='#fff2d6';
      for(let i=0;i<4;i++){ g.rotate(Math.PI/2); g.beginPath();g.ellipse(0,35,12,22,0,0,7);g.fill();g.beginPath();g.arc(43,43,9,0,7);g.fill(); }
      g.fillStyle='#ffae44';g.beginPath();g.arc(0,0,14,0,7);g.fill(); g.restore();
    }
  });
}

let windowView,painting=0;
export function townView(svg){
  if(!windowView)return;
  // Aprovecha la textura de la ventana. Carga la postal solo al cambiar de ruta.
  const ticket=++painting;
  const image=new Image();
  image.onload=()=>{
    if(ticket!==painting)return;
    const g=windowView.userData.g;
    g.drawImage(image,432,0,288,180,0,0,512,320);
    windowView.needsUpdate=true;
  };
  image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}

export function dressBakery(B, H, Tr = B) {
  const walnut = mat('#884625'), pine=mat('#d58b4f'), milk=mat('#fff4cd'), metal=mat('#493443',{rough:.38}), brass=mat('#ffc557',{rough:.38,metal:.22});
  const box=(parent,p,size,m,r,cast=true)=>mesh(G.box(...size),m,{parent,p,r,cast});
  const red = mat('#ffffff',{map:gingham('#d34439')});
  const w = group({parent:Tr,p:[.3,2.52,-5.955]});
  box(w,[0,0,-.045],[2.65,1.88,.11],walnut);
  const day=mesh(G.plane(2.42,1.59),basic('#ffffff',{map:(windowView=landscape(false))}),{parent:w,p:[0,0,.023],cast:false});
  const sky=basic('#ffffff',{map:landscape(true),transparent:true,depthWrite:false});
  mesh(day.geometry,sky,{parent:w,p:[0,0,.031],cast:false});
  for(const x of [-1.23,0,1.23]) box(w,[x,0,.073],[.078,1.67,.08,.018],milk,null,false);
  for(const y of [-.81,.06,.81]) box(w,[0,y,.07],[2.53,.075,.09,.015],milk,null,false);
  for(const side of [-1,1]){
    for(let i=0;i<3;i++) {
      const curtain=box(w,[side*(1.01+.108*i),.08,.16],[.162,1.74,.11],red,null,false);
      curtain.rotation.z=side*-.105;
    }
    box(w,[side*1.14,-.33,.226],[.41,.1,.09],brass);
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
  sprig(w,-.9,-.85,.22,.85); sprig(B,3.37,2.17,-5.43,1.08);
  const rail=group({parent:Tr,p:[-1.6,2.15,-5.82]});
  box(rail,[0,0,0],[1.44,.07,.07],brass);
  for(let i=0;i<3;i++) {
    const x=(i-1)*.43;
    mesh(G.tor(.068,.016,7,12),metal,{parent:rail,p:[x,-.06,0]});
    box(rail,[x,-.3,0],[.065,.42,.06],walnut);
    if(i===2)box(rail,[x,-.56,.04],[.32,.34,.12],pine);
    else {
      mesh(G.cyl(.205,.154,.118,20),mat(i?'#dc7942':'#4c7e74',{rough:.34}),{parent:rail,p:[x,-.59,.05],r:[Math.PI/2,0,0]});
      mesh(G.tor(.19,.015,8,20),brass,{parent:rail,p:[x,-.59,.116]});
    }
  }
  // Azulejos de la solera, dovelas y piedra central del horno.
  const az=mat('#fff',{map:tileBorder()});
  box(B,[4.87,.115,-3.39],[2.64,.028,.66,.01],az,null,false);
  for(let i=-4;i<=4;i++) {
    const a=i*Math.PI/9;
    box(H,[.678*Math.sin(a),1.41+.678*Math.cos(a),1.309],[.195,.268,.127,.023],i===0?milk:i%2?mat('#e98d52'):mat('#cc6037'),[0,0,-a]);
  }
  for(const x of [-.68,.68]) box(H,[x,1.255,1.31],[.267,.275,.13,.02],mat('#ce6739'));
  mesh(G.sph(.07,10,8),brass,{parent:H,p:[0,2.09,1.386],s:[1,1,.42]});
  // Lámparas de esmalte y una luz rebotada sobre el banco.
  const bulb=mat('#fff5cc',{emissive:'#ffbc4c',ei:1.6});
  for(const x of [-4.4,-.6,1.95,4]) {
    mesh(G.tor(.29,.027,6,24),mat('#ad4f32'),{parent:B,p:[x,3.175,-5.5],r:[Math.PI/2,0,0]});
    mesh(G.cyl(.062,.084,.13,10),metal,{parent:B,p:[x,3.445,-5.5]});
    mesh(G.sph(.105,12,8),bulb,{parent:B,p:[x,3.125,-5.5],cast:false});
  }
  const bounce=new THREE.PointLight(0xffc57b,2.2,8,1.5);
  bounce.position.set(.35,2.84,-4.75); scene.add(bounce);
  const motes = new THREE.InstancedMesh(G.ico(1,0),basic('#fff3bc',{transparent:true,depthWrite:false}),64);
  const m=new THREE.Matrix4();
  motes.frustumCulled=false;B.add(motes);
  const update=(t,hr,fire)=>{
    const night=light.night;
    sky.opacity=night;
    bounce.intensity=1.1 + night*5.7 + Math.max(0,9-hr)*.65;
    bulb.emissiveIntensity=1.3+night*3;
    motes.material.opacity=.58+night*.22;
    for(let i=0;i<64;i++){
      const spark=i<19, v=(t*(spark ? .77 : .102)+i*.75488)%1;
      const r=(spark ? .018*fire : .012)*Math.sin(v*Math.PI);
      const x=spark?5.1+Math.cos(i*13+t*3)*.35:.86+Math.cos(i*61+t*.38)*3.9;
      const y=spark?1.18+v*1.12:.45+v*2.9;
      const z=spark?-3.8+.25*v:-3.24+2.6*Math.sin(i*12.23+t*.16);
      motes.setMatrixAt(i,m.makeScale(r,r*(spark?1.95:1),r).setPosition(x,y,z));
    }
    motes.instanceMatrix.needsUpdate=true;
  };
  return update;
}
