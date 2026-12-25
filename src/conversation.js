import { clamp, toScreen } from './gfx.js';
import { capa } from './capa.js';
import { portrait, tint } from './portraits.js';
import { BREADS, HEART_AT } from './data.js';

const roles={lana:'Tejedora',tejo:'Molinero',brinco:'Corredor',charca:'Cocinera de la fonda',
  pua:'Artista en ciernes',zarza:'Cartera',ulular:'Maestro jubilado',espino:'Abuelo de Púa'};
const keywords=new Set(['abuela','horno','receta','encargo','entrega','pizarra','mostrador','pedido','patos','hornada','molino','migas','propina',
  ...Object.values(BREADS).flatMap(b=>[b.n,b.pl].filter(Boolean).map(s=>s.toLowerCase().split(' ')[0]))]);
function mood(str){
  if(/echo de menos|qué pena|me asustan|triste|perdón|no queda|tarde ya|se me hace tarde/i.test(str))return 'sad';
  if(/¡ay|humo|peligro|motín|¡hala|¿cómo|¿qué|he perdido|asusta/i.test(str))return 'wow';
  if(/!|gracias|bail|sonre|buen(a|o)s|cumpleaños|regalo|qué bien|suerte/i.test(str))return 'happy';
  return 'idle';
}
const heart='<svg viewBox="0 0 24 22"><path d="M12 20C-10 7 9 -5 12 5C16 -5 34 7 12 20Z"/></svg>';
const doodles={
  happy:'<path fill="#f45365" d="M40 69C-25 34 21 -9 40 22C59 -9 105 34 40 69Z"/><path fill="none" stroke="#ffc8b4" d="M18 29Q20 21 25 22"/>',
  wow:'<path fill="#ffb02d" d="M7 39L22 6L34 13L16 43ZM23 50L54 21L63 36L31 57ZM31 65L70 53L72 68L32 73Z"/>',
  sad:'<path fill="#74cce8" d="M18 4Q68 30 63 55A23 23 0 0 1 17 51Q18 34 18 4Z"/><path fill="none" d="M48 54L50 49"/>',
  question:'<path fill="#ffbb37" d="M12 22C12 -4 68 -5 68 23Q68 40 46 45L44 51H28L30 35Q51 31 48 21Q43 10 29 24Z"/><circle cx="34" cy="66" r="9" fill="#ffbb37"/>',
};
const spark='<svg viewBox="0 0 30 36"><path d="M15 0Q17 16 30 18Q17 20 15 36Q13 20 0 18Q13 16 15 0Z"/></svg>';
const leaf='<svg viewBox="0 0 40 40"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" d="M5 34Q14 20 29 11"/><path fill="currentColor" d="M24 14Q23 3 37 4Q36 16 24 14M17 20Q8 14 19 4Q25 12 17 20M18 22Q29 14 34 21Q27 29 18 22M10 28Q0 24 9 14Q15 16 10 28M11 30Q17 24 26 31Q19 37 11 30"/></svg>';

// Cada letra ocupa su posición final desde el primer fotograma. Sólo cambia
// la opacidad de las nuevas, sin volver a partir palabras ni reconstruir HTML.
function compose(tx,s){
  const words=document.createDocumentFragment(), glyphs=[];
  for(const token of s.match(/\S+|\s+/gu)||[]){
    if(/^\s/.test(token)){words.append(token);glyphs.push(null);continue;}
    const word=document.createElement('span');
    const key=token.toLowerCase().replace(/[^\p{L}\d:]/gu,'');
    if(keywords.has(key)||/^\d/.test(key))word.className='emphasis';
    for(const char of token){
      const letter=document.createElement('span');
      letter.textContent=char;letter.style.opacity='0';word.append(letter);glyphs.push(letter);
    }
    words.append(word);
  }
  tx.replaceChildren(words);tx.setAttribute('aria-label',s);
  return glyphs;
}

