// El alfabeto de Migas: cada letra es un rollo de masa puesto a mano sobre la
// chapa. Trazos con radio propio, un corte de cuchilla en el lomo y harina.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,rosca,churro,junta,quita,corta,crece,rugoso,movida,escalada} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,toca,siembra} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2}=Math;
const forma=(f,c,r)=>({f,c,r});

// Altura de mayúscula 1.4 y grosor .2. Cada trazo es una lista de puntos.
const O=[[.56,1.38],[.22,1.22],[.06,.7],[.22,.18],[.56,.02],[.90,.18],[1.06,.7],[.90,1.22],[.56,1.38]];
const pto=(x,y)=>[[x,y],[x+.012,y]];
export const TRAZOS={
  A:[[[.06,.02],[.09,.62],[.26,1.2],[.55,1.40],[.84,1.2],[1.01,.62],[1.04,.02]],[[.12,.54],[.55,.50],[.98,.54]]],
  B:[[[.12,.0],[.12,1.36]],[[.14,1.36],[.60,1.38],[.84,1.08],[.60,.78],[.18,.76]],[[.18,.76],[.68,.74],[.96,.40],[.68,.04],[.14,.02]]],
  C:[[[.98,1.12],[.74,1.36],[.36,1.32],[.10,.95],[.10,.45],[.36,.08],[.74,.03],[1.0,.26]]],
  D:[[[.12,.0],[.12,1.36]],[[.14,1.37],[.60,1.30],[.98,.95],[.98,.45],[.60,.08],[.14,.02]]],
  E:[[[.90,1.35],[.36,1.37],[.13,1.20],[.11,.70],[.13,.20],[.36,.03],[.94,.05]],[[.16,.71],[.50,.74],[.80,.71]]],
  F:[[[.92,1.34],[.38,1.37],[.14,1.20],[.12,.70],[.12,.0]],[[.16,.68],[.50,.71],[.78,.68]]],
  G:[[[.98,1.14],[.74,1.37],[.36,1.31],[.10,.95],[.10,.45],[.36,.08],[.74,.02],[1.02,.22],[1.04,.62],[.66,.63]]],
  H:[[[.12,.0],[.11,.7],[.12,1.4]],[[1.0,.0],[1.01,.7],[1.0,1.4]],[[.14,.70],[.55,.76],[.98,.70]]],
  I:[[[.14,.0],[.12,.7],[.14,1.4]]],
  J:[[[.80,1.4],[.83,.5],[.64,.08],[.32,.02],[.06,.28]]],
  K:[[[.12,.0],[.11,.7],[.12,1.4]],[[.94,1.38],[.52,.95],[.18,.68]],[[.40,.84],[.68,.42],[.98,.02]]],
  L:[[[.13,1.4],[.11,.5],[.16,.14],[.42,.04],[.92,.06]]],
  M:[[[.06,.0],[.12,.95],[.26,1.36],[.45,1.10],[.64,.52],[.83,1.10],[1.02,1.36],[1.16,.95],[1.22,.0]]],
  N:[[[.10,.0],[.11,1.02],[.24,1.36],[.44,1.10],[.74,.32],[.94,.04],[1.07,.36],[1.08,1.4]]],
  O:[O],
  P:[[[.12,.0],[.12,1.36]],[[.14,1.36],[.66,1.38],[.96,1.02],[.66,.62],[.16,.60]]],
  Q:[O,[[.64,.44],[.86,.20],[1.10,-.10]]],
  R:[[[.12,.0],[.12,1.36]],[[.14,1.36],[.64,1.38],[.93,1.04],[.64,.68],[.16,.66]],[[.48,.66],[.74,.38],[1.0,.02]]],
  S:[[[.92,1.16],[.68,1.38],[.32,1.32],[.13,1.05],[.32,.80],[.70,.62],[.92,.34],[.70,.06],[.34,.02],[.06,.24]]],
  T:[[[.03,1.33],[.55,1.38],[1.07,1.33]],[[.55,1.34],[.54,.7],[.55,.0]]],
  U:[[[.10,1.4],[.08,.55],[.24,.14],[.56,.01],[.88,.14],[1.04,.55],[1.02,1.4]]],
  V:[[[.03,1.4],[.30,.48],[.54,.03],[.78,.48],[1.05,1.4]]],
  W:[[[.03,1.4],[.16,.48],[.34,.05],[.52,.42],[.66,.86],[.80,.42],[.98,.05],[1.16,.48],[1.29,1.4]]],
  X:[[[.06,1.38],[.52,.72],[.98,.02]],[[.98,1.38],[.52,.68],[.06,.02]]],
  Y:[[[.03,1.4],[.26,.92],[.54,.66]],[[1.05,1.4],[.82,.92],[.54,.66],[.54,.0]]],
  Z:[[[.08,1.32],[.5,1.37],[.92,1.34],[.90,1.22],[.5,.68],[.10,.18],[.12,.04],[.5,.02],[1.0,.06]]],
  '0':[O],
  '1':[[[.06,1.06],[.28,1.22],[.42,1.38],[.42,.7],[.42,.0]]],
  '2':[[[.08,1.08],[.28,1.35],[.62,1.38],[.88,1.10],[.76,.74],[.36,.34],[.10,.06],[.5,.03],[.96,.05]]],
  '3':[[[.10,1.18],[.36,1.38],[.70,1.34],[.86,1.06],[.70,.80],[.40,.74]],[[.42,.74],[.78,.70],[.96,.38],[.74,.06],[.36,.01],[.06,.22]]],
  '4':[[[.68,1.4],[.36,.96],[.08,.48],[.12,.40],[.6,.40],[1.06,.41]],[[.78,.78],[.78,.4],[.78,.0]]],
  '5':[[[.88,1.35],[.5,1.38],[.20,1.33],[.16,1.0],[.16,.80],[.44,.88],[.80,.76],[.94,.42],[.74,.08],[.36,.01],[.06,.20]]],
  '6':[[[.82,1.34],[.46,1.16],[.18,.80],[.09,.42],[.28,.07],[.60,.01],[.90,.18],[.94,.52],[.70,.78],[.38,.74],[.16,.52]]],
  '7':[[[.06,1.33],[.5,1.37],[.94,1.34],[.90,1.18],[.60,.66],[.42,.0]]],
  '8':[[[.54,.74],[.22,.92],[.18,1.18],[.54,1.39],[.90,1.18],[.86,.92],[.54,.74],[.16,.52],[.10,.22],[.54,.01],[.98,.22],[.92,.52],[.54,.74]]],
  '9':[[[.22,.05],[.58,.24],[.86,.60],[.95,.98],[.76,1.33],[.44,1.39],[.14,1.22],[.10,.88],[.34,.62],[.66,.66],[.88,.88]]],
  '!':[[[.16,1.4,1.12],[.15,.9,1.0],[.16,.52,.82]],pto(.16,.06)],
  '¡':[[[.16,-.12,1.12],[.15,.38,1.0],[.16,.76,.82]],pto(.16,1.22)],
  '?':[[[.08,1.12],[.28,1.36],[.60,1.38],[.84,1.14],[.74,.86],[.50,.68],[.45,.50]],pto(.45,.06)],
  '¿':[[[.84,.16],[.64,-.08],[.32,-.10],[.08,.14],[.18,.42],[.42,.60],[.47,.78]],pto(.47,1.22)],
  '.':[pto(.14,.04)],',':[[[.16,.06],[.15,-.08],[.06,-.24]]],':':[pto(.14,.20),pto(.14,.86)],'·':[pto(.14,.66)],
  '-':[[[.08,.66],[.34,.68],[.60,.66]]],"'":[[[.14,1.4],[.10,1.16]]],
  '+':[[[.08,.66],[.42,.68],[.76,.66]],[[.42,1.0],[.42,.68],[.42,.32]]],
  '×':[[[.10,1.0],[.42,.68],[.74,.36]],[[.74,1.0],[.42,.68],[.10,.36]]],
  '★':[0,1,2,3,4].map(i=>{const a=i*PI*2/5,x=sin(a),y=cos(a);return [[.62,.68,1.5],[.62+x*.30,.68+y*.30,1.32],[.62+x*.60,.68+y*.60,.62]];}),
  '♥':[[[.60,.10,.9],[.22,.52,1.15],[.12,.94,1.2],[.36,1.18,1.2],[.60,.92,1.25],[.84,1.18,1.2],[1.08,.94,1.2],[.98,.52,1.15],[.60,.10,.9]],[[.60,.40,1.3],[.60,.72,1.6]]],
};
const tilde=(l,x)=>[...l,[[x-.10,1.72,.72],[x+.14,1.94,.86]]],virg=(l,x)=>[...l,[[x-.32,1.76,.7],[x-.12,1.90,.8],[x+.10,1.76,.8],[x+.32,1.90,.7]]];
Object.assign(TRAZOS,{'Á':tilde(TRAZOS.A,.55),'É':tilde(TRAZOS.E,.52),'Í':tilde(TRAZOS.I,.14),'Ó':tilde(TRAZOS.O,.56),'Ú':tilde(TRAZOS.U,.56),'Ñ':virg(TRAZOS.N,.58),'Ü':[...TRAZOS.U,pto(.34,1.82),pto(.78,1.82)]});
/** Ancho de avance de cada letra, con el aire justo para que se toquen los bollos. */
export const ANCHO=Object.fromEntries(Object.entries(TRAZOS).map(([k,l])=>[k,max(...l.flat().map(p=>p[0]))+.17]));

