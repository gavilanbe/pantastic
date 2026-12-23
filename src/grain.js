import {openTask,action,clamp,tau,box,dot,path,label,pin,star,color,ball,seed,len} from './studio.js';
import {forest,fringe,noise,drift,planks,leaf,badge} from './studioArt.js';
import {sfx,note} from './audio.js';

const chips=['#ffc86c','#c07638','#f5e1ac','#8d4c32'];
const flour=['#fffbdd','#fff','#f8d895'];
// Una misma guía para el corte y la greña. Admite cualquiera de los extremos.
// Se comprueba la trayectoria entera, también con el ratón a baja frecuencia.
function stroke(a,settings){
  let drag=null,t=0;
  const {bread,hit}=settings;
  const project=p=>{
    const {x,y,u,v}=settings.line(),dx=u-x,dy=v-y,L=Math.hypot(dx,dy);
    return {f:((p.x-x)*dx+(p.y-y)*dy)/(L*L),err:Math.abs((p.x-x)*dy-(p.y-y)*dx)/L,L};
  };
  const val=()=>Math.sin(t*(a.relax||a.reduced?1.87:3.3));
  a.cancel=()=>drag=null;
  a.down=p=>{
    if(!settings.ready())return;
    if(document.body.classList.contains('toggleHold')){hit(clamp(1-Math.abs(val())*.87));t=0;return;}
    const q=project(p);
    if(q.err>49||Math.min(Math.abs(q.f),Math.abs(q.f-1))*q.L>52){
      a.flash('Empieza en un círculo',false);return;
    }
    drag={back:q.f>.5,f:0,error:q.err,n:1,worst:q.err};
    sfx('pick',{g:.4});
  };
  function follow(p){
    const q=project(p),f=drag.back?1-q.f:q.f;
    if(f<=drag.f)return;
    const e=q.err;
    drag.worst=Math.max(e,drag.worst);drag.n++;drag.error+=e;drag.f=clamp(f);
  }
  a.move=p=>{if(drag)follow(p);};
  a.up=p=>{
    if(!drag)return;
    follow(p);
    const {f,worst,error,n}=drag;
    drag=null;
    if(f<.73){a.flash('Llega al otro extremo',false);return;}
    const loss=(.55*worst+.45*error/n)/((bread?41:51)*(a.relax?1.55:1));
    hit(clamp(1-loss*.66-Math.max(0,.93-f)));t=0;
  };
  a.key=k=>{
    if(action(k)&&!drag&&settings.ready()){
      hit(clamp(1-Math.abs(val())*.87));t=0;
    }
  };
  return {
    step(dt){if(!drag)t+=dt;},
    draw(g){
      const {x,y,u,v}=settings.line(),r=bread?18:24;
      const dx=u-x,dy=v-y;
      if(!drag){
        const d=val(),w=a.w<620?128:166;
        const cy=bread?451:459;
        box(g,a.x-w,cy-14,w*2,28,14,'#613a2d','#ffeabf',3);
        box(g,a.x-w*.54,cy-10,w*1.08,20,9,'#94bf6a');
        box(g,a.x-w*.22,cy-10,w*.44,20,7,'#ffcb41');
        star(g,a.x,cy,9,'#fff7c0');
        box(g,a.x+w*.94*d-5,cy-19,10,38,5,'#fffce2','#926247',2);
        if(a.w>650)badge(g,a.x-w-48,cy,'E');
      }
      path(g,[x,y,u,v],'#542e2377',16);
      g.setLineDash([9,11]);path(g,[x,y,u,v],'#fffae8',5);g.setLineDash([]);
      if(drag){
        const f=drag.back?1-drag.f:drag.f;
        path(g,[drag.back?u:x,drag.back?v:y,x+f*dx,y+f*dy],'#ffdc50',10);
        path(g,[x+f*dx,y+f*dy,a.p.x,a.p.y],'#fff4c4aa',3);
        dot(g,a.p.x,a.p.y,13,13,'#fff6b8',0,'#ffb553',4);
      }
      const angle=Math.atan2(dy,dx);
      for(const [px,py,dir] of [[x,y,1],[u,v,-1]]){
        pin(g,px,py,'',a.t,'#257764',r);
        g.save();g.translate(px,py);g.rotate(angle+(dir<0?Math.PI:0));
        path(g,[-8,0,9,0,0,-8,9,0,0,8],'#fff6cb',4);g.restore();
      }
    },
  };
}

