// Los peces del río: morro a +x, cola aparte para que dé coletazos.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,rosca,taco,churro,junta,rugoso,girada} from './sdf.mjs';
import {P} from './capa.mjs';
import {hx,mez,siembra} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,sqrt,round}=Math;
const forma=(f,c,r)=>({f,c,r});
const suelto=(capas,granos=[],o={})=>({aire:1,h:.02,luz:.14,capas,granos,...o});
const poli=(Q)=>(x,y)=>{let d=1e9,s=1;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const ex=Q[j][0]-Q[i][0],ey=Q[j][1]-Q[i][1],wx=x-Q[i][0],wy=y-Q[i][1],t=clamp((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1),bx=wx-ex*t,by=wy-ey*t;d=min(d,bx*bx+by*by);const a=y>=Q[i][1],b=y<Q[j][1],c=ex*wy>ey*wx;if((a&&b&&c)||(!a&&!b&&!c))s=-s;}return s*sqrt(d);};
/** Aleta plana con sus radios, en el plano XY. `raiz`: de dónde salen los radios. */
const aleta=(Q,raiz,{r=.012,g=.0085,n=24,z=0,gi=0}={})=>{const f=poli(Q),xs=Q.map(p=>p[0]),ys=Q.map(p=>p[1]),cx=(min(...xs)+max(...xs))/2,cy=(min(...ys)+max(...ys))/2,R=hypot(max(...xs)-cx,max(...ys)-cy)+r+.02;
  const F=forma((x,y,Z)=>{const a=atan2(y-raiz[1],x-raiz[0]),l=hypot(x-raiz[0],y-raiz[1]),s=sin(a*n);return smax(f(x,y)-r+.007*s*paso(.05,.13,l),abs(Z)-g*(1.1-.35*paso(0,.18,l))-.0024*s,.007)*.8;},[cx,cy,0],R);
  return gi||z?girada({f:(x,y,Z)=>F.f(x,y,Z-z),c:[cx,cy,z],r:R},[gi,0,0],[cx,ys[0],z]):F;};
const radios=(raiz,a,b,n=24)=>(x,y)=>mez(a,b,clamp(.5+.55*sin(atan2(y-raiz[1],x-raiz[0])*n),0,1)*.75);
/** Escamas: filas al tresbolillo con el borde marcado. */
const escama=(x,y,a=.046,b=.036)=>{const v=y/b,r=round(v),u=x/a+(((r%2)+2)%2)*.5,dx=u-round(u),dy=v-r,q=hypot(dx*1.05+.12,dy);return paso(.36,.52,q);};
const OJO=hx('#fffdf4'),NEG=hx('#2b1a22');
/** Dos ojos saltones con brillo: capa blanca y pupilas de grano. */
const ojos=(x,y,z,r,{caido=0,col=OJO}={})=>[{id:'o',h:.007,col,rug:.18,hundido:.001,partes:[-1,1].map(s=>P(esfera([x,y,s*z],r),0,0))},[-1,1].flatMap(s=>[{p:[x+r*.30,y+r*.04-caido,s*(z+r*.86)],n:[.34,0,s],r:[r*.60,r*.20,r*.66],col:NEG,fino:1,rug:.1},{p:[x+r*.46,y+r*.32-caido,s*(z+r*.98)],n:[.34,.3,s],r:[r*.20,r*.08,r*.20],col:OJO,fino:1,rug:.1}])];
const boca=(x,y,r,col)=>({id:'b',h:.0065,col,rug:.55,hundido:.001,partes:[P(rosca([x,y,0],r,r*.52,[0,0,PI/2-.12]),0,0)]});
const mofletes=(x,y,z,col)=>[-1,1].map(s=>({p:[x,y,s*z],n:[.35,0,s],r:[.024,.006,.018],col,fino:1,rug:1}));

