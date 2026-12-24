// Objetos del obrador que hacen de interfaz y utensilios de cerca. Miran a +z.
import {smin,smax,clamp,paso,lerp,ruido,esfera,huevo,dedo,bloque,rosca,taco,churro,galleta,junta,quita,corta,crece,rugoso,girada,movida,escalada} from './sdf.mjs';
import {P} from './capa.mjs';
import {C,hx,mez,corteza,toca,siembra} from './obra.mjs';
import {DESPENSA} from './despensa.mjs';
import {TOSTADORA} from './tostadora.mjs';
import {ALBUM} from './album.mjs';
const {hypot,sin,cos,PI,abs,max,min,atan2,floor}=Math;
const forma=(f,c,r)=>({f,c,r});
const suelto=(capas,granos=[],o={})=>({aire:1,h:.03,luz:.4,capas,granos,...o});
const caja2=(x,y,a,b,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r;return min(max(u,v),0)+hypot(max(u,0),max(v,0))-r;};
/** Vetas de madera a lo largo de un eje. */
const madera=(a,b,o={})=>(x,y,z,nx,ny,nz)=>{const [u,v,w]=o.eje==='y'?[x,z,y]:o.eje==='z'?[x,y,z]:[y,z,x];const s=o.s||0,q=o.q||1;
  const an=sin((u*9+ruido(u*3*q+s,v*3*q,w*.8*q)*3.2)*2.2*q),f=ruido(u*34*q,v*34*q,w*2.6*q+s);return mez(a,b,clamp(.42+an*.30+f*.36+(o.canto?paso(.1,-.8,ny+nz)*.3:0),0,1));};
const trigo=(x,y,e)=>{ // espiga en el plano: distancia aproximada
  let d=max(abs(x)-.022*e,abs(y+.06*e)-.36*e);
  for(let i=0;i<4;i++)for(const s of [-1,1]){const cx=s*.085*e,cy=(.30-i*.145)*e,a=s*.62,X=(x-cx)*cos(a)-(y-cy)*sin(a),Y=(x-cx)*sin(a)+(y-cy)*cos(a);d=min(d,(hypot(X/.052,Y/.105)-e)*.052);}
  return min(d,(hypot(x/.055,(y-.42*e)/.10)-e)*.055);
};
const LAT=hx('#f2b63c'),LATO=hx('#b9731d'),LATC=hx('#ffe08a');

