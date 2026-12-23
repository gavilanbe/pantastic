// El pequeño teatro de Migas. La cámara y el foco son independientes del pueblo.
import * as T from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {bend,see,tableView,clamp} from './gfx.js';
import {makeChar,releaseCharacter,updateChar,PAN_LOOK,ISART_LOOK} from './chars.js';
import {makeBread,releaseSprinkles} from './breads.js';
import {paintStage,stageLayout} from './stageArt.js';
import {sfx} from './audio.js';
import {reduced,sparkle,chime} from './feel.js';

const bakers=[
  {id:'pan',name:'Pan',look:PAN_LOOK,
    lines:['El horno me habla. Y casi siempre tiene razón.','¡Lo atrapo antes de que cuentes tres!','La abuela me enseñó a amasar cantando.','El primer pan siempre es para compartir.'],
    actions:['wave','toss','spin','joy']},
  {id:'isart',name:'Isart',look:ISART_LOOK,
    lines:['Lo pruebo yo primero. Por control de calidad.','Solo una miga más. Es la última, lo prometo.','Mi masa madre se llama Enriqueta.','¿Qué hace un pan en la playa? ¡Se tuesta!'],
    actions:['wave','taste','hat','joy']}
];
function backdrop(scene){
  const canvas=document.createElement('canvas');
  const uniforms={
    art:{value:null},frame:{value:new T.Vector4()},focus:{value:-1},flash:{value:0}
  };
  // Haz de luz con bordes difuminados. La superficie de madera y el borde
  // de latón reaccionan por separado cuando el haz viaja de una peana a otra.
  const mat=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,uniforms,
    vertexShader:`varying vec2 coord;
    void main(){coord=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`uniform sampler2D art;
    uniform vec4 frame;
    uniform float focus,flash;
    varying vec2 coord;
    void main(){
      vec2 p=vec2((coord.x-.5)*frame.x,(1.-coord.y)*1000.);
      float y=p.y/frame.y;
      float radius=frame.w;
      float center=frame.z*focus;
      float dx=p.x-center*(1.16-.16*y);
      float v=abs(dx)/(radius*(.29+.77*y));
      float beam=(1.-smoothstep(.85,1.08,v))*.18+(1.-smoothstep(.15,1.65,v))*.19;
      float air=(1.-smoothstep(.95,1.06,y))*(.68+.25*y);
      float halo=length(vec2((p.x-center)/radius,(p.y-frame.y+155.)/281.));
      vec2 local=vec2((abs(p.x)-frame.z)/radius,(p.y-frame.y)/(radius*.25));
      float rim=length(local);
      float side=1.-smoothstep(.05,1.6,abs(p.x-center)/radius);
      float lamp=side*(1.-smoothstep(.08,.14,abs(rim-.98)));
      vec3 c=texture2D(art,coord).rgb;
      float energy=beam*air+.31*(1.-smoothstep(.05,1.55,halo));
      c+=vec3(1.,.75,.39)*(energy*(1.+.38*flash)+lamp*.68);
      c+=vec3(.50,.29,.12)*side*(1.-smoothstep(.1,1.55,rim));
      c*=1.-.24*smoothstep(.55,1.24,length((coord-.5)*vec2(1.7,1.64)));
      // Sombra corta de las zapatillas incluso dentro del haz.
      c*=1.-.39*(1.-smoothstep(.0,1.,length((local-vec2(0.,-.06))*vec2(1.95,2.4))));
      gl_FragColor=sRGBTransferEOTF(vec4(c,1.));
      #include <colorspace_fragment>
    }`
  });
  const panel=new T.Mesh(new T.PlaneGeometry(2,2),mat);
  panel.frustumCulled=false;panel.renderOrder=-9999;scene.add(panel);
  return {
    uniforms,
    resize(size){
      // El almacenamiento de textura de WebGL 2 tiene tamaño inmutable.
      // Al girar el móvil se necesita un búfer nuevo para el decorado.
      uniforms.art.value?.dispose();
      paintStage(canvas,size);
      const art=new T.CanvasTexture(canvas);
      art.generateMipmaps=false;art.minFilter=T.LinearFilter;
      uniforms.art.value=art;
      uniforms.frame.value.set(size.width,size.base,size.span,size.radius);
    },
    close(){uniforms.art.value?.dispose();mat.dispose();panel.geometry.dispose();}
  };
}
const backIcon='<svg viewBox="0 0 24 24"><path d="M10 5 3 12l7 7M4 12h17"/></svg>';
const tickIcon='<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>';
const sprig='<svg class="pk-wheat" viewBox="0 0 90 40"><path d="M86 31Q51 32 10 5" stroke-width="3"/><path fill="currentColor" stroke="none" d="M24 13Q9 15 2 2Q21 0 24 13M44 21Q26 26 19 17Q31 13 44 21M64 28Q49 38 36 27Q54 22 64 28M41 19Q28 17 26 1Q41 5 41 19M63 27Q44 21 45 7Q63 10 63 27M80 31Q68 28 65 15Q79 17 80 31"/></svg>';
function plate(k){
  return `<button class="pk-player pk-${k}" data-hero="${bakers[k].id}" aria-pressed="false" aria-label="${bakers[k].name}">
    <span class="pk-sparks" aria-hidden="true">${Array.from({length:10},(_,i)=>`<i style="--dx:${[5,83,10,89,13,91,16,76,15,93][i]}%;--dy:${[31,12,52,47,19,30,73,3,7,67][i]}%;--dt:-${i*.43}s"></i>`).join('')}</span>
    <span class="pk-name"><i>${tickIcon}</i>${bakers[k].name}</span></button>`;
}
export function spotlight(onDone,onBack){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,2,-2,.1,30);
  const oldBend=bend.k.value,oldSee=see.p.value.w;
  bend.k.value=see.p.value.w=0;
  const sky=backdrop(scene);
  const chs=bakers.map((b,k)=>{
    const ch=makeChar(b.look);
    ch.blinkT=2.8+k;ch.fidT=100;ch.yawTo=ch.yaw=k?-.22:.09;
    scene.add(ch.root);
    return ch;
  });
  const loaf=makeBread('barra'),bun=makeBread('hogaza');
  loaf.visible=bun.visible=false;scene.add(loaf,bun);
  const spot=new T.SpotLight('#ffe3b4',2.45,0,.243,.65,0);
  const rim=new T.DirectionalLight('#ffd78a',2.8),fill=new T.DirectionalLight('#ffefd9',1.28);
  rim.position.set(1.3,1.6,-2.3);fill.position.set(-2,3,4);
  scene.add(spot,spot.target,rim,fill,new T.HemisphereLight('#fff0ed','#e39a8b',1.65));
  // Se reutiliza el antialias del juego y se omiten los efectos del pueblo.
  const copy=new T.MeshBasicMaterial({depthWrite:false,depthTest:false}),quad=new FullScreenQuad(copy);
  tableView({scene,camera,copy,quad});
  const box=document.createElement('div');
  box.id='pick';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
  box.setAttribute('aria-labelledby','pk-heading');
  box.innerHTML=`<button class="pk-back" aria-label="Volver a las libretas">${backIcon}<span>Libretas</span></button>
    <h1 id="pk-heading">${sprig}<span>¿Quién enciende el horno?</span>${sprig}</h1>
    <div class="pk-actors">${plate(0)}${plate(1)}</div>
    <div class="pk-quote" role="status"><span></span></div>
    <button class="pk-go"><span></span>${backIcon}</button>
    <div class="pk-keys" aria-hidden="true"><kbd>←</kbd><kbd>→</kbd> Cambiar <kbd>E</kbd> Elegir <kbd>Esc</kbd> Volver</div>
    <div class="pk-finish" aria-hidden="true"></div>`;
  document.querySelector('#ui').append(box);
  const back=box.querySelector('.pk-back'),go=box.querySelector('.pk-go'),players=[...box.querySelectorAll('.pk-player')];
  const quote=box.querySelector('.pk-quote');
  let layout,q=0,sel=0,t=0,wait=0,focus=-1,flash=0,done=false,next=4,at=0,caught=false,closed=false;
  const angle=.185,unit=()=>layout.height/1.65;
  function fit(){
    layout=stageLayout(innerWidth,innerHeight);
    const {w,h,u,width,span,base,height,radius}=layout;
    const px=unit(),cy=(base-500)/px/Math.cos(angle);
    const x=width/(2*px),y=500/px;
    camera.position.set(0,cy+10*Math.sin(angle),10*Math.cos(angle));camera.lookAt(0,cy,0);
    Object.assign(camera,{top:y,bottom:-y,left:-x,right:x});camera.updateProjectionMatrix();
    chs.forEach((ch,k)=>{ch.x=(k?1:-1)*span/px;});
    for(const [key,val] of Object.entries({gap:span,base,actor:height,radius})){
      box.style.setProperty('--pk-'+key,val*u+'px');
    }
    sky.resize(layout);
  }
  function burst(kind,count,up=.7){
    const x=layout.w*.5+(sel?1:-1)*layout.span*layout.u;
    sparkle(x,(layout.base-layout.height*up)*layout.u,kind,count);
  }
  function act(action){
    const ch=chs[sel];ch.action=null;ch.exprT=0;ch.talking=false;at=0;caught=false;
    loaf.visible=bun.visible=false;
    if(reduced()){ch.say('happy',.53);return;}
    ch.act(action);
    if(action==='toss'){ch.say('wow',.82);sfx('whoosh');}
    if(action==='spin'||action==='joy')ch.say('happy',.75);
    if(action==='hat')ch.say('wink',.7);
  }
  function text(){
    const b=bakers[sel];
    quote.firstElementChild.textContent=done?'¡Al obrador con '+b.name+'!':b.lines[q];
    go.firstElementChild.textContent='Jugar con '+b.name;
    if(!reduced())quote.animate([{opacity:.35,translate:'0 6px',scale:.94},{opacity:1,translate:'0 0',scale:1}],{duration:225,easing:'ease-out'});
  }
  function select(index,again=false){
    if(done||closed)return;
    const change=index!==sel;
    if(!change&&!again)return;
    sel=index;wait=0;next=5;q=change?0:(q+1)%bakers[sel].lines.length;
    box.dataset.sel=sel;
    players.forEach((el,k)=>el.setAttribute('aria-pressed',String(k===sel)));
    text();act(bakers[sel].actions[q]);
    if(change){
      chs[1-sel].act('cross');chs[1-sel].exprT=0;
      if(!reduced()){chs[sel].pop(2.5);flash=1;}
      sfx('whoosh');chime(sel?4:2);burst('gold',11,.43);
    }else if(t>0){sfx('pop');burst('flour',7,.41);}
  }
  function close(){
    if(closed)return;
    closed=true;window.removeEventListener('keydown',key,true);
    tableView(null);bend.k.value=oldBend;see.p.value.w=oldSee;
    for(const ch of chs)releaseCharacter(ch);
    releaseSprinkles(loaf);releaseSprinkles(bun);
    // FullScreenQuad comparte el triángulo con el compositor del pueblo.
    // La copia solo es propietaria de su material.
    sky.close();copy.dispose();scene.clear();box.remove();
  }
  function cancel(){
    if(done||closed)return;
    sfx('page');close();onBack();
  }
  function confirm(){
    if(done||closed)return;
    done=true;wait=0;
    box.classList.add('done');text();
    act('joy');chs[1-sel].act(reduced()?'cross':'clap');
    if(!reduced()){chs[sel].pop(3);flash=1.6;burst('fiesta',35);}
    sfx('stamp');sfx('fanfare');
  }
  function key(e){
    const k=e.key.toLowerCase();
    if(k==='m'||e.metaKey||e.ctrlKey||e.altKey)return;
    e.stopPropagation();
    if(k==='tab'){
      e.preventDefault();
      const seq=[back,...players,go],i=seq.indexOf(document.activeElement);
      seq[(i+(e.shiftKey?3:1))%4].focus();return;
    }
    if(e.repeat||done){e.preventDefault();return;}
    if(k==='arrowleft'||k==='a'||k==='arrowright'||k==='d'){
      e.preventDefault();select(k==='a'||k==='arrowleft'?0:1);go.focus({preventScroll:true});
    }else if(k==='escape')cancel();
    else if(k==='e'){e.preventDefault();confirm();}
    else if(k==='enter'||k===' '){
      e.preventDefault();
      if(document.activeElement===back)cancel();
      else if(players.includes(document.activeElement)&&document.activeElement!==players[sel])select(players.indexOf(document.activeElement));
      else confirm();
    }
  }
  back.onclick=cancel;go.onclick=confirm;
  players.forEach((el,k)=>el.onclick=()=>select(k,true));
  let drag=null,ignore=false;
  box.onpointerdown=e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY};ignore=false;};
  box.onpointercancel=()=>{drag=null;};
  box.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;
    if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.3){
      ignore=true;select(dx<0?1:0);
    }
  };
  box.addEventListener('click',e=>{if(ignore&&e.detail){ignore=false;e.preventDefault();e.stopPropagation();}},true);
  addEventListener('keydown',key,true);fit();
  q=-1;select(0,true);chs[1].act('cross');
  box.tabIndex=-1;box.focus({preventScroll:true});
  function tick(dt){
    if(closed)return;
    if(innerWidth!==layout.w||innerHeight!==layout.h)fit();
    const still=reduced();
    t+=dt;wait+=dt;at+=dt;
    if(done&&wait>(still?.18:1.04)){
      const answer=bakers[sel].id;close();onDone(answer);return;
    }
    if(!done&&!still&&wait>=next){
      wait=0;next=6;
      act(bakers[sel].actions[1+Math.floor(t/6)%3]);
    }
    const sign=sel?1:-1;
    focus+=(sign-focus)*(still?1:1-Math.exp(-dt*11));
    flash=Math.max(0,flash-dt*2.7);
    sky.uniforms.focus.value=focus;sky.uniforms.flash.value=flash;
    const fx=focus*layout.span/unit();
    spot.position.set(fx-.34,3.8,3.5);spot.target.position.set(fx,.91,0);spot.intensity=1.78+flash*.53;
    chs.forEach((ch,k)=>{
      const strength=(1+(k?focus:-focus))*.5;
      ch.yawTo=(k?-1:1)*(.285-.19*strength);
      if(still)ch.yaw=ch.yawTo;
      updateChar(ch,dt);
      ch.root.scale.setScalar((k?.958:1)*(.82+.18*strength));
    });
    const hero=chs[sel];
    bun.visible=hero.action==='toss'&&at<1.12&&!still;
    loaf.visible=hero.action==='taste'&&at<1.26&&!still;
    if(bun.visible){
      const f=clamp((at-.19)/.75,0,1),arc=4*f*(1-f);
      const s=.59*Math.min(1,at*7,(1.12-at)*7);
      bun.position.set(hero.x+.1*(f-.5)-.14*arc,1.01+.915*arc,.51);
      bun.scale.set(s*(1.07-arc*.07),s*(.87+.13*arc),s);bun.rotation.y=f*5.7;
      if(f>=1&&!caught){caught=true;burst('flour',9,.61);sfx('place');}
    }
    if(loaf.visible){
      const f=Math.min(1,Math.sin(at*Math.PI/1.26)*1.6);
      loaf.position.set(hero.x+.24-.17*f,.58+.43*f,.56);
      loaf.rotation.z=.44-.24*f;loaf.rotation.y=.35;
      loaf.scale.setScalar(.54*Math.min(1,at*8,(1.26-at)*8));
      if(at>.55&&!caught){caught=true;hero.say('happy',.46);sfx('pop');burst('gold',6,.54);}
    }
  }
  tick(0);
  return {tick};
}
