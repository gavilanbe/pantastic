// Dibujos que deja la clase. La misma lámina cuelga en la plaza y en casa.
import {makeChar,updateChar,releaseCharacter} from './chars.js';
import {THREE,scene,canvasTex,G,mesh,mat,renderer,bend} from './gfx.js';
import {W} from './world.js';
import {BREADS, NEIGH} from './data.js';
import {ICON,XI} from './ui.js';
import {portrait} from './portraits.js';
import {makeBread,releaseSprinkles} from './breads.js';
import {garnish} from './acabados.js';
import {sfx} from './audio.js';

let pinned,sign,texture,painting;
export function displayPin(pin){
  if(!pin&&!pinned)return;
  if(!pinned){
    pinned=new THREE.Group();
    pinned.position.set(-1.88,1.12,-.34);scene.add(pinned);
    mesh(G.cyl(.285,.247,.057,20),mat('#fff2c3'),{parent:pinned});
    mesh(G.box(.12,.25,.045,.02),mat('#d75342'),{parent:pinned,p:[-.2,.18,.08],r:[0,0,.32]});
    mesh(G.box(.075,.055,.052,.018),mat('#ffe982'),{parent:pinned,p:[-.22,.22,.085],r:[0,0,.32]});
  }
  pinned.visible=!!pin;
  if(pinned.piece){releaseSprinkles(pinned.piece);pinned.remove(pinned.piece);pinned.piece=null;}
  if(!pin)return;
  const loaf=makeBread(pin.id,pin.loaf.tone||0);
  loaf.scale.setScalar(.68);loaf.position.y=.045;loaf.rotation.y=.72;
  garnish(loaf,pin.loaf);pinned.add(loaf);pinned.piece=loaf;
}
function draw(g,record){
  const one=record.group===1;
  g.fillStyle='#ffedbe';g.fillRect(0,0,512,344);
  g.lineJoin=g.lineCap='round';
  const line=(color,w,coords)=>{
    g.beginPath();for(const [x,y] of coords)g.lineTo(x,y);g.strokeStyle=color;g.lineWidth=w;g.stroke();
  };
  const oval=(x,y,r,s,fill)=>{g.fillStyle=fill;g.beginPath();g.ellipse(x,y,r,s,0,0,6.29);g.fill();};
  const ink='#75412e';
  g.strokeStyle='#e69360';g.lineWidth=7;g.setLineDash([12,10]);g.strokeRect(12,12,488,320);g.setLineDash([]);
  line('#c08950',3,[[18,30],[160,64],[310,60],[493,26]]);
  for(let i=0;i<11;i++){
    const x=44+i*42,y=33+Math.sin(i*.307)*27;
    g.fillStyle=['#da624d','#639785','#e2a537'][i%3];
    g.beginPath();g.moveTo(x-13,y);g.lineTo(x+10,y);g.lineTo(x,y+24);g.fill();
  }
  g.font='800 32px "Baloo 2", sans-serif';g.textAlign='center';g.fillStyle=ink;
  g.fillText(one?'Todos juntos':'Dos meriendas',256,115);
  const xcoords=one?[81,172,257,342,429]:[81,174,324,416];
  xcoords.forEach((x,i)=>{
    const y=170+Math.sin(i*12)*10;
    oval(x-19,y-22,10,14,'#bf7344');oval(x+19,y-22,10,14,'#bf7344');
    oval(x,y,31,29,['#d89554','#f4bd99','#f1b975','#ca9065'][i%4]);
    for(const k of [-1,1])oval(x+k*10,y,3.8,5,ink);
    line(ink,3,[[x-6,y+9],[x,y+13],[x+6,y+9]]);
    oval(x,y+48,25,22,['#c8503d','#85a985','#7897b3'][i%3]);
  });
  const tables=one?[[38,436]]:[[37,177],[293,177]];
  for(const [x,w] of tables){
    g.fillStyle='#a65337';g.fillRect(x+14,229,14,72);g.fillRect(x+w-30,229,14,72);
    g.fillStyle='#c95439';g.fillRect(x,213,w,59);
    g.fillStyle='#fff0c47f';for(let j=0;j<w-16;j+=29)g.fillRect(x+j,214,15,58);
    for(let i=0;i<2;i++)g.fillRect(x,216+i*28,w,14);
    for(let j=49;j<w-20;j+=82){
      oval(x+j,212,37,18,'#ae5727');oval(x+j,207,36,17,'#e69b39');
      for(let k=-1;k<=1;k++)line('#ffdf8a',5,[[x+j+k*14-4,212],[x+j+4+k*14,201]]);
    }
  }
  g.font='700 18px sans-serif';g.fillStyle=ink;g.fillText('MIGAS   ·   '+(record.year+1).toString().padStart(2,'0'),256,315);
}
export function schoolScene(record){
  if(!record){if(sign)sign.visible=false;return;}
  if(!sign){
    texture=canvasTex(512,344,()=>{});
    sign=new THREE.Group();sign.position.set(-7.49,1.57,1.75);sign.rotation.y=.18;
    scene.add(sign);
    const paper=new THREE.MeshBasicMaterial({map:texture});
    mesh(G.box(1.37,.96,.06,.05),mat('#83472d'),{parent:sign});
    mesh(G.plane(1.26,.85),paper,{parent:sign,p:[0,0,.041],cast:false});
    mesh(G.box(.19,.135,.05,.025),mat('#df5843'),{parent:sign,p:[0,.446,.09]});
    painting=mesh(G.plane(.58,.40),paper,{parent:W.home.g,p:[-3.63,1.92,.262],r:[0,0,.05],cast:false});
  }
  sign.visible=painting.visible=true;
  draw(texture.userData.g,record);texture.needsUpdate=true;
}
export function pictureSrc(record){
  if(!record)return '';
  const c=document.createElement('canvas');c.width=512;c.height=344;draw(c.getContext('2d'),record);return c.toDataURL();
}
// Se dibuja solo al pulsar «Postal». Nunca se guardan bitmaps en la partida.
function dressPortrait(outfit,size=520){
  const current=renderer.getRenderTarget(),before=bend.k.value;
  const clear=renderer.getClearColor(new THREE.Color()),alpha=renderer.getClearAlpha();
  const rt=new THREE.WebGLRenderTarget(size,size,{samples:Math.min(4,renderer.capabilities.maxSamples)});
  rt.texture.colorSpace=THREE.SRGBColorSpace;
  let ch;
  try{
    const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,.1,18);
    ch=makeChar({...outfit,scale:1});ch.blinkT=8;ch.say('happy',8);
    ch.yaw=ch.yawTo=outfit.sp==='pan'?.35:-.3;ch.t=.2;ch.cerca=true;ch.sinManias=true;for(let i=0;i<24;i++)updateChar(ch,.03);
    const key=new THREE.DirectionalLight(0xfff0d7,2.1),rim=new THREE.DirectionalLight(0xffd7a4,1.8);
    key.position.set(-1.3,2,2);rim.position.set(1,1,-1.7);
    sc.add(ch.root,key,rim,new THREE.HemisphereLight(0xfff7f0,0xdec197,1.6));
    const tall=outfit.sp==='liebre';
    cam.position.set(.28,tall?1.64:1.52,tall?5.9:4.98);cam.lookAt(0,tall?1.12:.94,0);
    renderer.setClearColor(0xffd992,1);renderer.setRenderTarget(rt);
    bend.k.value=0;renderer.clear();renderer.render(sc,cam);
    const bytes=new Uint8Array(size*size*4);
    renderer.readRenderTargetPixels(rt,0,0,size,size,bytes);
    const img=document.createElement('canvas');img.width=img.height=size;
    const g=img.getContext('2d'),out=g.createImageData(size,size),stride=size*4;
    for(let i=0;i<size;i++)out.data.set(bytes.subarray(i*stride,(i+1)*stride),(size-1-i)*stride);
    g.putImageData(out,0,0);
    return img;
  }finally{
    if(ch)releaseCharacter(ch);
    bend.k.value=before;renderer.setRenderTarget(current);renderer.setClearColor(clear,alpha);rt.dispose();
  }
}
export async function exportMemory(page,outfit){
  const c=document.createElement('canvas');c.width=1250;c.height=840;
  const g=c.getContext('2d');
  const pic=async(src,x,y,w,h)=>{
    const image=new Image();image.src=src;await image.decode();
    g.drawImage(image,x,y,w,h);
  };
  g.fillStyle='#285b52';g.fillRect(0,0,c.width,c.height);
  g.fillStyle='#fff0ce';g.beginPath();g.roundRect(35,35,1180,770,30);g.fill();
  g.lineWidth=4;g.strokeStyle='#c57745';g.setLineDash([13,9]);g.strokeRect(62,62,1126,716);
  g.fillStyle='#235347';g.textAlign='center';
  g.font='800 65px sans-serif';g.fillText(page.title,625,181,1010);
  g.fillStyle='#a53a38';g.font='bold 27px sans-serif';g.fillText('PANTASTIC!    ·    MIGAS    ·    DÍA '+page.day,625,104);
  g.fillStyle='#ffd992';g.beginPath();g.roundRect(165,229,920,401,155);g.fill();
  let image,guest;
  if(outfit)try{image=dressPortrait(outfit)}catch{}
  if(image)try{guest=dressPortrait(NEIGH[page.who].look)}catch{}
  if(image){
    g.save();g.beginPath();g.roundRect(165,229,920,401,155);g.clip();
    g.drawImage(image,191,224,409,409);if(guest)g.drawImage(guest,650,224,409,409);g.restore();
  }else await pic(XI.face[page.hero||'pan'].happy,217,248,330,330);
  if(!guest)await pic(portrait(page.who,'happy'),703,248,330,330);
  if(page.bread)await pic(ICON[page.bread],512,368,226,226);
  g.fillStyle='#793825';g.font='bold 37px sans-serif';g.fillText(page.memory,625,683,1010);
  g.font='bold 24px sans-serif';g.fillText(page.reply||'Una tarde en la plaza',625,735,1000);
  const link=document.createElement('a');link.download='Migas-dia-'+page.day+'.png';link.href=c.toDataURL();link.click();sfx('stamp');
}

