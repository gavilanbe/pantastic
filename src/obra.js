// Madera, papel, tela, pizarra y corcho para las ventanas del juego. Nada de
// imágenes: la veta, la fibra y la trama se calculan por píxel, a cualquier tamaño.
import { THREE } from './gfx.js';

const { sin, cos, min, max, PI, hypot, ceil } = Math;
/** Contorno de una pieza cortada a mano, con más puntos en las esquinas. */
export function contorno(w, h, r, paso = 46, onda = 0, sem = 1) {
  r = min(r, w / 2, h / 2); const hx = w / 2 - r, hy = h / 2 - r, P = [], nE = max(3, ceil(r / 5)), pon = (x, y, nx, ny) => P.push([x, y, nx, ny]);
  const lado = (x0, y0, x1, y1, nx, ny) => { const L = hypot(x1 - x0, y1 - y0), n = max(1, ceil(L / paso)); for (let i = 1; i < n; i++) pon(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, nx, ny); };
  const esq = (cx, cy, a0) => { for (let i = 0; i <= nE; i++) { const a = a0 - i / nE * PI / 2; pon(cx + cos(a) * r, cy + sin(a) * r, cos(a), sin(a)); } };
  esq(hx, hy, PI / 2); lado(w / 2, hy, w / 2, -hy, 1, 0); esq(hx, -hy, 0); lado(hx, -h / 2, -hx, -h / 2, 0, -1); esq(-hx, -hy, -PI / 2); lado(-w / 2, -hy, -w / 2, hy, -1, 0); esq(-hx, hy, PI); lado(-hx, h / 2, hx, h / 2, 0, 1);
  if (onda) P.forEach((p, i) => { const d = (sin(i * 2.7 + sem) + sin(i * 1.13 + sem * 3) * .7) * onda * .6; p[0] += p[2] * d; p[1] += p[3] * d; });
  return P;
}
/** Una pieza plana con su canto. o: { r, g grosor, b bisel, onda, sem, comba, paso }. La cara queda en z=0. */
export function losa(w, h, o = {}) {
  const { r = 20, g = 22, b = 5, onda = 0, sem = 1, comba = 0, paso = 46 } = o, C = contorno(w, h, r, paso, onda, sem), N = C.length, pos = [], idx = [], hm = min(w, h) / 2;
  const anillos = [[0, -g], [0, -b], [b * .3, -b * .34], [b, 0], [b + 3, 0], ...(comba ? [.3, .55, .8].map(k => [b + (hm - b) * k, 0]) : [])];
  const cu = (x, y) => { if (!comba) return 0; const u = x / w * 2, v = y / h * 2; return comba * (max(0, -v) ** 3 * (.55 + .45 * sin(u * 2 + sem)) + max(0, u * u - .55) * .5 * (1 - v) * .5); };
  for (const [d, z] of anillos) for (const [x, y, nx, ny] of C) { const X = x - nx * min(d, hm), Y = y - ny * min(d, hm); pos.push(X, Y, z + cu(X, Y)); }
  for (let j = 0; j < anillos.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, c = j * N + (i + 1) % N, d = a + N, e = c + N; idx.push(a, d, c, c, d, e); }
  const c0 = pos.length / 3, u = (anillos.length - 1) * N; pos.push(0, 0, 0); for (let i = 0; i < N; i++) idx.push(u + i, c0, u + (i + 1) % N);
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setIndex(idx); G.computeVertexNormals(); G.userData.g = g; return G;
}
/** Hoja fina con su comba: cuadrícula entera, sin esquinas afiladas que se den sombra. */
export function hojaFina(w, h, o = {}) {
  const { r = 6, g = 3, onda = 1, sem = 1, comba = 8 } = o, nx = max(6, min(22, ceil(w / 44))), ny = max(6, min(20, ceil(h / 40))), pos = [], idx = [], bor = [], id = (i, j) => j * (nx + 1) + i;
  const cu = (u, v) => comba * (max(0, v - .45) ** 2 * 2.6 * (.62 + .38 * sin(u * 3 + sem)) + (u * u) * .22 * (1 - v * .4) + .10 * sin(u * 4 + v * 5 + sem));
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    let x = (i / nx - .5) * w, y = (.5 - j / ny) * h; const bx = i === 0 ? -1 : i === nx ? 1 : 0, by = j === 0 ? 1 : j === ny ? -1 : 0;
    if (bx && by) { x -= bx * r * .30; y -= by * r * .30; } else if (bx) x += sin(j * 2.7 + sem + bx) * onda * .8; else if (by) y += sin(i * 2.3 + sem * 2 + by) * onda * .8;
    pos.push(x, y, cu(x / w * 2, .5 - y / h));
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) idx.push(id(i, j), id(i, j + 1), id(i + 1, j), id(i + 1, j), id(i, j + 1), id(i + 1, j + 1));
  for (let i = 0; i < nx; i++) bor.push(id(i, 0)); for (let j = 0; j < ny; j++) bor.push(id(nx, j)); for (let i = nx; i > 0; i--) bor.push(id(i, ny)); for (let j = ny; j > 0; j--) bor.push(id(0, j));
  const b0 = pos.length / 3, N = bor.length; for (const k of bor) pos.push(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]); for (const k of bor) pos.push(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2] - g);
  for (let i = 0; i < N; i++) { const a = b0 + i, c = b0 + (i + 1) % N; idx.push(a, c, a + N, c, c + N, a + N); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setIndex(idx); G.computeVertexNormals(); G.userData.g = g; return G;
}
/** Tela con su dobladillo de ondas, colgada por arriba: el toldo. */
export function toldo(w, h, n = 12, vuelo = 26) {
  const nx = n * 8, ny = 10, pos = [], idx = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, f = (u * n) % 1, pico = (f * (1 - f) * 4) ** .7 * h * .24, y = h / 2 - v * (h * .76) - v * v * v * pico; pos.push((u - .5) * w, y, sin(v * PI * .5) * vuelo + sin(u * n * PI * 2) * 1.6 * v); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setIndex(idx); G.computeVertexNormals(); G.userData.g = 1; return G;
}

