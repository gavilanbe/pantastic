// Figuras de mazapán: una malla por cuerpo, con esqueleto, colores por capa
// y la cara dibujada en el sombreador. Se esculpen en tools/mazapan.
import { THREE, patch } from './gfx.js';
import { adelanto, donde, hincha, pide } from './prensa.js';

export const RANURAS = ['piel', 'pelo', 'camiseta', 'peto', 'delantal', 'acento', 'zapato', 'suela', 'metal', 'oscuro', 'pan', 'oreja', 'extra', 'extra2', 'cuero', 'blanco'];
const NUM = Object.fromEntries(RANURAS.map((r, i) => [r, i]));
/** Tejidos: lo que el sombreador dibuja encima del color. */
export const TEJIDO = { liso: 0, raya: 1, punto: 2, cuadros: 3, rombos: 4, vaquero: 5, pelo: 6, lana: 7, lona: 8, paja: 9, pluma: 10 };

async function traer() {
  if (globalThis.__FIGURAS__) return Uint8Array.from(atob(globalThis.__FIGURAS__), c => c.charCodeAt(0)).buffer;
  const r = await adelanto('figuras') || await pide(donde('figuras'));
  if (!r.ok) throw new Error('No llegan las figuras: ' + r.status);
  return r.arrayBuffer();
}
/** Abre el paquete: cabecera en JSON y los números detrás. */
export function abrir(buf) {
  const v = new DataView(buf), n = v.getUint32(4, true), cab = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n)));
  const o0 = 8 + n;
  for (const f of Object.values(cab)) f.buf = buf, f.o = o0 + f.off;
  return cab;
}
let LIB = abrir(await hincha(await traer()));
export const ponerFiguras = (buf) => { LIB = abrir(buf); geos.clear(); };
export const hayFigura = (id) => !!LIB[id];

