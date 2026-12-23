// La despensa: cada ingrediente se reconoce por la silueta, aunque mida un dedo. Miran a +z.
import {smin,smax,clamp,paso,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita,corta,crece,rugoso,girada,movida} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,toca,siembra} from './obra.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,pow}=Math;
const forma=(f,c,r)=>({f,c,r});
const suelto=(capas,granos=[],o={})=>({aire:1,h:.03,luz:.4,capas,granos,...o});
const tela=(a,b,s=1)=>(x,y,z)=>mez(a,b,clamp(.42+.55*ruido(x*3+s,y*3,z*3),0,1));
const LATON=hx('#e8b23c');

/** Saco atado: panza que apoya, cuello estrecho y volante con pliegues. */
function saco({a=1,b=1,s=0}={}){
  const cuerpo=rugoso(junta(.15,huevo([0,-.25,0],[.50*a,.35*b,.37]),bloque([0,-.41,0],[.46*a,.17,.33],.13),huevo([.02,.05*b,0],[.29*a,.22,.23])),(x,y,z)=>{const t=paso(-.30,.24,y),q=atan2(z,x);return -.016*t*cos(q*7+s+sin(q*2))+.010*ruido(x*4+s,y*4,z*4);},.03);
  const boca=forma((x,y,z)=>{const q=atan2(z,x),d=hypot(x,z*1.12),t=clamp((y-.20*b)/.30,0,1),r=.13+.17*pow(t,1.15)+(.010+.036*t)*cos(q*7+s+sin(q*2)*1.2),h=smax(d-r,abs(y-.345*b)-.165-.02*cos(q*3+s),.035);return smax(h,-smax(d-r+.05,.33-y,.03),.02)*.72;},[0,.35*b,0],.48);
  return {cuerpo,boca,todo:junta(.03,cuerpo,boca)};
}
const cordel=(y,col,s=1)=>({id:'k',h:.02,col,rug:.8,partes:[P(rosca([0,y,0],.142,.036),0,0),P(rosca([0,y-.055,0],.150,.030),0,.01),P(huevo([.10*s,y-.02,.20],[.115,.055,.045],[0,0,.55*s]),0,.02),P(huevo([-.10*s,y-.02,.20],[.115,.055,.045],[0,0,-.55*s]),0,.02),P(churro([[.02,y-.05,.21,.026],[.08*s,y-.15,.245,.022],[.06*s,y-.25,.27,.026]],.01),0,.02),P(churro([[-.02,y-.05,.21,.026],[-.09*s,y-.13,.245,.022],[-.13*s,y-.21,.27,.026]],.01),0,.02)]});
const caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
const espiga=(x,y,e)=>{let d=max(abs(x)-.020*e,abs(y+.10*e)-.34*e);for(let i=0;i<3;i++)for(const s of [-1,1]){const cx=s*.10*e,cy=(.26-i*.18)*e,a=s*.62,X=(x-cx)*cos(a)-(y-cy)*sin(a),Y=(x-cx)*sin(a)+(y-cy)*cos(a);d=min(d,(hypot(X/.066,Y/.125)-e)*.066);}return min(d,(hypot(x/.066,(y-.42*e)/.12)-e)*.066);};
/** Un parche cosido sobre la panza, con el dibujo en relieve. */
function parche(c,y,w,h,col,hilo,dib,e=.026){
  const f2=(x,Y)=>caja2(x,Y-y,w,h,.07),l=[{id:'p',h:.022,col,rug:.9,hundido:.006,partes:[P(forma((x,Y,z)=>smax(smax(c.f(x,Y,z)-e,f2(x,Y),.02),-z,.02),[0,y,.3],w+h),0,0)]}];
  if(dib)l.push({id:'d',h:.016,col:hilo,rug:.7,hundido:.003,partes:[P(forma((x,Y,z)=>smax(smax(c.f(x,Y,z)-e-.022,dib(x,Y-y),.01),-z,.02),[0,y,.35],w+h),0,0)]});
  const g=[];for(let i=0;i<26;i++){const t=i/26*(w+h)*4,k=.028;let x,Y;const W=w-k,H=h-k;let u=t%((W+H)*4);if(u<2*W){x=-W+u;Y=H;}else if(u<2*W+2*H){x=W;Y=H-(u-2*W);}else if(u<4*W+2*H){x=W-(u-2*W-2*H);Y=-H;}else{x=-W;Y=-H+(u-4*W-2*H);}const q=toca((a,b,z)=>c.f(a,b,z)-e,[x,Y+y,1.4],[0,0,-1]);if(q)g.push({p:q.p,n:q.n,r:abs(x)>=W-.001?[.008,.008,.020]:[.020,.008,.008],giro:0,col:hilo,rug:.9});}
  return [l,g];
}
const montonHarina=(x,z,r,col)=>({id:'m',h:.024,col,rug:1,partes:[P(rugoso(huevo([x,-.575,z],[r,r*.42,r*.72]),(a,b,c)=>ruido(a*7,b*7,c*7)*.022,.03),0,0)]});

