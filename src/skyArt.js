// Lo que se ve por la ventana del obrador, y lo que el correo cuelga por el pueblo.
import { scene, mat, canvasTex, THREE } from './gfx.js';
import { ponGlobo } from './vista.js';
import { pieza, geometria, materia } from './pueblo.js';
import { cargoKey } from './airmail.js';
import { ronda, TINTES, ORO } from './globo.js';
import { mini } from './postales.js';
const palettes=[
 ['#53b7cf','#ffecaa','#7fada0','#96c568','#498966','#fff2c5','#f67355'],
 ['#44bdce','#fff3b7','#5caaaa','#3aabb8','#226d86','#fff2c1','#f37357'],
 ['#f68d61','#ffdc90','#c46651','#e99445','#90453b','#ffea95','#4bbdb1'],
 ['#383d7e','#db9ec0','#776390','#aacfe0','#405679','#fff4ba','#e95959'],
];
const copies=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const airIcon=(i=0,gold=false)=>`<svg viewBox="0 0 90 114" aria-hidden="true">
  <path d="M30 74l7 24h16l7-24M45 77v22" fill="none" stroke="#743e39" stroke-width="2.4"/>
  <rect x="34" y="94" width="22" height="15" rx="4" fill="#9c5233"/>
  <path d="M35 96h20v7H35" fill="#e69a4e"/><rect x="32" y="93" width="26" height="5" rx="2" fill="#ffca70"/>
  <path d="M31 81C19 67 5 54 5 35C5-8 85-8 85 35Q85 54 59 81Z" stroke="#983f3a" stroke-width="2.5" fill="${gold?'#efa827':palettes[i][6]}"/>
  <path d="M45 4C14 17 18 46 37 81H28C-2 38 14 6 45 4M45 4C76 17 72 46 53 81H62C92 38 76 6 45 4" fill="#fff2c5"/>
  <path d="M5 38Q13 56 24 46Q45 61 66 46Q78 55 85 38Q85 54 59 81H31Q6 55 5 38" fill="#752744" opacity=".18"/>
  <path d="M11 53Q22 65 29 55Q45 68 61 55Q69 65 79 53" fill="none" stroke="#ffe874" stroke-width="3"/>
  <g transform="rotate(-3 45 33)"><rect x="27" y="21" width="36" height="24" rx="3" fill="#fffaf0" stroke="#b98a55" stroke-width="1.6"/><path d="M28 23L45 36 62 23M28 44L40 33M62 44L50 33" fill="none" stroke="#c99a62" stroke-width="1.8"/><circle cx="45" cy="35" r="4.6" fill="#d2493a"/></g>
  <rect x="28" y="78" width="34" height="8" rx="4" fill="#9c5233"/><rect x="28" y="77" width="34" height="5" rx="3" fill="#fcb944"/>
  <path d="M15 27q3-10 13-14" stroke="white" opacity=".54" stroke-width="5" stroke-linecap="round" fill="none"/>
</svg>`;
let light='#ffeb9e';
export const rays={
  fresa:['#ff91b6','rosa de merienda'],luna:['#98ffea','verde de la plaza'],trigo:['#ffda5f','oro de trigo']
};
function landmark(i,p){
  if(i===0)return `<g transform="translate(662 71)">
    <path d="M-19 48L-11 0H11L21 48Z" fill="#fff1cd"/><path d="M-18 2L0-17 18 2" fill="#b14d3a"/>
    <rect x="-4" y="31" width="9" height="18" rx="4" fill="#955239"/>
    <g class="air-rotor">${copies(4,n=>`<g transform="rotate(${n*90+18})"><path d="M-3-7v-42h12v34z" fill="#ffefbe" stroke="#a66443" stroke-width="2"/><path d="M-3-39H9M-3-29H9" stroke="#c38955"/></g>`)}</g>
    <circle r="6" fill="#a66443"/></g>`;
  if(i===1)return copies(3,n=>`<g transform="translate(${506+n*101} ${146-n%2*28}) scale(${.57+.26*n})">
    <path d="M-21 0H27L19 9H-10Z" fill="#8f4234"/><path d="M1-36V-4H-19Z" fill="#fffbce"/><path d="M5-27V-4H22Z" fill="#ed6d4f"/>
    <path d="M-30 13H14M31 8H43" stroke="#bcebdd" stroke-width="3" stroke-linecap="round"/></g>`);
  if(i===2)return copies(6,j=>`<g transform="translate(${534+j*45} ${135+Math.sin(j)*14})"><rect y="-54" width="6" height="58" fill="#91453a"/>
    <ellipse cx="2" cy="-56" rx="25" ry="${34+j%3*8}" fill="${['#ffe275','#d95535','#ffa53f'][j%3]}"/>
    <path d="M3-6V-67M3-34L-8-50M3-47L13-58" stroke="#99443a" stroke-linecap="round" stroke-width="4"/></g>`);
  return `<g transform="translate(662 50)">
    <path d="M0 4L-220 65-230 17Z" fill="${light}" opacity=".72"/><path d="M-20 82L-10 4H10L21 82" fill="#fff4dd"/>
    <path d="M-13 23L13 19 15 34-15 38ZM-17 55L17 51 19 66-19 70" fill="#eb7666"/>
    <path d="M-17 6H17M-12 5V-10H12V5" stroke="#613853" stroke-width="5" fill="${light}"/>
    <path d="M-18-11L0-25 18-11Z" fill="#cf5654"/><circle cy="-3" r="7" fill="#fffbbb"/>
    </g>`;
}
function sceneSvg(i,gold){
  const p=palettes[i],night=i===3;
  const hill=i===1?'M0 106H800V184H0Z':'M0 104Q115 73 248 116T509 137Q681 69 800 117V184H0Z';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="180" viewBox="0 0 800 180" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs><linearGradient id="sky-${i}" x2="0" y2="1"><stop stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></linearGradient></defs>
    <rect width="800" height="180" fill="url(#sky-${i})"/>
    <circle cx="585" cy="48" r="40" fill="${p[5]}" opacity=".22"/><circle cx="585" cy="48" r="30" fill="${p[5]}"/>
    ${night?copies(40,n=>`<circle cx="${n*31%800}" cy="${n*73%112}" r="${n%3/2+.6}" fill="#fff7d9"/>`):
    copies(5,n=>`<g fill="#fffbe4" opacity=".84" transform="translate(${116+n*152} ${26+n%3*22})"><rect width="80" height="13" rx="7"/><circle cx="23" cy="1" r="12"/><circle cx="43" r="19"/></g>`)}
    <path fill="${p[2]}" d="M0 110L103 27 143 84 187 42 252 92 299 55 395 105 473 61 530 90 601 78 697 102 759 56 813 110V180H0Z"/>
    <path fill="${p[3]}" d="${hill}"/>
    ${i===1?copies(19,k=>`<path stroke="#b6e1d5" opacity=".52" stroke-width="3" stroke-linecap="round" d="M${k*173%800} ${112+k*7%57}h32"/>`):''}
    ${landmark(i,p)}
    <path fill="${p[4]}" d="M0 95Q102 61 242 132T550 162Q775 183 800 107V181H0Z"/>
    ${copies(9,k=>`<g transform="translate(${778-(k*13)%57} ${147+k%3*18})"><path d="M-19 4L0-41 19 4M-14-17L0-56 14-17" fill="${k%2?p[4]:p[2]}"/>${night?'<path d="M-10-28L0-56 10-28 0-33Z" fill="#eefaff"/>':''}</g>`)}
    <path d="M220 87Q331 4 365 86T483 62" fill="none" stroke="#fff9cd" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>
    <g transform="translate(466 31) scale(1.04)"><svg width="90" height="114">${airIcon(i,gold)}</svg></g>
  </svg>`;
}

// Lo que el correo deja en el pueblo: el globo, los sobres perdidos y el cordel de la ruta.
let mail,flags,route=-1,luz='',antes=0;
function build(){
  mail=pieza('carta',{rol:'fresco',s:.62});mail.visible=false;
  flags=new THREE.Group();flags.position.set(.68,3.86,-5.30);scene.add(flags);
}
export const trails=[
 [[-.6,4.8,'La plaza'],[-13,4.2,'El río'],[-6.5,8.8,'El paseo']],
 [[6.5,3.6,'El cruce'],[15.5,7.5,'El camino del este'],[9.5,10.5,'El mercado']],
 [[-6.5,8.8,'El paseo'],[-16,8,'La orilla'],[-13,4.2,'El río']],
 [[-.6,4.8,'La plaza'],[6.5,3.6,'El cruce'],[1.5,9.5,'La avenida']],
];
export function locationFor(S,R){
  if(R.air.target.find)return trails[R.air.season][S.post.progress.find||0];
}
/** El color de los gajos: uno por ruta, y dorado cuando ya se han visto todas. */
export const colorRuta=(S,R)=>S.post.count>=28?ORO:TINTES[R.air.season];
/** El día que espera un cajón, el globo baja y se ata junto al trigal. */
const esperaPan=(S,R)=>{const k=cargoKey(R.air);return !!k&&!S.post.progress[k]&&S.day>1;};
export function dressSky(S,R){
  if(!mail)build();
  const i=R.air.season;
  const ray=rays[S.post.ray]?.[0]||'#ffeb9e';
  if(route!==i||luz!==ray){
    light=luz=ray;
    route=i;
    ponGlobo(airIcon(i,S.post.count>=28));
  }
  garland(S.post,i);
}
export function floatSky(S,R,pan,t){
  if(!mail)return;
  const dt=Math.max(0,Math.min(.1,t-antes)),spot=locationFor(S,R);antes=t;
  ronda(dt,{zona:!!R.zone,espera:esperaPan(S,R),color:colorRuta(S,R)});
  mail.visible=!!spot&&!R.zone;
  if(mail.visible){
    mail.position.set(spot[0],1.0+.14*Math.sin(t*3),spot[1]);
    mail.rotation.set(-.35,.25*Math.sin(t*1.3),.13*Math.sin(t*3));
    return Math.hypot(pan.x-spot[0],pan.z-spot[1])<1.23;
  }
}

// El cordel de la ventana es también el álbum de esta ruta: siete pinzas, y colgada
// de cada una la postal que Zarza trajo a la vuelta.
let puestas='';
const PA=126,PB=84;
function garland(p,season){
  const hay=Array.from({length:7},(_,n)=>p.album[season*7+n]?1:0),k=season+hay.join('');
  if(k===puestas)return;puestas=k;
  for(const m of [...flags.children]){m.removeFromParent();if(m.userData.suya)m.geometry.dispose();m.userData.lamina?.dispose();m.dispose?.();}
  const y=f=>-.30*4*f*(1-f),cuerda=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0,.25,.5,.75,1].map(f=>new THREE.Vector3((f-.5)*2.6,y(f),0))),24,.013,5);
  const m=new THREE.Mesh(cuerda,mat('#8a5230'));m.castShadow=false;m.userData.suya=true;flags.add(m);
  const pz=new THREE.InstancedMesh(geometria('pinza'),materia('fresco'),7),o=new THREE.Object3D(),lienzo=canvasTex(PA*7,PB,g=>g.clearRect(0,0,PA*7,PB)),pos=[],uv=[],ix=[];
  hay.forEach((si,n)=>{
    const f=(n+.5)/7,x=(f-.5)*2.6,g=.10*Math.sin(n*2.7+season),a=.170,b=.227;
    o.position.set(x,y(f)+.005,.035);o.rotation.z=g;o.scale.setScalar(.15);o.updateMatrix();pz.setMatrixAt(n,o.matrix);
    if(!si)return;
    // El cartón cuelga algo torcido y se comba por abajo.
    for(let j=0;j<=3;j++)for(const l of [-1,1]){const v=j/3,X=l*a,Y=-.03-v*b;pos.push(x+X*Math.cos(g)-Y*Math.sin(g),y(f)+X*Math.sin(g)+Y*Math.cos(g),.02+.045*v*v);uv.push((n+(l+1)/2)/7,1-v);if(j<3&&l<0){const q=pos.length/3-1;ix.push(q,q+2,q+1,q+1,q+2,q+3);}}
    const im=new Image();im.onload=()=>{lienzo.userData.g.drawImage(im,n*PA,0,PA,PB);lienzo.needsUpdate=true;};im.src=mini(season*7+n);
  });
  pz.castShadow=false;pz.frustumCulled=false;flags.add(pz);
  if(pos.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    const c=new THREE.Mesh(g,mat('#ffffff',{map:lienzo,nocache:true,side:THREE.DoubleSide,rough:.9}));c.castShadow=false;c.userData.suya=true;c.userData.lamina=lienzo;flags.add(c);}
}
