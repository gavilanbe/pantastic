// Animación local. Cada paseo conserva los tiempos de la ruta y de la cola.
// Los pasos, la inclinación y las acciones sólo transforman los pivotes.
import { Spring, clamp, lerp } from './gfx.js';

// Cadencia, elevación del paso, balanceo, amplitud de brazos y soltura de orejas.
const strides={
  liebre:[1.14,.11,.041,1.04,.27], rana:[.89,.145,.045,.94,0],
  erizo:[1.22,.046,.086,.61,.12], oveja:[.86,.039,.096,.64,.26],
  zorro:[1.02,.049,.048,.8,.2], tejon:[.84,.034,.084,.67,.092],
  buho:[.91,.042,.105,.39,.163], raton:[1.29,.061,.071,.86,.216]
};
const sides=[-1,1];
const sin=Math.sin,pi=Math.PI;
const ease=t=>t*t*(3-2*t);
const pulse=(t,span)=>t>=0&&t<span?sin(pi*t/span)**2:0;

export function makeManner(ch){
  const u=ch.head.userData;
  for(const s of sides){
    const ear=u['ear'+s];
    if(ear)ear.userData.rest=ear.rotation.clone();
  }
  return {
    style:strides[ch.L.sp], walk:0,turn:new Spring(0,132,17),swing:new Spring(0,184,15),
    perk:new Spring(0,238,17),droop:0,smile:0,rest:0,wait:2.6+ch.phase*.62,
    round:0,crossing:0,hello:0,ready:true,away:0,expression:null,
    xL:0,xR:0,zL:-.28,zR:.28, pitch:0,tilt:0,initialized:false
  };
}
export function stepAnimal(ch,dt,target,quiet){
  const m=ch.manner;
  m.walk=lerp(m.walk,ch.sit?0:target,1-Math.exp(-dt*22));
  if(m.walk<.003)m.walk=0;
  if(m.walk)ch.phase+=dt*(4.4+Math.max(0,ch.speed)*3.56)*m.style[0];
  const turn=ch.yawTo-ch.yaw;
  m.turn.t=quiet?0:clamp(Math.atan2(sin(turn),Math.cos(turn)),-1,1);
  m.turn.step(Math.min(dt,.033));
  return m.walk;
}

// Gestos breves que sólo arrancan con las manos libres. Se alternan con
// pausas, sin consumir la secuencia aleatoria de los pedidos.
function restPose(ch,m,dt,quiet){
  const {persona:id,sp}=ch.L;
  const {body,head,arms}=ch;
  const L=arms[0].rotation,R=arms[1].rotation;
  const free=!ch.action&&!ch.carry&&!ch.talking&&m.walk<.08&&!ch.bag;
  const host=id==='trasto'||id==='pipa'||id==='espino'||id==='leva'||id==='miga'||id==='brasa';
  if(!ch.lookAt){
    m.away+=dt;
    if(m.away>2)m.ready=true;
  }else if(host&&m.ready&&free&&ch.lookAt.L?.sp==='pan'){
    m.away=0;m.ready=false;m.hello=1.18;
  }else m.away=0;
  if(!free||quiet){
    m.hello=m.rest=0;
    m.wait=Math.max(m.wait,2.1);
    return;
  }
  if(m.hello>0){
    m.hello-=dt;
    const t=1.18-m.hello,g=pulse(t,1.18);
    if(id==='espino'||id==='brasa'){
      head.rotation.x+=g*.23;body.rotation.x+=g*.085;
      R.x-=g*1.1;R.z-=g*.56;
    }else{
      R.z+=g*(1.71+.28*sin(15*t));R.x+=.45*g;
      head.rotation.z+=.13*g;L.x-=.4*g;
    }
    if(g>.78)m.expression='happy';
    return;
  }
  m.wait-=dt;
  if(m.wait<=0){
    m.rest=1.88;m.round++;
    m.wait=5.1+3.1*(.5+.5*sin(ch.phase+m.round*7.31));
  }
  if(!m.rest)return;
  m.rest=Math.max(0,m.rest-dt);
  const t=1.88-m.rest,k=pulse(t,1.88),beat=sin(t*12);
  if(m.round%3===0){
    head.rotation.z+=.18*k;
    head.rotation.y-=.27*k;
    head.rotation.x-=.105*k;
    return;
  }
  switch(id||sp){
    case 'lana': case 'oveja': // se arregla la bufanda
      L.x-=1.62*k;L.z+=.76*k;R.x-=.87*k;R.z-=.62*k;
      head.rotation.x+=.13*k;head.rotation.z-=.117*k;
      break;
    case 'tejo': case 'lenador': case 'tejon':
      L.x-=1.1*k;R.x-=1.1*k;L.z+=.89*k;R.z-=.89*k;
      head.rotation.z+=.066*k;head.rotation.x+=(.13+.055*beat)*k;
      break;
    case 'brinco': case 'liebre': // calienta antes de correr
      if(!ch.sit){
        body.position.y+=k*.041*(1+beat);
        ch.legs[0].rotation.x-=.41*k;ch.legs[1].rotation.x+=.22*k;
      }
      L.z-=1.52*k;R.z+=1.67*k;head.rotation.x-=.12*k;
      break;
    case 'pua': case 'erizo':
      L.x-=1.87*k;R.x-=1.9*k;L.z+=.65*k;R.z-=.65*k;
      head.rotation.z-=.17*k;body.rotation.z+=.055*k*sin(t*5);
      if(k>.87)m.expression='happy';
      break;
    case 'charca': case 'rana':
      R.x-=k*(1.93+.092*beat);R.z-=.615*k;
      head.rotation.x+=(.2-.064*beat)*k;L.z-=.38*k;
      if(k>.8)m.expression='happy';
      break;
    case 'espino':
      head.rotation.y-=.33*k;head.rotation.x+=.17*k;
      R.x-=1.13*k;R.z+=.42*k;
      break;
    case 'ulular': case 'buho':
      head.rotation.x+=.32*k;head.rotation.z-=.22*k;
      R.x-=1.16*k;R.z-=.55*k;L.z-=.67*k;
      break;
    case 'zarza': case 'chispa': case 'zorro':
      head.rotation.x+=.17*k;head.rotation.y+=.31*k;
      L.x-=1.16*k;L.z+=.55*k;R.z+=.39*k;
      break;
    case 'trasto': case 'pipa':
      R.x-=1.28*k;R.z+=.72*k;L.x-=1.05*k;L.z-=.28*k;
      head.rotation.z+=.16*k;
      break;
    case 'leva': case 'brasa':
      L.x-=1.35*k;R.x-=1.35*k;L.z+=k*(.67+.12*beat);R.z-=k*(.67+.12*beat);
      head.rotation.x+=.22*k;
      break;
    default:
      L.x-=1.1*k;R.x-=.87*k;head.rotation.z+=.15*k;
      body.rotation.y+=.19*k;
  }
}

