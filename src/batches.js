// Una sola lectura por bandeja. Los segundos se calculan con el calor actual.
import { $, ICON, ui } from './ui.js';
import { BREADS } from './data.js';
export const BAKE = { raw: 8, gold0: 14, gold1: 22, burnt: 28 };
export const heatOf = fire => fire < .12 ? .25 : .6 + fire*.6;
export const speedOf = S => (1+(S.tr.horno||0)*.08)*(1+(S.pm||0)*.04);
export const steamable = b => b && !b.steam && b.t>=4 && b.t<10;
export const steamStart=R=>R.air.rule==='steam'?5:R.guino?5.5:6;
/** Con el horno a gusto (genio.js), lo que ya está dorado tarda más en tostarse. */
export const calma=R=>R.gusto?.75:1;
export const perfect = (b,R) => Math.abs(b.t-7)<=7-steamStart(R);
const shortName=Object.fromEntries(Object.entries(BREADS).map(([id,b])=>[id,b.n.replace(/^Pan de /,'').split(' ')[0].replace(/^./,c=>c.toUpperCase())]));
export const seconds=t=>Math.max(1,Math.ceil(t))+' s';
const touch=matchMedia('(pointer:coarse)');
const icons={
  peek:'<path d="M3 19V12a9 9 0 0 1 18 0v7ZM7 19v-7a5 5 0 0 1 10 0v7M2 19h20"/>',
  steam:'<path d="M5 19c4-5-4-7 0-13m7 11c4-5-4-8 0-14m7 16c4-5-4-7 0-13"/>',
  check:'<path d="m3 13 6 6L21 5"/>',
  go:'<path d="M3 12h17M13 5l7 7-7 7"/>',
  peel:'<path d="m15 15 6 6M4 13Q0 9 6 4Q10 1 13 4l4 4c3 3-6 12-9 9Z"/>',
  warn:'<path d="M12 3 2 21H22Z M12 10v4m0 3v.2"/>',
  wait:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>'
};
// La posición pertenece a cada bandeja. Sin posición (incluidas las partidas
// anteriores) el centro mantiene la cocción habitual.
export const positions=[
  {name:'Boca',heat:.5,label:'Suave'},
  {name:'Centro',heat:1,label:'Normal'},
  {name:'Fondo',heat:1.65,label:'Vivo'}
];
export const shelfOf=b=>Math.max(0,Math.min(2,Math.round(b.depth||0)+1));
/** Calor según lo adentro que esté la bandeja: -1 en la boca, 1 al fondo. */
const factor=b=>{const d=Math.max(-1,Math.min(1,b.depth||0));return d<0?1+d*.5:1+d*.65;};
const timeToScorch=b=>(BAKE.gold1-b.t)/factor(b);
export function bakeEta(S,R,b,end){
  const heat=heatOf(R.fire)*factor(b),rate=heat*speedOf(S);
  const from=b.t,to=Math.min(BAKE.gold0,end);
  const slow=!b.steam&&rate>1?Math.max(0,Math.min(to,9)-Math.max(from,5)):0;
  return Math.max(0,to-from-slow)/rate+slow+Math.max(0,end-Math.max(from,BAKE.gold0))/(heat*calma(R));
}
// Integra las mismas fases que el reloj, también si un paso cruza un límite.
// El vapor dispone de al menos cuatro segundos entre 5 y 9, incluso al fondo.
export function bakeStep(b,dt,heat,boost,safe,calm=1){
  const initial=b.t;
  heat*=factor(b);
  while(dt>0){
    let rate=b.t<BAKE.gold0?heat:heat*calm,limit=Infinity;
    if(b.t<BAKE.gold0){
      rate*=boost;limit=BAKE.gold0;
      if(!b.steam&&rate>1&&b.t<9){
        if(b.t<5)limit=5;
        else {limit=9;rate=1;}
      }
    }
    const span=(limit-b.t)/rate;
    if(dt<span){b.t+=dt*rate;break;}
    b.t=limit;dt-=span;
  }
  if(safe&&initial<=BAKE.gold1)b.t=Math.min(b.t,Math.max(initial,BAKE.gold0+1));
}
export function nextTray(oven){
  // Ante dos hornadas, salvar la más avanzada que aún se pueda rescatar.
  let index=-1,priority=-Infinity;
  oven.forEach((b,i)=>{
    if(!b)return;
    const value=b.t>=BAKE.burnt?BAKE.gold0-.001:
      b.t>BAKE.gold1?100-(BAKE.burnt-b.t)/factor(b):
      b.t>=BAKE.gold0?60-timeToScorch(b):b.t;
    if(value>priority){priority=value;index=i;}
  });
  return index;
}
export function ovenIntent(R,b,near){
  if(b.t>=BAKE.gold0){
    if(!R.carry)return near?'take':'fetch';
    return ['baked','proofed','dough'].includes(R.carry.stage)&&R.cart.some(x=>!x)?'cart':'busy';
  }
  if(!near)return 'walk';
  if(steamable(b)&&perfect(b,R))return 'steam';
  return 'wait';
}
export function trayState(S,R,b,near,safe){
  const t=b.t;
  if(t>=BAKE.gold0){
    const burnt=t>=BAKE.burnt,late=t>BAKE.gold1;
    const intent=ovenIntent(R,b,near);
    const label=burnt?'Muy tostado':late?'Se quema en':safe?'Dorado estable':'Se tuesta en';
    const time=burnt||safe&&!late?'':seconds(bakeEta(S,R,b,late?BAKE.burnt:BAKE.gold1));
    const cls=burnt?'burnt':late?'late':'ready';
    const action={take:burnt?'Retirar':late?'¡Sacar ya!':'Sacar ahora',fetch:burnt?'Ir a retirar':'Ir a sacar',cart:'A la rejilla',busy:'Manos llenas'}[intent];
    return [label,time,action,cls,intent==='cart'||intent==='fetch'?'go':late||intent==='busy'?'warn':'peel'];
  }
  const time=seconds(bakeEta(S,R,b,BAKE.gold0));
  const target=steamStart(R);
  if(near&&!R.carry&&!b.steam&&t<target)return ['Dorado en',time,'Ver horno','steam','peek'];
  if(!b.steam&&t<target)return ['Dorado en',time,'Vapor en '+seconds(bakeEta(S,R,b,target)),'steam',near?'steam':'go'];
  if(!b.steam&&perfect(b,R))return ['Dorado en',time,near?'¡Vapor ya!':'Ir al vapor','perfect',near?'steam':'go'];
  if(!near)return ['Dorado en',time,'Ir al horno','heat','go'];
  if(!R.carry)return ['Dorado en',time,'Ver horno',b.steam===2?'crisp':'heat','peek'];
  if(R.fire<.2)return ['Dorado en',time,'Falta leña','heat','warn'];
  if(b.steam)return ['Dorado en',time,b.steam===2?'Crujiente +1':'Vapor dado','crisp','check'];
  return ['Dorado en',time,t>=BAKE.raw?'Se está dorando':'En el horno','heat','wait'];
}
function makeButton(station,index){
  const btn=document.createElement('button');btn.type='button';
  btn.dataset.st=station;btn.dataset.slot=index;
  if(station==='horno')btn.setAttribute('aria-keyshortcuts',String(index+1));
  btn.innerHTML=`<span class="bake-scene"><img alt=""><em></em><small></small></span>
    <span class="bake-info"><span class="bake-name"></span>
    <span class="bake-time"><span></span> <strong></strong></span>
    <span class="bake-line"><i></i></span></span>
    <span class="bake-action"><svg aria-hidden="true" viewBox="0 0 24 24"></svg><b></b><kbd></kbd></span>`;
  const find=s=>btn.querySelector(s);
  btn.ui={img:find('img'),num:find('em'),cue:find('small'),name:find('.bake-name'),label:find('.bake-time span'),time:find('strong'),
    action:find('b'),symbol:find('.bake-action svg'),key:find('kbd'),line:find('.bake-line i')};
  return btn;
}
function draw(btn,b,num,name,label,time,action,cls,symbol,key,level){
  const u=btn.ui;
  btn.tray=b;
  if(btn.bread!==b.id){btn.bread=b.id;u.img.src=ICON[b.id];}
  if(btn.className!==cls)btn.className=cls;
  if(btn.symbol!==symbol){btn.symbol=symbol;u.symbol.innerHTML=icons[symbol];btn.dataset.icon=symbol;}
  const text=name+' · '+label+' '+time+' · '+action;
  if(btn.text!==text||btn.shortcut!==key||btn.num!==num){
    btn.text=text;btn.shortcut=key;btn.num=num;
    u.name.textContent=name;u.num.textContent=num;u.label.textContent=label;u.time.textContent=time;
    u.action.textContent=action;u.key.textContent=key;
    const where=btn.dataset.st==='horno'?'Horno '+num:'Fermentadora';
    const desc=where+' · '+(cls==='steam'&&symbol==='go'?'Ir al horno · ':'')+text+(num||key?' · Tecla '+(num||key):'');
    btn.setAttribute('aria-label',desc);
  }
  const pc=Math.min(100,Math.max(0,Math.round(level*100)));
  if(btn.level!==pc){btn.level=pc;u.line.style.transform='scaleX('+pc/100+')';}
}
let controls;
export function timers(S,R,near,relax){
  if(!R.oven.some(Boolean)&&!R.ferm.some(Boolean)&&!controls?.some(b=>b.parentNode))return;
  const box=$('#batches');
  if(!controls){
    controls=[makeButton('horno',0),makeButton('horno',1),makeButton('ferm','')];
    const resize=new ResizeObserver(()=>{
      const r=box.getBoundingClientRect();
      // Sin lecturas de geometría en el bucle de cada fotograma.
      ui.timersEdge=r.height&&r.top<28?r.bottom+(box.childElementCount>2&&innerWidth<=1080?56:0):0;
    });
    resize.observe(box);
    resize.observe(controls[2]);
  }
  let total=0;
  const pickup=near&&!R.carry?nextTray(R.oven):-1;
  let steam=-1;
  if(near)for(let i=0;i<R.oven.length;i++){
    const b=R.oven[i];
    if(steamable(b)&&perfect(b,R)&&(steam<0||Math.abs(b.t-7)<Math.abs(R.oven[steam].t-7)))steam=i;
  }
  R.oven.forEach((b,i)=>{
    const btn=controls[i];
    if(!b){if(btn.parentNode){btn.remove();btn.tray=null;}return;}
    const [label,time,action,cls,symbol]=trayState(S,R,b,near,relax);
    const tip=symbol==='peek'&&cls==='steam'?(touch.matches?'Vapor ':'V · ')+seconds(bakeEta(S,R,b,steamStart(R))):symbol==='peek'&&cls==='crisp'?'+1':'';
    if(btn.cue!==tip){btn.cue=tip;btn.ui.cue.textContent=tip;}
    const num=S.up.horno2?String(i+1):'';
    const key=symbol==='peek'&&pickup===i?'O':steam===i?'V':b.t>=BAKE.gold0&&pickup===i?'E':'';
    draw(btn,b,num,shortName[b.id]+' ×'+b.n+(shelfOf(b)!==1?' · '+positions[shelfOf(b)].name:''),label,time,action,cls,symbol,key,b.t/BAKE.gold0);
    if(btn.cueName!==tip||btn.descText!==btn.text){
      btn.cueName=tip;btn.descText=btn.text;
      btn.setAttribute('aria-description',tip.startsWith('V')?'Vapor en '+tip.split(' ').slice(-2).join(' '):tip?'Corteza crujiente':'');
    }
    if(box.children[total]!==btn)box.insertBefore(btn,box.children[total]||null);
    total++;
  });
  const ferm=controls[2];
  let first=null,count=0;
  for(const b of R.ferm)if(b){count++;if(!first||b.need-b.t<first.need-first.t)first=b;}
  if(first){
    const done=first.t>=first.need;
    draw(ferm,first,'',count>1?'Masas ×'+count:shortName[first.id],done?'Masa lista':'Sube en',
      done?'':seconds(first.need-first.t),'Fermentadora',done?'ready':'rise','go','',first.t/first.need);
    if(!ferm.parentNode)box.append(ferm);
  }else if(ferm.parentNode){ferm.remove();ferm.tray=null;}
}
