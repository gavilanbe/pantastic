// Vista en directo. La simulación, los clientes y Brasa siguen trabajando.
import {BAKE,positions,trayState,seconds,steamStart,bakeEta,perfect} from './batches.js';
import {hearthArt} from './hearthArt.js';
import {BREADS} from './data.js';
import {ICON} from './ui.js';
import {sfx,note} from './audio.js';
import {reduced} from './feel.js';

const label=(el,str)=>{if(el.textContent!==str)el.textContent=str;};
const limit=x=>Math.min(1,Math.max(-1,x));

export function lookInside({S,R,slot,leave,vapor,take,safe}){
  const root=document.createElement('section');
  root.id='hearth';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
  root.setAttribute('aria-label','Horno de leña');
  root.innerHTML=`<div class="hr-view">
    <div class="hr-tabs${R.oven.filter(Boolean).length===1?' single':''}">${R.oven.map((b,i)=>!b?'':`<button data-tray="${i}">
      <img alt="" src="${ICON[b.id]}"><span><strong>${BREADS[b.id].n} ×${b.n}</strong><b></b><i></i></span>
    </button>`).join('')}<button class="hr-close" aria-label="Volver al obrador" title="Volver al obrador (Esc)">×</button></div>
    <div class="hr-grip" role="img" aria-label="Desliza la pala hacia arriba o hacia abajo para mover la bandeja"></div>
    <div class="hr-bar">
      <div class="hr-levels" role="group" aria-label="Posición de la bandeja">
       ${positions.map((p,i)=>`<button data-depth="${i-1}" aria-label="${p.name}, fuego ${p.label.toLowerCase()}"><span>${p.name}<small>${p.label}</small></span></button>`).join('')}
      </div>
      <button class="hr-action"><span><b></b><small></small></span></button>
    </div>
    <div class="hr-hint" role="status"></div>
  </div>`;
  const get=s=>root.querySelector(s),canvas=get('.hr-grip'),draw=hearthArt();
  const action=get('.hr-action'),head=get('.hr-action b'),detail=get('.hr-action small'),hint=get('.hr-hint');
  const levels=[...root.querySelectorAll('[data-depth]')];
  const tabs=[...root.querySelectorAll('[data-tray]')].map(btn=>({
    btn,i:+btn.dataset.tray,b:R.oven[+btn.dataset.tray],time:btn.querySelector('b'),bar:btn.querySelector('i')
  }));
  const ui=document.querySelector('#ui');
  const from=document.activeElement;
  document.body.append(root);ui.inert=true;
  const gentle=reduced(),touch=matchMedia('(pointer:coarse)').matches;
  let out=0,pressedAs='',sway=0,active=R.oven[slot],depth=active.depth||0,drag,held,prev=-10,t=0,live=true;
  const valid=()=>live&&active&&R.oven[slot]===active;
  const cancel=()=>{held=drag=null;action.classList.remove('primed');};
  function destroy(){
    if(!live)return;
    cancel();draw.close();live=false;root.remove();ui.inert=false;
    if(from?.isConnected)from.focus({preventScroll:true});
  }
  function change(i){
    const b=R.oven[i];
    if(!b||b===active||out)return;
    cancel();sfx('tick');slot=i;active=b;depth=b.depth||0;refresh();
  }
  function move(d){
    if(!valid()||(active.depth||0)===d)return;
    active.depth=d;
    sfx('place');note(d+3,.08);
    refresh();
  }
  function extract(){
    if(!valid()||active.t<BAKE.gold0)return;
    const i=slot,b=active;
    take(i,b);
    if(R.oven[i]===b)return;
    cancel();
    if(gentle)return leave();
    out=.001;root.classList.add('hr-out');
  }
  function spray(){
    if(!valid()||active.steam||!perfect(active,R))return;
    cancel();vapor(slot);refresh();
  }
  function act(){
    if(!valid())return;
    if(active.t>=BAKE.gold0)return extract();
    spray();
  }
  function refresh(){
    if(!valid())return;
    const b=active,d=b.depth||0,hold=safe();
    for(const tab of tabs){
      const on=tab.b===active;
      if(tab.b!==R.oven[tab.i]){tab.btn.hidden=true;continue;}
      const [what,eta,,cls]=trayState(S,R,tab.b,true,hold);
      const mark=cls==='perfect'&&!on?'¡Vapor ya!':what+(eta?' '+eta:'');
      label(tab.time,mark);
      if(tab.btn.className!==cls)tab.btn.className=cls;
      const progress=Math.min(100,Math.round(tab.b.t/BAKE.gold0*100));
      if(tab.bar.pc!==progress){tab.bar.pc=progress;tab.bar.style.setProperty('--pc',progress+'%');}
      if(tab.on!==on){tab.on=on;tab.btn.setAttribute('aria-pressed',String(on));}
    }
    for(const btn of levels){
      const on=+btn.dataset.depth===d;
      if(btn.on!==on){btn.on=on;btn.setAttribute('aria-pressed',String(on));}
    }
    const waiting=b.t<steamStart(R);
    let status='Desliza la pala o elige dónde hornear',mode,title,subtitle;
    if(d===1)status='Al fondo se dora antes y se tuesta más rápido';
    if(d===-1)status='En la boca tienes el doble de tiempo para sacarlo';
    if(R.fire<.2)status='El fuego está bajo. Trae leña de fuera';
    if(b.t>=BAKE.gold0){
      const late=b.t>BAKE.gold1,burnt=b.t>=BAKE.burnt;
      mode=late?'late':'take';title=burnt?'Retirar':late?'¡Sacar ya!':'Sacar el pan';
      subtitle=burnt?'Muy tostado':late?'Aún se puede vender':b.steam===2?'Crujiente · +1 por pieza':'En su punto';
      status=touch?'Tira de la pala hacia ti para sacar el pan':'Tira de la pala hacia ti o pulsa E para sacar el pan';
      if(hold&&!late)status='El horno mantiene el dorado';
    }else if(!b.steam&&(waiting||perfect(b,R))){
      mode=waiting?'wait':'spray';
      title=waiting?'Vapor en '+seconds(bakeEta(S,R,b,steamStart(R))):'¡Vapor ya!';
      subtitle=waiting?held?'Sigue pulsando…':touch?'Mantén para preparar':'Mantén pulsado o usa V':touch?'Toca para dar vapor':'Toca o pulsa V';
      if(held||!waiting)status='Si sale dorado, ganas 1 moneda extra por pieza';
    }else{
      mode='done';title=b.steam===2?'¡Crujiente!':b.steam?'Vapor dado':'Horneando';
      subtitle=b.steam===2?'+1 por pieza dorada':'Espera al timbre';
    }
    if(action.dataset.phase!==mode){
      action.dataset.phase=mode;
      action.setAttribute('aria-disabled',String(mode==='done'));
    }
    const queue=R.slots.filter(c=>c?.st==='wait').length;
    if(queue&&mode==='done')status=(queue===1?'Un cliente espera':queue+' clientes esperan')+' en el mostrador';
    label(head,title);label(detail,subtitle);label(hint,status);
    if(prev<0){draw(b,depth,R.fire,t,gentle,sway);prev=t;}
  }
  function tick(dt){
    if(!live)return;
    if(out){
      out+=dt/.26;
      if(out>=1)return leave();
      draw(active,depth,R.fire,t+out*.26,gentle,sway,out);
      return;
    }
    if(!valid()){
      const other=tabs.find(tab=>R.oven[tab.i]===tab.b);
      if(!other)return leave();
      change(other.i);
    }
    t+=dt;
    if(held&&!active.steam&&perfect(active,R))spray();
    if(t-prev<1/36&&!drag)return;
    if(!drag)sway*=Math.exp(-dt*12);
    const target=drag?drag.value:(active.depth||0);
    depth=gentle?target:depth+(target-depth)*(1-Math.exp(-(t-prev)*(drag?42:19)));
    refresh();draw(active,depth,R.fire,t,gentle,sway);prev=t;
  }
  function key(k,shift){
    if(!live||out)return;
    const d=active.depth||0;
    if(k==='tab'){
      const els=[...root.querySelectorAll('button:not([hidden])')],i=els.indexOf(document.activeElement);
      els[(i+els.length+(shift?-1:1))%els.length].focus({preventScroll:true});return;
    }
    if(k==='escape'||k==='o'||k==='q')return leave();
    if(k==='1'||k==='2')return change(+k-1);
    if(k==='v'){
      if(action.dataset.phase==='wait')return prime('key');
      return spray();
    }
    if(['arrowup','arrowright','w','d'].includes(k))return move(limit(d+1));
    if(['arrowdown','arrowleft','s','a'].includes(k))return move(limit(d-1));
    if(k==='e')return act();
    if(k===' '||k==='enter')return root.contains(document.activeElement)?document.activeElement.click():act();
  }
  get('.hr-close').onclick=leave;
  root.onclick=e=>{if(e.target===root)leave();};
  levels.forEach(btn=>btn.onclick=()=>move(+btn.dataset.depth));
  tabs.forEach(tab=>tab.btn.onclick=()=>change(tab.i));
  function prime(type){held=type;action.classList.add('primed');refresh();}
  function release(type){
    if(held!==type)return;
    held=null;action.classList.remove('primed');refresh();
  }
  action.onpointerdown=e=>{
    if(e.button||!valid())return;
    pressedAs=action.dataset.phase;
    if(pressedAs!=='wait')return;
    action.setPointerCapture(e.pointerId);prime('pointer');
  };
  action.onlostpointercapture=()=>release('pointer');
  action.onclick=e=>{
    if(e.detail&&['wait','spray','done'].includes(pressedAs)&&active.t>=BAKE.gold0)return;
    act();
  };
  canvas.onpointerdown=e=>{
    if(e.button||!valid()||drag)return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,y:e.clientY,dy:0,h:canvas.clientHeight,base:active.depth||0,value:active.depth||0,x:e.clientX};
  };
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    sway=limit((e.clientX-drag.x)/(drag.h*.6));
    drag.dy=e.clientY-drag.y;drag.value=limit(drag.base-drag.dy/(drag.h*.15));
  };
  canvas.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const {value,dy,h}=drag;drag=null;
    if(Math.abs(dy)<7)return spray();
    if(dy>h*.26&&active.t>=BAKE.gold0)return extract();
    move(Math.round(value));
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  refresh();action.focus({preventScroll:true});
  return {destroy,tick,key,lift:k=>{if(k==='v')release('key');}};
}