function trucha(){
  const f=junta(.07,huevo([.085,0,0],[.205,.122,.098]),huevo([.215,-.012,0],[.095,.086,.075]),huevo([-.11,.006,0],[.175,.072,.055])),raD=[.02,.05,0],raP=[.07,-.07,0];
  const col=(x,y,z)=>{const c=mez(hx('#fff2dc'),hx('#8fae93'),paso(-.055,.030,y+.010*sin(x*18)));return mez(mez(mez(c,hx('#4f7a68'),paso(.045,.115,y)*.85),hx('#ff9a8c'),paso(.034,.012,abs(y-.004-.02*x))*paso(-.27,-.18,x)*paso(.24,.16,x)*.92),hx('#5f8a76'),paso(.010,.003,abs(hypot(x-.045,y*.9)-.105))*paso(.12,.135,x)*.8);};
  const [o,gr]=ojos(.205,.040,.050,.036);
  const mot=siembra(f.f,{n:34,centro:[.0,.03,0],radio:.3,semilla:12,vale:(p)=>p[1]>.030&&p[0]<.15,r:[.0115,.0035,.0095],cols:[hx('#33504a'),hx('#3f6156')],sep:.030});
  return suelto([{id:'c',h:.0105,col,rug:.34,wc:.2,partes:[P(f,0,0)]},
    {id:'a',h:.0085,col:(x,y,z)=>y>.03?radios(raD,hx('#c5a878'),hx('#8d7a58'))(x,y):radios(raP,hx('#ffb492'),hx('#e5795f'))(x,y),rug:.5,hundido:.002,partes:[P(aleta([[.09,.09],[.035,.175],[-.035,.160],[-.055,.085]],raD),0,0),P(aleta([[-.085,-.045],[-.135,-.108],[-.165,-.095],[-.150,-.035]],[-.09,-.02]),0,0),P(aleta([[.115,-.060],[.045,-.130],[.005,-.115],[.055,-.052]],raP,{z:.072,gi:-.75}),0,0),P(aleta([[.115,-.060],[.045,-.130],[.005,-.115],[.055,-.052]],raP,{z:-.072,gi:.75}),0,0)]},
    o,boca(.302,-.022,.019,hx('#d9705c'))],[...gr,...mot,...mofletes(.185,-.018,.071,hx('#ff8d78'))]);
}
const colaDe=(a,b,k=1,ab=.135)=>()=>suelto([{id:'c',h:.0085,col:radios([.06,0],hx(a),hx(b),30),rug:.5,partes:[P(junta(.03,aleta([[.035,.018],[-.055,.070*k],[-.150,ab],[-.112,.018],[-.112,-.018],[-.150,-ab],[-.055,-.070*k],[.035,-.018]],[.06,0],{n:30,g:.0095}),huevo([.012,0,0],[.055,.034,.026])),0,0)]}],[],{luz:.1});