export const DESPENSA={
  harina(){
    const s=saco(),[l,g]=parche(s.cuerpo,-.27,.225,.205,hx('#2f7ba4'),hx('#fff0c0'),(x,y)=>espiga(x,y,.36));
    return suelto([{id:'s',col:tela(hx('#fffaf0'),hx('#ecdcbd')),rug:.96,partes:[P(s.cuerpo,0,0),P(s.boca,0,.03)]},cordel(.205,hx('#d8543c')),...l,montonHarina(.36,.30,.20,hx('#fffdf6')),montonHarina(-.40,.22,.12,hx('#fffdf6'))],g);
  },
  // Saco abierto, con el borde vuelto y la pala dentro.
  integral(){
    const cuerpo=rugoso(junta(.14,huevo([0,-.27,0],[.52,.34,.38]),bloque([0,-.40,0],[.47,.18,.34],.13),huevo([0,.0,0],[.44,.20,.33])),(x,y,z)=>.010*ruido(x*4+7,y*4,z*4),.02);
    const borde=forma((x,y,z)=>{const a=atan2(z,x),R=.415+.02*cos(a*3+1),d=hypot(x,z*1.28);return (hypot(d-R,(y-.13-.018*sin(a*4))*.86)-.082-.012*cos(a*9))*.85;},[0,.13,0],.56);
    const dentro=forma((x,y,z)=>(hypot(x/.42,(y-.10)/(.24),z/.32)-1)*.22-.014*ruido(x*9,y*9,z*9),[0,.12,0],.46);
    const [l,g]=parche(cuerpo,-.30,.215,.185,hx('#c24a30'),hx('#ffe3a4'),(x,y)=>min(espiga((x-.07)*cos(.3)-y*sin(.3),(x-.07)*sin(.3)+y*cos(.3),.30),espiga((x+.07)*cos(-.3)-y*sin(-.3),(x+.07)*sin(-.3)+y*cos(-.3),.30)));
    const pala=girada(junta(.03,dedo([0,.30,0],[0,.62,0],.045,.055),quita(huevo([0,.12,0],[.16,.20,.12]),huevo([0,.14,.09],[.125,.17,.10]),.01)),[.25,-.3,-.42],[0,.2,0]);
    return suelto([{id:'s',col:tela(hx('#e8bf7c'),hx('#c8924e'),3),rug:.97,partes:[P(cuerpo,0,0),P(borde,0,.04)]},{id:'h',h:.026,col:(x,y,z)=>mez(hx('#d9ab74'),hx('#a87343'),.5+.5*ruido(x*22,y*22,z*22)),rug:1,partes:[P(dentro,0,0)]},...l,
      {id:'c',h:.022,col:hx('#9a5c33'),rug:.6,partes:[P(movida(pala,[.12,.14,.02]),0,0)]}],g.concat(siembra(dentro.f,{n:16,centro:[0,.12,0],radio:.6,semilla:6,vale:(p,n)=>n[1]>.6,r:[.020,.010,.013],cols:[hx('#7d4a26'),hx('#f0cf98')],sep:.07})));
  },
  // El de centeno es bajo, oscuro y va de lado.
  centeno(){
    const s=saco({a:1.08,b:.86,s:2}),[l,g]=parche(s.cuerpo,-.30,.24,.175,hx('#6d3c56'),hx('#f3cf8c'),(x,y)=>min(espiga(x,y,.31),espiga((x-.115)*cos(.34)-(y+.01)*sin(.34),(x-.115)*sin(.34)+(y+.01)*cos(.34),.26),espiga((x+.115)*cos(-.34)-(y+.01)*sin(-.34),(x+.115)*sin(-.34)+(y+.01)*cos(-.34),.26)));
    const gr=[];for(const [x,z,q] of [[.38,.34,.4],[.22,.44,1.3],[-.36,.36,2.2],[.48,.20,.9]])gr.push({p:[x,-.555,z],n:[0,1,0],r:[.062,.032,.030],giro:q,col:hx('#a9764a'),fino:1,rug:.6});
    return suelto([{id:'s',col:tela(hx('#9c6c4a'),hx('#74492f'),5),rug:.97,partes:[P(s.cuerpo,0,0),P(s.boca,0,.03)]},cordel(.172,hx('#e9b04a'),-1),...l],g.concat(gr));
  },
  // Dado de levadura fresca: se le ha roto una esquina y está a medio envolver.
  levadura(){
    const G=[.16,-.42,.05],b0=bloque([0,.02,0],[.42,.42,.36],.045),roto=rugoso(huevo([.44,.50,.34],[.30,.26,.30]),(x,y,z)=>ruido(x*9,y*9,z*9)*.06,.08);
    const b=girada(quita(rugoso(b0,(x,y,z)=>ruido(x*11,y*11,z*11)*.010,.012),roto,.02),G);
    const pa=girada(forma((x,y,z)=>{const e=b0.f(x,y,z)-.022,bo=y+.02+.05*sin(x*9+z*4)+.03*sin(z*13);return smax(smax(e,bo,.015),-(b0.f(x,y,z)+.03),.01);},[0,-.2,0],.75),G);
    const faja=girada(forma((x,y,z)=>smax(b0.f(x,y,z)-.036,abs(y+.21)-.115,.012),[0,-.2,0],.75),G),sello=girada(forma((x,y,z)=>smax(smax(b0.f(x,y,z)-.054,hypot(x,y+.21)-.150,.01),-z,.02),[0,-.2,.36],.3),G);
    const bur=siembra(b.f,{n:14,centro:[0,.1,0],radio:.9,semilla:3,vale:(p,n)=>p[1]>.12&&n[1]>-.2,r:[.030,.018,.030],cols:[hx('#fff2cf'),hx('#d9b887')],sep:.13});
    return suelto([{id:'b',h:.026,col:(x,y,z)=>mez(hx('#f7e6bd'),hx('#dcbd8a'),clamp(.4+.6*ruido(x*6,y*6,z*6),0,1)),rug:.97,partes:[P(b,0,0)]},{id:'p',h:.024,col:(x,y,z)=>mez(hx('#8fcac4'),hx('#5fa39e'),.5+.5*ruido(x*3,y*3,z*3)),rug:.7,partes:[P(pa,0,0)]},{id:'f',h:.022,col:hx('#dc4f38'),rug:.6,partes:[P(faja,0,0)],hundido:.004},{id:'s',h:.018,col:hx('#fff3d2'),rug:.7,partes:[P(sello,0,0)],hundido:.003}],bur);
  },
  // Pastilla de mantequilla en su papel, con una loncha ya cortada.
  mantequilla(){
    const G=[.30,-.46,0],o=[0,-.1,0],taco1=bloque([-.12,-.10,0],[.44,.235,.27],.045),lon=girada(bloque([.42,-.12,0],[.055,.225,.265],.035),[0,0,-.34],[.42,-.32,0]);
    const riz=churro([[-.34,.15,.02,.055],[-.20,.21,.04,.072],[-.05,.30,.03,.075],[.02,.42,0,.066],[-.10,.48,-.02,.055],[-.19,.40,-.01,.045],[-.12,.34,.01,.036]],.012);
    const papel=forma((x,y,z)=>{const s=.030*sin(x*7+z*5)+.10*pow(max(0,abs(x*.9+z*.35)-.42),1.0)*1.6+.05*max(0,abs(z)-.30)*3;return smax(abs(y+.355-s)-.016,caja2(x,z,.70,.44,.05),.01)*.75;},[0,-.32,0],.95);
    const col=(x,y,z,nx,ny,nz)=>mez(mez(hx('#ffe684'),hx('#ffcf4a'),paso(.2,-.8,ny)),hx('#fff6bf'),paso(.4,.95,ny)*.6);
    return suelto([{id:'m',h:.026,col,rug:.38,partes:[P(girada(taco1,G,o),0,0),P(girada(lon,G,o),0,0),P(girada(riz,G,o),0,.02)]},{id:'p',h:.026,col:(x,y,z)=>mez(hx('#fffaf0'),hx('#d4e6e2'),paso(.38,.42,abs(((x*2.4+z*2.4+20)%1)-.5))*.8),rug:.9,partes:[P(girada(papel,G,o),0,0)]}]);
  },
  // Azucarero de peltre con los terrones por encima.
  azucar(){
    const bol=forma((x,y,z)=>{const d=hypot(x,z),r=.24+.26*pow(clamp((y+.55)/.50,0,1),.62);return smax(smax(d-r,abs(y+.30)-.27,.03),-smax(d-r+.05,-(y+.44),.02),.02)*.8;},[0,-.30,0],.62),labio=rosca([0,-.035,0],.485,.036),asa=k=>girada(rosca([0,0,0],.13,.034,[PI/2,0,0]),[0,0,0]);
    const T=[[-.21,.02,.17,.17,[.1,.3,.12]],[.17,.03,.20,.17,[-.12,-.5,-.10]],[-.02,.03,-.16,.18,[.2,.9,.1]],[.30,.03,-.10,.15,[.1,.2,-.3]],[-.32,.02,-.10,.15,[0,.6,.3]],[-.02,.29,.05,.175,[.22,.62,-.14]]];
    const col=(x,y,z,nx,ny,nz)=>mez(mez(hx('#d5e2ee'),hx('#ffffff'),paso(-.4,.7,ny*.7+nz*.5+nx*-.2)),hx('#ffffff'),.4*max(0,ruido(x*40,y*40,z*40)));
    return suelto([{id:'b',h:.028,col:(x,y,z)=>mez(hx('#5b9dc0'),hx('#4386ab'),.5+.5*ruido(x*3,y*3,z*3)),rug:.30,partes:[P(bol,0,0),P(taco([0,-.56,0],.235,.035,.02),0,.02),P(movida(asa(),[.56,-.18,0]),0,.02),P(movida(asa(),[-.56,-.18,0]),0,.02)]},{id:'l',h:.022,col:hx('#fff6e4'),rug:.3,partes:[P(labio,0,0)],hundido:.01},
      ...T.map(([x,y,z,r,g],i)=>({id:'t'+i,h:.024,col,rug:.8,partes:[P(rugoso(bloque([x,y,z],[r,r,r],.03,g),(a,b,c)=>ruido(a*26,b*26,c*26)*.006,.008),0,0)]}))]);
  },
  // Tableta a medio desenvolver, con su mordisco.
  chocolate(){
    const G=[.10,-.20,.16],w=.40,h=.60,on=(x,y)=>{const u=((x+w)/(w*2)*3)%1,v=((y+h)/(h*2)*5)%1;return min(paso(0,.14,min(u,1-u)),paso(0,.18,min(v,1-v)));};
    const mor=junta(.0,esfera([.40,.60,0],.155),esfera([.24,.66,0],.115),esfera([.47,.42,0],.115));
    const tab=quita(forma((x,y,z)=>smax(caja2(x,y,w,h,.05),abs(z)-.055-.042*on(x,y),.03)*.8,[0,0,0],.75),mor,.012);
    const env=forma((x,y,z)=>smax(max(caja2(x,y,w+.028,h+.028,.05),abs(z)-.118),y+.10+.0*x,.012),[0,-.3,0],.7),plata=forma((x,y,z)=>smax(max(caja2(x,y,w+.018,h+.018,.05),abs(z)-.108+.012*sin(x*34)*paso(-.12,.0,y)),y-.015-.035*abs(((x*6+20)%1)-.5)*2,.01),[0,-.2,0],.8);
    const eti=forma((x,y,z)=>smax(hypot(x,y+.36)-.17,abs(z)-.134,.01),[0,-.36,0],.24),dib=forma((x,y,z)=>smax(espiga(x,y+.36,.30),abs(z)-.150,.008),[0,-.36,0],.24);
    const g=s=>girada(s,G);
    return suelto([{id:'t',h:.024,col:(x,y,z,nx,ny,nz)=>mez(hx('#6d3a25'),hx('#8e5233'),clamp(.35+.5*nz+.2*ruido(x*5,y*5,z*5),0,1)),rug:.30,partes:[P(g(tab),0,0)]},{id:'p',h:.024,col:(x,y,z)=>mez(hx('#ffe08a'),hx('#d8a13a'),.5+.5*ruido(x*14,y*14,z*14)),rug:.24,partes:[P(g(plata),0,0)],hundido:.006},{id:'e',h:.026,col:(x,y,z)=>mez(hx('#d1432f'),hx('#b2311f'),.5+.5*ruido(x*3,y*3,z*3)),rug:.55,partes:[P(g(env),0,0)],hundido:.004},{id:'o',h:.02,col:hx('#fff0ce'),rug:.7,partes:[P(g(eti),0,0)],hundido:.003},{id:'d',h:.014,col:hx('#a4602f'),partes:[P(g(dib),0,0)],hundido:.002}]);
  },
  // Cucurucho de pipas, lino y sésamo.
  semillas(){
    const G=[.0,0,-.10],R=y=>.045+.36*clamp((y+.62)/.74,0,1);
    const cono=girada(forma((x,y,z)=>{const a=atan2(z,x),d=hypot(x,z),r=R(y)+.010*((a/(PI*2)+1.2)%1),t=.13+.05*sin(a+.8);return smax(smax(d-r,y-t,.012),-(y+.64),.012)*.88;},[0,-.25,0],.62),G);
    const mont=girada(rugoso(huevo([0,.12,0],[.375,.235,.375]),(x,y,z)=>ruido(x*10,y*10,z*10)*.02,.03),G);
    const N=siembra(mont.f,{n:150,centro:mont.c,radio:.7,semilla:11,vale:(p,n)=>n[1]>-.05&&p[1]>.10,r:az=>az()<.55?[.062,.024,.034]:[.036,.018,.024],cols:[hx('#3b2a26'),hx('#5a443a'),hx('#fff0c9'),hx('#e7b765'),hx('#a86a34'),hx('#8aa05a')],sep:.052,hunde:.2}).map(g=>({...g,fino:1}));
    const suelta=[[.42,-.60,.18,.5],[.30,-.60,.32,1.7],[-.36,-.60,.26,2.6]].map(([x,y,z,q],i)=>({p:[x,y,z],n:[0,1,0],r:[.060,.024,.034],giro:q,col:[hx('#3b2a26'),hx('#e7b765'),hx('#5a443a')][i],fino:1,rug:.5}));
    return suelto([{id:'c',h:.021,wc:2.2,error:.0004,col:(x,y,z)=>{const a=atan2(z,x)/(PI*2)*10+y*.9;return mez(hx('#fff4d8'),hx('#4f9a68'),paso(.21,.29,abs(((a+40)%1)-.5)));},rug:.9,partes:[P(cono,0,0)]},{id:'m',h:.03,col:hx('#6b4a32'),rug:.8,partes:[P(mont,0,0)]}],N.concat(suelta));
  },
  // Ramita con tres aceitunas.
  aceitunas(){
    const ac=(c,r,g)=>quita(huevo(c,r,g),huevo([c[0]+.02,c[1]-r[1]*.92,c[2]+r[2]*.42],[.055,.05,.05]),.02),v=(a,b)=>(x,y,z,nx,ny,nz)=>mez(a,b,clamp(.45+.5*ny+.25*ruido(x*5,y*5,z*5),0,1));
    const hoja=(x,y,z,l,g,gy=0)=>girada(galleta([x,y+l*.5,z],(X,Y)=>{const t=clamp(Y/l+.5,0,1);return (abs(X)-l*.20*pow(max(0,sin(t*PI)),.75))*.8+max(0,abs(Y)-l*.5);},.020,.014,l*.6),[gy,0,g],[x,y,z]);
    return suelto([{id:'r',h:.022,col:hx('#7d5a34'),rug:.8,partes:[P(churro([[-.50,.42,-.05,.036],[-.20,.36,.0,.032],[.12,.30,.02,.028],[.40,.40,.0,.018]],.012),0,0),P(churro([[-.20,.36,0,.024],[-.24,.22,.04,.022]],.01),0,.02),P(churro([[.12,.30,.02,.024],[.18,.12,.06,.022]],.01),0,.02),P(churro([[-.04,.33,.0,.022],[-.02,.06,.12,.02]],.01),0,.02)]},
      {id:'h',h:.022,col:(x,y,z,nx,ny,nz)=>mez(hx('#7fa35a'),hx('#c3d29a'),paso(.2,-.6,nz)),rug:.6,partes:[P(hoja(-.36,.40,0,.46,.75),0,0),P(hoja(.02,.33,-.04,.42,-.10,-.3),0,0),P(hoja(.34,.38,0,.44,-1.0),0,0),P(hoja(-.42,.40,.02,.34,2.0),0,0)]},
      {id:'a',h:.026,col:v(hx('#7f9a2e'),hx('#c6d052')),rug:.18,partes:[P(ac([-.27,-.10,.05],[.215,.29,.21],[0,0,-.16]),0,0)]},{id:'b',h:.026,col:v(hx('#6f8f2c'),hx('#b4c647')),rug:.18,partes:[P(ac([.25,-.16,.07],[.22,.295,.215],[0,0,.18]),0,0)]},{id:'n',h:.026,col:v(hx('#3a2b44'),hx('#6f5570')),rug:.16,partes:[P(ac([.0,-.30,.24],[.205,.27,.20],[0,0,.04]),0,0)]}]);
  },
  // Una nuez entera y media abierta, con su carne.
  nueces(){
    const cas=(x,y,z)=>.022*pow(abs(sin(atan2(z,x)*5+ruido(x*5,y*5,z*5)*2.6+y*3)),.6)+.018*ruido(x*9,y*9,z*9);
    const ent=girada(junta(.02,rugoso(huevo([-.19,.13,-.10],[.35,.40,.35]),(x,y,z)=>cas(x+.19,y,z+.10),.04),rugoso(forma((x,y,z)=>smax(abs(x+.19)-.032,hypot(y-.13,(z+.10)*1.10)-.425,.02),[-.19,.13,-.10],.46),()=>0)),[0,.5,.35],[-.19,.13,-.10]);
    const o=[.24,-.30,.20],G=[-.55,-.10,0],casc=girada(quita(rugoso(huevo(o,[.36,.31,.24]),(x,y,z)=>cas(x-o[0],y-o[1],z-o[2]),.04),forma((x,y,z)=>smax(-(z-o[2]-.02),hypot((x-o[0])/.300,(y-o[1])/.250)*.25-.25,.02),o,.5),.02),G,o);
    const medio=girada(quita(casc.f?rugoso(huevo(o,[.36,.31,.24]),(x,y,z)=>cas(x-o[0],y-o[1],z-o[2]),.04):casc,forma((x,y,z)=>o[2]+.05-z,[0,0,0],9),.014),G,o);
    const carne=girada(forma((x,y,z)=>{const X=x-o[0],Y=y-o[1],Z=z-o[2]-.05,a=atan2(Y,abs(X)),q=hypot(X/.275,Y/.235),r=(q-1)*.24+.045*sin(a*6+1)*paso(.3,1,q);const al=.085+.055*sin(a*4+q*8)*paso(.15,.45,q)-.10*(1-paso(.0,.055,abs(X)));return smax(r,abs(Z)-al,.03)*.7;},[o[0],o[1],o[2]+.05],.42),G,o);
    return suelto([{id:'e',h:.026,col:(x,y,z)=>mez(hx('#d9a263'),hx('#9a6233'),clamp(.45+.8*ruido(x*7,y*7,z*7),0,1)),rug:.72,partes:[P(ent,0,0)]},{id:'m',h:.024,col:(x,y,z,nx,ny,nz)=>mez(hx('#cf9656'),hx('#8f5a2e'),clamp(.45+.8*ruido(x*7+4,y*7,z*7),0,1)),rug:.72,partes:[P(medio,0,0)]},{id:'c',h:.022,col:(x,y,z)=>mez(hx('#ffe9bd'),hx('#e2b16c'),clamp(.30+.9*ruido(x*9,y*9,z*9),0,1)),rug:.6,partes:[P(carne,0,0)],hundido:.008}]);
  },
};