const geos = new Map();
/** Lo que se puede perder: con `grupo*` va solo eso y con `grupo-`, todo menos eso. La correa se pierde con la cartera, pero suelta no se tiene. */
const SUELTO = { pan: ['delantal', 'cinta', 'emblema'], isart: ['delantal', 'cinta', 'emblema'], oveja: ['gafas'], tejon: ['gorrilla'], liebre: ['cintapelo'], rana: ['gorro'], erizo: ['lazopua'], zorro: ['bandolera', 'cartera', 'solapa', 'cartas'], buho: ['pajarita'] };
const entra = (id, c, grupo) => { const f = grupo.at(-1); if (f !== '*' && f !== '-') return c.g === grupo; if (c.g !== grupo.slice(0, -1)) return false; const suya = !!SUELTO[id]?.includes(c.id); return f === '*' ? suya && c.id !== 'bandolera' : !suya; };
/** El pan bordado va con la tela que tiene debajo: con los pesos del punto del delantal que le toca más cerca, no se despega al volar. */
function pegado(f, l) {
  const e = l.find(c => c.id === 'emblema'), d = l.find(c => c.id === 'delantal'); if (!e || !d) return null;
  const E = new Int16Array(f.buf, f.o + e.p, e.n * 4), D = new Int16Array(f.buf, f.o + d.p, d.n * 4), c = [0, 0, 0]; for (let i = 0; i < e.n; i++) for (let k = 0; k < 3; k++) c[k] += E[i * 4 + k] / e.n;
  let m = 1e12, j = 0; for (let i = 0; i < d.n; i++) { const q = (D[i * 4] - c[0]) ** 2 + (D[i * 4 + 1] - c[1]) ** 2 + (D[i * 4 + 2] - c[2]) ** 2; if (q < m) { m = q; j = i; } }
  return { si: new Uint8Array(f.buf, f.o + d.si + j * 4, 4), sw: new Uint8Array(f.buf, f.o + d.sw + j * 4, 4) };
}
/** Junta varias capas de una figura en una geometría con dos niveles de detalle. */
function geometria(id, grupo) {
  const key = id + '|' + grupo; if (geos.has(key)) return geos.get(key);
  const f = LIB[id], l = f.capas.filter(c => entra(id, c, grupo)); if (!l.length) { geos.set(key, null); return null; }
  const pega = pegado(f, l);
  const nv = l.reduce((a, c) => a + c.n, 0), nt = l.reduce((a, c) => a + c.t, 0), nt2 = l.reduce((a, c) => a + c.t2, 0);
  const pos = new Int16Array(nv * 4), nor = new Int8Array(nv * 4), dat = new Uint8Array(nv * 8), si = new Uint8Array(nv * 4), sw = new Uint8Array(nv * 4);
  const idx = nv < 65536 ? new Uint16Array(nt + nt2) : new Uint32Array(nt + nt2);
  let v = 0, a = 0, b = nt;
  for (const c of l) {
    const I = c.n < 65536 ? Uint16Array : Uint32Array;
    pos.set(new Int16Array(f.buf, f.o + c.p, c.n * 4), v * 4); nor.set(new Int8Array(f.buf, f.o + c.m, c.n * 4), v * 4);
    dat.set(new Uint8Array(f.buf, f.o + c.d, c.n * 8), v * 8); si.set(new Uint8Array(f.buf, f.o + c.si, c.n * 4), v * 4); sw.set(new Uint8Array(f.buf, f.o + c.sw, c.n * 4), v * 4);
    const i1 = new I(f.buf, f.o + c.i, c.t), i2 = new I(f.buf, f.o + c.i2, c.t2);
    for (let k = 0; k < c.t; k++) idx[a++] = i1[k] + v; for (let k = 0; k < c.t2; k++) idx[b++] = i2[k] + v;
    if (c.id === 'emblema' && pega) for (let k = 0; k < c.n; k++) { si.set(pega.si, (v + k) * 4); sw.set(pega.sw, (v + k) * 4); if (id !== 'hogaza') pos[(v + k) * 4 + 2] -= .024 / f.escala * 32767; }
    v += c.n;
  }
  const g = new THREE.BufferGeometry(), dd = new THREE.InterleavedBuffer(dat, 8);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 4, true)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
  g.setAttribute('aDat', new THREE.InterleavedBufferAttribute(dd, 4, 0, true)); g.setAttribute('aDat2', new THREE.InterleavedBufferAttribute(dd, 4, 4, true));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true));
  g.setIndex(new THREE.BufferAttribute(idx.subarray(0, nt), 1));
  // Los límites se dan a mano: la malla se mueve con el esqueleto.
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .8 / f.escala, 0), 1.25 / f.escala); g.boundingBox = new THREE.Box3(new THREE.Vector3(-.5, 0, -.5), new THREE.Vector3(.5, .8, .5));
  // La versión ligera comparte los vértices y solo cambia los triángulos.
  const j = new THREE.BufferGeometry(); for (const n in g.attributes) j.setAttribute(n, g.attributes[n]); j.setIndex(new THREE.BufferAttribute(idx.subarray(nt), 1)); j.boundingSphere = g.boundingSphere; j.boundingBox = g.boundingBox;
  const par = { cerca: g, lejos: j }; geos.set(key, par); return par;
}