function crosscut(g,x,y,r,b,deep,wood=0){
  const rand=seed(876+wood),colors=[['#572e24','#b36336','#873f26'],['#64513a','#ffdfad','#c5915c'],['#58342c','#91513d','#723d2e']][wood];
  g.save();g.translate(x,y);
  g.beginPath();g.ellipse(0,deep,r,b,0,0,Math.PI);g.lineTo(-r,0);g.lineTo(r,0);g.closePath();
  const grad=g.createLinearGradient(-r,0,r,0);grad.addColorStop(0,colors[0]);grad.addColorStop(.29,colors[1]);grad.addColorStop(.72,colors[2]);grad.addColorStop(1,colors[0]);
  g.fillStyle=grad;g.fill();
  for(let i=0;i<32;i++){
    const a=i/32*Math.PI,x0=r*.994*Math.cos(a),y0=b*Math.sin(a);
    path(g,[x0,y0,x0+Math.sin(a)*3,y0+deep*.64,x0,y0+deep],i%3?'#3e180d47':'#ffc27b5e',r*.028*Math.sin(a)+.9);
  }
  dot(g,0,0,r,b,colors[0]);
  dot(g,0,-2,r*.952,b*.955,ball(g,0,-2,r,'#ffd688','#e6a14c','#ffd58a'),0,'#e5a464',3);
  g.scale(1,b/r);
  for(let i=1;i<=9;i++){
    const p=[];
    for(let k=0;k<=54;k++){
      const a=k*tau/54,d=r*(.092*i+.006*Math.sin(a*5+i)+.013*Math.sin(a*3+1.5)+rand()*.007);
      p.push(Math.cos(a)*d+r*.03,Math.sin(a)*d-r*.04);
    }
    path(g,p,i%3?'#a55b2a59':'#a55b2a88',r*.021);
  }
  for(let i=0;i<13;i++){
    const a=rand()*tau,v=.65+rand()*.19;
    path(g,[.94*r*Math.cos(a),.94*r*Math.sin(a),.79*r*Math.cos(a+.02),.79*r*Math.sin(a+.02),v*r*Math.cos(a-.02),v*r*Math.sin(a-.02)],'#a75435a1',r*.012);
  }
  dot(g,.03*r,-.04*r,.052*r,.048*r,'#a1502a');
  g.restore();
}

export function chop({S,level,relax,award,close,deliver}){
  return openTask({kind:'lena',title:'Partir leña',where:'La leñera',icon:'t_lena',level,relax,close,quick:'Llevar 1 al horno'},a=>{
    const carry=a.root.querySelector('.craft-assist');
    a.assist=()=>{
      if(S.wood>0&&!ended&&deliver()===false)a.flash('El horno ya tiene reservas',false);
    };
    const season=Math.floor((S.day-1)/7)%4;
    let angle,wood,fly=0,turn=0,combo=S.cnt.chopRun||0,ended=false,perfect=false;
    const kinds=['Pino','Abedul','Roble'];
    const logs=document.createElement('canvas');logs.width=430;logs.height=375;
    function next(){
      const n=(S.cnt.split||0);
      wood=n%3;
      angle=[-.22,.32,-.49,.14,.56,-.1][n%6];
      const b=logs.getContext('2d');b.clearRect(0,0,430,375);
      crosscut(b,215,166,178,151,47,wood);
      carry.disabled=S.wood<=0;
      a.stage('grain');a.flag(kinds[wood]+' · Racha '+combo);
      a.total('Leña ×'+S.wood+(level>=3?' · Haz doble':''));
      a.hint('Desliza de un círculo al otro','O pulsa E cuando la aguja esté en el centro dorado.');
      turn=0;fly=0;
    }
    next();
    const cut=stroke(a,{
      ready:()=>!fly,
      line:()=>({x:a.x-131*Math.sin(angle),y:217-129*Math.cos(angle),u:a.x+131*Math.sin(angle),v:217+129*Math.cos(angle)}),
      hit(q){
        if(fly)return;
        perfect=q>=.8-(level>=2?.035:0);combo=perfect?combo+1:0;
        const amt=award(perfect?3:q>=.48?2:1);
        ended=amt.end;carry.disabled=ended;
        if(level!==amt.level){
          level=amt.level;
          a.root.querySelector('small').textContent='La leñera · NIVEL '+level;
        }
        a.stage('split');a.total('Leña ×'+S.wood+(level>=3?' · Haz doble':''));
        a.flag(kinds[wood]+' · Racha '+combo);
        a.flash((perfect?'¡Corte limpio! ':q>=.48?'¡Bien! ':'Astillas · ')+'+'+amt.n+' leña',q>=.48);
        sfx('split');a.impact(perfect?1:.55);
        if(perfect)note(Math.min(10,combo+2));
        if(perfect&&combo%3===0)a.flag(kinds[wood]+' · ¡Racha ×'+combo+'!');
        a.particles(a.x,219,chips,perfect?40:19,1.3);
        if(perfect)a.particles(a.x,241,['#fff189','#ffcf4e'],16,1.3,'star');
        fly=.001;
      }
    });
    a.back=g=>{
      forest(g,a.w,season);
      const x=a.x;
      for(const dir of [-1,1])for(let i=0;i<3;i++){
        const px=x+dir*(262+64*(i%2)+26*Math.floor(i/2));
        dot(g,px,380,54,10,'#4e372a44');
        crosscut(g,px,342-86*Math.floor(i/2),52,44,20,i%2);
      }
      dot(g,x,418,238,54,'#41322055');
      crosscut(g,x,327,246,92,42,2);
      fringe(g,a.w);noise(g,a.w,500);
    };
    a.step=dt=>{
      if(!fly){turn+=dt;cut.step(dt);return;}
      fly+=dt;
      if(fly>.82){
        if(ended){a.finish(null,.05);return;}
        next();sfx('place',{rate:.87});
      }
    };
    a.draw=g=>{
      const x=a.x;
      if(!a.reduced)drift(g,a.w,a.t,season===3);
      if(!fly){
        const y=a.reduced?0:Math.pow(1-clamp(turn/.2),2)*-32;
        dot(g,x,328,184,81,'#431f1a4f');
        g.drawImage(logs,x-215,51+y);
        cut.draw(g);
      }else{
        const t=a.reduced?.57:Math.max(0,fly-.05);
        for(const d of [-1,1]){
          g.save();g.globalAlpha=clamp((.76-t)*4);
          g.translate(x+d*t*341,217+t*t*840-t*440);
          g.rotate(-angle+d*t*1.72);
          g.beginPath();g.rect(d<0?-300:0,-280,300,590);g.clip();
          g.rotate(angle);g.drawImage(logs,-215,-166);g.restore();
        }
      }
    };
  });
}

