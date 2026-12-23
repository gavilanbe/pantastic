import {openTask,box,dot,path,label,pin,color,seed,near} from './studio.js';
import {bloom,noise} from './studioArt.js';
import {note,sfx} from './audio.js';

function duck(g,x,y,style,face,sing,t){
  const plumage=['#fff7e2','#f9d55f','#ba8765'][style];
  const cap=['#fdf9ea','#ffda64','#267368'][style];
  const ink=['#855337','#ab5d2c','#583e32'][style];
  g.save();g.translate(x,y);g.scale(face,1);
  dot(g,0,19,57,14,'#22576a67');
  path(g,[-37,0,-58,-22,-48,3,-34,11],ink,3,plumage);
  dot(g,-4,0,46,26,plumage,-.09,ink,3);
  dot(g,-10,0,25,15,['#f8e6ba','#efac3d','#885f48'][style],sing?.45:-.3);
  g.translate(21,-26-(sing?16:0)+Math.cos(t*3)*2);
  dot(g,0,-5,29,30,cap,0,ink,3);
  for(let i=0;i<2;i++)dot(g,-8+i*12,-34,4,11,cap,-.6+i*.4);
  dot(g,28,8+(sing?8:3),14,5,'#fa9e28',sing?.32:.12,ink,2);
  dot(g,30,4,16,6,'#ffb22f',-.1,ink,2);
  dot(g,9,-9,5,7,'#3b2920');dot(g,10,-11,2,2,'#fff');
  dot(g,-3,4,7,4,'#ff9271');
  g.restore();
}
export function pond({day,fed,babies,relax,finish}){
  openTask({kind:'patos',title:'El coro de patos',where:'El estanque',icon:'pan/barra',quick:'Repartir ya',accent:'#21696b',relax},a=>{
    const r=seed(day*1297+fed*131),first=Math.floor(r()*3);
    const order=[first,(first+1+Math.floor(r()*2))%3];
    order.push(3-order[0]-order[1]);
    if(fed>0)order.push((order[2]+1+Math.floor(r()*2))%3);
    if(fed>1)order.push((order[3]+1+Math.floor(r()*2))%3);
    const pos=i=>({x:a.x+(i-1)*Math.min(199,a.w*.304),y:225+(i===1?-71:29)+Math.cos(a.t*3+i)*4});
    const interval=relax?.97:.72;
    let active=-1,index=0,sung=0,next=.43,since=0,clean=true,until=0;
    a.total('0 / '+order.length);a.flag('Extra · +1 reputación');
    a.stage('listen');a.hint('Fíjate en el orden de los cuacs','Después, reparte las migas en ese orden. Cada pato tiene un número.');
    function sing(i){
      active=i;until=a.t+.43;
      sfx('quack',{rate:.83+i*.22,g:.6});note(1+i*3,.095);
    }
    function feed(i){
      if(a.state!=='feed'||a.done||i<0)return;
      if(i!==order[index]){
        clean=false;a.flag('Sigue el número dorado');a.flash('¡A ese todavía no!',false);
        since=a.t-6;return;
      }
      sing(i);since=a.t;
      const p=pos(i);
      a.particles(p.x,p.y,['#fffcf2','#ffc44a','#ffdf94'],13,.56,'dot');
      a.total(++index+' / '+order.length);
      if(index===order.length){
        finish(clean);a.flag('Suerte para mañana');a.finish(clean?'¡Qué buen oído! +1 ♥':'¡Todos contentos!',1);
      }
    }
    a.step=()=>{
      if(a.done)return;
      if(a.t>until)active=-1;
      if(a.state!=='listen'||a.t<next)return;
      if(sung<order.length){
        sing(order[sung++]);next=a.t+interval;
      }else{
        a.stage('feed');since=a.t;
        a.hint('¡Ahora tú! Toca los patos en orden','Pulsa 1, 2 o 3. Si dudas, espera la pista dorada.');
      }
    };
    a.down=p=>feed([0,1,2].findIndex(i=>near(p,pos(i),80)));
    a.key=k=>{if(/^[123]$/.test(k))feed(Number(k)-1);};
    a.assist=()=>{finish(false);a.finish(null,.1);};
    a.back=g=>{
      g.fillStyle=color(g,0,500,'#2d8e93','#73ccbe','#99d5ab');g.fillRect(0,0,a.w,500);
      const r=seed(111);
      for(let j=0;j<57;j++){
        const x=r()*a.w,y=r()*420;
        path(g,[x,y,x+12,y-3,x+36,y+1,x+49,y-2],'#f4ffee50',3);
      }
      for(const d of [-1,1]){
        for(let i=0;i<11;i++){
          const x=a.x+d*(a.x-r()*113),y=i%2?r()*83:339+r()*91;
          dot(g,x,y+6,30,17,'#29685e88');dot(g,x,y,30,17,'#639f48',0,'#a4d168',2);
          if(i%3===0)bloom(g,x-4,y-8,10,'#ffc4c5');
        }
      }
      for(let i=0;i<a.w/110;i++)box(g,i*110-2,416,109,96,7,color(g,416,86,'#fac575','#aa6640'),'#814330',3);
      noise(g,a.w,500);
    };
    a.draw=g=>{
      for(let i=0;i<3;i++){
        const {x,y}=pos(i),glow=active===i||(a.state==='feed'&&order[index]===i&&(a.t-since>2.5||relax));
        if(glow)dot(g,x,y-10,74,73,'#fff4aa9c',0,'#ffdf67',5);
        dot(g,x,y+15,63+Math.sin(a.t*4)*6,19,null,0,'#d1fff3',3);
        duck(g,x,y,i,i===2?-1:1,active===i,a.t);
        if(active===i)label(g,'¡Cuac!',x,y-105,25);
        pin(g,x,y+49,i+1,a.t,glow?'#b7601d':'#266969',22);
      }
      for(let i=0;i<babies;i++){
        g.save();g.translate(a.x+(i-(babies-1)/2)*44,366);g.scale(.36,.36);
        duck(g,0,0,1,1,false,a.t+i);g.restore();
      }
      for(let i=0;i<order.length;i++){
        const x=a.x+(i-(order.length-1)/2)*60;
        const show=i<index||a.state==='listen'&&sung>i;
        pin(g,x,456,show?order[i]+1:'?',a.t,i<index?'#34715a':show?'#b26326':'#67452d',20);
      }
    };
  });
}