const G=.205;
/** Una letra: los trazos se funden, pero donde se cruzan queda el pliegue. */
export function letra(ch){
  const tr=TRAZOS[ch],s=ch.codePointAt(0)*1.37,w=ANCHO[ch];
  const cuerpos=tr.map((t,i)=>churro(t.map(([x,y,g=1],j)=>[x,y,(i%2?.045:-.01)+.02*sin(j*2.1+s),G*g*(1+.07*sin(j*1.9+s+i))]),.03,5));
  const masa=junta(.055,...cuerpos),gorda=rugoso(masa,(x,y,z)=>ruido(x*2.3+s,y*2.3,z*2.3)*.024,.03);
  // Aplastada por detrás, como lo que se cuece sobre una chapa.
  const cuerpo=corta(gorda,forma((x,y,z)=>-z-.135,[0,0,0],9),.07);
  // Un corte de cuchilla en el trazo más largo, siempre de lado.
  const largo=tr.map((t,i)=>[t.slice(1).reduce((a,p,j)=>a+hypot(p[0]-t[j][0],p[1]-t[j][1]),0),i]).sort((a,b)=>b[0]-a[0])[0][1];
  return {aire:1,h:.032,luz:.5,capas:[
    {id:'masa',col:(x,y,z,nx,ny,nz)=>{const c=corteza(C.mantequilla,C.dorado,C.corteza,{y0:-.7,y1:2.1,s,esc:1.5,harina:.34,k:1.08+.10*sin(s*7)})(x,y,z,nx,ny*.72+nz*.42,nz);return mez(c,C.miga,paso(.1,-.75,nz)*.7);},
      partes:[P(cuerpo,0,0)],rug:.62,wc:.09,error:.0052}],
    granos:semillas(cuerpo,s,w,ch)};
}
function semillas(f,s,w,ch){
  return siembra(f.f,{n:'.,:·-\''.includes(ch)?2:7,centro:[w*.5-.05,.7,.1],radio:2.2,semilla:3+(s*31|0)%97,vale:(p,n)=>n[2]>.45&&p[2]>.08,r:[.026,.016,.056],cols:[hx('#fff3d3'),hx('#fff3d3'),hx('#ffe7b0')],sep:.24});
}

