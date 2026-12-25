// Lo que de la comarca se ve sin salir de Migas: las siluetas de los pueblos en el horizonte y el poste de los
// caminos. Va aparte de `comarca` porque está en la calle desde el primer día y tiene que pesar poco.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita,corta,crece,rugoso} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,siembra,suelo} from './obra.mjs';
import {TRAZOS,ANCHO} from './letras.mjs';
import {PIEZAS as DE} from './comarca.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,sqrt}=Math,TAU=PI*2;
const forma=(f,c,r)=>({f,c,r});
/** La misma pieza de allí con menos caras: se mira a cuarenta metros. */
const lejana=(id,k=5,fuera=[])=>()=>{const p=DE['cm_'+id]();return {...p,capas:p.capas.filter(c=>!fuera.includes(c.id)).map(c=>({...c,error:(c.error||(c.h||p.h||.05)*.075)*k})),granos:[]};};

/** Distancia a un contorno cerrado de puntos. */
const poli=pts=>(x,y)=>{
  let d=1e9,s=1;for(let i=0,j=pts.length-1;i<pts.length;j=i++){
    const [ax,ay]=pts[i],[bx,by]=pts[j],ex=bx-ax,ey=by-ay,wx=x-ax,wy=y-ay,t=clamp((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1),dx=wx-ex*t,dy=wy-ey*t;d=min(d,dx*dx+dy*dy);
    const a=y>=ay,b=y<by,c=ex*wy>ey*wx;if(a&&b&&c||!a&&!b&&!c)s=-s;
  }
  return s*sqrt(d);
};
const K=.105,HUECO=.12;
/** Una flecha de pan clavada en el poste (que pasa por el origen, detrás). Señala a `dir` y se lee siempre de frente. */
function flecha(txt,dir,o){
  const l=[...txt],w=l.reduce((a,ch)=>a+(ch===' '?.46:ANCHO[ch]+HUECO),-HUECO)*K,h=.155,cola=.17,pico=.24,L=w+.16,x0=-cola,x1=x0+L+.06;
  const pts=[[x0,-h],[x1,-h],[x1-.015,-h*1.52],[x1+pico,0],[x1-.015,h*1.52],[x1,h],[x0,h],[x0+.085,0]].map(([x,y])=>[x*dir,y]);
  const cu=rugoso(galleta([0,0,.115],poli(pts),.052,.040,x1+pico+.1),(x,y,z)=>.010*ruido(x*5+o.s,y*6,z*4)+.004*ruido(x*17,y*17,z*17+o.s),.02);cu.c=[(x1+pico-cola)/2*dir,0,.115];cu.r=(x1+pico+cola)/2+.08;
  let x=dir>0?x0+.125:-(x1-.03);const tr=[];for(const ch of l){if(ch===' '){x+=.46*K;continue;}for(const t of TRAZOS[ch])tr.push(churro(t.map(([a,b],i)=>[x+(a+.08)*K,b*K-.7*K,.168+.003*sin(i*2),.0205]),.008,3));x+=(ANCHO[ch]+HUECO)*K;}
  const masa=o.masa,borde=o.borde,cr=(x,y,z,nx,ny,nz)=>{const n=ruido(x*4+o.s,y*4,z*4)*.5+ruido(x*13,y*13,z*13)*.25;let c=mez(masa,borde,clamp(paso(.80,.20,abs(nz))+n*.22+paso(.02,-.05,z-.115)*.6,0,1));return mez(c,C.harina,clamp(paso(.55,.95,nz)*paso(.05,.55,n)*(o.harina??.35),0,1));};
  return {aire:1,h:.02,luz:.22,capas:[{id:'c',h:.0170,error:.0022,rug:.66,col:cr,partes:[P(cu,0,0)]},{id:'l',h:.0085,error:.0016,rug:.5,tierno:0,col:o.letra,partes:tr.map(s=>P(s,0,.006))},{id:'clavo',h:.010,rug:.4,col:hx('#fff1cf'),partes:[P(huevo([-.055*dir,.0,.170],[.030,.030,.016]),0,0)]}],granos:[]};
}
/** El poste: un palo de pan retorcido, con su montón de masa al pie y un bollo de sombrero. */
function poste(){
  const palo=rugoso(dedo([0,0,0],[0,2.62,0],.078,.060),(x,y,z)=>.012*sin(y*15+atan2(z,x)*2)+.005*ruido(x*20,y*5,z*20),.03),pie=rugoso(junta(.10,huevo([0,.02,0],[.34,.17,.30]),huevo([.20,.0,.10],[.17,.10,.15]),huevo([-.20,.0,.06],[.15,.09,.14])),(x,y,z)=>.018*ruido(x*6,y*6,z*6),.03);
  const go=junta(.03,huevo([0,2.70,0],[.215,.120,.205]),huevo([0,2.65,0],[.17,.09,.165])),cr=[0,PI/2].map(g=>churro([[-.15*cos(g),2.775,-.15*sin(g),.004],[0,2.812,0,.030],[.15*cos(g),2.775,.15*sin(g),.004]],.01,5));
  return {h:.024,luz:.4,capas:[{id:'palo',h:.0190,error:.0030,rug:.6,col:(x,y,z,nx,ny)=>mez(C.dorado,C.tostado,clamp(.42+.5*sin(y*15+atan2(z,x)*2)+.35*ruido(x*9,y*4,z*9),0,1)),partes:[P(palo,0,0)],recorta:suelo},{id:'pie',h:.026,error:.0044,rug:.7,col:corteza(C.dorado,C.corteza,C.tostado,{y0:0,y1:.3,harina:.75,esc:3}),partes:[P(pie,0,0)],recorta:suelo},
    {id:'gorro',h:.0180,error:.0030,rug:.55,col:corteza(C.dorado,C.corteza,C.tostado,{y0:2.55,y1:2.85,esc:4}),partes:[P(go,0,0)],quita:cr.map(c=>P(c,0,.02))},{id:'cruz',h:.013,rug:.9,col:C.miga,partes:cr.map(c=>P(crece(c,-.007),0,.01))}],
    granos:siembra(go.f,{n:14,centro:[0,2.68,0],radio:.6,semilla:4,vale:p=>p[1]>2.66,r:[.012,.008,.019],cols:[hx('#fff1cf'),hx('#f1c66d')],fino:1})};
}
/** El pañuelo de Chispa, atado a la flecha de hoy: nudo en el origen y dos puntas que cuelgan. */
const panuelo=()=>({aire:1,h:.012,luz:.2,capas:[{id:'p',h:.0095,error:.0022,rug:.96,vaiven:(x,y)=>paso(-.03,-.26,y),col:(x,y,z)=>abs(((x*.5+y)/.062+40.5)%1-.5)<.25?hx('#2c74b8'):hx('#fff8e6'),partes:[-1,1].map(s=>P(rugoso(churro([[0,0,.01,.030],[s*.055,-.045,.025,.044],[s*.085,-.13,.03,.050],[s*(s>0?.075:.10),s>0?-.255:-.215,.025,.012]],.01,5),(x,y,z)=>.6*abs(z-.022)*paso(0,-.05,y),.01),0,.01))},{id:'n',h:.009,rug:.9,col:hx('#2566a8'),partes:[P(junta(.015,huevo([0,0,.026],[.050,.042,.040]),rosca([0,.0,-.01],.075,.018,[0,0,0])),0,0)]}],granos:[]});
/** La bolsita con lo que manda un horno: cuelga de su cordel. */
const bolsita=()=>({aire:1,h:.012,luz:.2,capas:[{id:'b',h:.0105,error:.0024,rug:.96,col:(x,y,z)=>mez(hx('#f3e2bd'),hx('#cfae7c'),clamp(.4+.5*ruido(x*16,y*16,z*16)+paso(-.16,-.30,y)*.4,0,1)),partes:[P(rugoso(junta(.03,huevo([0,-.235,0],[.098,.100,.090]),dedo([0,-.16,0],[0,-.115,0],.034,.058)),(x,y,z)=>.006*sin(atan2(z,x)*8)*paso(-.24,-.14,y),.01),0,0)]},{id:'c',h:.007,rug:.7,col:hx('#d2502f'),partes:[P(rosca([0,-.150,0],.040,.011),0,.004),P(churro([[0,-.15,.04,.007],[.012,-.07,.02,.007],[0,0,0,.007]],.003,4),0,.004)]},{id:'m',h:.009,rug:.35,col:C.laton,partes:[P(taco([0,-.235,.088],.040,.010,.006,[PI/2,0,0]),0,.002)]}],granos:[]});

const osc=hx('#5b2d18');
export const PIEZAS={
  sl_faro:lejana('faro',5),sl_barras:lejana('barras3',7,['aro']),sl_escuela:lejana('escuela',7,['lazo','escalon']),sl_almiar:lejana('almiar',6),sl_torre:lejana('torrereloj',6),sl_molla:lejana('casamolla',7),sl_monete:lejana('monete',7),
  sl_poste:poste,sl_panuelo:panuelo,sl_bolsita:bolsita,
  sl_f_fonda:()=>flecha('LA FONDA',1,{s:1,masa:C.dorado,borde:C.tostado,letra:hx('#a92a1c')}),
  sl_f_puerto:()=>flecha('PUERTO',1,{s:2,masa:hx('#fbe2b0'),borde:C.corteza,letra:hx('#235a8c'),harina:.6}),
  sl_f_eras:()=>flecha('ERAS',-1,{s:3,masa:hx('#ffd36b'),borde:hx('#c98a2a'),letra:osc}),
  sl_f_villaseca:()=>flecha('VILLASECA',-1,{s:4,masa:hx('#b98457'),borde:hx('#5a3220'),letra:hx('#33180f'),harina:.35}),
  sl_f_molla:()=>flecha('VALDEMOLLA',1,{s:5,masa:hx('#f9b3c4'),borde:hx('#d98a52'),letra:hx('#8c2342'),harina:0}),
};