const TIPOS = { madera: 0, papel: 1, tela: 2, pizarra: 3, corcho: 4, rayas: 5, cuero: 6, aereo: 7, pano: 8, plano: 9, esmalte: 10, rayado: 11 };
const RUIDO = `float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+3.1)*.28+vn(p*4.3+7.7)*.17;}
float alto=0.;`;
const PINTA = {
  madera: `float tb=floor(q.y/uT+.37),fy=fract(q.y/uT+.37),xx=q.x+tb*173.+uS*31.; float n=fb(vec2(xx*.0028,q.y*.020+tb*9.)); float v=sin(q.y*.11+n*13.+sin(xx*.005)*1.6),fi=vn(vec2(xx*.012,q.y*.55)); v=smoothstep(.55,1.,v)*.8+v*.12; c=mix(uA,uB,clamp(.22+.34*v+.50*(n-.5)+.12*(fi-.5),0.,1.)); c*=.95+.09*hh(vec2(tb,uS)); float j=min(fy,1.-fy)*uT; c*=mix(.55,1.,smoothstep(0.,2.6,j)); alto=-v*.12+smoothstep(0.,2.8,j)*1.8;
    vec2 cl=vec2(abs(abs(q.x)-uM.x+17.),(fy-.5)*uT); float cv=length(cl); c=mix(c,vec3(.23,.12,.07),smoothstep(3.2,2.4,cv)*step(28.,uT)); alto-=smoothstep(4.,2.,cv)*step(28.,uT);`,
  papel: `float n=fb(q*.011+uS); c=mix(uA,uB,clamp((n-.32)*.7,0.,1.)); c*=.985+.03*vn(q*vec2(.08,1.1)+uS)+.02*vn(q*vec2(1.3,.10)); alto=vn(q*.35)*.22+vn(q*.9)*.12; float bo=min(uM.x-abs(q.x),uM.y-abs(q.y)); c*=mix(vec3(.90,.83,.72),vec3(1.),smoothstep(-2.,16.,bo+fb(q*.03)*9.));`,
  aereo: `float n=fb(q*.011+uS); c=mix(uA,uB,clamp((n-.32)*.7,0.,1.)); c*=.985+.03*vn(q*vec2(.08,1.1)+uS); alto=vn(q*.35)*.22+vn(q*.9)*.12; float bo=min(uM.x-abs(q.x),uM.y-abs(q.y)); float d=fract((q.x+q.y)/uT); vec3 ra=d<.25?vec3(.79,.28,.21):d>.5&&d<.75?vec3(.20,.42,.54):c; c=mix(c,ra,smoothstep(12.6,11.4,bo)*smoothstep(1.4,2.6,bo)*.92);`,
  pano: `float n=fb(q*.02+uS); c=uA; float y=uM.y-abs(q.y),x=uM.x-abs(q.x); float ry=smoothstep(.8,0.,abs(y-uT*.42)-uT*.10)+smoothstep(.8,0.,abs(y-uT*.70)-uT*.045)+smoothstep(.8,0.,abs(y-uT*.84)-uT*.018); float rx=smoothstep(.8,0.,abs(x-uT*.42)-uT*.10)+smoothstep(.8,0.,abs(x-uT*.70)-uT*.045); c=mix(c,uB,clamp(ry*.62+rx*.62,0.,1.)); float w=sin(q.x*2.2)*sin(q.y*2.2); c*=.96+.05*w+.05*(n-.5); alto=w*.2+n*2.4;`,
  plano: `float n=fb(q*.012+uS); c=mix(uA,uB,clamp(n*1.1-.1,0.,1.)); vec2 g=abs(fract(q/uT+.5)-.5)*uT,g2=abs(fract(q/(uT*4.)+.5)-.5)*uT*4.; c=mix(c,vec3(.80,.92,.98),smoothstep(.8,.2,min(g.x,g.y))*.16+smoothstep(1.2,.3,min(g2.x,g2.y))*.22); alto=vn(q*.35)*.2;`,
  esmalte: `float n=fb(q*.010+uS); c=mix(uA,uB,clamp(.5-q.y/uM.y*.42+(n-.5)*.35,0.,1.)); alto=0.;`,
  rayado: `float n=fb(q*.011+uS); c=mix(uA,uB,clamp((n-.32)*.7,0.,1.)); c*=.985+.03*vn(q*vec2(.08,1.1)+uS); float y=uM.y-q.y-uT*1.9; float l=abs(fract(y/uT)-.5)*uT; c=mix(c,vec3(.56,.72,.80),smoothstep(uT*.5-.9,uT*.5-.2,l)*.34*step(0.,y)); alto=vn(q*.35)*.22+vn(q*.9)*.12; float bo=min(uM.x-abs(q.x),uM.y-abs(q.y)); c*=mix(vec3(.90,.83,.72),vec3(1.),smoothstep(-2.,16.,bo+fb(q*.03)*9.));`,
  tela: `float a=smoothstep(.47,.53,abs(fract(q.x/uT)-.5)*2.),b=smoothstep(.47,.53,abs(fract(q.y/uT)-.5)*2.); c=mix(uA,uB,(a+b)*.5); float w=sin(q.x*2.4)*sin(q.y*2.4); c*=.965+.05*w; alto=w*.18+fb(q*.02)*1.2;`,
  rayas: `float a=smoothstep(.485,.515,abs(fract(q.x/uT)-.5)*2.); c=mix(uA,uB,a); float w=sin(q.x*2.4)*sin(q.y*2.4); c*=.965+.05*w; alto=w*.18+fb(q*vec2(.03,.006))*2.;`,
  pizarra: `float n=fb(q*.008+uS)*.62+fb(q*vec2(.004,.05)+uS*3.)*.38; c=mix(uA,uB,clamp(n*1.25-.2,0.,1.)); c+=vec3(.05)*smoothstep(.80,1.,vn(q*1.3)); alto=vn(q*.8)*.12;`,
  corcho: `float n=vn(q*.35+uS)*.5+vn(q*.9)*.5; c=mix(uA,uB,smoothstep(.25,.75,n)); c*=mix(1.,.66,smoothstep(.72,.80,vn(q*.23+9.))); c*=mix(1.,1.16,smoothstep(.74,.84,vn(q*.31+4.))); alto=n*.9;`,
  cuero: `float n=vn(q*.55)*.6+vn(q*1.3)*.4; c=mix(uA,uB,fb(q*.01+uS)); c*=.94+.10*n; alto=n*.5; vec2 e=uM-abs(q)-9.; float pu=min(e.x,e.y); float ho=step(.42,fract((abs(e.x)<abs(e.y)?q.y:q.x)/9.)); c=mix(c,vec3(.98,.84,.58),smoothstep(1.2,.5,abs(pu))*ho*.85);`,
};
// El papel que se dobla en tres. uDo: a cuánto del centro van los dobleces y el ángulo de cada solapa (PI, cerrada).
const DOBLA = {
  v: 'uniform vec3 uDo;\nvoid dobla(inout vec3 p,inout vec3 n){float s=p.y<0.?-1.:1.,d=abs(p.y)-uDo.x;if(uDo.x>0.&&d>0.){float a=s<0.?uDo.y:uDo.z,C=cos(a),N=sin(a),z=p.z;p.y=s*uDo.x+s*d*C-s*z*N;p.z=d*N+z*C+(1.-C)*(s<0.?2.5:5.);n=vec3(n.x,n.y*C-s*n.z*N,s*n.y*N+n.z*C);}}\n',
  // Las marcas que dejan los dobleces, y la harina de los dedos: las yemas en los cantos y un poco por encima.
  f: `if(uPl.y>0.){float e=abs(abs(q.y)-uPl.x),r=vn(q*.09+uS),k=smoothstep(2.8,0.,e+r*1.1); alto-=k*1.3*uPl.y; c*=1.-.085*uPl.y*smoothstep(11.,1.5,e); c=mix(c,vec3(1.,.985,.94),k*.42*uPl.y);}
    if(uHa>.02){float pol=0.,ha=0.;for(int i=0;i<6;i++){float g=float(i);if(g/6.>=uHa)break;vec2 ce=vec2((hh(vec2(g*1.7,uS))>.5?1.:-1.)*(uM.x-22.-20.*hh(vec2(g+3.,uS))),mix(-.86,.30,hh(vec2(g+7.,uS+1.)))*uM.y);float an=hh(vec2(g,uS+2.))*1.4-.7;vec2 r=q-ce;r=mat2(cos(an),-sin(an),sin(an),cos(an))*r;float d=length(r/vec2(13.,18.))+.16*(vn(r*.3+g)-.5);float ra=.5+.5*sin(length(r*vec2(1.,.75)+vec2(1.5,13.))*1.5);pol=max(pol,smoothstep(1.04,.66,d+(vn(r*1.7+g)-.5)*.5)*(.66+.34*ra));ha=max(ha,smoothstep(1.9,.7,d));}
      float de=smoothstep(.46,.86,fb(q*.013+uS*4.))*uHa, gr=vn(q*1.1+uS)*.45+vn(q*.42+uS*2.)*.55, m=smoothstep(1.02-de*.9,1.62-de*.9,gr)*.72+smoothstep(1.25-de*.8,1.30-de*.8,vn(q*.9+uS*5.))*.25*de; pol=clamp(max(pol,m),0.,1.); c*=1.-.11*ha*(1.-pol)-.05*uHa; c=mix(c,vec3(1.,.995,.985),pol*.92); alto+=pol*1.1;}`,
};
/** o: { c1, c2 colores, t tamaño de tabla o cuadro, s semilla, rug, dobla }. */
export function obra(tipo, o = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: o.rug ?? ({ papel: .95, pizarra: .88, cuero: .6, madera: .72, esmalte: .26, plano: .9 }[tipo] ?? .92), side: o.doble || o.dobla ? THREE.DoubleSide : THREE.FrontSide });
  const u = m.userData.u = { uA: { value: new THREE.Color(o.c1) }, uB: { value: new THREE.Color(o.c2) }, uT: { value: o.t || 90 }, uS: { value: o.s || 1 }, uM: { value: new THREE.Vector2(100, 100) } }; if (o.dobla) Object.assign(u, { uDo: { value: new THREE.Vector3() }, uPl: { value: new THREE.Vector2() }, uHa: { value: 0 } });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec3 vP;\n' + (o.dobla ? DOBLA.v : '') + sh.vertexShader.replace('#include <begin_vertex>', o.dobla ? '#include <begin_vertex>\n vP=position; {vec3 nn=vec3(0.,0.,1.);dobla(transformed,nn);}' : '#include <begin_vertex>\n vP=position;'); if (o.dobla) sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n {vec3 pp=position;dobla(pp,objectNormal);}');
    sh.fragmentShader = `varying vec3 vP; uniform vec3 uA,uB; uniform float uT,uS; uniform vec2 uM;\n${o.dobla ? 'uniform vec2 uPl; uniform float uHa;\n' : ''}${RUIDO}\n` + sh.fragmentShader
      .replace('#include <color_fragment>', `vec2 q=vP.xy; vec3 c; ${PINTA[tipo]} ${o.dobla ? DOBLA.f : ''} ${o.comba == null ? 'c*=mix(.60,1.,smoothstep(-9.,-.5,vP.z));' : ''} diffuseColor.rgb*=c;`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal=normalize(normal-vec3(dFdx(alto),dFdy(alto),0.)*.55);');
  };
  m.customProgramCacheKey = () => 'obra' + TIPOS[tipo] + (o.doble ? 'd' : '') + (o.dobla ? 'p' : '') + (o.comba == null ? '' : 'c'); return m;
}
