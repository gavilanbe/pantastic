// Servicio manual. El reloj del obrador se detiene durante el pedido.
// Las muestras del mostrador son cortesías y no gastan el zurrón.
import { offerFor, desire, textures } from './table.js';
import { BREADS, NEIGH } from './data.js';
import { ICON, XI, ui, coin } from './ui.js';
import { sfx, note } from './audio.js';
import { pulse, sparkle, chime } from './feel.js';
import { portrait, tint } from './portraits.js';
import { cam } from './gfx.js';

const flavors=[
  ['miel','Miel','¿Me pones un poquito de lo que hacen las abejas?','Con ese hilo dulce y dorado que se pega a los dedos.'],
  ['fresa','Fresa','Con la fruta roja que lleva las pepitas por fuera.','Me encanta la mermelada roja que se hace con fresas.'],
  ['uva','Uva','Y algo que crezca en racimos, por favor.','¿Le pones la fruta que comemos con las doce campanadas?'],
  ['tomate','Tomate','Con un poco de lo que da color al gazpacho.','¿Me lo untas con tomate de la huerta?'],
  ['menta','Menta','Me gusta ese frescor de las hojas de menta.','Con la hierba que huele a chicle de menta.'],
  ['ajo','Ajo','¡Que los vampiros no se me acerquen!','Frota el pan con un diente de ajo, por favor.'],
  ['mora','Mora','Con la fruta de la zarzamora, la que mancha los dedos.','Ponle unas moras silvestres.'],
  ['chocolate','Chocolate','Un poco de cacao me alegraría el día.','Con virutas de chocolate, por favor.'],
];
const sample=id=>XI.item[id]||XI.ing[id];
export let counter=null;
export const dealPrice=(S,R,id,loaf,priceOf,toqueK)=>Math.round(priceOf(id)*(loaf.burnt?.5:loaf.old?.6:1)*(R.antojo===id?1.25:1)*(R.fair?1.1:1)*(R.oferta===id?.9:1)*toqueK(loaf.tq))+(loaf.crisp?1:0)+(loaf.signature===true?2:loaf.signature||0);