// El perfil y la cobertura ya se reconocen antes de hornear.
function topping(g,id,x,y,w,h,tint,r){
  g.save();g.translate(x,y);g.scale(w/h,1);
  if(['margarita','estrella','calabaza','brioche'].includes(id)){
    const count=id==='estrella'?5:id==='brioche'?4:8;
    for(let i=0;i<count;i++){
      const v=i*tau/count;
      g.save();g.rotate(v);
      dot(g,0,-103,57,79,ball(g,0,-102,84,'#fff0c1',tint,'#ce8346'),0,'#a16a361f',3);
      g.restore();
    }
    dot(g,0,0,77,79,ball(g,0,0,86,'#fff5ce',tint,'#ce8648'));
  }
  if(id==='lazo'||id==='trenza'){
    for(let j=0;j<7;j++){
      const k=j%2?1:-1,u=(j-3)*22;
      dot(g,u,0,26,84,ball(g,u,0,86,'#ffc980',tint,'#8e4c30'),.57*k,'#5b2a1b36',3);
      if(id==='trenza')dot(g,u,1,7,69,'#66352a',.57*k);
    }
  }
  if(id==='caracola'||id==='rosca'){
    if(id==='caracola'){
      const points=[];
      for(let j=0;j<154;j++)points.push(Math.cos(j*.124)*j,Math.sin(j*.124)*j);
      path(g,points,'#ffdea6',21);path(g,points,'#8b4e2f',15);
      path(g,points,'#58281d',8);
    }else{
      dot(g,0,0,47,50,ball(g,0,0,52,'#d99654','#a36634','#814020'),0,'#ffebc1',6);
      for(let j=0;j<12;j++){
        const v=j*tau/12;
        dot(g,Math.sin(v)*138,Math.cos(v)*138,10,16,j%2?'#c23621':'#829044',v);
      }
    }
  }
  g.restore();
  if(['semillas','nueces','coca','centeno','chapata','mollete'].includes(id)){
    const seed=id==='semillas',nuts=id==='nueces',herb=id==='coca';
    for(let i=0;i<(seed?110:nuts?36:herb?38:68);i++){
      const s=Math.sqrt(r())*.88,t=r()*tau,xx=x+Math.sin(t)*w*s,yy=y+Math.cos(t)*h*s;
      if(seed)dot(g,xx,yy,2.4+r()*2,6+r()*3,i%4?'#74452f':'#ffc15a',r()*tau,'#ffebc1',1);
      else if(nuts){
        dot(g,xx,yy,10,7,'#af602d',t,'#823621',1);
        dot(g,xx-2,yy-2,7,4,'#e4ad6a',t);
      }else if(herb)dot(g,xx,yy,2.7,11,'#627035',t);
      else dot(g,xx,yy,r()*6+2,r()*4+2,i%4?'#7b431e22':'#fffcdd66');
    }
  }
}

