import {openTask,action,clamp,tau,box,dot,path,label,pin,star,color,ball,seed,sprite,imageFor,near} from './studio.js';
import {leaf,bloom,forest,fringe,drift,noise,basket,badge,meadow} from './studioArt.js';
import {sfx,note} from './audio.js';
import {ITEMS} from './data.js';

const dirt=['#94522d','#bd7945','#603629'];
const dew=['#91dfeb','#fffce7','#77b6ed'];
function can(g,x,y,d){
  g.save();g.translate(x,y);g.scale(d,1);
  g.rotate(-.27);
  dot(g,123,-46,25,32,null,0,'#1b6065',13);
  dot(g,123,-46,25,32,null,0,'#79d4c4',7);
  path(g,[67,-51,12,-27,4,-42,68,-79],'#235c66',4,'#67c9bd');
  dot(g,6,-34,19,10,'#faca5c',-1,'#75503d',4);
  box(g,52,-84,80,74,16,color(g,-84,74,'#256f7a','#75d2ba','#237389'),'#215463',4);
  dot(g,92,-82,40,9,'#285d60',0,'#87d5c7',6);
  bloom(g,93,-48,10);
  g.restore();
}
function bed(g,w){
  const r=seed(92);
  box(g,20,224,w-40,210,39,'#814630','#643420',7);
  box(g,20,208,w-40,201,36,color(g,208,201,'#efbf74','#c67a38'),'#ffdda0',6);
  box(g,36,218,w-72,169,30,color(g,218,170,'#6c3727','#af693e','#874528'),'#713a23',4);
  for(let i=0;i<320;i++){
    const x=47+r()*(w-94),y=235+r()*130;
    dot(g,x,y,2+r()*10,2+r()*4,i%2?'#592d225a':'#e6ae6e69',r()-.5);
  }
  for(const x of [44,w-44])dot(g,x,391,6,6,'#82432e',0,'#fdcc80');
}
export function grow({id,season,level,sow,wet,finish}){
  const title=sow?'Sembrar':'Regar';
  openTask({kind:'huerta',title,where:ITEMS[id].n,icon:id,level,quick:title+' ya',accent:'#486939'},a=>{
    let spots=[],last=null,count=0,stageTime=0;
    const pos=i=>({x:a.x+(i-1)*Math.min(217,a.w*.271),y:309});
    const water=()=>a.state==='water';
    function start(phase){
      spots=[null,null,null];last=null;count=0;a.stage(phase);a.total('0 / 3');stageTime=a.t;
      a.flag(phase==='seed'?'Semillas':'Regadera');
      a.hint(water()?'Pasa la regadera por los tres brotes':'Pon una semilla en cada hoyo',
        water()?'Desliza sobre la tierra o pulsa 1, 2 y 3.':'Toca los hoyos o pulsa 1, 2 y 3.'+(wet?' El riego está cubierto.':' Después toca regar.'));
    }
    start(sow?'seed':'water');
    function place(i){
      if(a.done||spots[i]!==null||i<0)return;
      const p=pos(i);
      if(water()&&sow&&a.t-stageTime<.15&&a.p)return;
      last=i;spots[i]=a.t;count++;
      note(count+(water()?4:1));sfx(water()?'water':'place');a.total(count+' / 3');
      a.particles(p.x,p.y,water()?dew:dirt,21,.58,'dot');
      if(count===3){
        if(!water()&&!wet){
          start('water');a.flash('¡A regar!');
        }else{
          finish(true);a.flag('Bancal regado');a.finish(sow?'¡Ya asoman los brotes!':'¡Qué fresquito!');
        }
      }
    }
    a.assist=()=>{finish(false);a.finish(null,.1);};
    a.down=p=>{for(let i=0;i<3;i++)if(near(p,pos(i),Math.min(92,a.w*.138)))return place(i);};
    a.move=(p,o)=>{
      if(!water())return;
      const n=Math.max(1,Math.ceil(Math.hypot(p.x-o.x,p.y-o.y)/40));
      for(let j=1;j<=n&&!a.done;j++)a.down({x:o.x+(p.x-o.x)*j/n,y:o.y+(p.y-o.y)*j/n});
    };
    a.key=k=>{if(action(k))place(spots.indexOf(null));else if(/^[123]$/.test(k))place(+k-1);};
    a.back=g=>{forest(g,a.w,season);bed(g,a.w);fringe(g,a.w);noise(g,a.w,500);};
    a.draw=g=>{
      const wetting=water()||a.done;
      for(let i=0;i<3;i++){
        const {x,y}=pos(i),filled=spots[i]!==null,dt=a.t-spots[i];
        const radius=Math.min(88,a.w*.103);
        dot(g,x,y,radius,38,filled&&wetting?'#522c28':'#cf8853');
        dot(g,x,y,radius-6,32,filled&&wetting?'#603226':'#633423');
        if(filled||wetting){
          const h=wetting?filled?.6+clamp(dt*3)*.65:.6:clamp(dt*3)*.55;
          dot(g,x,y,radius-16,26,filled&&wetting?'#513125':'#82402b');
          for(const d of [-1,1])leaf(g,x,y,h,d*(.86+Math.cos(a.t*3+i)*.04),'#4a8f3d','#abce51');
          if(filled&&wetting)for(let j=0;j<3;j++)dot(g,x-33+j*34,y+10,5,3,'#c2fff5',-.34);
          if(!wetting)dot(g,x,y+1,13,7,'#ffc86a',-.6,'#ffe9b2',3);
        }
        if(!filled&&!a.done)pin(g,x,y+(wetting?30:0),i+1,a.t,wetting?'#207487':'#ad612b');
      }
      if(wetting&&!a.done){
        const p=pos(last??1),x=clamp(a.p?.x??p.x,65,a.w-65),y=clamp((a.p?.y??p.y)-93,155,289);
        can(g,x,y,x>a.x?-1:1);
        if(a.held||last!=null&&a.t-spots[last]<.5)for(let i=0;i<18;i++){
          const f=(i/18+a.t*2)%1;
          dot(g,x+(i%6-3)*11*f,y-24+f*124,3,7,dew[i%3],.1);
        }
      }
      if(!a.reduced)drift(g,a.w,a.t,season===3);
    };
  });
}