export function takeOrder(S,R,c,relax,quote,sell,prepare) {
  const fav=NEIGH[c.nb]?.favs||[], original=c.want;
  const stock=Object.keys(R.shelf).filter(id=>R.shelf[id].length && (id!=='rosca'||S.fiesta));
  const exact=stock.includes(original);
  const match=id=>offerFor(S,R,c,id,quote(id),R.shelf[id].at(-1));
  const preference=id=>match(id).points;
  stock.sort((a,b)=>preference(b)-preference(a)||quote(a)-quote(b));
  const choice=exact?[original]:stock.slice(0,3);
  const fit=desire(S,R,c);
  const n=S.total.sold;
  const type=c.request?.type||(R.air.rule==='wrap'&&exact?'gift':['sample','gift','change'][n<3?n:(S.day+n+(c.nb?.length||0))%3]);
  const nickname=NEIGH[c.nb]?.n || 'De paso por Migas';
  const ask=c.request ||= {flavor:n?Math.floor(Math.random()*flavors.length):0,
    variation:n?Math.floor(Math.random()*2):0, center:.38+Math.random()*.37,change:3+Math.floor(Math.random()*7)};
  ask.type=type;
  const pose={yawTo:c.ch.yawTo,lookAt:c.ch.lookAt};
  c.ch.yawTo=.45;c.ch.lookAt=null;
  const originalView={yawTo:cam.yawTo,pitchTo:cam.pitchTo,zoomTo:cam.zoomTo};
  const narrow=innerWidth<innerHeight*1.2;
  const tall=c.ch.L.sp==='liebre';
  Object.assign(cam,{yawTo:narrow?.06:.45,pitchTo:.86,zoomTo:(narrow?.22:.35)+(tall?.04:0)});
  counter={c,tick,focus:{x:c.ch.x+(narrow?0:.26),z:c.ch.z+.12,y:(narrow?-.4:-.63)+(tall?.18:0)}};
  const sh=ui.modal(`<button class="x" aria-label="Cancelar">✕</button>
    <div class="order-head"><img class="guest-art" alt=""><span class="who">${nickname}</span><b></b><small></small></div>
    <div class="service-tray"><div class="paper-slip"><img alt=""><b></b><span></span></div>
    <div class="counter-play"></div></div>
    <div class="sell-foot"><span></span><button class="quick">Venta directa <kbd>E</kbd></button></div>`,'counter');
  const $=s=>sh.querySelector(s), play=$('.counter-play'), clue=$('.order-head b'), tip=$('.order-head small'), foot=$('.sell-foot span');
  tint(sh,c.nb);
  const pictures={};
  const react=ex=>{
    $('.guest-art').src=pictures[ex] ||= portrait(c.nb,ex,c.nb?null:c.ch.L);
  };
  let lineTime=0;
  const askAloud=()=>{
    react('talk');lineTime=1.1;c.ch.talking=true;
  };
  let id=choice[0],phase,elapsed=0,position=0,total=0,mistakes=0,reward=0,options=[];
  const setBread=()=>{
    $('.paper-slip img').src=ICON[id];
    $('.paper-slip b').textContent=BREADS[id].n;
    $('.paper-slip span').innerHTML=quote(id)+' '+coin+(R.shelf[id].at(-1)?.finish?'<small>'+textures[R.shelf[id].at(-1).finish]+'</small>':'');
  };
  function offer(){
    phase='suggest';askAloud();
    setBread();
    clue.textContent='¿Se agotó '+BREADS[original].n.toLowerCase()+'? ¿Qué me recomiendas?';
    tip.textContent=fit.use+' · '+textures[fit.wish]+' · Hasta '+c.limit+' monedas';
    play.innerHTML=choice.map((bid,i)=>`<button data-index="${i}" ${match(bid).allowed?'':'disabled'}><kbd>${i+1}</kbd><img src="${ICON[bid]}" alt=""><b>${BREADS[bid].n} · ${quote(bid)}</b><small>${match(bid).reason}</small></button>`).join('');
    const viable=match(choice[0]).allowed;
    $('.quick').hidden=!viable;
    foot.innerHTML=`<button class="let-wait">${c.deferred?'Turno guardado':'Guardar turno · +30 s'}</button>${S.recipes.includes(original)?'<button class="let-wait make-order">Amasar '+freshTitle()+'</button>':''}`;
    $('.let-wait').onclick=()=>prepare();
    if($('.make-order'))$('.make-order').onclick=()=>prepare(true);
    if(!viable)clue.textContent=`¿Me guardas el turno para ${freshTitle()}?`;
    function freshTitle(){return BREADS[original].n.toLowerCase()}
    sh.dataset.game=phase;
  }
  function detail(){
    askAloud();setBread();elapsed=0;phase=type;sh.dataset.game=phase;
    $('.quick').hidden=false;
    tip.innerHTML=fit.use+' · '+textures[fit.wish]+' · Acierta para ganar +2 '+coin+((R.hotRun||0)%3===2?' y 4 más de racha':'');
    if(phase==='sample'){
      const f=flavors[ask.flavor];
      clue.textContent=c.nb==='lana'&&!ask.flavor?'Lo de las abejas, que llevo la mañana desenredando lana.':f[2+ask.variation];
      const offset=ask.flavor%3;
      options=[f,flavors[(ask.flavor+1)%flavors.length],flavors[(ask.flavor+4)%flavors.length]];
      options.unshift(...options.splice(3-((offset+S.day)%3)));
      play.innerHTML=options.map(([k,name],i)=>`<button data-index="${i}"><kbd>${i+1}</kbd><img src="${sample(k)}" alt=""><b>${name}</b></button>`).join('');
      foot.textContent='Elige una muestra de la casa.';
    }else if(phase==='gift'){
      clue.textContent='Es para regalar. ¿Me haces un lazo?';
      play.innerHTML=`<button data-index="0" class="gift-knot" aria-label="Atar el lazo"><span class="string"></span><i style="left:${ask.center*100}%;width:${relax?39:25}%"></i><strong><svg viewBox="0 0 90 72" width="72" height="58" aria-hidden="true"><g stroke="#9e2735" stroke-width="3" stroke-linejoin="round"><path fill="#dc3948" d="M37 33L16 65l15-3 5 8 10-29 12 28 5-10 14 5-22-35z"/><path fill="#f95358" d="M45 31Q15-9 7 11Q-6 55 42 39Q91 54 84 14Q77-8 45 31Z"/><path fill="#af2439" d="M42 35Q8 19 12 33Q17 41 42 35M49 35Q79 19 79 32Q76 40 49 35"/><rect x="36" y="21" width="19" height="23" rx="8" fill="#ff7970"/></g><path fill="none" stroke="#ffb797" stroke-width="4" stroke-linecap="round" d="M14 15Q17 4 30 18M59 18Q71 4 77 13"/></svg></strong></button>`;
      foot.innerHTML='Toca el paquete o pulsa <kbd>Espacio</kbd> en la zona verde.';
    }else{
      const amount=quote(id);
      clue.textContent=`Son ${amount}. Te doy ${amount+ask.change}. ¿Me das la vuelta?`;
      play.innerHTML=[1,2,5].map((v,i)=>`<button data-index="${i}"><kbd>${i+1}</kbd><span class="cash-disc">${v}</span></button>`).join('');
      foot.innerHTML=`Cambio <b class="change-total">0</b> de ${ask.change} ${coin}`;
    }
  }
  function finish(ok,quick=false){
    if(phase==='end')return;
    if(!match(id).allowed){sfx('meh');return;}
    phase='end';
    const extra=(ok?(mistakes?1:2):quick&&exact&&n>=3?1:0);
    const perfect=ok&&!mistakes;
    if(ok){
      c.ch.say('happy',1.2);c.ch.act('joy');chime(perfect?4:2);
      const b=sh.getBoundingClientRect();sparkle(b.left+b.width*.5,b.top+80,'gold',19);
    }
    const bonus={id,extra,perfect,gift:type==='gift',quick,sub:id!==original};
    ui.closeModal();sell(bonus);
  }
  function choose(i){
    if(phase==='end' || !Number.isInteger(i) || i<0 || !play.children[i])return;
    const el=play.children[i];if(el.disabled)return;
    const rect=el.getBoundingClientRect();pulse(el,.9);
    if(phase==='suggest'){
      id=choice[i];sfx('page');detail();return;
    }
    if(phase==='change'){
      const value=[1,2,5][i];total+=value;
      if(total<=ask.change){
        $('.change-total').textContent=total;note(total);sfx('coin');
        sparkle(rect.left+rect.width/2,rect.top,'gold',7);
        if(total===ask.change)finish(true);
        return;
      }
      total=0; $('.change-total').textContent='0';
    }else if(phase==='gift'){
      if(Math.abs(position-ask.center)<(relax?.195:.125))return finish(true);
    }else if(phase==='sample'){
      if(options[i][0]===flavors[ask.flavor][0])return finish(true);
      el.disabled=true;
    }
    mistakes++;sfx('meh');c.ch.say('wow',.5);react('wow');c.ch.talking=false;lineTime=.72;
    tip.textContent=mistakes>=2?'¡Otra vez será!':phase==='change'?'Te pasaste. Prueba de nuevo por una moneda.':'Otra oportunidad por una moneda.';
    if(mistakes>=2)finish(false);
  }
  function tick(dt){
    if(lineTime>0){
      lineTime-=dt;
      if(lineTime<=0){react('idle');c.ch.talking=false;}
    }
    if(phase!=='gift')return;
    elapsed+=dt;
    position=.5-.46*Math.cos(elapsed*(relax?1.65:2.86));
    $('.gift-knot strong').style.left=position*100+'%';
    play.classList.toggle('wrapped',Math.abs(position-ask.center)<(relax?.195:.125));
  }
  play.onclick=e=>{const el=e.target.closest('[data-index]');if(el)choose(Number(el.dataset.index));};
  $('.x').onclick=()=>ui.closeModal();
  $('.quick').onclick=()=>finish(false,true);
  ui.onKey=key=>{
    if(key==='e'||key==='enter')return finish(false,true);
    if(phase==='gift' && key===' ')return choose(0);
    if(['1','2','3'].includes(key))choose(Number(key)-1);
  };
  ui.onClose=()=>{counter=null;c.ch.talking=false;Object.assign(cam,originalView);Object.assign(c.ch,pose);};
  if(exact)detail();else offer();
  sfx('page');
}