// El diseño de la greña depende de la familia del pan.
const slashes=[[-.47,-.5,-.29,.5],[-.09,-.5,.09,.5],[.29,-.5,.47,.5]];
const ears=[[-.55,.55,-.25,-.45],[-.24,.55,.06,-.45],[.08,.55,.38,-.45],[.4,.55,.7,-.45]];
const crown=[[-.61,-.3,0,-.7],[.61,-.3,0,-.7],[-.61,.3,0,.7],[.61,.3,0,.7]];
const diamond=[[-.48,-.38,.46,-.38],[-.48,.38,.46,.38],[-.39,-.56,-.39,.56],[.39,-.56,.39,.56]];
const fern=[[-.68,-.52,-.35,.35],[-.18,-.52,.13,.35],[.13,.35,.44,-.52],[.44,-.52,.72,.35]];
export function scoreLoaf({id,name,shade,relax,close}){
  const long=['barra','semillas','nueces','chapata','trenza','lazo'].includes(id);
  const design=({barra:ears,semillas:fern,trenza:fern,hogaza:diamond,centeno:diamond,coca:slashes,lazo:fern})[id]||(long?slashes:crown);
  return openTask({kind:'score',title:'Greñar el pan',where:name,icon:'pan/'+id,exit:'Sin greñar',relax},a=>{
    const hits=[];
    let pause=0;
    const width=()=>Math.min(a.w*.44,long?363:215);
    const point=([x,y])=>[a.x+x*width(),225+y*(long?121:172)];
    const line=arr=>{
      const [x,y]=point(arr),[u,v]=point(arr.slice(2));return {x,y,u,v};
    };
    const flag=()=>a.flag('Cortes · '+hits.length+' / '+design.length);
    a.stage('cut');flag();a.total('0 / '+design.length);
    a.hint('Sigue la marca sobre la masa','Desliza entre los dos puntos o pulsa E en el dorado.');
    const cut=stroke(a,{
      bread:true,ready:()=>!pause&&hits.length<design.length,line:()=>line(design[hits.length]),
      hit(q){
        const l=line(design[hits.length]);
        hits.push(q>=.8?1:q>=.48?.75:.35);pause=.19;flag();
        a.total(hits.length+' / '+design.length);
        sfx('cut');note(hits.length+2);a.particles(l.u,l.v,flour,15,.5,'dot');
        if(hits.length===design.length)a.finish(hits.every(x=>x===1)?'¡Greña de libro!':'¡Al horno!',.62);
      }
    });
    a.flag('Patrón · '+(design===ears?'Espiga':design===diamond?'Rejilla':design===fern?'Helecho':design===crown?'Corona':'Diagonal'));
    a.back=g=>{
      planks(g,a.w,500,true);
      const r=seed(311);
      box(g,a.x-width()-66,21,width()*2+132,408,51,color(g,15,438,'#7c5035','#563621'),'#9f653d',6);
      box(g,a.x-width()-64,15,width()*2+128,396,47,color(g,15,395,'#f8bc73','#c38a50'),'#ffe6af',6);
      for(let i=0;i<720;i++){
        const theta=r()*tau,s=width()*(.65+r()*.63);
        dot(g,a.x+Math.cos(theta)*s,218+Math.sin(theta)*(101+r()*95),r()*5+1,r()*2+1,'#fffae463');
      }
      const w=width(),h=long?121:172;
      dot(g,a.x+2,246,w+4,h+4,'#65331f5c');
      g.save();g.translate(a.x,225);g.scale(w/h,1);
      dot(g,0,3,h,h,ball(g,0,0,h,'#fff3d4',shade,shade,'#d39b66','#a76640'));
      g.restore();
      topping(g,id,a.x,225,w,h,shade,r);
      for(let i=0;i<1300;i++){
        const theta=r()*tau,s=Math.sqrt(r())*.966;
        dot(g,a.x+Math.cos(theta)*s*w,225+Math.sin(theta)*s*h,1+r()*2,r()+.65,i%4?'#fff9e058':'#8e4a241e');
      }
      noise(g,a.w,500);
    };
    a.step=dt=>{pause=Math.max(0,pause-dt);if(!pause)cut.step(dt);};
    a.draw=g=>{
      for(let i=0;i<design.length;i++){
        const {x,y,u,v}=line(design[i]);
        if(i>=hits.length){
          g.setLineDash([5,9]);path(g,[x,y,u,v],'#99562b70',5);g.setLineDash([]);continue;
        }
        const w=i===hits.length-1?1-pause*3:1;
        const a=Math.atan2(v-y,u-x),l=len(u-x,v-y);
        g.save();g.translate((x+u)/2,(y+v)/2);
        dot(g,0,3,l*.55,14*w,'#fff1c8',a);
        dot(g,0,0,l*.54,12*w,'#b36d3e',a);
        dot(g,0,-3,l*.48,8*w,'#e6a364',a);g.restore();
      }
      if(!pause&&!a.done)cut.draw(g);
    };
    a.leave=()=>close(hits.length===design.length?hits:null,design===ears?'Espiga':design===diamond?'Rejilla':design===fern?'Helecho':design===crown?'Corona':'Diagonal');
  });
}