// ---------- sombreador ----------
const VERT = `
attribute vec4 aDat; attribute vec4 aDat2; varying vec3 vRest; varying vec3 vRestN; varying vec4 vDat; varying vec4 vDat2;
uniform float uEsc; uniform vec4 uInfla;
`;
const FRAG = `
varying vec3 vRest; varying vec3 vRestN; varying vec4 vDat; varying vec4 vDat2;
uniform vec3 uPal[16]; uniform vec3 uPal2[16]; uniform vec4 uMat[16]; uniform float uSuave[16];
uniform vec4 uCara; uniform vec4 uOjo; uniform vec4 uOjo2; uniform vec3 uColOjo; uniform vec3 uColIris; uniform vec3 uColCeja;
uniform vec4 uAb; uniform vec4 uPar; uniform vec4 uMira; uniform vec4 uCeja; uniform vec4 uCeja2;
uniform vec4 uBoca; uniform vec4 uBoca2; uniform vec4 uMej; uniform vec3 uColMej; uniform vec4 uExt; uniform float uHarina; uniform vec3 uColLab; uniform float uSombra, uOjos; uniform vec3 uSombraC, uSombraL;
float gRug; float gMet; vec3 gN; float gNk; float gBri; float gOjo;
float hz(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rz(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(hz(i),hz(i+vec3(1,0,0)),f.x),mix(hz(i+vec3(0,1,0)),hz(i+vec3(1,1,0)),f.x),f.y),mix(mix(hz(i+vec3(0,0,1)),hz(i+vec3(1,0,1)),f.x),mix(hz(i+vec3(0,1,1)),hz(i+vec3(1,1,1)),f.x),f.y),f.z);}
float segm(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 q=p-a,d=b-a;float t=clamp(dot(q,d)/max(dot(d,d),1e-6),0.,1.);return length(q-d*t)-mix(ra,rb,t);}
float cubre(float d){float w=fwidth(d);return 1.-smoothstep(-w*.75,w*.75,d);}
// Un ojo: semilla de sésamo que se aplasta, se arquea y se tapa con el párpado.
void ojo(inout vec3 c,vec2 p,float lado,float ab,float arc,float par,float inc){
  vec2 r=uOjo.zw;float cierre=1.-smoothstep(.0,.34,ab);
  vec2 q=p-vec2(uOjo.x*lado,uOjo.y)-uMira.xy*vec2(.055,.05)*(1.-cierre);
  float gi=uOjo2.w*lado;q=mat2(cos(gi),sin(gi),-sin(gi),cos(gi))*q;
  float rx=r.x*(1.+.34*cierre+.08*max(0.,ab-1.)),ry=max(r.y*ab,.020+.011*cierre);
  float y=q.y+arc*(q.x*q.x)/max(rx,.01)*.98-arc*rx*.46;
  float w=rx*(1.-.17*clamp(y/ry,-1.,1.)*(1.-cierre));
  vec2 e=vec2(q.x/w,y/ry);float l=length(e);
  float d=(l-1.)*min(w,ry)*(l<1.?1.:mix(1.,.8,smoothstep(1.,1.6,l)));
  // Párpado: recorta por arriba con inclinación.
  float tapa=y-(r.y*mix(1.25,-.30,par)+inc*lado*q.x*1.15);
  float dentro=max(d,tapa);
  // La piel se hunde alrededor, como una semilla apretada en la masa.
  c*=1.-.24*exp(-max(dentro,0.)*30.)*(1.-cierre*.7);
  if(uOjo2.x>.5){ // esclerótica, para ojos sobre pelo oscuro
    vec2 eb=vec2(q.x/(rx*1.55),(y+.01)/max(r.y*1.32*min(1.,ab*1.1),.02));float db=max((length(eb)-1.)*rx*1.3,y-(r.y*mix(1.6,-.22,par)+inc*lado*q.x*1.15));
    c=mix(c,vec3(1.,.97,.90),cubre(db)*(1.-cierre));gRug=mix(gRug,.35,cubre(db)*(1.-cierre));dentro=max(dentro,db+.006);}
  float k=cubre(dentro);
  vec3 co=mix(uColOjo,uColIris,smoothstep(.25,-1.,e.y)*uOjo2.z*(1.-cierre));
  co=mix(co,uColIris*1.25,smoothstep(.16,.0,abs(l-.78))*uOjo2.z*.35*(1.-cierre));
  if(uOjo2.z>.9)co=mix(uColOjo,mix(uColIris,uColIris*1.35,smoothstep(.4,-.9,e.y)),smoothstep(.60,.64,l)*(1.-smoothstep(.93,.97,l)));
  c=mix(c,co,k);
  float vivo=(1.-cierre)*step(.2,ab);
  vec2 h1=(q-vec2(-.34*rx,.40*r.y*min(ab,1.))+uMira.xy*.02)/vec2(.30*rx,.27*r.y);
  vec2 h2=(q-vec2(.34*rx,-.42*r.y*min(ab,1.))+uMira.xy*.01)/vec2(.15*rx,.13*r.y);
  float hl=cubre((length(h1)-1.)*.03)*vivo+cubre((length(h2)-1.)*.02)*.72*vivo;
  c=mix(c,vec3(1.,.985,.95),clamp(hl,0.,1.)*k);
  gBri=max(gBri,clamp(hl,0.,1.)*k);
  // De noche solo se ven dos ojos: el blanco, con la pupila adonde mire.
  gOjo=max(gOjo,k*vivo*smoothstep(.40,.52,length(e-uMira.xy*.42)));
  gRug=mix(gRug,.24,k*(1.-cierre));gN=mix(gN,vec3(e*vec2(.42,.42),0.),k*(1.-cierre));gNk=max(gNk,k*(1.-cierre));
  // Línea del párpado y pestañas.
  float borde=abs(tapa)-.017;borde=max(borde,abs(q.x)-rx*1.16);borde=max(borde,d-.02);
  c=mix(c,uColOjo,cubre(borde)*smoothstep(.02,.12,par)*(1.-cierre));
  if(uOjo2.y>.01){
    float alto=min(ry,mix(r.y*1.25,-r.y*.3,par))-arc*rx*.3*cierre;
    vec2 b=vec2(q.x*lado,q.y);
    float pe=segm(b,vec2(rx*.62,alto*.62),vec2(rx*1.48,alto*.80+.032),.017,.004);
    pe=min(pe,segm(b,vec2(rx*.80,alto*.30),vec2(rx*1.62,alto*.40+.012),.015,.004));
    c=mix(c,uColOjo,cubre(pe)*uOjo2.y);
  }
}
void boca(inout vec3 c,vec2 p){
  float ab=uBoca.x,an=max(.02,uBoca2.y*uBoca.y),so=uBoca.z;
  vec2 m=p-vec2(uBoca.w*.07,uBoca2.x);
  float t=m.x/an,t2=t*t,cu=so*an*(t2-.55)*.95;
  float rd=uBoca2.w; // redondez
  float g=.021*(1.-.55*min(1.,t2));
  float cer=max(abs(m.y-cu)-g,abs(m.x)-an);
  float s=sqrt(max(0.,1.-t2));
  float arriba=mix(cu+.012,ab*.5*s,rd),abajo=mix(cu-ab*pow(s,.72),-ab*.5*s,rd);
  float d=max(max(m.y-arriba,abajo-m.y),abs(m.x)-an);
  float k1=cubre(cer)*(1.-smoothstep(.02,.07,ab));
  float k2=cubre(d-.004)*smoothstep(.02,.06,ab);
  vec3 dentro=mix(vec3(.36,.075,.075),vec3(.20,.03,.045),smoothstep(-.1,.25,(m.y-abajo)/max(ab,.05)));
  // Lengua y dientes.
  vec2 le=(m-vec2(0.,mix(cu-ab,-ab*.5,rd)+ab*.13))/vec2(an*.62,ab*.42+.01);
  dentro=mix(dentro,vec3(.92,.40,.38),cubre((length(le)-1.)*.06)*step(.09,ab));
  float di=max(arriba-.018-ab*.17-m.y,-(m.y-arriba+.0));
  if(uBoca2.z>.0)dentro=mix(dentro,vec3(.99,.96,.88),cubre(arriba-min(.085,.05+ab*.16)*uBoca2.z-m.y)*step(abs(m.x),an*(uBoca2.z>1.5?.3:.82))*step(.07,ab));
  c*=1.-.20*exp(-max(min(d,cer),0.)*26.)*max(k1,smoothstep(.02,.06,ab))*step(0.,min(d,cer));
  c=mix(c,uColLab,k1);
  c=mix(c,uColLab*.8,cubre(d-.016)*smoothstep(.02,.06,ab));
  c=mix(c,dentro,k2);
  gRug=mix(gRug,.42,k2);
}
void cara(inout vec3 c){
  vec3 q=(vRest-uCara.xyz)/uCara.w;if(q.z<.12)return;
  vec2 p=q.xy*(1.+.14*dot(q.xy,q.xy));
  float fr=smoothstep(.12,.3,q.z);
  // Mejillas tostadas.
  vec2 mj=(vec2(abs(p.x),p.y)-uMej.yz)/uMej.w;
  c=mix(c,uColMej,uMej.x*exp(-dot(mj,mj)*1.9)*.78*fr);
  // Ceño y sonrojo de nariz.
  c=mix(c,uColMej,uExt.y*exp(-dot(p-vec2(0.,-.07),p-vec2(0.,-.07))*46.)*.5);
  for(int i=0;i<2;i++){
    float s=i==0?-1.:1.;
    vec4 a=i==0?vec4(uAb.x,uAb.z,uPar.x,uPar.z):vec4(uAb.y,uAb.w,uPar.y,uPar.w);
    if(uOjo.z>.001)ojo(c,p,s,a.x,a.y,a.z,a.w);
    if(uCeja2.x>.001){
      float h=i==0?uCeja.x:uCeja.y,g=i==0?uCeja.z:uCeja.w;
      vec2 b=vec2((p.x*s-uOjo.x),p.y-uCeja2.z-h);
      float cs=cos(g),sn=sin(g);b=vec2(cs*b.x-sn*b.y,sn*b.x+cs*b.y);
      b.y+=uCeja2.w*b.x*b.x*4.;
      c=mix(c,uColCeja,cubre(segm(b,vec2(-uCeja2.x,0.),vec2(uCeja2.x,0.),uCeja2.y,uCeja2.y*.55)));
    }
  }
  if(uBoca2.y>.001)boca(c,p);
  // Arrugas de reír: patas de gallo y surcos junto a la boca.
  if(uExt.z>.01){vec2 a=vec2(abs(p.x),p.y);float w=1.;
    w=min(w,segm(a,vec2(uOjo.x+.155,.03),vec2(uOjo.x+.225,.055),.010,.003));w=min(w,segm(a,vec2(uOjo.x+.155,-.025),vec2(uOjo.x+.23,-.035),.010,.003));
    w=min(w,segm(a,vec2(uOjo.x-.10,-.185),vec2(uOjo.x+.055,-.205),.008,.003));w=min(w,segm(a,vec2(.205,-.20),vec2(.235,-.315),.011,.004));
    c=mix(c,c*vec3(.80,.62,.56),cubre(w)*uExt.z);}
  // La harina de la nariz: siempre en el mismo sitio.
  if(uExt.w>.01){vec2 h=(p-vec2(.040,-.075))*vec2(1.,1.18);float n=rz(vRest*24.),f=rz(vRest*70.),d=length(h)-(.108+.085*(n-.5)),hk=cubre(d)*uExt.w*(.80+.20*f);c=mix(c,vec3(1.,.975,.93),hk);gRug=mix(gRug,.98,hk);}
  // Lágrima.
  if(uExt.x>.01){vec2 l=vec2(abs(p.x)-uOjo.x-.03,p.y-uOjo.y+.12+uExt.x*.34);l.x*=1.+smoothstep(-.02,.1,l.y)*2.2;
    float d=length(l*vec2(1.,.72))-.055;c=mix(c,vec3(.72,.90,.98),cubre(d)*.85*smoothstep(.02,.2,uExt.x));gRug=mix(gRug,.1,cubre(d));}
}
vec3 tela(vec3 c,vec3 c2,float id,float e){
  float u=atan(vRest.x,vRest.z)*.17,v=vRest.y;vec3 r=vRest;
  if(id<1.5){return mix(c,c2,smoothstep(.0,.08,abs(fract(v*e)-.5)-.22));}
  if(id<2.5){vec2 g=vec2(u,v)*e;g.x+=.5*mod(floor(g.y),2.);g=fract(g)-.5;return mix(c,c2,1.-smoothstep(.20,.25,length(g)));}
  if(id<3.5){vec2 g=vec2(u,v)*e;float a=smoothstep(.0,.06,abs(fract(g.x)-.5)-.27),b=smoothstep(.0,.06,abs(fract(g.y)-.5)-.27);return mix(c,c2,(a+b)*.45);}
  if(id<4.5){vec2 g=vec2(u,v*.8)*e;g=vec2(g.x+g.y,g.x-g.y);g=fract(g)-.5;return mix(c,c2,(1.-smoothstep(.27,.31,max(abs(g.x),abs(g.y))))*.75);}
  if(id<5.5){float t=sin((u+v)*620.)*.5+.5;float n=rz(r*34.);return c*(.93+.09*t+.12*(n-.5));}
  if(id<6.5){ // pelo peinado: vetas que siguen la caída
    float a=atan(r.x,-(r.z-.02)+.001);float n=rz(vec3(a*13.,v*2.2,3.)),f=rz(vec3(a*46.,v*3.4,1.));
    gN+=vec3((f-.5)*.34+(n-.5)*.42,0.,0.);gNk=max(gNk,.8);
    return c*(.80+.30*n+.16*f);}
  if(id<7.5){float n=rz(r*19.),f=rz(r*47.);gN+=vec3(n-.5,f-.5,0.)*.62;gNk=max(gNk,.7);return c*(.92+.13*n);}
  if(id<8.5){float n=rz(r*52.);gN+=vec3(n-.5,rz(r*52.+7.)-.5,0.)*.16;gNk=max(gNk,.5);return c*(.965+.06*n);}
  if(id<9.5){vec2 g=vec2(atan(r.x,r.z)*9.,length(r.xz)*46.+v*46.);float t=sin(g.y+sin(g.x*3.)*.9);gN+=vec3(0.,t*.22,0.);gNk=max(gNk,.7);return c*(.88+.13*t);}
  vec2 g=vec2(u*17.,v*15.);g.x+=.5*mod(floor(g.y),2.);vec2 f2=fract(g)-vec2(.5,.95);float d2=length(f2*vec2(1.,.82));
  return c*(1.-.20*smoothstep(.55,.78,d2)+.05*smoothstep(.5,.2,d2));
}
`;
const COLOR = `
  int ran=int(vDat.x*255.+.5);vec4 ma=uMat[ran];
  gRug=ma.x;gMet=ma.y;gN=vec3(0.);gNk=0.;gBri=0.;gOjo=0.;
  vec3 co=uPal[ran];
  if(ma.z>.5)co=tela(co,uPal2[ran],ma.z,ma.w);
  // La mezcla se corta limpia salvo que la capa pida un degradado.
  float mz=vDat.y,wz=max(fwidth(mz),.004);mz=mix(smoothstep(.5-wz,.5+wz,mz),mz,uSuave[ran]);
  co=mix(co,uPal2[ran],mz);
  if(ran==0||ran==15)cara(co);
  // Grano fino, como de almendra molida.
  float gra=rz(vRest*70.);co*=.975+.05*gra;
  // Los pliegues se tiñen de cálido en vez de ennegrecerse.
  float luz=vDat.z;co*=mix(vec3(.56,.40,.40),vec3(1.),smoothstep(.0,1.,luz*1.12));
  // Harina pegada, más cuanto más se trabaja.
  if(uHarina>.004){float n=rz(vRest*15.)*.6+rz(vRest*41.)*.4;float z=max(vDat2.y,smoothstep(.5,1.,vRestN.y)*.35);
    z=max(z,clamp(uHarina-1.,0.,1.)*smoothstep(-.15,.55,vRestN.z)*.92);
    float h=smoothstep(.98-uHarina*.62*z,1.04-uHarina*.5*z,n+z*.32);co=mix(co,vec3(1.,.975,.93),h*.82*step(.02,z));gRug=mix(gRug,.98,h);}
  diffuseColor.rgb=co;
`;
const v4 = (...a) => ({ value: new THREE.Vector4(...a) }), col = (c) => ({ value: new THREE.Color(c) });

