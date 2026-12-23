import {openTask,action,clamp,tau,box,dot,path,label,pin,star,color,ball,seed,len} from './studio.js';
import {planks,basket,noise,ring,badge} from './studioArt.js';
import {note,sfx} from './audio.js';

const dust=['#fffceb','#fffcec','#ffdda3'];
function wheat(g,x,y,angle,s){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);
  path(g,[0,0,0,-187],'#9c6036',8);
  path(g,[0,0,0,-187],'#ffcd58',4);
  for(let i=0;i<6;i++)for(const d of [-1,1]){
    const v=-95-i*15;
    path(g,[d*13,v,d*25,v-44],'#f4b545',3);
    dot(g,d*10,v,8,18,'#ffb93d',d*.63,'#95522a',2);
    dot(g,d*10-2,v-5,3.8,11,'#ffe491',d*.63);
  }
  g.restore();
}
function millstone(){
  const cv=document.createElement('canvas');cv.width=cv.height=588;
  const g=cv.getContext('2d'),r=seed(41);
  g.translate(294,294);g.scale(1.47,1.47);
  dot(g,0,0,185,185,ball(g,0,0,213,'#fff0c1','#c9b9a2','#766553'),0,'#49362c',5);
  for(let i=0;i<18;i++){
    g.rotate(tau/18);
    for(let j=0;j<4;j++){
      const x=52+29*j;
      path(g,[x,-2,x+19,22,x+20,x/2],'#695e55a0',6);
      path(g,[x+2,-5,x+21,19,x+23,x/2],'#f5e9c696',3);
    }
  }
  for(let i=0;i<2500;i++){
    const t=r()*tau,v=Math.sqrt(r())*178;
    dot(g,v*Math.cos(t),v*Math.sin(t),r()*3,r()*1.8,i%2?'#715f502b':'#f9f3d54b',t);
  }
  dot(g,0,0,55,55,'#886e59',0,'#f8e9be',5);
  dot(g,0,0,45,45,'#4e3229',0,'#503425',3);
  for(let i=0;i<30;i++)dot(g,r()*56-28,r()*47-22,5,10,'#ffc056',r()*tau,'#ae642c',2);
  return cv;
}
export function grind(finish){
  openTask({kind:'molino',title:'Moler trigo',icon:'harina',where:'El molino de Tejo',quick:'Tomar 2 de harina',accent:'#90502f'},a=>{
    const wheel=millstone(),target=tau*2;
    let angle=-.68,progress=0,prev=null,hand='',last=-1;
    a.stage('grind');a.total('0 %');a.flag('Extra · +1 harina');
    a.hint('Da dos vueltas a la muela','Arrastra en círculo o alterna A y D. Si mueles tú, te llevas 3 de harina.');
    function turn(d){
      if(a.done)return;
      angle+=d;progress=clamp(progress+Math.abs(d)/target);
      const n=Math.floor(progress*24);
      if(last!==n){
        sfx('stone');
        a.particles(a.x,376,dust,5,.36,'dot');
        if(n%6===0)note(2+n/6);
        last=n;a.total(Math.round(progress*100)+' %');
      }
      if(progress>=.9999){
        finish(3);a.flag('Al obrador');a.total('Harina ×3');
        a.particles(a.x,395,dust,47,.95,'dot');a.finish('¡Harina fina! +3');
      }
    }
    function polar(p){
      const x=p.x-a.x,y=p.y-217;
      return len(x,y)<42?null:Math.atan2(y,x);
    }
    a.down=p=>{prev=polar(p);};
    a.move=p=>{
      const t=polar(p);
      if(t!==null&&prev!==null){
        const d=Math.atan2(Math.sin(t-prev),Math.cos(t-prev));
        if(Math.abs(d)<1.9)turn(d);
      }
      prev=t;
    };
    a.key=k=>{
      const dir=({a:-1,arrowleft:-1,d:1,arrowright:1})[k];
      if(dir&&dir!==hand){hand=dir;turn(tau/6);}
    };
    a.assist=()=>{finish(2);a.finish(null,.1);};
    a.back=g=>{
      planks(g,a.w,500,true);
      for(const d of [-1,1])for(let i=0;i<6;i++){
        wheat(g,a.x+d*223,360+i*19,d*(.15+i*.16),1.35);
      }
      dot(g,a.x,245,206,206,'#452e2c97');
      dot(g,a.x,224,205,202,'#8b4a2d',0,'#ffda88',6);
      noise(g,a.w,500);
    };
    a.draw=g=>{
      g.save();g.translate(a.x,217);g.rotate(angle);
      g.drawImage(wheel,-200,-200,400,400);
      box(g,-20,-15,170,41,20,'#5134289c');
      box(g,-20,-22,170,38,19,color(g,-22,38,'#ffc760','#da8b3c','#884422'),'#6a3726',4);
      dot(g,0,-3,11,11,'#7f766c',0,'#463635',3);
      dot(g,135,0,32,32,'#764328',0,'#ffdc83',5);
      dot(g,135,0,25,25,ball(g,135,0,27,'#feca6f','#aa5c2d','#743a25'));
      g.restore();
      ring(g,a.x,217,195,progress);
      if(progress===0){
        pin(g,a.x+135*Math.cos(angle),217+135*Math.sin(angle),'↻',a.t,'#23725c',25);
      }
      basket(g,a.x,443,199,82);
      if(progress>0){
        dot(g,a.x,416,84,6+31*progress,color(g,389,39,'#fffef2','#ffecb8'));
        for(let i=0;i<16;i++)dot(g,a.x+(i*29)%139-70,419-(i*33%18)*progress,6,6,'#fff4d6');
      }
    };
  });
}

