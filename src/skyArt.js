// Cuatro postales de papel recortado y el globo que espera junto a la plaza.
import { scene, group, mesh, mat, G, THREE, canvasTex, basic } from './gfx.js';
import { townView } from './bakery.js';
const palettes=[
 ['#53b7cf','#ffecaa','#7fada0','#96c568','#498966','#fff2c5','#f67355'],
 ['#44bdce','#fff3b7','#5caaaa','#3aabb8','#226d86','#fff2c1','#f37357'],
 ['#f68d61','#ffdc90','#c46651','#e99445','#90453b','#ffea95','#4bbdb1'],
 ['#383d7e','#db9ec0','#776390','#aacfe0','#405679','#fff4ba','#e95959'],
];
const copies=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
export const airIcon=(i=0,gold=false)=>`<svg viewBox="0 0 90 114" aria-hidden="true">
  <path d="M30 74l7 24h16l7-24M45 77v22" fill="none" stroke="#743e39" stroke-width="2.4"/>
  <rect x="34" y="94" width="22" height="15" rx="4" fill="#9c5233"/>
  <path d="M35 96h20v7H35" fill="#e69a4e"/><rect x="32" y="93" width="26" height="5" rx="2" fill="#ffca70"/>
  <path d="M31 81C19 67 5 54 5 35C5-8 85-8 85 35Q85 54 59 81Z" stroke="#983f3a" stroke-width="2.5" fill="${gold?'#efa827':palettes[i][6]}"/>
  <path d="M45 4C14 17 18 46 37 81H28C-2 38 14 6 45 4M45 4C76 17 72 46 53 81H62C92 38 76 6 45 4" fill="#fff2c5"/>
  <path d="M5 38Q13 56 24 46Q45 61 66 46Q78 55 85 38Q85 54 59 81H31Q6 55 5 38" fill="#752744" opacity=".18"/>
  <path d="M11 53Q22 65 29 55Q45 68 61 55Q69 65 79 53" fill="none" stroke="#ffe874" stroke-width="3"/>
  <path fill="#fff3aa" d="M45 19l4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1z"/>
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
export function landscape(i,gold=false,aim=false){
  return `<div class="air-scene">${sceneSvg(i,gold,aim)}</div>`;
}
function sceneSvg(i,gold,aim=false){
  const p=palettes[i],night=i===3;
  const hill=i===1?'M0 106H800V184H0Z':'M0 104Q115 73 248 116T509 137Q681 69 800 117V184H0Z';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="180" viewBox="0 0 800 180" preserveAspectRatio="${aim?'xMidYMid slice':'xMaxYMid slice'}" aria-hidden="true">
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
    ${aim?'':`<g transform="translate(466 31) scale(1.04)" class="air-float"><svg width="90" height="114">${airIcon(i,gold)}</svg></g>`}
  </svg>`;
}