function material() {
  const u = {
    uEsc: { value: 1 }, uInfla: v4(0, 0, 0, 0),
    uPal: { value: RANURAS.map(() => new THREE.Color('#ffffff')) }, uPal2: { value: RANURAS.map(() => new THREE.Color('#ffffff')) },
    uMat: { value: RANURAS.map(() => new THREE.Vector4(.82, 0, 0, 14)) }, uSuave: { value: RANURAS.map(() => 0) },
    uCara: v4(0, 1.05, 0, .36), uOjo: v4(.42, .03, .115, .19), uOjo2: v4(0, 0, .4, 0), uColOjo: col('#2b1a17'), uColIris: col('#8a4f2c'), uColCeja: col('#3a2620'),
    uAb: v4(1, 1, 0, 0), uPar: v4(0, 0, 0, 0), uMira: v4(0, 0, 0, 0), uCeja: v4(0, 0, 0, 0), uCeja2: v4(.1, .024, .36, .5),
    uBoca: v4(0, 1, .6, 0), uBoca2: v4(-.29, .15, 0, 0), uMej: v4(.6, .62, -.17, .2), uColMej: col('#ee8d6c'), uExt: v4(0, 0, 0, 0), uHarina: { value: 0 }, uColLab: col('#8a3b30'), uSombra: { value: 0 }, uOjos: { value: 0 }, uSombraC: col('#2a1530'), uSombraL: col('#ffe6b8'),
  };
  const m = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .8 });
  patch(m, { rim: .26 }); m.userData.alumbra = 'figura';
  const base = m.onBeforeCompile;
  m.onBeforeCompile = function (sh, r) {
    base.call(this, sh, r); Object.assign(sh.uniforms, u);
    sh.vertexShader = VERT + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vRest = position * uEsc; vRestN = normal; vDat = aDat; vDat2 = aDat2;
      transformed += normal * (aDat.w * uInfla.x + aDat2.x * uInfla.y) / uEsc;`);
    sh.fragmentShader = sh.fragmentShader.replace('uniform vec3 diffuse;', 'uniform vec3 diffuse;\n' + FRAG)
      .replace('#include <color_fragment>', COLOR)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRug;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gMet;')
      .replace('#include <normal_fragment_maps>', `if(gNk>.01){vec3 tx=normalize(dFdx(vRest.x)*vec3(0.)+cross(vec3(0.,1.,0.),normal)+vec3(1e-5)),ty=cross(normal,tx);normal=normalize(normal+(tx*gN.x+ty*gN.y)*gNk);}`)
      .replace('#include <opaque_fragment>', `outgoingLight+=vec3(1.,.97,.9)*gBri*.55;\nif(uSombra>.001){float fs=pow(1.-min(1.,abs(dot(normal,normalize(vViewPosition)))),4.2);outgoingLight=mix(outgoingLight,uSombraC*.72+uSombraL*fs*.62+outgoingLight*.010,uSombra);outgoingLight=mix(outgoingLight,vec3(1.,.95,.78),gOjo*uOjos);}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'mazapan';
  m.userData.u = u; m.userData.noPack = true;
  return m;
}