export const PIEZAS={
  ...DESPENSA,
  ...TOSTADORA,
  ...ALBUM,
  // Pinza de tender: dos palos y un muelle.
  pinza(){
    const p=s=>quita(junta(.02,bloque([s*.072,-.05,0],[.062,.52,.085],.03,[0,0,s*.055])),junta(.01,rosca([0,-.16,0],.07,.03,[PI/2,0,0]),bloque([0,-.60,0],[.05,.10,.2],.02,[0,0,.78])),.02);
    return suelto([{id:'a',col:madera(hx('#eec48a'),hx('#c98e4e'),{eje:'y',s:1,q:1.4}),partes:[P(p(-1),0,0)],rug:.7},{id:'b',col:madera(hx('#e9bb7e'),hx('#c08244'),{eje:'y',s:5,q:1.4}),partes:[P(p(1),0,0)],rug:.7},
      {id:'m',h:.02,col:hx('#8d8a92'),rug:.35,partes:[P(rosca([0,.10,0],.062,.028,[PI/2,0,0]),0,0),P(dedo([-.12,.16,.075],[.12,.16,.075],.018),0,0),P(dedo([-.12,.05,.075],[.12,.05,.075],.018),0,0)]}],[],{h:.022});
  },
  // Moneda del pueblo: canto gordo y una espiga en relieve.
  moneda(){
    const disco=taco([0,0,0],.5,.085,.045,[PI/2,0,0]),rel=forma((x,y,z)=>{const r=hypot(x,y);return smax(min(abs(r-.395)-.022,trigo(x,y+.02,.72)),abs(z)-.108,.02);},[0,0,0],.6);
    return suelto([{id:'c',h:.024,wc:.12,col:(x,y,z,nx,ny,nz)=>{const r=hypot(x,y),e=rel.f(x,y,abs(z));return mez(mez(LAT,LATO,paso(.03,.0,e)*0+paso(.44,.5,r)*.25+.18*ruido(x*8,y*8,z)),LATC,paso(.012,-.01,e)*.75);},rug:.26,partes:[P(disco,0,0),P(rel,0,.015)]}]);
  },
  // La misma, ligera: para cuando van a puñados.
  monedita(){const m=PIEZAS.moneda();m.capas[0].error=.0105;m.capas[0].wc=.05;return m;},
  // Corcho con ranura para la hucha.
  corcho(){return suelto([{id:'c',h:.03,col:(x,y,z)=>mez(hx('#d9a56a'),hx('#a4703c'),paso(.1,.8,ruido(x*13,y*13,z*13)+.35*ruido(x*31,y*31,z*31))*.8),rug:.95,partes:[P(taco([0,0,0],.36,.15,.05),0,0),P(taco([0,.13,0],.42,.075,.05),0,.03)],quita:[P(bloque([0,.2,.03],[.17,.2,.035],.02),0,.01)]}]);},
  // Bolsillo del delantal: lona gorda, vivo de cuadros y puntadas.
  bolsillo(){
    const f2=(x,y)=>{const w=.92-.10*paso(.1,-.8,y);return smax(caja2(x,y,w,.72,.24),y-.62-.05*cos(x*2.6),.05);};
    const cuerpo=forma((x,y,z)=>{const a=f2(x,y),e=.16+.13*paso(-.02,-.45,a)*(1-.45*paso(.2,.7,y))+.015*sin(x*7+y*3);return smax(a,abs(z)-e,.10)*.8;},[0,0,0],1.3);
    const banda=forma((x,y,z)=>smax(smax(f2(x,y)-.035,abs(z)-.30,.08),abs(y-.55-.045*cos(x*2.6))-.125,.04)*.8,[0,.5,0],1.2);
    const pun=[];for(let i=0;i<26;i++){const t=i/25*2-1,x=t*.76,y=-.60+.10*paso(.5,1,abs(t));const h=toca(cuerpo.f,[x,y,2],[0,0,-1]);if(h)pun.push({p:h.p,n:h.n,r:[.034,.013,.013],giro:0,col:C.glasa,rug:.9});}
    for(const s of [-1,1])for(let i=0;i<11;i++){const y=-.42+i*.082,h=toca(cuerpo.f,[s*(.80+.03*paso(-.4,.3,y)),y,2],[0,0,-1]);if(h)pun.push({p:h.p,n:h.n,r:[.013,.013,.034],giro:0,col:C.glasa,rug:.9});}
    const cua=(x,y)=>{const a=paso(.44,.5,abs((x*3.1+20)%1-.5)*0+abs(((x*3.1+20)%1)-.5)*2>.5?.5:.4),b=abs((((y-.05*cos(x*2.6))*4.0+20)%1)-.5)*2>.5?1:0;return a*.5+b*.5;};
    return suelto([{id:'c',h:.034,col:(x,y,z)=>mez(hx('#3f6d9e'),hx('#2f5480'),.5+.5*ruido(x*3,y*3,z*3)+.16*sin((x+y)*90)),rug:.95,partes:[P(cuerpo,0,0)]},
      {id:'b',h:.026,wc:.5,col:(x,y)=>mez(hx('#fff6e2'),hx('#dc5140'),cua(x,y)),rug:.95,partes:[P(banda,0,0)],hundido:.02}],pun,{h:.034});
  },
  // Libreta de recetas con goma y espiral.
  libreta(){
    const tapa=bloque([.03,0,.075],[.60,.80,.045],.04),atras=bloque([.03,0,-.075],[.60,.80,.045],.04),hojas=bloque([.045,0,0],[.55,.75,.062],.015),rel=forma((x,y,z)=>smax(min(abs(hypot(x-.06,y-.05)-.30)-.022,trigo(x-.06,y-.05,.52)),abs(z-.130)-.022,.01),[.06,.05,.13],.6);
    const an=[];for(let i=0;i<7;i++)an.push(P(rosca([-.555,-.6+i*.2,0],.115,.022,[PI/2,0,0]),0,0));
    return suelto([{id:'t',col:(x,y,z)=>mez(hx('#d6503e'),hx('#b23a2c'),.5+.5*ruido(x*4,y*4,z*4)),rug:.7,partes:[P(tapa,0,0),P(atras,0,0)]},{id:'h',col:(x,y,z)=>mez(hx('#fff6e0'),hx('#ead9b4'),paso(.2,.8,sin(z*170)*.5+.5)),rug:.95,partes:[P(hojas,0,0)]},
      {id:'r',h:.018,col:hx('#ffe2a2'),rug:.45,partes:[P(rel,0,0)],hundido:.004},{id:'g',h:.024,col:hx('#2b7a68'),rug:.8,partes:[P(bloque([.47,0,.0],[.035,.825,.142],.02),0,0)]},{id:'a',h:.018,col:hx('#c9a24a'),rug:.3,partes:an}]);
  },
  // Plano enrollado con su cinta.
  plano(){
    const r=(x,y)=>{const t=atan2(y,x),q=hypot(x,y);return min(abs(q-.17-.012*t)-.018,abs(q-.115-.012*t)-.018,abs(q-.06-.01*t)-.016);};
    const rollo=forma((x,y,z)=>smax(r(x,z),abs(y)-.86-.02*sin(x*20),.02)*.8,[0,0,0],1),lleno=taco([0,0,0],.17,.84,.02);
    return suelto([{id:'p',h:.024,col:(x,y,z)=>mez(mez(hx('#fff0cc'),hx('#e8cf9a'),.5+.5*ruido(x*5,y*5,z*5)),hx('#8fbf7a'),paso(.45,.6,ruido(x*4+2,y*4,z*4))*.55*paso(.85,.6,abs(y))),rug:.95,partes:[P(rollo,0,0),P(corta(lleno,forma((x,y,z)=>abs(y)-.80,[0,0,0],9)),0,0)]},
      {id:'c',h:.022,col:hx('#2b7a68'),rug:.6,partes:[P(taco([0,.02,0],.215,.06,.02),0,0),P(huevo([.10,.02,.21],[.11,.06,.04],[0,0,.5]),0,.02),P(huevo([-.09,.02,.21],[.11,.06,.04],[0,0,-.5]),0,.02)]}]);
  },
  // Escarapela de los retos.
  medalla(){
    const pl=forma((x,y,z)=>{const t=atan2(y,x),q=hypot(x,y);return smax(q-.46-.035*cos(t*14),abs(z)-.05-.03*cos(t*14)*paso(.2,.46,q),.03)*.75;},[0,0,0],.6),c=taco([0,0,.05],.30,.07,.03,[PI/2,0,0]),e=forma((x,y,z)=>smax(trigo(x,y+.02,.56),abs(z-.132)-.026,.01),[0,0,.13],.4);
    const cola=s=>galleta([s*.17,-.58,-.03],(x,y)=>max(abs(x)-.13,abs(y)-.32,-(hypot(x,y+.36)-.10)),.026,.01,.6,[0,0,s*.22]);
    return suelto([{id:'c',col:hx('#c33a30'),rug:.7,partes:[P(cola(-1),0,0),P(cola(1),0,0)]},{id:'p',h:.026,col:(x,y)=>mez(hx('#2b8a74'),hx('#1d6152'),.5+.5*cos(atan2(y,x)*14)),rug:.6,partes:[P(pl,0,0)]},{id:'o',h:.024,col:LAT,rug:.28,partes:[P(c,0,0)]},{id:'e',h:.016,col:hx('#8a5316'),partes:[P(e,0,0)],hundido:.004}]);
  },
  // Farolillo de verbena.
  farol(){return suelto([{id:'f',h:.03,brillo:.5,col:(x,y,z)=>mez(hx('#ff8f5e'),hx('#ffd27a'),paso(-.2,.5,cos(atan2(z,x)*8))),rug:.7,partes:[P(rugoso(huevo([0,0,0],[.46,.40,.46]),(x,y,z)=>.018*cos(y*34),.02),0,0)]},{id:'t',h:.024,col:hx('#7a4527'),partes:[P(taco([0,.40,0],.19,.045,.02),0,0),P(taco([0,-.40,0],.17,.045,.02),0,0),P(rosca([0,.52,0],.07,.02,[PI/2,0,0]),0,0)]},{id:'b',h:.022,col:hx('#e2664f'),partes:[P(dedo([0,-.44,0],[0,-.62,0],.03,.055),0,0)]}]);},
  // Sobre con lacre de masa.
  carta(){
    const s=bloque([0,0,0],[.62,.42,.045],.03),sol=forma((x,y,z)=>smax(smax(abs((y-.40)+abs(x)*.72)-.016,abs(z-.05)-.012,.006),abs(x)-.60,.01),[0,0,.05],.8),la=forma((x,y,z)=>hypot(hypot(x,y+.03)-.0,(z-.05)*2.2)-.125-.014*sin(atan2(y,x)*5),[0,0,.05],.2);
    return suelto([{id:'s',col:(x,y,z)=>mez(hx('#fff4da'),hx('#ecd8ae'),.4+.5*ruido(x*4,y*4,z*4)),rug:.95,partes:[P(s,0,0)]},{id:'p',h:.016,col:hx('#c9a873'),partes:[P(sol,0,0)],hundido:.004},{id:'l',h:.02,col:hx('#d6503e'),rug:.4,partes:[P(la,0,0)],hundido:.01}]);
  },
  // Pala de horno: el tablero donde se ven las bandejas en marcha.
  pala(){
    const t=forma((x,y,z)=>{const a=caja2(x,z,2.0,.56,.34),e=.055;return smax(a,abs(y)-e,.05);},[0,0,0],2.2),m=dedo([1.9,0,0],[4.6,.02,0],.085,.075);
    return suelto([{id:'t',h:.045,col:madera(hx('#e8bd80'),hx('#b67c43'),{q:.9,s:2}),rug:.75,partes:[P(t,0,0),P(m,0,.12)]}]);
  },
  // Pausa: dos picos de pan.
  pausa(){const p=(x,g)=>churro([[x-.02,-.34,0,.10],[x+.01,0,.0,.125],[x,.34,0,.10]],.03);const f=junta(.0,p(-.19),p(.19));
    return suelto([{id:'p',h:.024,col:(x,y,z,nx,ny,nz)=>corteza(C.mantequilla,C.dorado,C.corteza,{y0:-.4,y1:.7,esc:3})(x,y,z,nx,ny*.5+nz*.5,nz),rug:.5,partes:[P(f,0,0)]}],siembra(f.f,{n:14,centro:[0,0,0],radio:1,semilla:4,vale:(p,n)=>n[2]>.4,r:[.016,.011,.034],cols:[hx('#fff1cf')],sep:.12}));},
  // Rodillo.
  rodillo(){return suelto([{id:'r',h:.04,col:madera(hx('#e9bd7f'),hx('#bd8347'),{s:4}),rug:.6,partes:[P(taco([0,0,0],.2,1.0,.05,[0,0,PI/2]),0,0)]},{id:'m',h:.034,col:hx('#c4473a'),rug:.4,partes:[P(dedo([1.02,0,0],[1.42,0,0],.085,.10),0,0),P(dedo([-1.02,0,0],[-1.42,0,0],.085,.10),0,0)]}]);},
  // Cuchilla de greñar: hoja fina en un mango.
  cuchilla(){return suelto([{id:'m',h:.022,col:madera(hx('#8a5230'),hx('#5f3420'),{eje:'y',s:3,q:2}),rug:.5,partes:[P(churro([[0,-.9,0,.075],[0,-.45,0,.062],[0,.02,0,.05]],.02),0,0),P(taco([0,.03,0],.06,.05,.02),0,.02)]},{id:'h',h:.018,col:(x,y)=>mez(hx('#eef4f6'),hx('#a9b8c0'),paso(-.02,.12,x)),rug:.16,partes:[P(galleta([.05,.32,0],(x,y)=>{const X=x+.10*(1-(y/.3)**2)*.5;return max(abs(X)-.075,abs(y)-.27);},.012,.005,.4),0,0)]}],[],{h:.02});},
  // Rasqueta de latón.
  rasqueta(){return suelto([{id:'h',h:.03,col:LAT,rug:.3,partes:[P(bloque([0,-.18,0],[.62,.34,.03],.02),0,0)]},{id:'m',h:.03,col:madera(hx('#b0713f'),hx('#7c4a29'),{s:6}),rug:.55,partes:[P(dedo([-.58,.2,0],[.58,.2,0],.10),0,0)]}]);},
  // Cartela de madera para letreros: se cuelga de dos cordeles.
  tabla(){return suelto([{id:'t',h:.045,col:madera(hx('#c98a4d'),hx('#94592e'),{s:8,q:.8,canto:1}),rug:.78,partes:[P(rugoso(bloque([0,0,0],[1.9,.52,.09],.07),(x,y,z)=>.012*sin(x*5+y*3),.02),0,0)],quita:[P(taco([-1.62,.36,0],.055,.3,.02,[PI/2,0,0]),0,.02),P(taco([1.62,.36,0],.055,.3,.02,[PI/2,0,0]),0,.02)]}]);},
  // El sol del reloj: un bollo con sus picos alrededor.
  sol(){
    const picos=[];for(let i=0;i<9;i++){const a=i/9*PI*2+.17,r=i%2?.62:.66;picos.push(P(huevo([cos(a)*r,sin(a)*r,-.02],[i%2?.19:.23,.135,.12],[0,0,a]),0,.09));}
    const b=huevo([0,0,.0],[.52,.52,.28]);const am=hx('#ffd45e'),na=hx('#f2992e'),to=hx('#c9651f');const g=(x,y,z,nx,ny,nz)=>{const q=hypot(x,y),k=ruido(x*4,y*4,z*4)*.35;return mez(mez(am,na,paso(.30,.58,q+k*.3)),to,paso(.66,.95,q+k*.2)*.85);};
    const corte=forma((x,y,z)=>{const a=atan2(y,x),q=hypot(x,y),e=abs(((a/(PI*2)*5+20.25)%1)-.5)*2;return max(min(abs(q-.27)-.016,max(e*q*.62-.018,q-.27)),abs(z-.26)-.12);},[0,0,.2],.5);
    return suelto([{id:'b',h:.026,col:(x,y,z,nx,ny,nz)=>{const c=g(x,y,z,nx,ny*.4+nz*.6,nz);return mez(c,hx('#fff3c8'),paso(.012,-.012,corte.f(x,y,z))*.95);},rug:.42,partes:[P(b,0,0),...picos],quita:[P(corte,0,.012)]},
      {id:'a',h:.02,col:hx('#c9a24a'),rug:.3,partes:[P(rosca([0,.72,-.02],.075,.02,[PI/2,0,0]),0,0)]}],siembra(b.f,{n:16,centro:[0,0,0],radio:1,semilla:9,vale:(p,n)=>n[2]>.55&&hypot(p[0],p[1])>.30,r:[.017,.011,.034],cols:[hx('#fff1cf')],sep:.12}));
  },
  // Y la luna: una medialuna con sus vueltas.
  luna(){
    const pts=[];for(let i=0;i<=14;i++){const t=i/14*2-1,a=t*2.15+PI;pts.push([.40+cos(a)*.50-.12,sin(a)*.52,0,.018+.215*Math.pow(1-t*t,.72)]);}
    const base=churro(pts,.03),vu=rugoso(base,(x,y,z)=>{const a=atan2(y,x-.28);return .034*Math.pow(abs(sin(a*4.4+z*1.6)),.55)-.024;},.05);const g=corteza(hx('#ffeab0'),hx('#f6c566'),hx('#d98f38'),{y0:-.7,y1:1.1,esc:3.4});
    return suelto([{id:'l',h:.024,col:(x,y,z,nx,ny,nz)=>{const a=atan2(y,x-.28),v=Math.pow(abs(sin(a*4.4+z*1.6)),.55);return mez(g(x,y,z,nx,ny*.4+nz*.6,nz),C.tostado,(1-v)*.55);},rug:.34,partes:[P(vu,0,0)]},{id:'a',h:.02,col:hx('#c9a24a'),rug:.3,partes:[P(rosca([-.02,.66,0],.075,.02,[PI/2,0,0]),0,0)]}]);
  },
  nube(){const b=junta(.10,huevo([-.42,-.06,0],[.34,.24,.24]),huevo([0,.10,.02],[.42,.36,.30]),huevo([.44,-.04,0],[.36,.26,.24]),huevo([.05,-.14,0],[.72,.17,.24]));
    return suelto([{id:'n',h:.034,col:(x,y,z,nx,ny)=>mez(hx('#d8dcec'),hx('#fffdf6'),paso(-.5,.5,ny+ruido(x*4,y*4,z*4)*.4)),rug:.95,partes:[P(rugoso(b,(x,y,z)=>ruido(x*5,y*5,z*5)*.022,.03),0,0)]}]);},
  gota(){return suelto([{id:'g',h:.02,col:(x,y)=>mez(hx('#4f9bd0'),hx('#a8dcf4'),paso(-.2,.25,y)),rug:.16,partes:[P(churro([[0,-.16,0,.15],[0,.02,0,.105],[0,.24,0,.02]],.03),0,0)]}],[],{h:.02});},
  // Campana de llamar a la clientela.
  campana(){
    const c=forma((x,y,z)=>{const q=hypot(x,z),r=.20+.26*Math.pow(paso(.42,-.36,y),1.6)+.05*paso(-.26,-.40,y);return smax(abs(q-r)-.035,abs(y)-.42,.03)*.8;},[0,0,0],.8),t=huevo([0,.40,0],[.22,.13,.22]);
    return suelto([{id:'c',h:.026,wc:.1,col:(x,y,z)=>mez(mez(LAT,LATO,paso(-.2,-.42,y)*.5+.2*ruido(x*6,y*6,z*6)),LATC,paso(.2,.5,y)*.5),rug:.24,partes:[P(junta(.05,c,t),0,0),P(rosca([0,.60,0],.09,.03,[PI/2,0,0]),0,.03)]},{id:'b',h:.024,col:hx('#7a4527'),rug:.4,partes:[P(esfera([0,-.42,0],.10),0,0)]}]);
  },
  // Corazón de galleta con glaseado de frambuesa.
  corazon(){
    const f2=(x,y)=>{const X=abs(x),Y=y+.12;const a=hypot(X-.23,Y-.24)-.30,b=max((X+Y*.0)*.80-(Y+.50)*.60,-(Y+.52),Y-.28);return smin(a,b,.06);};
    const g=galleta([0,0,0],f2,.12,.09,.8),gl=galleta([0,0,.11],(x,y)=>f2(x,y)+.075,.045,.035,.7);
    return suelto([{id:'g',h:.028,col:(x,y,z)=>mez(C.dorado,C.tostado,paso(.02,-.10,f2(x,y)+.05*0)*0+paso(-.09,.0,f2(x,y))*.8),partes:[P(g,0,0)]},{id:'r',h:.024,wc:.2,col:(x,y)=>mez(hx('#e83f5b'),hx('#ff7f8c'),paso(.0,.4,y+ruido(x*4,y*4,1)*.2)),rug:.18,partes:[P(gl,0,0)],hundido:.006}],
      siembra(gl.f,{n:9,centro:[0,0,.1],radio:.8,semilla:3,vale:(p,n)=>n[2]>.8,r:[.032,.014,.014],cols:[hx('#fff1e0'),hx('#ffd45e')],sep:.16}));
  },
  // Nota de música de rosquilla.
  nota(){const f=junta(.03,huevo([-.20,-.40,0],[.19,.145,.12],[0,0,.35]),churro([[-.05,-.36,0,.055],[-.03,.10,0,.052],[-.01,.46,0,.06]],.02),churro([[-.01,.46,0,.075],[.16,.36,0,.07],[.26,.18,0,.055],[.22,.04,0,.03]],.03));
    return suelto([{id:'n',h:.022,col:(x,y,z,nx,ny,nz)=>corteza(C.mantequilla,C.dorado,C.tostado,{y0:-.7,y1:.9,esc:4})(x,y,z,nx,ny*.4+nz*.6,nz),rug:.4,partes:[P(f,0,0)]}]);},
  // Gotera de harina: nube suelta para resoplidos y sustos.
  bocanada(){return suelto([{id:'b',h:.032,col:hx('#fffaf0'),rug:1,partes:[P(rugoso(junta(.08,esfera([-.20,-.05,0],.20),esfera([.10,.06,.03],.25),esfera([.30,-.08,0],.15),esfera([-.02,-.13,.04],.18)),(x,y,z)=>ruido(x*7,y*7,z*7)*.03,.04),0,0)]}]);},
  // Miga con su mordisco: para los ruidos de comer.
  miga(){return suelto([{id:'m',h:.03,col:(x,y,z,nx,ny,nz)=>mez(C.miga,C.corteza,paso(.2,.7,ny+ruido(x*5,y*5,z*5)*.5)),partes:[P(rugoso(huevo([0,0,0],[.3,.24,.26]),(x,y,z)=>ruido(x*6,y*6,z*6)*.07,.08),0,0)]}]);},
};