// Sobres tridimensionales de la búsqueda. Se reutilizan al cambiar de ruta.
let balloon,panels,mail,flags,route=-1;
const part=(parent,g,c,p,r)=>mesh(g,mat(c),{parent,p,r,cast:false});
function build(){
  balloon=group({parent:scene,p:[-13.2,5.6,-11.6],s:1.25});
  const globe=group({parent:balloon,p:[0,1.66,0]});
  panels=mat('#eb6553',{nocache:true});
  for(let n=0;n<10;n++){
    const g=new THREE.SphereGeometry(1,6,14,n*Math.PI/5,Math.PI/5+.002);
    mesh(g,n%2?panels:mat('#fff2cd'),{parent:globe,cast:false,s:[1,1.14,1]});
  }
  part(globe,G.cyl(.48,.27,.25),'#fbb03f',[0,-1.11,0]);
  for(let k of [-1,1])part(balloon,G.cyl(.022,.022,.57,6),'#824931',[k*.24,.25,0],[0,0,-k*.14]);
  part(balloon,G.box(.64,.4,.51),'#b66235',[0,-.12,0]);
  part(balloon,G.box(.7,.12,.58),'#efae52',[0,.05,0]);
  part(balloon,G.sph(.11,10,7),'#fff2c1',[0,-.13,.24]);
  const cloth=canvasTex(768,200,()=>{});
  flags=mesh(G.plane(2.49,.65),basic('#fff9ec',{map:cloth,transparent:true,depthWrite:false}),{
    parent:scene,p:[.68,3.54,-5.30],cast:false,recv:false});
  mail=group({parent:scene});
  part(mail,G.box(.82,.54,.11),'#fff3c9',[0,0,0]);
  for(const k of [-1,1])part(mail,G.box(.45,.033,.03),'#ba7b46',[.18*k,.1,.057],[0,0,.53*k]);
  part(mail,G.sph(.096,10,7),'#e85641',[0,0,.057]);
}
export const trails=[
 [[-2,6.5,'La plaza'],[-13,4.2,'El río'],[-6.5,8.8,'El paseo']],
 [[6.5,3.6,'El cruce'],[15.5,7.5,'El camino del este'],[9.5,10.5,'El mercado']],
 [[-6.5,8.8,'El paseo'],[-16,8,'La orilla'],[-13,4.2,'El río']],
 [[-2,6.5,'La plaza'],[6.5,3.6,'El cruce'],[1.5,9.5,'La avenida']],
];
export function locationFor(S,R){
  if(R.air.target.find)return trails[R.air.season][S.post.progress.find||0];
}
export function dressSky(S,R){
  if(!balloon)build();
  const i=R.air.season;
  const ray=rays[S.post.ray]?.[0]||'#ffeb9e';
  if(route!==i||light!==ray){
    light=ray;
    route=i;
    townView(sceneSvg(i,S.post.count>=28));
  }
  garland(S.post,i);
  panels.color.set(S.post.count>=28?'#ffb62e':palettes[R.air.season][6]);
  balloon.visible=mail.visible=false;
}
export function floatSky(S,R,pan,t){
  if(!balloon)return;
  balloon.visible=!R.zone&&pan.z>-.2&&Math.abs(pan.x+8)<18;
  const spot=locationFor(S,R);
  mail.visible=!!spot&&!R.zone;
  if(balloon.visible){
    balloon.position.y=5.5+.14*Math.sin(t*1.72)+(S.post.won?.8:0);
    balloon.rotation.z=.05*Math.sin(t*.9);
    balloon.rotation.y=.23*t;
  }
  if(mail.visible){
    mail.position.set(spot[0],.93+.18*Math.sin(t*3),spot[1]);
    mail.rotation.set(-.42,0,.13*Math.sin(t*3));
    return Math.hypot(pan.x-spot[0],pan.z-spot[1])<1.23;
  }
}

// El cordel de la ventana es también el álbum de esta ruta. Cada postal
// obtenida deja una banderola de color, con una estrella bordada.
function garland(p,season){
  const texture=flags.material.map,g=texture.userData.g;
  const styles=[['#f37750','#69b49c'],['#39acc4','#ee795d'],['#e79937','#b45236'],['#6984d9','#ba5481']];
  g.clearRect(0,0,768,200);
  g.strokeStyle='#753e2c';g.lineWidth=7;g.beginPath();g.moveTo(0,9);g.quadraticCurveTo(384,113,768,9);g.stroke();
  for(let n=0;n<7;n++){
    const f=(n+.5)/7,x=f*768,y=9+208*f*(1-f);
    const earned=p.album[season*7+n];
    g.save();g.translate(x,y);g.rotate(Math.atan((1-2*f)*208/768));
    g.fillStyle=earned?styles[season][n%2]:'#ffeac9';
    g.lineWidth=5;g.strokeStyle=earned?'#fff5cf':'#be8659';
    g.beginPath();g.moveTo(-44,0);g.lineTo(44,0);g.lineTo(43,75);g.lineTo(0,108);g.lineTo(-43,75);g.closePath();g.fill();g.stroke();
    if(earned){
      g.fillStyle='#ffed84';g.beginPath();
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5,r=j%2?13:30;
        g.lineTo(r*Math.sin(a),45-r*Math.cos(a));
      }
      g.fill();
    }else{
      g.fillStyle='#db9c63';g.beginPath();g.arc(0,43,10,0,Math.PI*2);g.fill();
    }
    g.restore();
  }
  texture.needsUpdate=true;
}