function barbo(){
  const f=junta(.075,huevo([.075,0,0],[.225,.128,.112]),huevo([.235,-.018,0],[.110,.092,.090]),huevo([-.125,.004,0],[.190,.078,.062])),raD=[.02,.05,0],raP=[.07,-.07,0];
  const col=(x,y,z)=>{const c=mez(hx('#ffefc6'),hx('#d59b45'),paso(-.075,.020,y));return mez(mez(c,hx('#9a6428'),paso(.050,.125,y)*.8),hx('#7d4a1e'),escama(x,y)*paso(.17,.12,x)*paso(-.10,-.03,y)*.55);};
  const [o,gr]=ojos(.215,.046,.060,.034,{caido:.004});
  const big=(s,x,y,l,k)=>churro([[x,y,s*.045,.011],[x+.030,y-.030*k,s*.070,.009],[x+.018,y-.075*l,s*.084,.0075],[x+.036,y-.108*l,s*.092,.006]],.003);
  return suelto([{id:'c',h:.0105,col,rug:.4,wc:.2,partes:[P(f,0,0)]},{id:'l',h:.0075,col:hx('#e58a6a'),rug:.5,hundido:.001,partes:[P(huevo([.335,-.018,0],[.030,.019,.046]),0,0),P(huevo([.322,-.050,0],[.028,.017,.040]),0,.006)]},
    {id:'g',h:.0065,col:hx('#a86a30'),rug:.6,hundido:.001,partes:[P(big(-1,.305,-.030,1,1),0,0),P(big(1,.305,-.030,1,1),0,0),P(big(-1,.262,-.058,.75,1),0,0),P(big(1,.262,-.058,.75,1),0,0)]},
    {id:'a',h:.0085,col:(x,y,z)=>radios(y>.03?raD:raP,hx('#f0a04c'),hx('#b8602c'))(x,y),rug:.5,hundido:.002,partes:[P(aleta([[.075,.100],[.045,.205],[-.020,.165],[-.050,.085]],raD),0,0),P(aleta([[-.09,-.05],[-.140,-.118],[-.172,-.100],[-.155,-.035]],[-.09,-.02]),0,0),P(aleta([[.120,-.070],[.050,-.145],[.005,-.125],[.055,-.055]],raP,{z:.084,gi:-.8}),0,0),P(aleta([[.120,-.070],[.050,-.145],[.005,-.125],[.055,-.055]],raP,{z:-.084,gi:.8}),0,0)]},o],[...gr,...mofletes(.175,-.012,.098,hx('#f08a5a'))]);
}
function dorada(){
  const f=junta(.075,huevo([.055,.010,0],[.200,.172,.092]),huevo([.190,-.014,0],[.100,.098,.078]),huevo([-.125,.006,0],[.150,.080,.052])),raD=[.03,.02,0],raP=[.05,-.09,0];
  const col=(x,y,z)=>{const c=mez(hx('#fff3cc'),hx('#ffc03a'),paso(-.115,.000,y));return mez(mez(c,hx('#f08a1e'),paso(.050,.165,y)*.85),hx('#d9720f'),escama(x,y,.044,.036)*paso(.13,.08,x)*paso(-.13,-.05,y)*.5);};
  const pin=[];for(let i=0;i<=8;i++){const t=i/8,x=.150-.255*t;pin.push([x,.155+.060*sin(t*PI)+.024*(i%2)+.012]);}
  const [o,gr]=ojos(.182,.040,.056,.037);
  return suelto([{id:'c',h:.0105,col,rug:.22,wc:.2,brillo:.1,partes:[P(f,0,0)]},{id:'a',h:.0085,col:(x,y,z)=>radios(y>.02?raD:raP,hx('#ff8a3c'),hx('#d9481c'))(x,y),rug:.45,hundido:.002,partes:[P(aleta([[.150,.100],...pin,[-.105,.085]],raD,{n:30}),0,0),P(aleta([[-.030,-.120],[-.075,-.190],[-.125,-.165],[-.130,-.060]],[-.04,-.04]),0,0),P(aleta([[.105,-.050],[.030,-.115],[-.010,-.095],[.045,-.030]],raP,{z:.080,gi:-.7}),0,0),P(aleta([[.105,-.050],[.030,-.115],[-.010,-.095],[.045,-.030]],raP,{z:-.080,gi:.7}),0,0)]},
    {id:'f',h:.0075,col:hx('#fff0b0'),rug:.2,hundido:.002,partes:[P(huevo([.232,.045,0],[.030,.040,.040],[0,0,.55]),0,0)]},o,boca(.288,-.028,.019,hx('#e2632c'))],[...gr,...mofletes(.150,-.018,.082,hx('#ff7a4a'))]);
}
// La anguila es una cabeza, una ristra de vueltas y una punta.
const LOMO=hx('#4c7560'),LOMO2=hx('#2f5347'),VIE=hx('#f4e6b4');
const piel=(x,y,z)=>mez(mez(VIE,LOMO,paso(-.030,-.006,y)),LOMO2,clamp(paso(.012,.040,y)*.7+paso(.45,.75,ruido(x*22+4,y*22,z*22))*.5,0,1));
function anguilacab(){
  const f=junta(.05,huevo([.030,0,0],[.092,.062,.064]),huevo([.100,-.010,0],[.062,.038,.050]),dedo([-.09,0,0],[.02,0,0],.050,.056)),[o,gr]=ojos(.052,.040,.038,.026,{caido:.002});
  return suelto([{id:'c',h:.0085,col:piel,rug:.2,brillo:.1,partes:[P(f,0,0)],quita:[P(churro([[.150,-.016,-.034,.006],[.166,-.020,0,.006],[.150,-.016,.034,.006]],.002),0,.004)]},{id:'a',h:.0075,col:radios([-.01,-.02],hx('#7fa886'),hx('#426b57')),rug:.4,hundido:.001,partes:[P(aleta([[-.005,-.015],[-.070,-.060],[-.085,-.030],[-.040,.005]],[.01,-.01],{z:.056,gi:-.6,r:.008}),0,0),P(aleta([[-.005,-.015],[-.070,-.060],[-.085,-.030],[-.040,.005]],[.01,-.01],{z:-.056,gi:.6,r:.008}),0,0)]},o],[...gr,...mofletes(.082,-.004,.047,hx('#f0907a'))].concat([-1,1].map(s=>({p:[.158,.004,s*.016],n:[1,.4,s*.3],r:[.005,.003,.005],col:LOMO2}))));
}
const anguilacue=()=>suelto([{id:'c',h:.0095,col:piel,rug:.2,brillo:.1,partes:[P(dedo([0,0,0],[-.095,0,0],.050,.050),0,0)]},{id:'a',h:.0085,col:hx('#5f8f72'),rug:.4,hundido:.002,partes:[P(forma((x,y,z)=>smax(max(-.110-x,x-.015),max(abs(z)-.007,abs(y-.050)-.020-.004*sin(x*66)),.006),[-.05,.05,0],.09),0,0)]}],[],{luz:.1});
const anguilacol=()=>suelto([{id:'c',h:.0085,col:piel,rug:.2,partes:[P(dedo([0,0,0],[-.17,.0,0],.050,.012),0,0)]},{id:'a',h:.0085,col:radios([.02,0],hx('#6fa083'),hx('#426b57')),rug:.4,hundido:.002,partes:[P(aleta([[.0,.052],[-.110,.062],[-.215,.012],[-.215,-.012],[-.110,-.056],[0,-.050]],[.04,0],{r:.010,n:20}),0,0)]}],[],{luz:.1});
function cangrejo(){
  const f=forma((x,y,z)=>{const w=huevo([0,.110,-.005],[.190,.098,.140]).f(x,y,z),d=sin(atan2(z,x)*14)*.004*paso(.10,.17,hypot(x,z));return w+d-.004*ruido(x*24,y*24,z*24);},[0,.11,0],.21),tri=huevo([0,.055,0],[.150,.050,.115]);
  const col=(x,y,z)=>{const n=ruido(x*13+2,y*13,z*13);return mez(mez(hx('#f06a44'),hx('#c23f28'),paso(.10,.19,y)*.7),hx('#ffb27a'),paso(.30,.6,n)*.65);};
  const pata=(s,i)=>{const z=-.085+i*.075,k=1-abs(i-1)*.12;return churro([[s*.13,.085,z*.8,.026],[s*(.215*k),.125,z*1.15,.022],[s*(.265*k),.060,z*1.45,.017],[s*(.285*k),.006,z*1.6,.008]],.004);};
  const patas=[];for(const s of [-1,1])for(let i=0;i<3;i++)patas.push(P(pata(s,i),0,0));
  const tallo=[-1,1].map(s=>P(dedo([s*.050,.180,.095],[s*.060,.250,.105],.017,.015),0,.008)),bo=churro([[-.040,.092,.140,.007],[0,.080,.147,.007],[.040,.092,.140,.007]],.002);
  return suelto([{id:'c',h:.0105,col,rug:.4,wc:.2,partes:[P(f,0,0),...tallo],quita:[P(bo,0,.004)]},{id:'t',h:.012,col:hx('#ffd9ac'),rug:.6,hundido:.002,partes:[P(tri,0,0)]},{id:'p',h:.0095,col:(x,y,z)=>mez(hx('#ffc48e'),hx('#d94f32'),paso(.02,.09,y)),rug:.45,hundido:.003,partes:patas},{id:'o',h:.0075,col:OJO,rug:.18,hundido:.001,partes:[-1,1].map(s=>P(esfera([s*.063,.272,.108],.034),0,0))}],
    [...[-1,1].flatMap(s=>[{p:[s*.066,.274,.139],n:[s*.1,.05,1],r:[.019,.006,.021],col:NEG,fino:1,rug:.1},{p:[s*.066+.007,.285,.143],n:[0,.2,1],r:[.0065,.003,.0065],col:OJO,fino:1,rug:.1}]),...[-1,1].map(s=>({p:[s*.098,.108,.112],n:[s*.6,.1,.8],r:[.022,.006,.016],col:hx('#ff9e86'),fino:1,rug:1}))]);
}
/** La pinza derecha, con el hombro en el origen. La izquierda es su espejo. */
function cangrepinza(){
  const br=churro([[0,0,0,.028],[.075,.045,.030,.026],[.105,.095,.085,.028]],.006),g=girada(junta(.03,huevo([.105,.140,.125],[.056,.072,.052])),[.35,0,-.15],[.105,.120,.110]);
  const ded=[churro([[.075,.180,.135,.030],[.055,.240,.155,.022],[.085,.285,.165,.010]],.003),churro([[.135,.180,.135,.026],[.165,.235,.150,.019],[.135,.280,.162,.009]],.003)];
  return suelto([{id:'c',h:.009,col:(x,y,z)=>mez(mez(hx('#f06a44'),hx('#c23f28'),paso(.10,.0,y)*.6),hx('#fff0d6'),paso(.235,.275,y)),rug:.4,partes:[P(br,0,0),P(g,0,.03),...ded.map(d=>P(d,0,.022))]}],[],{luz:.1});
}
export const PECES={trucha,barbo,dorada,cangrejo,cangrepinza,anguilacab,anguilacue,anguilacol,truchacola:colaDe('#ffb08a','#a9785c'),barbocola:colaDe('#f0a04c','#b8602c',1.1,.140),doradacola:colaDe('#ff8a3c','#d9481c',1.1,.150)};