const _q = new THREE.Quaternion(), _v = new THREE.Vector3();
/** Monta una figura: esqueleto, malla del cuerpo y las capas optativas que se le pidan. */
export function figura(id, grupos = []) {
  const f = LIB[id]; if (!f) throw new Error('Falta la figura ' + id);
  const root = new THREE.Group(), H = {}, huesos = [];
  const mundoQ = [];
  f.huesos.forEach((h, i) => {
    const b = new THREE.Bone(); b.name = h.n; H[h.n] = b; huesos.push(b);
    const qp = h.p < 0 ? new THREE.Quaternion() : mundoQ[h.p];
    if (h.g) b.rotation.set(...h.g);
    const pw = h.p < 0 ? [0, 0, 0] : f.huesos[h.p].x;
    b.position.set(h.x[0] - pw[0], h.x[1] - pw[1], h.x[2] - pw[2]).applyQuaternion(_q.copy(qp).invert());
    mundoQ[i] = qp.clone().multiply(b.quaternion); b.userData = { ...h };
    if (h.p >= 0) huesos[h.p].add(b); else root.add(b);
  });
  root.updateMatrixWorld(true);
  const sk = new THREE.Skeleton(huesos), mat = material(), u = mat.userData.u;
  u.uEsc.value = f.escala; if (f.cara) u.uCara.value.set(...f.cara.c, f.cara.r);
  for (const b of huesos) { b.userData.p0 = b.position.clone(); if (b.userData.g) b.rotation.set(0, 0, 0); }
  const mallas = new Map();
  // La malla viene normalizada: la escala va en la matriz de enlace.
  const enlace = new THREE.Matrix4().makeScale(f.escala, f.escala, f.escala);
  const pon = (grupo) => {
    if (mallas.has(grupo)) return; const g = geometria(id, grupo); if (!g) return;
    const m = new THREE.SkinnedMesh(F.cerca ? g.cerca : g.lejos, mat); m.userData.g = g; m.bind(sk, enlace); m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; root.add(m); mallas.set(grupo, m);
  };
  const F = {
    id, root, H, huesos, sk, mat, u, f, mallas,
    /** Color de una capa, segundo color, y tejido. */
    pinta(r, c, c2, o = {}) { const i = NUM[r]; if (c) u.uPal.value[i].set(c); u.uPal2.value[i].set(c2 || c || '#fff'); const m = u.uMat.value[i]; m.set(o.rug ?? m.x, o.met ?? 0, TEJIDO[o.tejido || 'liso'], o.paso ?? m.w); u.uSuave.value[i] = o.suave ? 1 : 0; return F; },
    pon(g) { pon(g); return F; }, quita(g) { const m = mallas.get(g); if (m) { root.remove(m); mallas.delete(g); } return F; },
    cerca: true, detalle(cerca) { if (F.cerca === cerca) return; F.cerca = cerca; for (const m of mallas.values()) m.geometry = cerca ? m.userData.g.cerca : m.userData.g.lejos; },
    suelta() { root.removeFromParent(); mat.dispose(); sk.dispose(); },
  };
  pon(''); for (const g of grupos) pon(g);
  return F;
}
/** Un trozo suelto de una figura, sin esqueleto y con los colores que lleva ahora: el zapato que se quita, el delantal en su gancho.
 *  `lado` (-1 o 1) deja solo esa mitad. Vuelve centrado en su base, y `suelta()` lo tira. */