export function conversation(ui,name,lines,{speaker,friendship,face,onDone,onChar,onLine,byPost,antes}={}){
  lines=lines.map(ui.t);
  const box=document.getElementById('dialog');
  const get=sel=>box.querySelector(sel);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pic=ex=>portrait(speaker,ex)||face?.[ex]||face?.idle;
  tint(box,speaker);
  box.innerHTML=`<div class="paper-talk">
    <div id="dlg-face" aria-hidden="true"><div class="cameo"><img alt=""></div>${spark}${spark}${spark}</div>
    <div id="dlg-name">${leaf}<span></span></div>
    <div class="identity"><span>${byPost?'Encargo a domicilio':roles[speaker]||''}</span><div class="friendship"></div></div>
    <div id="dlg-text" aria-live="polite"></div>
    <div class="turns"><button class="prev-line" title="Releer (←)" aria-label="Releer frase anterior">‹</button><div class="dots"></div>
      <button id="dlg-next"><span></span><kbd>E</kbd><b>›</b></button></div>
    </div>`;
  const tx=get('#dlg-text'),photo=get('img'),back=get('.prev-line'),action=get('#dlg-next span');
  get('#dlg-name span').textContent=name;
  get('#dlg-name').hidden=!name;
  if(friendship!=null){
    const row=get('.friendship'),max=HEART_AT.length-1;
    row.setAttribute('aria-label',`Amistad, ${friendship} de ${max} corazones`);
    row.innerHTML=Array.from({length:max},(_,i)=>`<i class="${i<friendship?'filled':''}">${heart}</i>`).join('');
  }
  box.classList.toggle('noface',!pic('idle'));
  box.classList.remove('hide');
  document.body.classList.add('in-talk');
  ui.dialogOpen=true;
  let i=0,n=0,glyphs,clock,blink,rest,done=false,ex,pend=null;
  // El dibujo lo pone la masa; aquí queda el texto para quien lo oye leer.
  const masa=capa.charla;masa?.abre({nombre:name,id:speaker,ch:ui.hablante,carta:byPost||!ui.hablante,corazones:byPost?null:friendship,max:HEART_AT.length-1});
  const dots=get('.dots');
  dots.innerHTML=lines.length>1?'<i></i>'.repeat(lines.length):'';
  function pose(next){
    if(ex===next)return;
    ex=next;
    const url=pic(ex);if(url)photo.src=url;
    box.dataset.mood=ex;
  }
  function breathe(){
    if(reduced||rest==='happy')return;
    blink=setTimeout(()=>{
      pose('blink');blink=setTimeout(()=>{pose(rest);breathe();},135);
    },2400+i*137);
  }
  function reveal(){
    if(done)return;
    clearTimeout(clock);
    while(n<glyphs.length)glyphs[n++]?.style.removeProperty('opacity');
    done=true;onLine?.(-1,rest);masa?.completa();
    box.classList.remove('speaking');pose(rest);breathe();
    action.textContent=i===lines.length-1?'Terminar':'Seguir';
  }
  function tick(){
    const glyph=glyphs[n++];
    glyph?.style.removeProperty('opacity');
    const ch=glyph?.textContent;
    if(glyph)onChar?.(n,/[.!?…,;:]/.test(ch));
    masa?.letra(n);
    const pause=ch&&/[.!?…]/.test(ch)?145:ch&&/[,;:]/.test(ch)?75:0;
    if(pause)pose(rest);
    else if(n%4===1)pose(n%8===1?'talk':'idle');
    if(n===glyphs.length)return reveal();
    clock=setTimeout(tick,(glyph?24:12)+pause);
  }
  // La reacción se proyecta desde la sien. El dibujo sigue a la cabeza
  // mientras se acerca la cámara y se desvanece para dejar leer.
  let mark;
  function reaction(type){
    mark?.remove();ui.reaction=null;
    if(reduced||byPost||!doodles[type]||masa)return;
    mark=document.createElement('div');mark.className='reaction';
    mark.setAttribute('aria-hidden','true');
    mark.innerHTML=`<svg viewBox="0 0 80 80" stroke="white" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${doodles[type]}</svg>`;
    document.getElementById('ui').insertBefore(mark,box);
    mark.onanimationend=e=>{if(e.animationName==='read-face'){mark.remove();ui.reaction=null;}};
    ui.reaction=ch=>{
      const s=toScreen(ch.x-.48*ch.scale,(ch.L.sp==='liebre'?1.65:1.41)*ch.scale+ch.root.position.y,ch.z);
      mark.style.transform=`translate(${clamp(s.x,Math.min(83,innerWidth*.22),innerWidth-32)}px,${clamp(s.y,56,innerHeight*.6)}px)`;
    };
  }
  function line(review=false){
    clearTimeout(clock);clearTimeout(blink);
    n=0;done=false;rest=mood(lines[i]);
    reaction(lines[i].includes('¿')?'question':rest);
    glyphs=compose(tx,lines[i]);
    // Mientras se saludan no hay letra: empieza cuando acaban, o en cuanto se toca.
    if(antes&&!review){antes=false;box.classList.add('saludo');action.textContent='Seguir';pend=()=>line();ui.dlgEmpieza=arranca;clock=setTimeout(arranca,3200);return;}
    masa?.linea({html:lines[i].split(/(\s+)/).map(w=>{const k=w.toLowerCase().replace(/[^\p{L}\d:]/gu,'');return k&&(keywords.has(k)||/^\d/.test(k))?'<b>'+w+'</b>':w;}).join(''),animo:lines[i].includes('¿')&&rest!=='sad'&&rest!=='wow'?'question':rest,i,n:lines.length,total:glyphs.length});
    tx.scrollTop=0;back.disabled=i===0;
    if(lines.length>1)[...dots.children].forEach((el,j)=>el.classList.toggle('current',j===i));
    if(review||reduced||!glyphs.length){reveal();return;}
    box.classList.add('speaking');action.textContent='Ver frase';onLine?.(i,rest);
    tick();
  }
  function arranca(){const f=pend;if(!f)return;pend=ui.dlgEmpieza=null;clearTimeout(clock);box.classList.remove('saludo');f();}
  function next(){
    if(pend)return arranca();
    if(!done)return reveal();
    if(++i<lines.length)return line();
    clearTimeout(clock);clearTimeout(blink);
    box.classList.add('hide');document.body.classList.remove('in-talk');
    ui.dialogOpen=false;box.onclick=null;ui.dlgNext=ui.dlgBack=ui.dlgEmpieza=null;mark?.remove();ui.reaction=null;
    masa?.fin();ui.hablante=null;
    box.replaceChildren();onDone?.();
  }
  ui.dlgBack=()=>{if(i>0){i--;line(true);}};
  ui.dlgNext=next;
  box.onclick=ev=>ev.target.closest('.prev-line')?ui.dlgBack():next();
  line();
}
