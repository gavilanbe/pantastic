// Madre: ochenta años de masa en un tarro. Asoma por la boca con un pañuelo de
// cuadros y, cuando algo le interesa, se estira hacia allí.
import {esfera,huevo,dedo,rosca,taco,churro,junta,quita,corta,crece,rugoso,ruido,smax,smin,paso,clamp,lerp,movida,girada} from './sdf.mjs';
import {P} from './capa.mjs';
const {hypot,abs,min,max,atan2,sin,cos,PI,sqrt}=Math;
const L=[-1,1];
const plano=(f)=>({f,c:[0,0,0],r:9});

export function madre(){
  const h={raiz:[null,[0,0,0]],tripa:['raiz',[0,.22,0]],cuello:['tripa',[0,.60,0]],cabeza:['cuello',[0,.92,0]],
    mono:['cabeza',[0,1.38,-.06],{m:[120,7,1]}],mono2:['mono',[.05,1.56,-.06],{m:[90,5,1]}],
    nudo0:['cabeza',[-.10,1.41,.10],{m:[110,6,.8]}],nudo1:['cabeza',[.10,1.41,.10],{m:[110,6,.8]}]};
  L.forEach((s,i)=>{h['brazo'+i]=['cuello',[s*.33,.76,.06]];h['mano'+i]=['brazo'+i,[s*.55,.70,.20]];h['palma'+i]=['mano'+i,[s*.68,.66,.32]];});
  const bur=(x,y,z)=>-.016*Math.max(0,ruido(x*7,y*7,z*7))+.010*ruido(x*3,y*3,z*3);
  const tripa=rugoso(junta(.12,huevo([0,.30,0],[.455,.33,.44]),taco([0,.42,0],.43,.30,.16)),bur,.02);
  const cabeza=junta(.10,huevo([0,1.02,0],[.44,.38,.40]),huevo([-.20,.90,.10],[.23,.20,.24]),huevo([.20,.90,.10],[.23,.20,.24]),huevo([0,1.18,-.04],[.33,.28,.32]));
  const cuello=(x,y)=>{const t=paso(.62,.90,y);return [['cuello',1-t],['cabeza',t]];};
  const piel=[
    P(tripa,(x,y)=>{const t=paso(.40,.72,y);return [['tripa',1-t],['cuello',t]];},.05),
    P(dedo([0,.55,0],[0,.95,0],.37,.35),cuello,.10),
    P(cabeza,'cabeza',.10),
    // La que rebosa por el borde del tarro, con dos goterones.
    P(rosca([0,.755,0],.42,.095),'cuello',.07),
    P(dedo([.40,.76,.24],[.44,.52,.27],.085,.075),'cuello',.05),P(dedo([-.46,.76,-.04],[-.53,.60,-.03],.08,.06),'cuello',.05),P(dedo([-.24,.76,.42],[-.26,.64,.47],.07,.055),'cuello',.05),
    ...L.flatMap((s,i)=>[P(dedo([s*.33,.77,.06],[s*.55,.70,.20],.115,.088),'brazo'+i,.09),P(dedo([s*.55,.70,.20],[s*.66,.665,.30],.088,.08),'mano'+i,.04),P(huevo([s*.68,.665,.32],[.098,.085,.095]),'mano'+i,.04)]),
  ];
  const cab=crece(cabeza,.026);
  const pan=corta(cab,plano((x,y,z)=>-(y-1.115-.16*z*0+Math.max(0,z)*-.30+.055*cos(atan2(x,z)*2))),.03);
  const copete=churro([[0,1.30,-.10,.15],[.02,1.46,-.10,.125],[.07,1.58,-.06,.085],[.11,1.62,.01,.05],[.10,1.60,.07,.02]],.02);
  return {huesos:h,cara:{c:[0,1.005,.0],r:.41},talla:1.6,siempre:[],capas:[
    {id:'piel',ranura:'piel',h:.022,error:.002,partes:piel,infla:(x,y,z)=>paso(.95,.5,y)*paso(.0,.3,y),harina:(x,y,z)=>paso(.2,.9,ruido(x*3+4,y*3,z*3)*.8+paso(.7,1.2,y)*.5)*(1-paso(.0,.14,z)*paso(.70,.80,y)*paso(.42,.34,abs(x)))},
    {id:'panuelo',ranura:'acento',h:.017,partes:[P(pan,'cabeza',0)],hundido:.02,mezcla:(x,y,z)=>0},
    {id:'nudo',ranura:'acento',h:.015,partes:[P(huevo([0,1.40,.09],[.075,.062,.06]),'cabeza',0),...L.map((s,i)=>P(churro([[s*.03,1.40,.10,.04],[s*.15,1.50,.10,.075],[s*.25,1.53,.08,.07],[s*.30,1.48,.07,.03]],.02),'nudo'+i,.03))]},
    {id:'copete',ranura:'piel',h:.018,partes:[P(copete,(x,y)=>{const t=paso(1.44,1.60,y);return [['mono',1-t],['mono2',t]];},.0)],harina:()=>.8},
  ]};
}
