// El rincón de Hogaza, al lado del banco: su álbum, un bocadillo de chocolate
// cosido con cordel, y el paño que tapa el cajón donde lo deja con la tostadora.
import {smin,smax,clamp,paso,ruido,huevo,dedo,bloque,rosca,galleta,junta,rugoso} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,floor}=Math,forma=(f,c,r)=>({f,c,r});
const TOSTADO=hx('#a75c2c'),DORADO=hx('#e8a457'),MIGA=hx('#fbe3b0'),CHOCO=hx('#4f2415'),CHOCOO=hx('#2d120b'),ROJO=hx('#cf3f33'),CREMA=hx('#fff3de');
/** Cerrado, de pie y mirando a +z. Mide .80 de ancho, 1.06 de alto y .26 de grueso. */
function albumhogaza(){
  const tapa=(s)=>rugoso(bloque([0,0,s*.092],[.400,.530,.040],.038),(x,y,z)=>.010*(1-clamp(max(abs(x)/.40,abs(y)/.53)**3,0,1))*(s*z>0.10?-1:0)-.004*ruido(x*5,y*5,s*3),.014);
  const hojas=forma((x,y,z)=>{const q=bloque([.012,0,0],[.362,.492,.060],.008).f(x,y,z);return (q+.0055*(.5+.5*cos(z*2*PI/.030)))*.8;},[0,0,0],.64);
  const corteza=(x,y,z,nx,ny,nz)=>{const e=max(abs(x)/.40,abs(y)/.53),n=ruido(x*6,y*6,z*6)*.5+ruido(x*17,y*17,z*9)*.22;return mez(mez(DORADO,MIGA,paso(.30,-.5,n)*.22),TOSTADO,clamp(paso(.70,1.02,e+n*.10)*.95+paso(.9,.1,abs(nz))*.5,0,1));};
  const espiga=[P(dedo([.0,-.40,.137],[.0,-.02,.139],.0105,.0095),0,.004)];for(let i=0;i<4;i++)for(const s of [-1,1])espiga.push(P(huevo([s*.052,-.30+i*.075,.137],[.050,.021,.014],[0,0,s*.80]),0,.004));espiga.push(P(huevo([0,.018,.137],[.019,.046,.014]),0,.004));
  const nota=galleta([.005,.255,.140],(u,v)=>max(abs(u-.10*v)-.235-.006*sin(v*60),abs(v+.05*u)-.092-.004*sin(u*47)),.009,.004,.36),renglon=(x,y)=>{for(const [d,l] of [[.034,.165],[-.030,.180]]){const q=y-.255+.05*x-d-.010*sin(x*74+d*90)*(.5+.5*sin(x*31));if(abs(q)<.0085&&abs(x)<l)return 1;}return 0;};
  return {aire:1,h:.026,luz:.42,capas:[
    {id:'tapas',h:.0170,error:.0014,rug:.62,wc:.12,col:corteza,partes:[P(tapa(1),0,0),P(tapa(-1),0,0)]},
    {id:'choco',h:.0125,error:.0012,rug:.34,brillo:.15,col:(x,y,z)=>mez(CHOCOO,CHOCO,paso(-.8,.3,cos(z*2*PI/.030))),partes:[P(hojas,0,0)]},
    {id:'espiga',h:.0085,rug:.8,col:MIGA,partes:espiga},
    {id:'nota',h:.0085,rug:.95,col:(x,y,z)=>z>.143&&renglon(x,y)?hx('#6a3a28'):CREMA,partes:[P(nota,0,0)]},
    {id:'cordel',h:.0085,rug:.9,col:(x,y,z)=>mez(hx('#efdcb0'),hx('#b98f58'),paso(-.2,.9,sin(z*90+x*70))*.6),partes:[-.38,-.16,.16,.38].map(y=>P(rosca([-.352,y,0],.142,.0135),0,0))},
  ],granos:[]};
}
/** Paño de cuadros puesto en pico sobre un cajón de .83 × .59 y .62 de alto. */
function panohogaza(){
  const Y=.634,ax=.418,az=.300,cu=(x,z)=>.0045*sin(x*19+z*7)+.003*sin(z*31);
  const alto=forma((x,y,z)=>{const u=max(abs(x)-ax,abs(z)-az);return smax(abs(y-Y-cu(x,z)*.5)-.0115,u,.010)*.7;},[0,Y,0],.56);
  // Los cuatro picos que cuelgan, con su onda.
  const pico=(w,l,d,eje,s)=>forma((x,y,z)=>{const u=eje?z:x,q=(eje?x:z)*s,b=Y-y,on=.016*sin(u*15+l*9)*clamp(b/.10,0,1)+.05*clamp(b/l,0,1)**2*.6,borde=(abs(u)/w+b/l-1)*w*l/hypot(w,l);return smax(smax(abs(q-d-.004-on)-.0110,borde,.010),-b-.008,.010)*.72;},[eje?s*d:0,Y-l*.5,eje?0:s*d],hypot(w,l)*.72);
  const p=.082,par=(q)=>((floor(q/p)%2)+2)%2,col=(x,y,z)=>{const b=max(0,Y-y),X=abs(x)>ax-.012&&abs(z)<az-.02?Math.sign(x)*(ax+b):x,Z=abs(z)>az-.012&&abs(x)<ax-.02?Math.sign(z)*(az+b):z,u=(X+Z)*.7071,v=(X-Z)*.7071,k=par(u)+par(v);return k===2?ROJO:k===1?mez(ROJO,CREMA,.52):CREMA;};
  return {aire:1,h:.022,luz:.4,capas:[{id:'pano',h:.0088,error:.0011,rug:.96,wc:.3,wn:.05,col,partes:[P(alto,0,.010),P(pico(.385,.335,az,0,1),0,.010),P(pico(.385,.335,az,0,-1),0,.010),P(pico(.270,.215,ax,1,1),0,.010),P(pico(.270,.215,ax,1,-1),0,.010)]}],granos:[]};
}
export const ALBUM={albumhogaza,panohogaza};