// ---------- el rótulo grande: cada letra es un pan distinto ----------
const T=(l,k,x=0,y=0)=>l.map(t=>t.map(([a,b,g=1])=>[a*k+x,b*k+y,g]));
const rollo=(tr,g,o={})=>junta(o.k??.10,...tr.map((t,i)=>churro(t.map(([x,y,q=1],j)=>[x,y,(o.z?.(i,j,x,y))??0,g*q]),.05,7)));
/** Muestra del trazo como curva: para poner cortes, gajos o granos por el lomo. */
function camino(t,n){
  const L=[0];for(let i=1;i<t.length;i++)L.push(L[i-1]+hypot(t[i][0]-t[i-1][0],t[i][1]-t[i-1][1]));
  const at=u=>{const d=u*L[L.length-1];let i=1;while(i<L.length-1&&L[i]<d)i++;const k=(d-L[i-1])/((L[i]-L[i-1])||1),c=q=>t[clamp(q,0,t.length-1)];
    const f=j=>{const a=c(i-2)[j],b=c(i-1)[j],e=c(i)[j],g=c(i+1)[j];return .5*(2*b+(e-a)*k+(2*a-5*b+4*e-g)*k*k+(3*b-a-3*e+g)*k*k*k);};return [f(0),f(1)];};
  return Array.from({length:n},(_,i)=>{const u=(i+.5)/n,p=at(u),a=at(max(0,u-.02)),b=at(min(1,u+.02)),l=hypot(b[0]-a[0],b[1]-a[1])||1;return {p,t:[(b[0]-a[0])/l,(b[1]-a[1])/l],u};});
}
const cortes=(t,n,g,o={})=>camino(t,n).filter(c=>!(o.sin||[]).some(([a,b])=>c.u>a&&c.u<b)).map(({p,t:[tx,ty]})=>{
  const a=atan2(ty,tx)+(o.inc??.62),l=g*(o.l??.92),z=g*(o.z??.92);
  return churro([[p[0]-cos(a)*l,p[1]-sin(a)*l,z*.72,.02],[p[0],p[1],z,g*(o.w??.24)],[p[0]+cos(a)*l,p[1]+sin(a)*l,z*.72,.02]],.02,5);
});
const chapa=(s,g)=>corta(s,forma((x,y,z)=>-z-g*.72,[0,0,0],9),.12);
const horno=(a,b,c,o={})=>{const f=corteza(a,b,c,{y0:-.8,y1:4.2,...o});return (x,y,z,nx,ny,nz)=>f(x,y,z,nx,ny*.62+nz*.42,nz);};
const pieza=(capas,granos=[],o={})=>({aire:1,h:.05,luz:.8,capas,granos,...o});
/** Pan con cortes: la cuchilla abre la corteza, asoma la miga y el labio se levanta y se quema. */
const greñado=(cuerpo,cor,col,o={})=>{
  const tajo=junta(.02,...cor),labio=forma((x,y,z)=>{const d=cuerpo.f(x,y,z),t=tajo.f(x,y,z);return d-.035*Math.exp(-((t-.07)**2)/.0042);},cuerpo.c,cuerpo.r+.06);
  return {id:'c',h:.034,wc:.24,error:.0032,rug:.62,...o,partes:[P(quita(labio,tajo,.03),0,0)],col:(x,y,z,nx,ny,nz)=>{
    const d=cuerpo.f(x,y,z),t=tajo.f(x,y,z),k=col(x,y,z,nx,ny,nz),m=mez(hx('#ffe9bd'),hx('#f3c982'),.5+.5*ruido(x*9,y*9,z*9));
    return mez(mez(k,hx('#6f3018'),Math.exp(-((t-.05)**2)/.0016)*.75),m,paso(-.012,-.045,d)*paso(.05,.01,t));}};
};