export function trozo(F, ids, lado = 0) {
  const f = F.f, pos = [], nor = [], d1 = [], d2 = [], idx = [], lo = [9, 9, 9], hi = [-9, -9, -9]; let v = 0;
  for (const c of f.capas) {
    if (!ids.includes(c.id)) continue; const P = new Int16Array(f.buf, f.o + c.p, c.n * 4), N = new Int8Array(f.buf, f.o + c.m, c.n * 4), D = new Uint8Array(f.buf, f.o + c.d, c.n * 8), I = new (c.n < 65536 ? Uint16Array : Uint32Array)(f.buf, f.o + c.i, c.t), k = f.escala / 32767, vale = (i) => !lado || P[i * 4] * lado > 0;
    for (let i = 0; i < c.n; i++) { for (let j = 0; j < 3; j++) { const q = P[i * 4 + j] * k; pos.push(q); nor.push(N[i * 4 + j] / 127); if (vale(i)) { lo[j] = Math.min(lo[j], q); hi[j] = Math.max(hi[j], q); } } d1.push(...D.subarray(i * 8, i * 8 + 4)); d2.push(...D.subarray(i * 8 + 4, i * 8 + 8)); }
    for (let i = 0; i < c.t; i += 3) if (vale(I[i]) && vale(I[i + 1]) && vale(I[i + 2])) idx.push(I[i] + v, I[i + 1] + v, I[i + 2] + v); v += c.n;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aDat', new THREE.BufferAttribute(new Uint8Array(d1), 4, true)); g.setAttribute('aDat2', new THREE.BufferAttribute(new Uint8Array(d2), 4, true)); g.setIndex(idx); return teñida(F, g, lo, hi);
}
/** Una pieza esculpida aparte que se tiñe como esa capa de la figura: mismo color y mismo tejido. */
export function deTela(F, geo, id) {
  const f = F.f, c = f.capas.find(q => q.id === id), D = new Uint8Array(f.buf, f.o + c.d, c.n * 8), g = geo.clone(), n = g.attributes.position.count, d = [0, 1, 2, 3, 4, 5, 6, 7].map(j => { let s = 0; for (let i = 0; i < c.n; i++) s += D[i * 8 + j]; return Math.round(s / c.n); });
  for (const [k, a] of [['aDat', 0], ['aDat2', 4]]) { const v = new Uint8Array(n * 4); for (let i = 0; i < n * 4; i++) v[i] = d[a + i % 4]; g.setAttribute(k, new THREE.BufferAttribute(v, 4, true)); } g.computeBoundingBox(); return teñida(F, g, g.boundingBox.min.toArray(), g.boundingBox.max.toArray());
}
function teñida(F, g, lo, hi) {
  const m = material(), u = m.userData.u, w = F.u; g.computeBoundingSphere();
  RANURAS.forEach((_, i) => { u.uPal.value[i].copy(w.uPal.value[i]); u.uPal2.value[i].copy(w.uPal2.value[i]); u.uMat.value[i].copy(w.uMat.value[i]); u.uSuave.value[i] = w.uSuave.value[i]; }); u.uCara.value.set(0, -9, 0, .01);
  const o = new THREE.Group(), e = new THREE.Mesh(g, m); e.position.set(-(lo[0] + hi[0]) / 2, -lo[1], -(lo[2] + hi[2]) / 2); e.castShadow = true; e.receiveShadow = false; o.add(e); o.userData = { talla: hi.map((q, j) => q - lo[j]), medio: lo.map((q, j) => (q + hi[j]) / 2), malla: e, u, suelta() { o.removeFromParent(); g.dispose(); m.dispose(); } }; return o;
}
