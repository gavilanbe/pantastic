import { ui, $, ICON } from './ui.js';
import { basket, boat, poster } from './fairArt.js';
import { sfx } from './audio.js';
import { chime, sparkle, pulse, stamp } from './feel.js';
import { clamp } from './gfx.js';

export const games={
  catch:{title:'Lluvia de pan',time:22,goals:[6,13,22],desc:'Recoge los panes y esquiva los quemados.',how:'Mueve la cesta con el dedo, el ratón o A y D. Dorados +3, quemados −2.'},
  boat:{title:'Pan a bordo',time:22,goals:[3,7,12],desc:'Lanza los panes a la barca en marcha.',how:'Toca donde estará la barca en medio segundo. O apunta con A y D y lanza con E.'},
  pairs:{title:'Pícnic a la luna',time:26,goals:[2,4,6],desc:'Encuentra las seis parejas antes del alba.',how:'Memoriza los panes y dale la vuelta a dos cartas. También puedes usar flechas y E.'}
};
const goodies=['lazo','hogaza','caracola','barra','margarita','trenza'];
const bread=id=>`<img draggable="false" alt="" src="${ICON[id]}">`;
export const medals=(id,n)=>games[id].goals.filter(goal=>n>=goal).length;
export let arcade=null;

// Tiempo de simulación. El reloj del pueblo y los hornos permanecen en pausa.
export function play(id,relax,back,finish){
  const g=games[id], duration=g.time+(relax?10:0);
  let t=id==='pairs'?-2:-.95, score=0, streak=0, ended=false, seconds;
  const root=ui.modal(`<header><button class="fair-back" aria-label="Volver a los puestos">‹</button>
    <b>${g.title}</b><span class="game-stars">${g.goals.map(n=>`<span>★ ${n}</span>`).join('')}</span>
    <strong class="points">0</strong><strong class="clock">${duration}s</strong></header>
    <div class="game-strip"><div></div></div>
    <div class="field ${id}">${poster(id)}<div class="game-ready">${id==='pairs'?'¡Memoriza!':'¡Prepara las manos!'}</div></div>
    <footer>${g.how}</footer>`,'fair arena');
  const field=root.querySelector('.field'), meter=root.querySelector('.game-strip div');
  const points=root.querySelector('.points'),clock=root.querySelector('.clock');
  const ready=root.querySelector('.game-ready');
  const held=new Set();
  const release=e=>held.delete(e.key.toLowerCase()),clear=()=>held.clear();
  function stop(){
    removeEventListener('keyup',release);removeEventListener('blur',clear);
    arcade=null;ui.onClose=ui.onKey=null;
  }
  addEventListener('keyup',release);addEventListener('blur',clear);
  ui.onClose=stop;
  root.querySelector('.fair-back').onclick=()=>{stop();back();};
  function win(n,el){
    const was=medals(id,score);
    score+=n;chime(Math.min(6,streak++));points.textContent=score;
    pulse(points);pulse(el);
    const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.27;
    sparkle(x,y,n>1?'fiesta':'gold',n>1?22:9);
    const rank=medals(id,score);
    if(was!==rank){
      const star=root.querySelectorAll('.game-stars span')[rank-1];
      star.classList.add('lit');pulse(star,1.5);sfx('heart');
      stamp('★'.repeat(rank),x,y-8);
    }else if(n>1)stamp('+'+n,x,y);
  }
  function miss(el){
    streak=0;sfx('no');
    if(el)el.animate([{marginLeft:'-6px'},{marginLeft:'6px'},{marginLeft:0}],{duration:106,iterations:2});
  }
  function add(cls,html){
    const e=document.createElement('div');e.className=cls;e.innerHTML=html;field.append(e);return e;
  }
  function complete(){
    if(ended)return;
    ended=true;stop();finish(score);
  }
  let key=()=>{},update,go=()=>{};
  const row=k=>k==='a'||k==='arrowleft'?-1:k==='d'||k==='arrowright'?1:0;
  if(id==='pairs'){
    const deck=goodies.concat(goodies);
    for(let i=11;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
    const pack=add('game-deck preview',deck.map((id,i)=>`<button aria-label="Carta ${i+1}" data-pan="${id}"><span>✦</span>${bread(id)}</button>`).join(''));
    const cards=[...pack.children];let open=[],lock=0,selected=0;
    function flip(i){
      if(t<0||lock||cards[i].classList.contains('face')||ended)return;
      sfx('pick');cards[i].classList.add('face');open.push(i);
      if(open.length<2)return;
      if(deck[i]===deck[open[0]]){
        for(const n of open)cards[n].classList.add('matched');
        win(1,cards[i]);open=[];
        if(score===6)lock=.56;
      }else lock=.63;
    }
    go=()=>pack.classList.remove('preview');
    cards.forEach((card,i)=>card.onclick=()=>flip(i));
    key=k=>{
      const dir=row(k)||(k==='w'||k==='arrowup'?-4:(k==='s'||k==='arrowdown'?4:0));
      cards[selected].classList.remove('selected');selected=(selected+dir+12)%12;
      cards[selected].classList.add('selected');
      if([' ','e','enter'].includes(k))flip(selected);
    };
    update=dt=>{
      if(!lock)return;
      lock=Math.max(0,lock-dt);
      if(lock)return;
      if(score===6)return complete();
      miss(cards[open[1]]);for(const n of open)cards[n].classList.remove('face');open=[];
    };
  }else{
    let x=.5,aim=x;
    const boatGame=id==='boat';
    const target=add(boatGame?'game-boat':'game-basket',boatGame?boat:basket);
    const sight=boatGame?add('sight','+'):null;
    const falling=[];
    let next=0,count=0,flight=null,bx=.5,prev=.5;
    const dock=boatGame?add('pier',bread('hogaza')):null;
    function launch(){
      if(t<0||flight||ended)return;
      sfx('whoosh');
      dock.classList.add('empty');
      flight={node:add('flying-loaf',bread('hogaza')),x:aim,age:0};
    }
    function move(e){
      const r=field.getBoundingClientRect();
      aim=clamp((e.clientX-r.left)/r.width,.07,.93);
    }
    field.onpointermove=move;
    field.onpointerdown=e=>{
      field.setPointerCapture(e.pointerId);move(e);if(boatGame)launch();
    };
    key=k=>{
      if(row(k)){held.add(k);aim=clamp(aim+row(k)*.05,.07,.93);}
      if(boatGame&&['e',' ','enter'].includes(k))launch();
    };
    function drop(){
      const bad=count%5===3||count%13===11,rare=!bad&&count%8===5;
      const icon=bad?'hogaza':rare?'estrella':goodies[count%goodies.length];
      const node=add('rain-loaf'+(bad?' burnt':rare?' golden':''),bread(icon)+(bad?'<b>×</b>':''));
      const px=clamp(prev+(Math.random()>.5?(prev>.76?-1:1):(prev<.24?1:-1))*(.16+Math.random()*.32),.072,.928);
      node.style.left=px*100+'%';prev=px;
      falling.push({node,x:px,y:-.09,bad,rare,speed:(.44+.25*t/duration)*(relax?.83:1)});
      count++;next=t+(.79-.27*t/duration)*(relax?1.12:1);
    }
    update=dt=>{
      for(const k of held)aim=clamp(aim+row(k)*dt*(boatGame?.85:1.28),.07,.93);
      x+=clamp(aim-x,-dt*2,dt*2);
      if(boatGame){
        bx=.5+.363*Math.sin(t*(relax?.91:1.14)+t*t*.012);
        target.style.left=bx*100+'%';sight.style.left=aim*100+'%';
        if(!flight)return;
        const f=flight,p=Math.min(1,(f.age+=dt)/.54);
        f.node.style.left=(.5+(f.x-.5)*p)*100+'%';
        f.node.style.top=(.88-.32*p-1.68*p*(1-p))*100+'%';
        f.node.style.rotate=p*405+'deg';
        if(p>=1){
          if(Math.abs(bx-f.x)<(relax?.145:.11))win(1,target);
          else{
            miss();const r=f.node.getBoundingClientRect();
            sparkle(r.left+r.width/2,r.bottom,'flour',10);
          }
          f.node.remove();flight=null;dock.classList.remove('empty');
        }
      }else{
        target.style.left=x*100+'%';
        if(t>=next)drop();
        for(let i=falling.length-1;i>=0;i--){
          const f=falling[i];f.y+=dt*f.speed;
          f.node.style.top=f.y*100+'%';
          f.node.firstChild.style.rotate=(f.y-.5)*170+'deg';
          if(f.y<.8)continue;
          if(f.y<.915&&Math.abs(f.x-x)<.132){
            if(f.bad){miss(target);score=Math.max(g.goals[medals(id,score)-1]||0,score-2);points.textContent=score;}
            else win(f.rare?3:1,target);
          }else if(f.y<1.17)continue;
          f.node.remove();falling.splice(i,1);
        }
      }
    };
  }
  ui.onKey=k=>{if(!ended)key(k);};
  arcade={tick(dt){
    if(ended)return;
    const before=t;t+=dt;
    if(t<0)return;
    if(before<0){go();ready.remove();chime(1);}
    const left=Math.max(0,duration-t);
    meter.style.transform='scaleX('+left/duration+')';
    if(Math.ceil(left)!==seconds){
      seconds=Math.ceil(left);clock.textContent=seconds+'s';
      if(seconds<=5){clock.classList.add('hurry');pulse(clock);sfx('tick');}
    }
    if(!left)return complete();
    update(dt);
  }};
}
