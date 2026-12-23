import { family, shaping, toppings, labels } from './shaping.js';
import { pastryScene } from './pastry.js';
import { BREADS } from './data.js';
import { ICON } from './ui.js';
import { sfx } from './audio.js';
import { chime, sparkle, pulse, stamp, reduced } from './feel.js';
import { tableView, clamp } from './gfx.js';

// Poner aire, trabajar la red de gluten y dar forma. La técnica final
// depende del tipo de pan, incluso en las especialidades del club.
const shapes={
  barra:'par',hogaza:'appg',mollete:'arp',centeno:'ppag',semillas:'parg',
  chapata:'arr',nueces:'papr',brioche:'apgg',caracola:'rpg',coca:'prar',
  calabaza:'gapg',lazo:'rppg',margarita:'agag',trenza:'prprg',estrella:'parg',rosca:'gpag'
};
const names={p:'Estira',a:'Saca el aire',r:'Alisa',g:'Bolea'};
function sequence(id,style,round){
  let base=shapes[id]||'pag';if(labels[family(id)])base=base.slice(0,-1)+'f';
  if(style==='fast')return base[0]+base.at(-1);
  if(style!=='chef')return base;
  const alternatives=[...'parg'].filter(c=>c!==base.at(-1)&&c!==base.at(-2));
  return base.slice(0,-1)+alternatives[round%alternatives.length]+base.at(-1);
}
export const technique=(id,style,round=0)=>[...sequence(id,style,round)].map(c=>names[c]||labels[family(id)]).join(' · ');
const arrows={a:[-1,0,'←'],d:[1,0,'→'],w:[0,1,'↑'],s:[0,-1,'↓']};
const directions={arrowleft:'a',arrowright:'d',arrowup:'w',arrowdown:'s'};
const touch=matchMedia('(pointer:coarse)').matches;
const length=Math.hypot;

