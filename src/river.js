import {openTask,action,clamp,tau,box,dot,path,label,pin,star,color,ball,seed,sprite,imageFor} from './studio.js';
import {leaf,bloom,noise,badge} from './studioArt.js';
import {sfx,note} from './audio.js';
import {FISH,ITEMS} from './data.js';

const spray=['#daf8ff','#83e4f5','#fffce8'];
function river(g,w,late){
  const r=seed(51);
  g.fillStyle=late?color(g,0,500,'#274c61','#4c8f95','#f9b77f'):color(g,0,500,'#226677','#42a5a9','#8adace','#b7edc1');
  g.fillRect(0,0,w,500);
  for(let i=0;i<320;i++){
    const x=r()*w,y=r()*500,s=4+r()*24;
    dot(g,x,y,s,s*.62,i%3?'#1e60531c':'#dffff822');
    path(g,[x-s,y,x-s*.6,y-s*.48,x,y-s*.52],'#b8f5de2b',3);
  }
  for(let i=-1;i<6;i++)path(g,[w*i*.27,0,w*(i*.27+.16),0,w*(i*.27-.12),500,w*(i*.27-.14),500],null,0,'#e1fff712');
  for(const d of [1,-1]){
    g.save();g.translate(d===1?0:w,0);g.scale(d,1);
    for(let i=0;i<14;i++){
      const y=r()*470,x=r()*55-22,s=15+r()*35;
      dot(g,x,y+12,s*1.25,s*.76,'#184f514d');
      dot(g,x,y,s,s*.83,ball(g,x,y,s,'#b5b6a1','#7d9283','#51696b'));
    }
    for(let j=0;j<8;j++){
      const x=r()*Math.min(w*.09,95),y=r()*500,t=r()*20+11;
      dot(g,x,y+5,t,t*.63,'#184f515c');dot(g,x,y,t,t*.63,'#6eaf5e',0,'#cbde83',2);
      path(g,[x,y,x+t*.78,y-t*.51,x+t*.98,y-t*.29],null,0,'#3a8b7f');
      if(j%3===0)bloom(g,x-6,y-6,9,'#ffded9');
    }
    for(const y of [145,415,528]){
      for(let j=0;j<11;j++)leaf(g,5+r()*34,y,1+r(),r()*1.5-.55,j%2?'#256344':'#417d43',j%2?'#4b9749':'#8aba47');
      for(let j=0;j<3;j++){
        const x=8+r()*39;
        path(g,[22,y,x,y-85],'#729746',5);
        dot(g,x,y-95,6,18,'#8e4d32',(x-22)/95);
      }
    }
    g.restore();
  }
  noise(g,w,500);
}
function shadow(g,x,y,sp,d,t){
  const eel=sp==='anguila',crab=sp==='cangrejo';
  g.save();g.translate(x,y);g.scale(d,1);
  const c='#154752c9';
  if(crab){
    for(const k of [-1,1]){
      for(let i=0;i<3;i++)path(g,[-15+12*i,10*k,-24+11*i,(20+Math.sin(t*5+i)*4)*k],c,6);
      dot(g,22,17*k,11,7,c,.55*k);
    }
    dot(g,0,0,22,16,c);
  }else{
    g.scale(eel?1.27:sp==='dorada'?1.17:1,eel?.5:1);
    g.save();g.translate(-26,0);g.rotate(Math.sin(t*6)*.32);
    path(g,[0,-6,-22,-17,-17,0,-22,17,0,6],null,0,c);g.restore();
    for(const k of [-1,1])dot(g,1,13*k,13,5,c,-.63*k);
    dot(g,3,0,35,15,c);
    path(g,[-14,-8,6,-11,19,-8],'#5caea8',3);
  }
  dot(g,crab?13:26,-5,2,2,'#b7ffe3');
  g.restore();
}
export function fishing({level,rod,late,relax,pick,seen,catchFish}){
  openTask({kind:'rio',where:'El embarcadero',title:'Pesca en el río',icon:'trucha',accent:'#235b71',level,relax},a=>{
    let target,clock=0,wait=0,tension=0,danger=0,prog=0,center=.5,half=.22;
    const shoal=[pick(),pick(),pick()];
    shoal.forEach(imageFor);
    const position=i=>{
      const phase=a.t*(a.reduced?.15:.52)+i*2.7+.55;
      return {x:a.x+Math.sin(phase)*(a.x-143),y:115+110*i+Math.cos(phase*3)*12,d:Math.sign(Math.cos(phase))};
    };
    function choose(){
      a.stage('cast');target=null;clock=0;
      a.flag(late?'Atardecer':'Agua dulce');a.total('3 sombras');
      a.hint('Toca una sombra para lanzar','Elige con 1, 2 o 3. Cuando la boya se hunda, pulsa para recoger.');
    }
    choose();
    const alternate=document.body.classList.contains('toggleHold');let reeling=false;
    function press(i){
      if(a.state==='reel'&&alternate){reeling=!reeling;return;}
      if(a.state==='cast'){
        target={...position(i),id:shoal[i],i};
        wait=(.99+Math.random()*.95)*(level>=3?.7:1)*(rod?.7:1);
        clock=0;a.stage('wait');a.total('Al agua');sfx('whoosh');
        a.hint('Espera a que se hunda la boya','Suelta y vuelve a pulsar al ver la exclamación.');
        a.flag(seen[target.id]?ITEMS[target.id].n:'¿Qué será?');
      }else if(a.state==='bite'){
        a.stage('reel');clock=0;prog=.09;tension=.26;danger=0;
        half=(.22+Number(level>=2)*.035+Number(rod)*.035+Number(relax)*.09)/Math.pow(FISH[target.id].dif,.31);
        reeling=alternate;
        if(alternate)a.hint('Toca para alternar tensión y holgura','Cada toque o pulsación de E invierte el sentido.');
        else a.hint('Mantén para tensar, suelta para aflojar','Con el dedo o la tecla E, mantén la aguja en el verde.');
        a.impact(.55);sfx('good');a.flag('Tensión del hilo');
      }
    }
    a.down=p=>{
      if(a.state!=='cast')return press();
      const rank=shoal.map((_,i)=>{const v=position(i);return Math.hypot((p.x-v.x)*.77,p.y-v.y+12);});
      const min=Math.min(...rank);
      if(min>73)return a.flash('Apunta a una sombra',false);
      press(rank.indexOf(min));
    };
    a.key=k=>{if(action(k))press(0);else if(['1','2','3'].includes(k))press(+k-1);};
    function lost(){
      sfx('meh');a.flash('¡Se soltó! Prueba otra vez',false);choose();
    }
    a.step=dt=>{
      clock+=dt;
      if(a.done||!target)return;
      if(a.state==='wait'){
        if(clock>wait){
          a.stage('bite');clock=0;a.total('¡Ahora!');a.hint('¡Ha picado! Pulsa ahora','Toca el agua o pulsa E.');
          sfx('water');note(8);a.particles(target.x,target.y,spray,17,.6,'dot');
        }
      }else if(a.state==='bite'){
        if(!relax&&clock>1.92)lost();
      }else{
        const dif=FISH[target.id].dif;
        center=.5+Math.sin(clock*1.9*dif)*.11;
        tension=clamp(tension+dt*((alternate?reeling:a.held)?.67:-.49)*Math.sqrt(dif)*(relax?.72:1));
        const ok=Math.abs(tension-center)<=half;
        danger=clamp(danger+dt*(ok?-1.35:Math.abs(tension-center)>.37?.92:.34));
        prog=clamp(prog+dt*(ok?.455/Math.sqrt(dif):-.04));
        if(ok&&Math.floor(clock*6)!==Math.floor((clock-dt)*6))sfx('tick');
        a.total(Math.floor(prog*100)+' %');
        if(danger>=1&&!relax)return lost();
        if(prog>=1){
          const msg=catchFish(target.id);
          a.total('¡Captura!');a.flag('Al zurrón');a.particles(a.x,268,spray,37,1.3,'dot');
          a.finish(msg,1.45);
        }
      }
    };
    a.back=g=>river(g,a.w,late);
    a.draw=g=>{
      const t=a.t;
      if(!a.reduced)for(let i=0;i<34;i++){
        const x=(i*107+t*19)%a.w,y=20+(i*79)%445,v=Math.sin(t*2+i);
        path(g,[x,y,x+13+v*11,y],'#dffffba6',3);
        if(i%5===1)star(g,x,y,6+v*4,'#ffffcb',4);
      }
      if(!target){
        for(let i=0;i<3;i++){
          const {x,y,d}=position(i);
          shadow(g,x,y,shoal[i],d,t);
          dot(g,x,y,61+Math.sin(t*3)*4,32,null,0,'#e1fff6af',3);
          pin(g,x-d*64,y,i+1,t,'#265b67',20);
          if(seen[shoal[i]])label(g,ITEMS[shoal[i]].n,x,y+44,19);
          if(shoal[i]==='dorada')star(g,x+44,y-20,11,'#ffec88');
        }
        badge(g,a.x,439,'¿Dónde lanzamos?','#235668');
      }else if(a.done){
        dot(g,a.x,260,122,122,'#d7f0d7c9',0,'#fff5b0',6);
        sprite(g,target.id,a.x,260,211,Math.sin(t*6)*.12);
      }else{
        const pulling=a.state==='reel',bite=a.state==='bite',l=a.state==='wait'?clamp(clock/.36):1;
        const x=target.x+(1-l)*(a.x-target.x)+(pulling?Math.sin(clock*9)*33:0);
        const y=target.y+(1-l)*(480-target.y)-Math.sin(l*Math.PI)*165;
        shadow(g,x+22,target.y+11,target.id,target.d,t);
        for(let i=0;i<3;i++){
          const r=(i/3+t*(bite?2:.57))%1;
          g.globalAlpha=(1-r)*l;
          dot(g,x,y,22+r*52,11+r*26,null,0,'#fff',3);
        }
        g.globalAlpha=1;
        g.beginPath();g.moveTo(a.x,520);
        g.quadraticCurveTo(a.x+56*(1-tension),y+105,x,y);
        g.strokeStyle='#f9fff4d9';g.lineWidth=3;g.stroke();
        const top=y-8+(bite?Math.sin(t*29)*6:Math.sin(t*4)*4);
        path(g,[x,top,x,top-29],'#813b34',6);
        dot(g,x,top,15,16,'#fff1c8',0,'#6e3534',3);
        g.beginPath();g.arc(x,top,15,Math.PI,tau);g.fillStyle='#ff5948';g.fill();
        dot(g,x-6,top-7,4,3,'#fff');
        if(bite)pin(g,x,top<160?top+65:top-65,'!',t,'#d54c37',27);
        if(pulling){
          const w=Math.min(a.w-82,530),left=a.x-w/2;
          box(g,left-16,383,w+32,97,26,'#113e4de6','#fff5d9',3);
          const safe=Math.abs(tension-center)<=half;
          label(g,safe?'¡Sigue así!':tension<center?'Mantén pulsado':'¡Suelta!',a.x,406,22,safe?'#c5ffb3':'#fff9e0',null);
          box(g,left,426,w,22,10,danger>.54?'#f25941':'#bf7853');
          box(g,left+w*(center-half),426,2*half*w,22,9,'#73db7a');
          box(g,left+w*tension-6,419,12,36,6,'#fff7dd','#633e32',2);
          box(g,left,460,w,9,5,'#132f33');box(g,left,460,w*prog,9,5,'#ffdb59');
        }
      }
    };
  });
}
