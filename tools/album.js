// Los mismos modelos y el mismo reloj de animación que en el obrador.
// La galería no inicia el juego ni accede a las partidas.
import {THREE as T, G, mat, mesh, group, bend} from '../src/gfx.js';
import {MIGA_LOOK, makeChar, updateChar, releaseCharacter,randomLook} from '../src/chars.js';
import {NEIGH,PIPA_LOOK,ESPINO,TRASTO_LOOK,STAFF} from '../src/data.js';
import {logoURL} from '../src/logo.js';
import {reduced} from '../src/feel.js';

const $=s=>document.querySelector(s), canvas=$('canvas');
$('#brand').src=logoURL(true);
const cast=[
  ['lana','Lana','Tejedora'],['tejo','Tejo','Molinero'],['brinco','Brinco','Corredor'],['charca','Charca','Cocinera de la fonda'],
  ['pua','Púa','Pequeña artista'],['zarza','Zarza','Cartera'],['ulular','Ulular','Maestro jubilado'],['espino','Espino','Abuelo de Púa',ESPINO.look],
  ['pipa','Pipa','Tendera',PIPA_LOOK],['trasto','Trasto','Buhonero',TRASTO_LOOK],['miga','Miga','Ayudante de caja',MIGA_LOOK],
  ['lenador','Roble','Leñador'],['brasa','Brasa','Hornera'],['leva','Leva','Oficiala'],['chispa','Chispa','Repartidor'],
  ['guest','Visita','De paso por Migas']
];
const tints=['#fbc0b9','#adcf98','#b2e2cf','#ffe69b','#ffd89e','#bddbea','#e2c3e3','#b7d4da'];
const motions={idle:'En calma',walk:'Andar',wave:'Saludar',talk:'Hablar',joy:'Celebrar'};
const sc=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,18);
const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
bend.k.value=0;
r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
camera.position.set(0,2.24,6.1);camera.lookAt(0,.891,0);
sc.add(new T.HemisphereLight(0xfffaff,0xffddb5,1.88));
for(const [x,y,z,c,k] of [[-3,4,3,0xffead5,2.1],[2,1.5,-2,0xffeba4,3.8],[3,.7,.4,0xbad8ff,.6]]){
  const light=new T.DirectionalLight(c,k);light.position.set(x,y,z);sc.add(light);
}
// Diorama circular con borde de madera y margaritas.
const base=group({parent:sc});
const ring=(rt,rb,h,y,color)=>mesh(G.cyl(rt,rb,h,72),mat(color),{parent:base,p:[0,y,0]});
ring(1.05,1,.18,-.178,'#ac5934');ring(1.018,1.035,.035,-.222,'#713421');
ring(1.049,1.052,.037,-.13,'#feac56');ring(1.084,1.05,.092,-.064,'#669847');
ring(1.032,1.081,.027,-.015,'#9cc357');
const petal=G.sph(1,9,6);
function bud(parent,c,x,y,z,w,h,d,a=0){
  mesh(petal,mat(c),{parent,p:[x,y,z],s:[w,h,d],r:[0,0,a]});
}
for(const s of [-1,1]){
  for(let i=0;i<5;i++){
    const z=(i-2)*.24;
    bud(base,i%2?'#74ad45':'#548f3d',s*(.95-z*z*.4),.065,z,.13,.112,.206);
    bud(base,'#a8cd4c',s*(.9-z*z*.35),.069,z,.052,.19,.068,-s*(i%2?.48:-.33));
  }
  for(const [x,y,z,size,c] of [[.85,.218,.14,.83,'#ffefe1'],[.735,.13,.44,.53,'#ffd44a'],[.986,.151,-.11,.61,'#ff8267']]){
    const b=group({parent:base,p:[x*s,y,z],s:size,r:[-.44,-.52*s,.31*s]});
    for(let i=0;i<6;i++)bud(b,c,.077*Math.sin(i*1.047),.077*Math.cos(i*1.047),0,.046,.069,.032,-i*1.047);
    bud(b,'#f5a62c',0,0,.03,.067,.067,.053);
  }
  for(let j=0;j<3;j++){
    const sprig=group({parent:base,p:[s*(.746+j*.065),.035,.59-.08*j],r:[0,-.28*s,0]});
    for(const dir of [-1,1])bud(sprig,j%2?'#76ae3a':'#699439',dir*.038,.026,.004,.027,.077,.034,-dir*.7);
    bud(sprig,j===2?'#ff8c53':'#fff9ce',.004,.088,-.005,.044,.058,.039);
  }
  for(let i=0;i<8;i++){
    const t=.42+i*.102;
    bud(base,'#fffaae',s*.98*Math.cos(t),.007,.98*Math.sin(t),.027,.007,.029);
  }
}
let ch,index=5,mode='idle',visitor=1,last=0,frame=0,hold=null;
for(const [id,path] of [['left','M9 5L4 10L9 15 M5 10H15A6 6 0 1 1 15 22H11'],['right','M17 5L22 10L17 15 M21 10H11A6 6 0 1 0 11 22H15']]){
  $('#'+id).innerHTML=`<svg aria-hidden="true" width="23" height="23" viewBox="0 0 26 26"><path d="${path}" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
const buttons=cast.map(([id,n],i)=>{
  const button=document.createElement('button');
  if(id==='guest'){
    button.innerHTML='<img alt="" src="'+photos.miga+'"><span>'+n+'</span>';
    button.title='Pulsa otra vez para conocer a otro visitante';
  }else button.innerHTML='<img alt="" src="'+photos[id]+'"><span>'+n+'</span>';
  button.style.setProperty('--shade',tints[i%8]);
  button.onclick=()=>{
    choose(i);
    if(canvas.getBoundingClientRect().top<-10)window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'});
  };
  $('#book').append(button);return button;
});
for(const [id,n] of Object.entries(motions)){
  const b=document.createElement('button');b.textContent=n;
  b.onclick=()=>pose(id);b.dataset.pose=id;$('nav').append(b);
}
function choose(next){
  index=(next+cast.length)%cast.length;
  const [id,n,role,extra]=cast[index];
  const look=extra||NEIGH[id]?.look||STAFF[id]?.look||randomLook(visitor++);
  if(ch)releaseCharacter(ch);
  ch=makeChar({...look,scale:1});
  sc.add(ch.root);ch.yaw=ch.yawTo=-.17;ch.blinkT=2.06;ch.phase=.33;ch.t=.49;
  ch.manner.wait=1.42;
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  $('#plaque strong').textContent=NEIGH[id]?.n||(id==='trasto'||id==='espino'?'Don '+n:n);
  $('#plaque span').textContent=id==='guest'?'Otra visita al pulsar su foto':role;
  if(id==='guest'){
    const face=buttons[index].querySelector('img');
    // La miniatura se captura justo después del primer dibujo.
    updateChar(ch,.016);r.render(sc,camera);
    const c=document.createElement('canvas');c.width=c.height=160;
    const h=canvas.height*.556;
    c.getContext('2d').drawImage(canvas,(canvas.width-h)*.5,canvas.height*.091,h,h,0,0,160,160);
    face.src=c.toDataURL();
  }
  pose(['wave','joy'].includes(mode)?'idle':mode);
}
function pose(id){
  mode=id;ch.speed=id==='walk'?1.83:0;ch.talking=id==='talk';ch.exprT=0;
  ch.manner.wait=1.36;ch.manner.rest=0;
  ch.act(id==='wave'||id==='joy'?id:null);
  for(const b of $('nav').children)b.setAttribute('aria-pressed',String(b.dataset.pose===id));
}
$('#prev').onclick=()=>choose(index-1);$('#next').onclick=()=>choose(index+1);
const spin=dir=>{ch.yawTo+=dir*.69;ch.fidT=3;ch.fidYaw=0;};
$('#left').onclick=()=>spin(-1);$('#right').onclick=()=>spin(1);
addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    const dir=e.key==='ArrowLeft'?-1:1;
    if(e.shiftKey)spin(dir);else choose(index+dir);
    e.preventDefault();
  }
});
canvas.onpointerdown=e=>{
  hold={x:e.clientX,yaw:ch.yaw};canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove=e=>{
  if(!hold)return;
  ch.yawTo=ch.yaw=hold.yaw+(e.clientX-hold.x)*.012;
};
canvas.onpointerup=e=>{
  if(hold&&Math.abs(e.clientX-hold.x)<6)pose('wave');
  hold=null;
};
canvas.onlostpointercapture=()=>hold=null;
function size(){
  const w=canvas.clientWidth,h=canvas.clientHeight,v=Math.max(1.385,1.05*h/w);
  // Margen para el salto de las liebres, incluso en apaisado.
  camera.position.y=2.24;camera.lookAt(0,.891,0);
  camera.top=v;camera.bottom=-v;camera.right=v*w/h;camera.left=-camera.right;
  camera.updateProjectionMatrix();r.setSize(w,h,false);
}
function tick(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  updateChar(ch,dt);
  if((mode==='wave'||mode==='joy')&&!ch.action)pose('idle');
  if(mode==='talk')ch.talking=reduced()||Math.sin(ch.t*4.4)>=-.84;
  r.render(sc,camera);
  frame=requestAnimationFrame(tick);
}
addEventListener('resize',size);
document.addEventListener('visibilitychange',()=>{
  cancelAnimationFrame(frame);
  if(!document.hidden){last=performance.now();frame=requestAnimationFrame(tick);}
});
size();choose(cast.length-1);choose(5);
frame=requestAnimationFrame(tick);