function broom(g,x,y,angle){
  g.save();g.translate(x,y);g.rotate(angle);
  path(g,[0,-40,24,-253],'#63362b',25);
  path(g,[0,-40,24,-253],'#c0773c',18);
  path(g,[-2,-40,21,-253],'#ffda81',6);
  path(g,[-23,-56,23,-56,70,23,37,35,-40,35,-70,23],'#7a3d25',6,color(g,-55,90,'#e28d24','#ffda7a','#bc6931'));
  for(let i=-9;i<=9;i++){
    const v=i*7;
    path(g,[i*2,-43,v,32-Math.abs(i)],i%2?'#9c552d':'#fff294',3);
  }
  path(g,[-32,-32,32,-32,40,-18,-40,-18],'#883931',3,'#ea5c47');
  box(g,-23,-58,46,16,6,'#269889','#215246',3);
  g.restore();
}
export function tidy(piles,finish){
  openTask({kind:'barrer',title:'Barrer harina',icon:'harina',where:'El obrador',quick:'Barrer un montón',accent:'#8b453b'},a=>{
    const r=seed(piles*772);
    const groups=[-.27,.02,.28].map((x,i)=>({x,y:[234,336,199][i],left:55}));
    const crumbs=groups.flatMap(b=>Array.from({length:55},(_,j)=>{
      const t=r()*tau,v=Math.sqrt(r())*81;
      return {b,dx:Math.sin(t)*v,dy:Math.cos(t)*v*.72,r:3+r()*15,c:dust[j%3]};
    }));
    let cleared=0,center=null,next=0;
    a.stage('sweep');a.total('0 / 3');a.flag('Extra · Limpieza completa');
    a.hint('Pasa la escoba sobre la harina','Desliza o pulsa E en cada montón para limpiar todo el obrador.');
    function clean(x,y,all=false){
      if(a.done)return;
      center={x,y};
      for(const q of crumbs){
        if(!q.b.left||q.gone)continue;
        if(len(q.b.x*a.w+a.x+q.dx-x,q.b.y+q.dy-y)<(all?88:69)){
          q.gone=true;q.b.left--;
          if(q.b.left<=9){
            q.b.left=0;a.total(++cleared+' / 3');note(2+cleared);
            a.particles(q.b.x*a.w+a.x,q.b.y,dust,21,.78,'dot');
          }
        }
      }
      if(next<=a.t){sfx('sweep');next=a.t+.23;}
      if(cleared===3){
        finish(true);a.flag('Todo limpio');a.finish('¡Como una patena!');
      }
    }
    a.assist=()=>{finish(false);a.finish(null,.1);};
    a.down=p=>clean(p.x,p.y);
    a.move=(p,o)=>{
      const n=Math.max(1,Math.ceil(len(p.x-o.x,p.y-o.y)/26));
      for(let j=1;j<=n&&!a.done;j++)clean(o.x+(p.x-o.x)*j/n,o.y+(p.y-o.y)*j/n);
    };
    a.key=k=>{
      const b=groups.find(b=>b.left);
      if(action(k)&&b)clean(b.x*a.w+a.x,b.y,true);
    };
    a.back=g=>{planks(g,a.w);noise(g,a.w,500);};
    a.draw=g=>{
      for(const q of crumbs)if(q.b.left&&!q.gone)dot(g,q.b.x*a.w+a.x+q.dx,q.b.y+q.dy,q.r,q.r*.81,q.c);
      for(const b of groups){
        if(!b.left){star(g,b.x*a.w+a.x,b.y,13+Math.sin(a.t*5)*3,'#fffa8a',4);continue;}
        if(b.left<27)pin(g,b.x*a.w+a.x,b.y,'↔',a.t,'#8b453b',18);
      }
      if(center)broom(g,center.x,center.y,.31+Math.sin(a.t*14)*(a.held?.24:0));
      else broom(g,a.x+57,160+10*Math.sin(a.t*2),.65);
    };
  });
}