const LETRERO={
  // P: hogaza de pueblo, enharinada y con el corte abierto.
  P(){const t=T(TRAZOS.P,1.86),g=.40,c=chapa(rollo(t,g,{z:i=>i?.06:0}),g),cor=[...cortes(t[0],3,g,{w:.26}),...cortes(t[1],5,g,{w:.24,inc:.9})];
    return pieza([greñado(c,cor,horno(C.miga,C.corteza,C.tostado,{harina:.62,s:3,k:1.12}),{rug:.8})]);},
  // A: roscón, con fruta y azúcar.
  a(){const t=[[[1.02,1.02],[.60,1.26],[.16,.98],[.08,.54],[.34,.08],[.78,.10],[1.04,.44],[1.08,.90]],[[1.10,1.26],[1.10,.60],[1.16,.02]]],k=T(t,1.42),g=.36,c=chapa(rollo(k,g,{z:i=>i?.04:0}),g);
    const f=siembra(c.f,{n:16,centro:[.85,.9,.2],radio:3,semilla:11,vale:(p,n)=>n[2]>.62&&p[2]>.2,r:q=>q()<.5?[.085,.06,.115]:[.07,.06,.07],cols:[C.rojo,C.hoja,hx('#ffb52e'),C.rojo,C.teal],sep:.34,fino:1});
    const az=siembra(c.f,{n:52,centro:[.85,.9,.2],radio:3,semilla:23,vale:(p,n)=>n[2]>.4,r:[.03,.026,.034],cols:[C.glasa],sep:.10});
    return pieza([{id:'c',col:horno(C.mantequilla,hx('#dd9340'),hx('#9d4f22'),{s:5,k:1.1}),partes:[P(c,0,0)],rug:.42}],[...f.map(q=>({...q,rug:.2})),...az]);},
  // N: cruasán, a gajos.
  n(){const t=T([[[.08,.02],[.10,.62],[.12,1.20]],[[.14,.78],[.40,1.18],[.78,1.20],[1.02,.86],[1.04,.40],[1.02,.0]]],1.42),g=.37;
    const gaj=(tt,n,q)=>camino(tt,n).map(({p,t:[a,b],u},i)=>{const f=q(u);return huevo([p[0],p[1],.03*(i%2)],[g*.62,g*f,g*f],[0,0,atan2(b,a)]);});
    const l=[...gaj(t[0],7,u=>lerp(.94,.90,u)),...gaj(t[1],11,u=>.72+.36*sin(PI*min(1,u*.9+.12)))],c=chapa(junta(.05,...l),g);
    return pieza([{id:'c',h:.042,col:(x,y,z,nx,ny,nz)=>{const b=horno(C.mantequilla,hx('#e39a45'),hx('#a4521f'),{s:9,k:1.16})(x,y,z,nx,ny,nz);return mez(b,hx('#8b4218'),paso(.55,.05,nz+ny*.5)*.28);},partes:[P(c,0,0)],rug:.36}]);},
  // T: barra con sus greñas.
  t(){const t=T([[[.50,1.62],[.48,.9],[.52,.28],[.76,.04],[1.02,.16]],[[.06,1.12],[.5,1.17],[.96,1.13]]],1.42),g=.335,c=chapa(rollo(t,g,{z:i=>i?.10:0}),g),cor=[...cortes(t[0],5,g,{w:.27,sin:[[.28,.5]]}),...cortes(t[1],3,g,{w:.25,z:1.14})];
    return pieza([greñado(c,cor,horno(C.mantequilla,hx('#e2a04c'),hx('#a95a26'),{s:13,k:1.08}),{rug:.5})]);},
  // A: pan de semillas.
  a2(){const t=T([[[1.02,1.02],[.60,1.26],[.16,.98],[.08,.54],[.34,.08],[.78,.10],[1.04,.44],[1.08,.90]],[[1.10,1.26],[1.10,.60],[1.16,.02]]],1.42),g=.36,c=chapa(rollo(t,g,{z:i=>i?.04:0}),g);
    const gr=siembra(c.f,{n:170,centro:[.85,.9,.2],radio:3,semilla:31,vale:(p,n)=>n[2]>.05,r:q=>q()<.4?[.03,.02,.065]:[.034,.024,.05],cols:[hx('#fff1cf'),hx('#4c372f'),hx('#f1c66d'),hx('#8fae55'),hx('#fff1cf')],sep:.105});
    return pieza([{id:'c',col:horno(C.dorado,hx('#b87435'),hx('#7c4423'),{s:17,k:1.1}),partes:[P(c,0,0)],rug:.7}],gr);},
  // S: caracola con glasa.
  s(){const t=T([[[.94,1.06],[.66,1.26],[.30,1.20],[.12,.92],[.34,.70],[.68,.56],[.90,.32],[.68,.05],[.32,.02],[.04,.22]]],1.42),g=.375,c=chapa(rollo(t,g),g);
    const surco=churro(t[0].map(([x,y],i)=>[x+.02*sin(i),y,g*.98,.055]),.03,7),gl=forma((x,y,z)=>smax(c.f(x,y,z)-.05,(1.02-.17*sin(x*8.5+1.2)-.10*sin(x*17))-y+(z<0?-z*3:0),.07),[.7,1.4,0],2);
    const ca=siembra(gl.f,{n:15,centro:[.7,1.5,.2],radio:2.5,semilla:41,vale:(p,n)=>n[2]>.4&&p[1]>1.1,r:[.026,.024,.075],cols:[C.rojo,C.teal,C.mantequilla,hx('#f59fb1')],sep:.17});
    return pieza([{id:'c',col:(x,y,z,nx,ny,nz)=>mez(horno(C.mantequilla,hx('#e2a04c'),hx('#a9602a'),{s:21})(x,y,z,nx,ny,nz),hx('#7d3f1c'),paso(.09,.0,abs(surco.f(x,y,z)))*.8),partes:[P(quita(c,surco,.04),0,0)],rug:.6},{id:'g',h:.045,col:C.glasa,rug:.24,partes:[P(gl,0,0)],hundido:.03}],ca);},
  // T: lazo salado, oscuro y brillante.
  t2(){const t=T([[[.50,1.62],[.48,.9],[.52,.28],[.76,.04],[1.02,.16]],[[.04,1.08],[.34,1.24],[.62,1.06],[.96,1.20]]],1.42),g=.30,c=chapa(rollo(t,g,{z:(i,j)=>i?.16:-.02,k:.03}),g);
    const sal=siembra(c.f,{n:46,centro:[.75,1.2,.2],radio:3,semilla:51,vale:(p,n)=>n[2]>.5,r:[.036,.03,.036],cols:[hx('#ffffff')],sep:.14});
    return pieza([{id:'c',h:.042,col:horno(hx('#c77a35'),hx('#9a4c1e'),hx('#6a2c14'),{s:27,k:1.05}),partes:[P(c,0,0)],rug:.22}],sal.map(q=>({...q,rug:.3})));},
  // I: panecillo largo con un bollo por punto.
  i(){const t=T([[[.12,.02],[.10,.6],[.12,1.18]]],1.42),g=.36,b=huevo([.17,2.42,.02],[.40,.36,.36]),c=chapa(rollo(t,g),g),c2=chapa(b,g),cor=cortes(t[0],1,g,{w:.30,inc:.05,l:2.1});
    const s1=siembra(c2.f,{n:34,centro:[.17,2.42,0],radio:1.2,semilla:61,vale:(p,n)=>n[2]+n[1]*.6>.4,r:[.024,.017,.052],cols:[hx('#fff1cf'),hx('#fff1cf'),hx('#ffe3a3')],sep:.10});
    return pieza([greñado(c,cor,horno(C.mantequilla,hx('#eaa552'),hx('#b0602a'),{s:33}),{rug:.5}),{id:'p',col:horno(C.mantequilla,hx('#e39a45'),hx('#9d4f22'),{s:35,y0:1.6,y1:3}),partes:[P(c2,0,0)],rug:.34}],s1);},
  // C: medialuna con chocolate.
  c(){const t=T([[[1.0,.98],[.76,1.22],[.38,1.18],[.10,.82],[.12,.42],[.40,.06],[.76,.05],[1.02,.28]]],1.42),g=.40;
    const l=camino(t[0],13).map(({p,t:[a,b],u},i)=>{const f=.56+.50*sin(PI*u);return huevo([p[0],p[1],.03*(i%2)],[g*.58,g*f,g*f],[0,0,atan2(b,a)]);}),c=chapa(junta(.05,...l),g);
    const ch=forma((x,y,z)=>{const a=atan2(y-.9,x-.95),s=sin(a*13+x*2)*.5+.5;return max(c.f(x,y,z)-.03,(.52-s)*.10,-z+.05);},[.8,.9,0],2);
    return pieza([{id:'c',h:.042,col:horno(C.mantequilla,hx('#e39a45'),hx('#a4521f'),{s:39,k:1.1}),partes:[P(c,0,0)],rug:.4},{id:'ch',h:.03,col:hx('#4a2417'),rug:.2,partes:[P(ch,0,0)],hundido:.02}]);},
  // !: bastón tostado y su bollo.
  x(){const g=.40,a=churro([[.30,2.42,0,g*1.12],[.27,1.55,.02,g*.98],[.26,.88,0,g*.70]],.05,7),c=chapa(a,g),b=chapa(huevo([.26,.04,.02],[.36,.34,.34]),g),cor=cortes([[.30,2.42],[.27,1.55],[.26,.95]],3,g,{w:.26});
    return pieza([greñado(c,cor,horno(C.dorado,hx('#d0702f'),hx('#8a3518'),{s:43,k:1.1}),{rug:.46}),{id:'b',col:horno(C.dorado,hx('#d0702f'),hx('#8a3518'),{s:45,y0:-.5,y1:.6}),partes:[P(b,0,0)],rug:.4}]);},
};
export const PIEZAS={};
for(const k of Object.keys(TRAZOS))PIEZAS['l:'+k]=()=>letra(k);
for(const k of Object.keys(LETRERO))PIEZAS['R:'+k]=LETRERO[k];
/** Datos sueltos que acompañan a las piezas en la cabecera. */
export const EXTRA={ancho:ANCHO};