export function hands(id,round,relax,finish,style,preferred,save=()=>{}) {
  const view=pastryScene(id);
  const k={id,stage:'start',i:0,combo:0,elapsed:0,results:[],holes:[],x:0,y:0,squish:0,spin:0,roll:0,jolt:0,pin:0};
  const steps=sequence(id,style,round);
  let pinGoal=0,unit, nx=0,ny=0, vx=0,vy=0,speed=0,side=round%2?'a':'d',held=null,
      elapsed=0,lock=0,point=null,taps=0,errors=0,done=false,assist=false,angle=0;
  tableView(view);
  const root=document.createElement('div');
  root.id='hands';document.body.append(root);
  root.innerHTML=`<div class="table-dish"><img alt="" src="${ICON[id]}"><span>${BREADS[id].n}<small>${technique(id,style,round)}</small></span></div>
    <div class="hand-head"><div class="stitch">${[...steps].map((s,i)=>`<i>${i+1}</i>`).join('')}</div>
    <h2></h2><p></p></div><div class="workzone"><div class="hand-play"></div></div>
    <div class="hand-footer"><div class="hand-keys"></div><button class="assist">Terminar a máquina <kbd>Esc</kbd></button></div>
    <div class="chain"></div>`;
  const $=s=>root.querySelector(s), field=$('.hand-play'), footer=$('.hand-keys');
  const season=toppings(root,id,k,preferred,f=>{save(f);sfx('tick');if(labels[k.stage]&&!lock)shaping(field,k,taps)});
  const pos=(x,y)=>[innerWidth/2+x*unit,innerHeight/2-y*unit];
  function resize(){
    unit=Math.min(innerWidth/4.83,innerHeight/5.02,214);
    root.style.setProperty('--u',unit+'px');
    root.classList.toggle('tight',innerWidth<845 || innerHeight<545);
  }
  resize();addEventListener('resize',resize);
  function label(title,hint,keys){
    $('h2').textContent=title;$('p').textContent=hint;
    footer.innerHTML=touch?'':keys;
  }
  function show(){
    point=null; held=null; lock=0;elapsed=0;errors=0;taps=0;nx=ny=0;angle=0;
    field.innerHTML=''; k.holes=[];
    root.querySelectorAll('.stitch i').forEach((e,i)=>{
      e.className=i===k.i?'current':i<k.i?'complete':'';
      if(i<k.i) e.textContent=k.results[i]>=.92?'★':'✓';
    });
    if(k.i===steps.length)return end();
    const code=steps[k.i]; k.stage={p:'pull',a:'air',r:'roll',g:'spin',f:family(id)}[code];
    root.dataset.stage=k.stage;
    if(code==='f'){
      label(labels[k.stage],({braid:'Cruza cada cabo sobre el centro.',swirl:'Reparte el relleno en cuatro bocados.',bloom:'Abre la masa hacia cada punta.'})[k.stage],'Toca la flecha o usa el teclado');
      shaping(field,k,taps);
    }else if(code==='p'){
      if(k.i>0)side=innerHeight>=620 && round%3===2 && k.i===2?'s':side==='d'?'a':'d';
      const [a,b,icon]=arrows[side];k.direction=side;
      k.target=k.i===0?1.69:1.55+((round+k.i)%3)*.1;
      label('Estira la masa',document.body.classList.contains('toggleHold')?'Pulsa para empezar y vuelve a pulsar en la estrella.':'Tira hacia la estrella y suelta dentro del aro.',`Mantén <kbd>${side.toUpperCase()}</kbd> o <kbd>${icon}</kbd> y suelta en la estrella`);
      field.innerHTML=`<div class="dough-target" style="left:${a*k.target}em;top:${-b*k.target}em"><b>★</b></div>
        <div class="grab"><b>${icon}</b></div>`;
    }else if(code==='a'){
      label('¡Fuera burbujas!', 'Toca las burbujas de mayor a menor.', 'Usa los números de las burbujas o pulsa sobre ellas');
      const count=steps.length>3 ? 4 : 3;
      const spots=count===3?[[-.45,.21],[.44,.27],[.06,-.41]]:[[-.39,.34],[.39,.34],[-.39,-.35],[.39,-.35]];
      const order=[...Array(count).keys()];
      for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
      k.holes=spots.map(([x,y],i)=>({x,y,rank:order[i],depth:.125,burst:false}));
      field.innerHTML=k.holes.map((h,i)=>`<button data-pop="${i}" style="top:${-h.y}em;left:${h.x}em;--sz:${.66-.08*h.rank}em"><b>${i+1}</b></button>`).join('');
      nextAir();
    }else if(code==='r'){
      side=(round+k.i)%2?'a':'d'; k.pin=pinGoal=side==='a'?1.08:-1.08;
      label('Pasa el rodillo','Desliza de lado a lado siguiendo la flecha.', 'Alterna <kbd>A</kbd> y <kbd>D</kbd> o usa las flechas');
      field.innerHTML='<div class="pass-arrow"></div>';
      nextRoll();
    }else{
      label('Bolea la masa','Dibuja una vuelta alrededor del centro.', 'Traza un círculo o alterna <kbd>A</kbd> y <kbd>D</kbd>');
      field.innerHTML=`<svg class="spin-track" viewBox="0 0 220 220"><circle r="93" cx="110" cy="110"/><circle class="progress-k" r="93" cx="110" cy="110" stroke-dasharray="585" stroke-dashoffset="585"/></svg><div class="rot-text">↻</div>`;
      side='a';nextSpin();
    }
    pulse($('h2'),1.07);
  }
  function fold(key){
    if(key!==k.direction){errors++;pulse($('.shape-tip'));return;}
    const b=$('.shape-tip').getBoundingClientRect();
    sparkle(b.x+b.width*.5,b.y+b.height*.5,'flour',10);
    chime(taps+1);speed=-1.9;k.squish=.14;
    k.folds=taps+1;
    if(++taps===4)return score(Math.max(.68,1-errors*.08));
    shaping(field,k,taps);
  }
  function nextAir(){
    const remaining=k.holes.filter(h=>!h.burst);
    k.largest=k.holes.findIndex(h=>h.rank===Math.min(...remaining.map(h=>h.rank)));
    field.querySelectorAll('button').forEach((el,i)=>el.classList.toggle('juicy',k.largest===i));
  }
  function pop(i){
    const h=k.holes[i];if(!h||h.burst||lock)return;
    const good=i===k.largest;
    if(!good)errors++;
    h.depth=-.17;h.burst=true;speed=-1.05; taps++;
    const el=field.querySelector(`[data-pop="${i}"]`);el.hidden=true;
    sparkle(...pos(h.x,h.y),good?'gold':'flour',10);
    sfx('pop',{pitch:1+taps*.14});if(good)chime(taps+1);
    nextAir();
    if(taps===k.holes.length) score(Math.max(.52,1-.21*errors));
  }
  function nextRoll(){
    const arrow=$('.pass-arrow');
    k.direction=side;arrow.textContent=arrows[side][2];arrow.classList.toggle('left',side==='a');
  }
  function roll(){
    if(lock)return;
    pinGoal=side==='a'?-1.08:1.08;k.roll+=.24;speed=-1.6;
    k.roll=Math.min(1,k.roll);
    sparkle(...pos(k.pin*.8,0),'flour',12);sfx('squish');chime(++taps);
    side=side==='d'?'a':'d';
    nextRoll();
    if(taps===3)score(Math.max(.6,1-errors*.12));
  }
  function nextSpin(){
    k.direction=side;
    $('.progress-k').style.strokeDashoffset=585*(1-Math.min(1,angle/(Math.PI*2)));
    if(!touch)footer.innerHTML=`Dibuja una vuelta o pulsa <kbd>${side.toUpperCase()}</kbd> y alterna de lado`;
  }
  function turn(da){
    angle+=da; k.spin+=da;
    if(Math.floor(angle/.81)>taps){chime(++taps);speed=.6;sparkle(...pos(.8*Math.sin(angle),.8*Math.cos(angle)),'flour',5);}
    nextSpin();
    if(angle>=Math.PI*2-.005)score(Math.max(.7,1-errors*.1));
  }
  function pull(){
    if(lock)return;
    const [dx,dy]=arrows[side],err=length(nx-k.target*dx,ny-k.target*dy);
    if(length(nx,ny)<.24 || err>1.38){
      nx=ny=0;speed=-1.15;
      if(err>1.38) pulse($('.dough-target'),1.3);
      return;
    }
    const value=err<(relax?.57:.4)?1:err<.79?.81:.59;
    sparkle(...pos(nx,ny),'flour',19);
    score(value);
  }
  function score(value){
    held=null;point=null;nx=ny=0;k.results.push(value);k.combo=value>=.8?k.combo+1:0;
    lock=.53;speed=-3.3;k.jolt=reduced()?0:.042;
    field.style.visibility='hidden';
    sfx('squish');chime(k.combo+2);
    if(!labels[k.stage]&&k.i<steps.length-1)stamp(value>=.92?['¡Qué mano!','¡Genial!','¡De lujo!'][k.i%3]:value>=.75?'¡Muy bien!':'¡Hecho!',...pos(0,.52),value>=.92?'':'soft');
    sparkle(...pos(0,0),value>=.92?'gold':'flour',22);
    const chain=$('.chain');chain.textContent=k.combo>=2?'×'+k.combo+' seguidos':'';
    pulse(chain,1.3);
  }
  function end(){
    if(done)return;
    done=true;if(k.formed)k.folds=4;k.stage='finished';k.direction=null;k.i=steps.length;
    nx=ny=0;held=point=null;speed=2.1;k.holes=[];lock=.83;
    k.quality=assist?.55:k.results.reduce((x,y)=>x+y,0)/steps.length;
    const perfect=Math.round(k.quality*100)>=96;
    label(perfect?'¡Masa de oro!':assist?'¡Lista!':'¡Bien amasada!',style==='chef'?(perfect?'¡Sácala con tres estrellas y gana dos monedas más por pan!':k.quality>=.8?'Tu firma vale +1 por pan con tres estrellas.':'Hoy sale una hornada clásica.'):perfect?'Esta masa subirá un 30 % antes.':'A la fermentadora.','');
    field.style.visibility='visible';
    field.innerHTML=`<div class="hand-finish">${Math.round(100*k.quality)} %</div>`;
    $('.assist').hidden=true;
    sparkle(...pos(0,0),'fiesta',perfect?46:20);sfx(perfect?'perfect':'good');
  }
  function press(key){
    if(done)return;
    key=directions[key]||key;
    if(key==='z'||key==='x')return season(key==='z'?0:1);
    if(key==='escape'){assist=true;end();return;}
    if(lock)return;
    if(k.stage==='air')return pop(Number(key)-1);
    if(!arrows[key])return;
    if(labels[k.stage])return fold(key);
    if(k.stage==='pull'&&held===key&&document.body.classList.contains('toggleHold')){held=null;pull();return;}
    if(k.stage==='pull'){if(key===side && !point)held=key;else pulse($('.dough-target'));}
    if(k.stage==='roll'){if(key===side){roll();}else errors++;}
    if(k.stage==='spin'){if(key===side){side=side==='a'?'d':'a';turn(Math.PI/3);}else errors++;}
  }
  function lift(key){
    if(document.body.classList.contains('toggleHold'))return;
    if(!done && held && (directions[key]||key)===held){held=null;pull();}
  }
  function xy(e){return [(e.clientX-innerWidth*.5)/unit,(innerHeight*.5-e.clientY)/unit];}
  function move(e){
    if(!point || e.pointerId!==point.id || lock)return;
    const [x,y]=xy(e),dx=x-point.x,dy=y-point.y;
    if(k.stage==='pull'){
      nx=clamp(x,-2.16,2.16);ny=clamp(y,-1.98,1.98);
    }else if(k.stage==='roll'){
      const d=arrows[side][0],p=dx*d;
      pinGoal=clamp(-1.08+p*1.27,-1.08,1.08)*d;
      if(p>1.61){point.x=x;roll();}
      else if(p<0)point.x=x;
    }else if(k.stage==='spin' && length(x,y)>.26){
      const theta=Math.atan2(y,x);
      if(point.theta!=null){
        const d=theta-point.theta;
        const delta=Math.atan2(Math.sin(d),Math.cos(d));
        if(!point.dir && Math.abs(delta)>.025)point.dir=Math.sign(delta);
        if(point.dir && delta*point.dir>0 && Math.abs(delta)<1.9)turn(Math.abs(delta));
      }
      if(point)point.theta=theta;
    }
  }
  root.onpointerdown=e=>{
    if(k.stage==='pull'&&held&&!e.target.closest('.assist,.flavour')&&document.body.classList.contains('toggleHold')){held=null;pull();return;}
    if(e.target.closest('.assist,.flavour') || done || point || held || lock || e.button!==0)return;
    if(labels[k.stage]){
      const target=e.target.closest('[data-fold]');
      if(target)return fold(target.dataset.fold);
    }
    const bubble=e.target.closest('[data-pop]');
    if(bubble)return pop(+bubble.dataset.pop);
    const [x,y]=xy(e);
    if(k.stage==='pull'&&document.body.classList.contains('toggleHold')){
      if(!held){held=side;sfx('poof');}return;
    }
    if(k.stage==='pull'&&length(x,y)>1.06){pulse($('.grab'),1.2);return;}
    point={id:e.pointerId,x,y};root.setPointerCapture(e.pointerId);
    if(k.stage==='pull')sfx('poof');
    if(k.stage==='spin')move(e);
  };
  root.onpointermove=move;
  root.onpointerup=e=>{
    if(!point || e.pointerId!==point.id)return;
    if(labels[k.stage]){
      const [x,y]=xy(e),dx=x-point.x,dy=y-point.y;
      point=null;
      if(Math.hypot(dx,dy)>.35)fold(Math.abs(dx)>Math.abs(dy)?dx>0?'d':'a':dy>0?'w':'s');
      return;
    }
    move(e);point=null;
    if(k.stage==='pull')pull();
  };
  function reset(){point=null;held=null;nx=ny=0;}
  root.onpointercancel=reset;addEventListener('blur',reset);
  $('.assist').onclick=()=>press('escape');
  function tick(dt){
    k.elapsed+=dt;elapsed+=dt;
    if(done)k.form=Math.min(1,(k.form||0)+dt*3.1);
    if(lock>0){
      lock=Math.max(0,lock-dt);
      if(!lock){
        if(done){
          tableView(null);root.remove();removeEventListener('resize',resize);removeEventListener('blur',reset);
          finish(k.quality,k.finish);return;
        }
        k.i++;field.style.visibility='visible';show();
      }
    }
    if(held){
      const d=Math.min(2.42,length(nx,ny)+dt*(relax?1.59:2.55));
      nx=d*arrows[held][0];ny=d*arrows[held][1];
      if(d>2.41){held=null;pull();}
    }
    if(k.stage==='pull' && !lock){
      const grip=$('.grab');
      grip.style.transform=`translate(-50%,-50%) translate(${nx}em,${-ny}em)`;
      const [dx,dy]=arrows[side],ok=length(nx-k.target*dx,ny-k.target*dy)<(relax?.57:.4);
      if(ok!==root.classList.contains('bullseye')){root.classList.toggle('bullseye',ok);if(ok)sfx('tick');}
    }else root.classList.remove('bullseye');
    for(let i=0;i<4;i++){
      const h=dt*.25,stiff=held||point?770:228;
      vx+=((nx-k.x)*stiff-vx*(held||point?42:16))*h;k.x+=vx*h;
      vy+=((ny-k.y)*stiff-vy*(held||point?42:16))*h;k.y+=vy*h;
      speed+=(-k.squish*220-speed*11)*h;k.squish+=speed*h;
    }
    for(const h of k.holes)if(h.burst)h.depth*=Math.exp(-dt*2);
    if(k.stage!=='roll')k.roll*=Math.exp(-dt*2.7);
    if(k.stage!=='spin')k.spin*=Math.exp(-dt*3);
    k.pin+=(pinGoal-k.pin)*(1-Math.exp(-dt*22));k.jolt*=Math.exp(-dt*10);view.update(k,unit);
  }
  show();tick(0);
  return Object.assign(k,{tick,press,lift});
}