export function gather({id,level,season,field,day,finish}){
  const r=seed(day*397+id.charCodeAt(0));
  const buds=[0,1,2,3,4].map((i)=>({i,sort:r(),offset:r()*16-8,age:null}));
  buds.slice().sort((a,b)=>a.sort-b.sort).slice(0,3).forEach(b=>b.ripe=true);
  openTask({kind:field?'cosecha':'monte',title:field?'Cosechar':'Recolectar',icon:id,where:ITEMS[id].n,level,quick:'Recoger ya',accent:'#496435'},a=>{
    let n=0,clean=true;
    const pos=b=>({x:a.x+(b.i-2)*Math.min(149,a.w*.188),y:(b.i%2?144:277)+b.offset});
    const size=Math.min(154,a.w*.214);
    a.stage('pick');a.flag('Extra · +1');a.total('0 / 3');
    a.hint('Recoge las tres piezas con estrella','Deja las verdes para conseguir una más. Toca o pulsa del 1 al 5.');
    function take(b){
      if(a.done||!b||b.age!==null)return;
      const p=pos(b);
      if(!b.ripe){
        if(clean){a.flag('Cesta normal');a.flash('¡Aún está verde!',false);sfx('meh');}
        clean=false;return;
      }
      b.age=a.t;b.order=n++;a.total(n+' / 3');note(2*n);
      a.particles(p.x,p.y,['#91cf48','#ffda5c','#fff0ad'],16,.6);
      if(n===3){finish(clean);a.finish(clean?'¡Cesta llena! +1':'¡Al zurrón!');}
    }
    a.down=p=>take(buds.find(b=>near(p,pos(b),size*.55)));
    a.move=a.down;
    a.key=k=>{if(action(k))take(buds.find(b=>b.ripe&&b.age===null));else take(buds[Number(k)-1]);};
    a.assist=()=>{finish(false);a.finish(null,.1);};
    a.back=g=>{
      forest(g,a.w,season);
      const bush=seed(day+8);
      for(const b of buds){
        const {x,y}=pos(b);
        path(g,[x,367,x+19,298,x,y],'#446a32',11);
        for(let i=0;i<20;i++){
          const u=x+bush()*130-65,v=y+45+bush()*(368-y);
          leaf(g,u,v,.78+bush()*.94,bush()*2.9-1.45,i%2?'#326d3d':'#416f31',i%3?'#689b3b':'#9bc746');
          if(i%5===1)bloom(g,u,v-26,6+bush()*4);
        }
      }
      fringe(g,a.w);noise(g,a.w,500);
    };
    a.draw=g=>{
      if(!a.reduced)drift(g,a.w,a.t,season===3);
      basket(g,a.x,435,225,95);
      for(const b of buds){
        const {x,y}=pos(b),rad=size*.46;
        if(b.age!==null){
          const f=clamp((a.t-b.age)*3.15);
          sprite(g,id,x+(a.x+(b.order-1)*53-x)*f,y+(386-y)*f-100*Math.sin(f*Math.PI),size+(82-size)*f,f*(b.order-1)*.52);
          continue;
        }
        dot(g,x,y,rad,rad,b.ripe?'#fff5bbed':'#295b43bc',0,b.ripe?'#fed259':'#94c978',4);
        g.globalAlpha=b.ripe?1:.4;
        sprite(g,id,x,y,size,b.offset*.018);g.globalAlpha=1;
        if(b.ripe){
          star(g,x+rad*.68,y-rad*.69,21,'#b97c25');
          star(g,x+rad*.68,y-rad*.69-2,18+Math.sin(a.t*4)*1.5,'#ffec64');
          star(g,x+rad*.68,y-rad*.69-3,9,'#fffae5');
        }else leaf(g,x,y+20,.79,.38,'#407c34','#91c850');
        pin(g,x-rad*.8,y+rad*.46,b.i+1,a.t,b.ripe?'#aa5729':'#4c7642',17);
      }
    };
  });
}
function bee(g,x,y,angle,t){
  g.save();g.translate(x,y);g.rotate(angle);
  for(let i=0;i<2;i++)dot(g,i*10-8,-13,7,13+Math.sin(t*38)*4,'#fffff6d2',i*.95-.6,'#a18239');
  dot(g,0,0,20,14,'#ffc44b',0,'#653924',3);
  for(let i=-9;i<7;i+=10)path(g,[i,-12,i-3,1,i,12],'#623b32',5);
  dot(g,11,-3,3,4,'#462834');dot(g,12,-4,1,1,'#fff');g.restore();
}
export function honey({n,season,relax,finish}){
  openTask({kind:'miel',title:'Envasar miel',icon:'miel',where:'La colmena',relax,quick:'Guardar ya',accent:'#985021'},a=>{
    let f=0,release=0;
    const alternate=document.body.classList.contains('toggleHold');let pouring=false;
    const mid=.75,margin=relax?.14:.085;
    a.stage('pour');a.flag('Extra · +1 tarro');a.total('Miel ×'+n);
    a.hint('Llena hasta la franja verde','Mantén pulsado y suelta en la marca. Puedes añadir más miel con E.');
    function end(manual){
      if(a.done)return;
      const good=manual&&Math.abs(f-mid)<=margin;
      finish(good);
      a.total('Miel ×'+(n+Number(good)));a.flag('Al zurrón');
      if(manual)a.particles(a.x,401-f*230,['#ef9b27','#ffc54b','#ffea7d'],22,.8,'dot');
      a.finish(manual?(good?'¡Justo al borde! +1':'¡Miel a salvo!'):null,manual?.93:.1);
    }
    a.assist=()=>end(false);
    if(alternate){
      a.hint('Toca para abrir y cerrar el grifo','Cierra en la marca para conservar un tarro extra.');
      a.down=()=>{pouring=!pouring};
      a.key=k=>{if(['e','enter',' '].includes(k))a.down()};
    }
    a.step=dt=>{
      if(a.done)return;
      if(alternate?pouring:a.held){
        release=0;if(f===0)sfx('water',{rate:.65});
        f=clamp(f+dt*(relax?.32:.49));
        if(f===1)end(true);
      }else if(f>=mid-margin){
        release+=dt;if(release>.13)end(true);
      }
    };
    a.back=g=>{
      meadow(g,a.w,season);
      box(g,a.x-208,406,416,58,14,color(g,406,54,'#fcce7b','#9b542c'),'#7c4227',4);
      dot(g,a.x,421,152,19,'#7136206b');
      box(g,a.x-109,151,218,276,43,'#fff8dfc7','#935e3d',5);
      box(g,a.x-83,128,166,45,11,'#ebf3cf','#96573a',4);
      box(g,a.x-96,122,192,24,9,'#fffbd9','#945436',4);
      for(let j=0;j<4;j++)for(let i=0;i<9;i++){
        const pts=[],x=a.x+(i-4)*55+(j%2)*27;
        for(let k=0;k<6;k++)pts.push(x+Math.sin(k*tau/6)*31,-101+j*47+Math.cos(k*tau/6)*31);
        path(g,pts,'#ffe091',6,i%3?'#d67c28':'#f8ac3b');
      }
      noise(g,a.w,500);
    };
    a.draw=g=>{
      const y=409-f*228;
      if(a.held&&!a.done){
        path(g,[a.x,40,a.x+Math.sin(a.t*9)*3,108,a.x,y],'#c4611c',21);
        path(g,[a.x,40,a.x+Math.sin(a.t*9)*3,108,a.x,y],'#ffb32f',15);
      }
      if(f){
        g.save();g.beginPath();g.roundRect(a.x-97,173,194,238,34);g.clip();
        g.fillStyle=color(g,185,230,'#ffe450','#ffa113','#bf5d10');g.fillRect(a.x-99,y,198,256);
        dot(g,a.x,y,103,10,'#ffc732');
        for(let i=0;i<12;i++)dot(g,a.x+(i*53)%140-70,405-(i*51+a.t*12)%(f*218),5,6,'#ffec9077');
        g.restore();
      }
      box(g,a.x-124,409-(mid+margin)*228,248,margin*456,9,'#18ab5659','#297a45',4);
      path(g,[a.x-85,210,a.x-85,354],'#fff9ebc2',10);
      for(const d of [-1,1]){
        const x=a.x+173*d;
        bee(g,x+Math.cos(a.t*2)*23,189+d*79+Math.sin(a.t*3)*11,d*.21,a.t);
        bloom(g,x,399,18);
      }
      badge(g,a.x,454,Math.round(f*100)+' %','#934a1c');
    };
  });
}
