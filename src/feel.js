import { note, sfx } from './audio.js';
import { capa } from './capa.js';

const less=matchMedia('(prefers-reduced-motion: reduce)');
export const reduced=()=>less.matches||document.body.classList.contains('gentle');
export function pulse(el,size=1.13) {
  if(el && !reduced()) el.animate([{scale:1},{scale:size,offset:.36},{scale:.975,offset:.77},{scale:1}],{duration:270,easing:'ease-out'});
}
export function sparkle(x,y,kind='gold',count=15) {
  if(reduced())return;
  if(capa.migas)return capa.migas(x,y,count,kind==='flour'?'harina':'miga');
  const colors=kind==='flour'?['#ffffea','#ffedc5','#fff9ec']:kind==='fiesta'?['#ff7765','#ffca49','#9edfd0','#fff3b3','#e880ad']:['#fffba3','#f5a733','#fff6cf'];
  for(let i=0;i<count;i++){
    const dot=document.createElement('i');
    const angle=Math.PI*2*(i+Math.random())/count;
    const d=(.25+Math.random()*.75)*Math.min(190,innerWidth*.22);
    const dx=Math.cos(angle)*d,dy=Math.sin(angle)*d-23;
    const size=kind==='flour'?4+Math.random()*9:8+Math.random()*12;
    dot.className='confetto '+kind;
    Object.assign(dot.style,{left:x+'px',top:y+'px',width:size+'px',height:(kind==='fiesta'?size*.55:size)+'px',background:colors[i%colors.length]});
    document.body.append(dot);
    const run=dot.animate([
      {transform:'translate(-50%,-50%) scale(.36)',opacity:.8},
      {transform:`translate(${dx*.74}px,${dy*.88}px) scale(1.05) rotate(60deg)`,opacity:1,offset:.36},
      {transform:`translate(${dx}px,${dy+53}px) scale(.15) rotate(236deg)`,opacity:0}
    ],{duration:455+Math.random()*370,easing:'ease-out'});
    run.onfinish=()=>dot.remove();
  }
}
export function stamp(text,x,y,tone=''){
  if(capa.sello)return capa.sello(text,x,y);
  const el=document.createElement('strong');el.className='juice-stamp '+tone;
  el.style.left=Math.max(87,Math.min(innerWidth-87,x))+'px';
  el.style.top=Math.max(66,y)+'px';el.textContent=text;document.body.append(el);
  el.animate(reduced()?[{opacity:1},{opacity:0}]:[
    {scale:.4,rotate:'-11deg',opacity:0},{scale:1.14,rotate:'3deg',opacity:1,offset:.14},
    {scale:1,rotate:'-4deg',translate:'-50% -75%',opacity:1,offset:.64},
    {scale:.96,rotate:'-6deg',translate:'-50% -125%',opacity:0}
  ],{duration:835,easing:'ease-out'}).onfinish=()=>el.remove();
}
export function chime(n=0) {
  note(Math.min(9,n),.125);
  if(n>=3)setTimeout(()=>note(Math.min(10,n+2),.086),59);
  if(n>=5)setTimeout(()=>sfx('perfect'),95);
}
export function shower(amount,from,to) {
  if(!from||!to||reduced())return;
  if(capa.monedas)return capa.monedas(amount,from);
  const {left,top,width,height}=to.getBoundingClientRect();
  for(let i=0;i<Math.min(9,amount);i++){
    const coin=document.createElement('span');coin.className='coin coin-flight';
    const dx=left+width/2-from.x,dy=top+height/2-from.y;
    coin.style.left=from.x+'px';coin.style.top=from.y+'px';document.body.append(coin);
    coin.animate([{scale:.2,opacity:.2},{scale:1.25,opacity:1,transform:`translate(${dx*.18+(Math.random()-.5)*95}px,${dy*.35-80}px) rotateY(200deg)`,offset:.41},
      {scale:.65,opacity:.95,transform:`translate(${dx}px,${dy}px) rotateY(530deg)`}
    ],{fill:'both',duration:580,delay:i*51,easing:'ease-in'}).onfinish=()=>{
      coin.remove();if(!i){pulse(to);sfx('coin');}
    };
  }
}