export function poseAnimal(ch,dt,mv,s,c,quiet){
  const m=ch.manner,{body,head,legs,arms,action:a,at,t,bag}=ch;
  const {sp,persona:id}=ch.L;
  const left=arms[0],right=arms[1],L=left.rotation,R=right.rotation;
  const jump=sp==='rana'||sp==='liebre',bird=sp==='buho';
  const pivot=body.rotation,h=head.rotation;
  const w=Math.min(1,mv),k=quiet?0:1,turn=m.turn.v*k;
  m.expression=null;
  m.smile=lerp(m.smile,ch.exprT>0&&ch.expr==='happy'||a==='joy'?1:0,1-Math.exp(-dt*10));
  m.droop=lerp(m.droop,ch.exprT>0&&ch.expr==='sad'||a==='sad'?1:0,1-Math.exp(-dt*9));
  const contact=s*s,breath=sin(t*(1.42+.44*m.style[0]));
  const walking=!a&&!ch.carry&&!ch.sit;
  pivot.y=k*(s*.081*w-turn*.143);
  body.position.x=k*(-.031*c*w+.009*breath*(1-w));
  if(walking){
    // Apoyo, impulso y caída. En el salto de rana se recogen las dos patas.
    const rise=jump?Math.max(0,1-1.42*contact):c*c;
    body.position.y=mv*m.style[1]*rise*(quiet?.16:1);
    pivot.x=(jump?.146:.083)*mv;
    pivot.z=k*(s*m.style[2]*w+.03*breath*(1-w)-turn*.115*w);
    h.x-=pivot.x*.75;h.z-=pivot.z*.49;
    const arm=(s*.93-c*.22)*m.style[3]*mv;
    if(!ch.talking){
      L.x=-arm-.079;R.x=arm-.079;
      L.z-=k*.056*breath;R.z+=k*.056*breath;
      if(bird){L.z-=.48*rise*mv*k;R.z+=.48*rise*mv*k;}
      if(sp==='rana')L.x=R.x=(-.43+c*.74)*mv;
    }
    if(sp==='rana'){
      legs[0].rotation.x=legs[1].rotation.x=(.59*rise-.29*s)*mv;
    }
  }
  // Al cruzarse siguen su ruta. La mirada se adelanta a la mano.
  if(m.crossing>0){
    m.crossing=Math.max(0,m.crossing-dt);
    if(walking&&!ch.talking&&!quiet){
      const f=pulse(1.13-m.crossing,1.13);
      h.z+=f*.099;
      if(sp==='tejon'||id==='ulular'){
        h.x+=.24*f;pivot.x+=.065*f;
      }else if(bag||h.y<0){
        L.z-=1.52*f;L.x=lerp(L.x,.42,f);
      }else{
        R.z+=1.52*f;R.x=lerp(R.x,.42,f);
      }
      if(f>.81)m.expression='happy';
    }else m.crossing=0;
  }
  if(!quiet&&a==='wave'){
    const wave=ease(clamp(at/.25,0,1))*ease(clamp((1.3-at)/.3,0,1));
    R.x=.47*wave;R.z=.28+wave*((bird?1.31:1.75)+sin(at*(id==='pua'?15:11))*.29);
    L.z=-.28-.28*wave;L.x=-.44*wave;h.z=.16*wave;h.x-=.05*wave;
    if(at>.31&&at<.66)m.expression=sp==='zorro'||sp==='liebre'?'wink':'happy';
  }
  if(a==='joy'){
    const f=clamp(at/.95,0,1),open=sin(pi*f);
    const lift=pulse(f-.13,.45)+pulse(f-.59,.33)*.46;
    body.position.y=k*((jump?.287:id==='tejo'?.12:.208)*lift-.024*pulse(f,.16));
    L.x=R.x=.49*open;R.z=.28+open*(bird?1.41:1.83);L.z=-R.z;
    h.z+=k*open*.12;h.x-=.077*lift;
    legs[0].rotation.x+=k*lift*.52;
    if(f>.45)m.expression='happy';
  }
  if(a==='dance'){
    const beat=sin(at*6+ch.phase*.35);
    pivot.y+=.21*beat;body.position.x+=.073*beat;
    if(bird||sp==='oveja'){L.z-=.31;R.z+=.31;}
    if(jump)body.position.y*=1.53;
    if(beat>.53)m.expression='happy';
  }
  if(a==='expect'&&at>.22&&at<.62)m.expression='wow';
  if(a==='doubt')m.expression='sad';
  if(!a&&ch.sit){
    const kick=sin(t*(id==='pua'?5.2:2.9))*k;
    legs[0].rotation.x+=kick*.26;legs[1].rotation.x-=kick*.24;
    pivot.x=-.035;h.x+=.06;
  }
  restPose(ch,m,dt,quiet);
  if(bag){
    // La bolsa cuelga de la mano incluso cuando saluda con la otra.
    if(a==='wave'){L.z=-R.z;L.x=R.x;}
    R.x=ch.sit?-1.18:-.41+.24*s*mv;R.z=ch.sit?.47:.66+.09*w;
  }
  if(quiet){
    if(a==='wave'){R.x=.42;R.z=1.58;}
    if(a==='dance'){body.position.set(0,0,0);pivot.set(0,0,0);L.z=-1.24;R.z=1.24;}
    h.z=0;
  }
  const fade=m.initialized?1-Math.exp(-dt*(w>.1?36:20)):1;
  m.initialized=true;
  L.x=m.xL=lerp(m.xL,L.x,fade);R.x=m.xR=lerp(m.xR,R.x,fade);
  L.z=m.zL=lerp(m.zL,L.z,fade);R.z=m.zR=lerp(m.zR,R.z,fade);
  h.x=m.pitch=lerp(m.pitch,h.x,fade);h.z=m.tilt=lerp(m.tilt,h.z,fade);
  for(const side of sides){
    const arm=side<0?left:right;
    const lift=ease(clamp((Math.abs(arm.rotation.z)-1.4)*1.6,0,1));
    arm.position.set(side*(.2+.051*lift),.67,.083*lift);
    const leg=legs[(side+1)/2];
    leg.position.y=.26+(walking?.054*Math.max(0,c*side)*w*k:0);
  }
  if(bag){
    bag.quaternion.copy(body.quaternion).multiply(right.quaternion).invert();
    bag.rotateZ(k*(s*.16*w-.23*turn));
    bag.rotateX(k*.14*c*w);
  }
  // Retardo elástico del pelaje. Se amortiguan los giros por el camino corto.
  m.swing.t=k*(mv*(.34+.3*c)-.33*turn+3*(body.scale.y-1));
  m.perk.t=k*(pulse(.33-ch.blinkT,.27)+ch.gesture*.36*sin(t*8)+m.smile*.39);
  const spring=m.swing.step(Math.min(dt,.033)),perk=m.perk.step(Math.min(dt,.033));
  for(const side of sides){
    const ear=head.userData['ear'+side];
    if(!ear)continue;
    const rest=ear.userData.rest;
    const amp=m.style[4]*k;
    ear.rotation.x=rest.x+amp*(1.44*m.droop-spring*1.78+perk*(side>0?1:.27)+sin(t*2.39+side)*.18);
    ear.rotation.z=rest.z-side*amp*(sin(t*2.75+side)*.15+.91*m.droop+.34*spring-.28*perk-.41*turn*side);
    ear.rotation.y=amp*(turn*.86-.36*s*mv);
  }
  if(ch.tail){
    const tail=ch.tail.rotation,fox=sp==='zorro';
    // La cola larga se recoge por el costado para librar el respaldo.
    const tuck=ch.sit&&(fox||sp==='raton');
    ch.tail.position.set(tuck?.195:0,.32,tuck?-.106:-.245);
    if(tuck){
      tail.set(-.21,-.74,fox?-1.42:.08);
      return;
    }
    tail.z=(fox?.61:0)+k*(sin(t*(3+1.3*m.style[0])+ch.phase)*.18+.26*m.smile*sin(t*12)+turn*.56);
    tail.x=(fox?-1.03:0)+k*(spring*.26-.46*m.droop+.084*breath);
    tail.y=k*(turn*.48+(fox?.34:.24)*sin(t*2.4+ch.phase));
  }
}
