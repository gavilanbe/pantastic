// Primeros planos jugables. Una mesa ocupa el escenario y utiliza el reloj del juego.
// Un lienzo estático para las ilustraciones y otro para los gestos y la animación.
import {ui,XI,ICON} from './ui.js';
import {sfx,note} from './audio.js';
import {pulse,sparkle,reduced} from './feel.js';

export let studio=null;
export const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
export const tau=Math.PI*2;
export const len=(x,y)=>Math.hypot(x,y);
export const near=(p,q,r)=>len(p.x-q.x,p.y-q.y)<r;
export const seed=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
export function color(g,y,h,...colors){
  const c=g.createLinearGradient(0,y,0,y+h);
  colors.forEach((v,i)=>c.addColorStop(i/(colors.length-1),v));return c;
}
export function ball(g,x,y,r,...colors){
  const c=g.createRadialGradient(x-r*.28,y-r*.42,r*.04,x,y,r*1.04);
  colors.forEach((v,i)=>c.addColorStop(i/(colors.length-1),v));return c;
}
export function dot(g,x,y,a,b,c,rot=0,line,w=2){
  g.beginPath();g.ellipse(x,y,a,b,rot,0,tau);
  if(c){g.fillStyle=c;g.fill();}
  if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke();}
}
export function box(g,x,y,w,h,r,c,line,t=2){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();
  if(line){g.strokeStyle=line;g.lineWidth=t;g.stroke();}
}
export function path(g,points,c,w=3,fill){
  g.beginPath();
  for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
  if(fill){g.closePath();g.fillStyle=fill;g.fill();}
  if(c){g.strokeStyle=c;g.lineWidth=w;g.stroke();}
}
export function label(g,text,x,y,size=23,fill='#fffae4',line='#573629',weight=800){
  g.font=weight+' '+size+'px "Baloo 2",sans-serif';g.textAlign='center';g.textBaseline='middle';
  if(line){g.strokeStyle=line;g.lineWidth=Math.max(3,size*.24);g.strokeText(text,x,y);}
  g.fillStyle=fill;g.fillText(text,x,y);
}
export function star(g,x,y,r,c,n=5){
  const pts=[];
  for(let i=0;i<n*2;i++){
    const a=i*Math.PI/n,t=r*(i%2?.46:1);
    pts.push(x+Math.sin(a)*t,y-Math.cos(a)*t);
  }
  path(g,pts,null,0,c);
}
export function pin(g,x,y,i,t,accent='#287567',radius=25){
  dot(g,x,y,radius+6+Math.sin(t*5)*3,radius+6+Math.sin(t*5)*3,'#fff8cd69');
  dot(g,x,y+3,radius,radius,'#523c2977');
  dot(g,x,y,radius,radius,accent,0,'#fffae4',4);
  label(g,i,x,y+2,radius*1.08,'#fffceb',null);
}
const images=new Map();
export function imageFor(id){
  const src=id.startsWith('data:')?id:id.startsWith('pan/')?ICON[id.slice(4)]:XI.item[id]||XI.ing[id]||XI.up[id]||XI.face[id]?.happy||ICON[id];
  if(!images.has(id)&&src){const image=new Image();image.src=src;images.set(id,image);}
  return images.get(id);
}
export function sprite(g,id,x,y,size,rot=0){
  const im=imageFor(id);
  if(!im?.naturalWidth)return;
  g.save();g.translate(x,y);g.rotate(rot);g.drawImage(im,-size/2,-size/2,size,size);g.restore();
}
export const action=k=>k==='e'||k===' '||k==='enter';
export function openTask(options,build){
  if(studio)return;
  const {kind,title,where,icon,level,relax,quick,exit='Volver',accent='#31665a'}=options;
  const root=ui.modal(`<header class="craft-head">
    <img alt="" src="${imageFor(icon)?.src||''}">
    <div><small>${where}${level?' · NIVEL '+level:''}</small><h2>${title}</h2></div>
    <div class="craft-total"></div>
    <button class="craft-exit" aria-label="${exit}">${exit} <kbd>Esc</kbd></button>
    </header><div class="craft-stage"><canvas role="img" aria-label="${title}"></canvas>
      <div class="craft-flag"></div><div class="craft-stamp" role="status"></div><div class="craft-result" role="status"></div>
    </div><footer><div><strong></strong><span></span></div>
    ${quick?`<button class="craft-assist">${quick} <kbd>Q</kbd></button>`:''}
    </footer>`,'craft');
  root.dataset.game=kind;
  root.style.setProperty('--pine',accent);
  document.body.classList.add('at-work');
  const get=sel=>root.querySelector(sel);
  const cv=get('canvas'),g=cv.getContext('2d',{alpha:false});
  const base=document.createElement('canvas'),bg=base.getContext('2d',{alpha:false});
  const result=get('.craft-result'),status=get('.craft-total');
  const bits=[];
  let pressed=null,delay=0,quake=0,disposed=false,frozen=0;
  let ratio=1,resized=true,dirty=true;
  const a=studio={
    root,cv,g,relax:!!relax,reduced:reduced(),t:0,h:500,x:480,w:960,keys:new Set(),
    held:false,done:false,p:null,
    stage(name){a.state=name;root.dataset.stage=name;},
    hint(str,keys=''){
      if(get('footer strong').textContent!==str)get('footer strong').textContent=str;
      if(get('footer span').textContent!==keys)get('footer span').textContent=keys;
    },
    total(text){
      if(status.textContent!==text){status.textContent=text;pulse(status);}
    },
    flag(text){get('.craft-flag').textContent=text;},
    bake(){dirty=true;},
    particles(x,y,colors,n=20,v=1,shape='chip'){
      if(a.reduced)return;
      for(let i=0;i<n&&bits.length<110;i++){
        const angle=Math.random()*tau,speed=(65+335*Math.random())*v;
        bits.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-132*v,
          life:.36+Math.random()*.54,angle,r:3+Math.random()*5,color:colors[i%colors.length],shape});
      }
    },
    impact(strength=1){
      if(a.reduced)return;
      quake=strength*9;frozen=Math.min(.045,.03*strength);
    },
    flash(text,good=true){
      result.textContent=text;result.className='craft-result'+(good?'':' soft');
      result.getAnimations().forEach(x=>x.cancel());
      result.animate(a.reduced?[{opacity:1},{opacity:0}]:[
        {opacity:0,translate:'0 14px',scale:.72},{opacity:1,translate:'0 -3px',scale:1.08,offset:.12},
        {opacity:1,translate:'0 -7px',scale:1,offset:.78},{opacity:0,translate:'0 -18px'}
      ],{duration:1250});
    },
    win(text){
      a.flash(text);sfx('perfect');
      const b=cv.getBoundingClientRect();sparkle(b.left+b.width*.5,b.top+b.height*.36,'fiesta',22);
    },
    finish(text,wait=.86){
      if(a.done)return;
      a.done=true;delay=wait;
      a.stage('end');
      if(text)a.win(text);
      if(quick)get('.craft-assist').disabled=true;
    },
    tick(dt){
      if(disposed)return;
      a.t+=dt;
      if(resized)layout();
      if(frozen>0)frozen-=dt;
      else a.step?.(dt);
      if(a.done&&(delay-=dt)<=0){ui.closeModal();return;}
      if(dirty){bg.save();a.back(bg);bg.restore();dirty=false;}
      g.save();
      const dx=quake*Math.sin(a.t*184),dy=quake*Math.cos(a.t*222);
      quake*=Math.exp(-dt*19);
      g.translate(dx,dy);g.drawImage(base,0,0,a.w,a.h);
      a.draw(g);
      for(let i=bits.length-1;i>=0;i--){
        const p=bits[i];p.life-=dt;
        if(p.life<0){bits.splice(i,1);continue;}
        p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*670;p.angle+=dt*7;
        g.globalAlpha=clamp(p.life*4);
        if(p.shape==='star')star(g,p.x,p.y,p.r,p.color,4);
        else dot(g,p.x,p.y,p.r,p.r*(p.shape==='dot'?1:.4),p.color,p.angle);
      }
      g.restore();
    },
    release(k){
      if(!a.keys.delete(k))return;
      if(action(k))a.held=false;
      a.upKey?.(k);
    }
  };
  function layout(){
    const w=cv.clientWidth,h=cv.clientHeight;
    if(!h||!w)return;
    const prev=a.w;
    a.w=clamp(Math.round(w/h*500),490,1120);a.x=a.w/2;
    ratio=clamp(Math.max(w/a.w,h/500)*devicePixelRatio,.85,1.8);
    cv.width=base.width=Math.round(a.w*ratio);
    cv.height=base.height=Math.round(500*ratio);
    for(const c of [g,bg]){
      c.setTransform(cv.width/a.w,0,0,cv.height/500,0,0);
      c.lineCap=c.lineJoin='round';
    }
    a.resize?.(prev);dirty=true;resized=false;
  }
  function position(e){
    const r=cv.getBoundingClientRect();
    return {x:(e.clientX-r.left)*a.w/r.width,y:(e.clientY-r.top)*a.h/r.height};
  }
  function reset(){
    pressed=null;a.held=false;a.keys.clear();a.p=null;a.cancel?.();
  }
  const resize=()=>{resized=true;reset();};
  function help(){if(!disposed&&!a.done&&!get('.craft-assist')?.disabled){reset();a.assist?.();}}
  cv.onpointerdown=e=>{
    if(a.done||disposed||pressed!=null||e.button>0)return;
    e.preventDefault();cv.setPointerCapture(e.pointerId);pressed=e.pointerId;
    a.p=position(e);a.held=true;a.down?.(a.p);
  };
  cv.onpointermove=e=>{
    if(disposed||pressed!==e.pointerId||a.done)return;
    const prev=a.p;a.p=position(e);a.move?.(a.p,prev);
  };
  cv.onpointerup=e=>{
    if(disposed||pressed!==e.pointerId)return;
    pressed=null;a.held=false;
    const pt=position(e);
    if(!a.done)a.up?.(pt,a.p);
    a.p=null;
  };
  cv.onpointercancel=reset;
  cv.onlostpointercapture=e=>{if(pressed===e.pointerId)reset();};
  get('.craft-exit').onclick=()=>{if(!disposed)ui.closeModal();};
  if(quick)get('.craft-assist').onclick=help;
  ui.onKey=k=>{
    if(a.done)return;
    if(k==='q'&&quick)return help();
    a.keys.add(k);if(action(k))a.held=true;a.key?.(k);
  };
  addEventListener('blur',reset);addEventListener('resize',resize);
  ui.onClose=()=>{
    disposed=true;studio=null;
    document.body.classList.remove('at-work');
    removeEventListener('blur',reset);removeEventListener('resize',resize);
    a.leave?.();options.close?.();
    base.width=1;
  };
  layout();build(a);a.tick(0);sfx('page',{g:.62});
  return a;
}
