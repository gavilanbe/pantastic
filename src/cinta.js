// Cintas de olor: azúcar estirado que se retuerce en el aire. Cada una es una
// lista de puntos; todas se dibujan de una sola vez y siempre dan la cara.
import { THREE, bend, light } from './gfx.js';

export const SEG = 200;
/** Tramos dibujados: más que puntos, que entre punto y punto la cinta se curva. */
const VER = 380;
/** Orden de los dibujos: es el índice que recibe el sombreador. */
export const TRAZOS = ['lavanda', 'lluvia', 'monte', 'guiso', 'canela', 'tinta', 'noche', 'azahar', 'humo', 'rosca', 'trigo'];
// Cara, revés y detalle de cada olor.
export const TONOS = {
  lavanda: ['#b9a2ff', '#7c5ed6', '#f7efff'], lluvia: ['#8fd4ec', '#4590bb', '#f0feff'], monte: ['#93cf62', '#4c9147', '#f0ffb4'],
  guiso: ['#ffab4a', '#d9622a', '#ffecb0'], canela: ['#d98346', '#94431f', '#ffdfae'], tinta: ['#4c63c8', '#28357e', '#c6d2ff'],
  noche: ['#5850be', '#2c2775', '#ffe99a'], azahar: ['#fff0cf', '#f58a35', '#ff9a3c'], humo: ['#8b8086', '#5a5058', '#c9bfc4'], rosca: ['#f7b456', '#b9561f', '#fff3dc'], trigo: ['#ffd873', '#c98a2c', '#fff6cf'],
};
const VERT = `
precision highp sampler2D;
uniform sampler2D uP; uniform float uBendK, uBendZ, uT, uCurva;
attribute vec4 a0, a1, a2; attribute float fila;
varying vec2 vL; varying vec2 vN2; varying vec4 vK; varying float vC, vS, vF;
vec3 punto(float u){
  float n=a2.x, x=clamp(u,0.,1.)*n, k=floor(min(x,n-1.)), f=x-k; int i=int(k), j=int(fila), N=int(n);
  vec3 a=texelFetch(uP,ivec2(max(i-1,0),j),0).xyz, b=texelFetch(uP,ivec2(i,j),0).xyz, c=texelFetch(uP,ivec2(i+1,j),0).xyz, e=texelFetch(uP,ivec2(min(i+2,N),j),0).xyz;
  vec3 p=b+.5*f*(c-a+f*(2.*a-5.*b+4.*c-e+f*(3.*(b-c)+e-a)));
  p=(modelMatrix*vec4(p,1.)).xyz; float d=p.z-uBendZ; p.y-=d*d*uBendK*uCurva; return p;
}
void main(){
  float t=position.x, lado=position.y, u=mix(a1.x,a1.y,t), e=(a1.y-a1.x)/${VER}.+.0008;
  vec3 v=(viewMatrix*vec4(punto(u),1.)).xyz, q=(viewMatrix*vec4(punto(u+e),1.)).xyz, r=(viewMatrix*vec4(punto(u-e),1.)).xyz;
  vec2 g=q.xy/max(.04,-q.z)-r.xy/max(.04,-r.z); float lg=length(g); g=lg>1e-6?g/lg:vec2(1.,0.);
  vec2 n=vec2(-g.y,g.x);
  float fi=u*a1.z*6.2832+uT*a1.w+a0.w*6.2832, c=cos(fi), s=sin(fi);
  float L=(a1.y-a1.x)*a2.y, punta=clamp(a2.z/max(L,.001),.001,.42);
  float w=a0.z*smoothstep(0.,punta,t)*smoothstep(1.,1.-punta,t);
  if(a0.x>4.5&&a0.x<5.5) w*=.40+.75*abs(g.x*.62-g.y*.78);
  if(a1.z<.001&&a1.w<.001){c=1.;s=0.;}
  v.xy+=n*lado*w*(abs(c)*.80+.20); v.z+=s*lado*w*.6;
  vL=vec2(u*a2.y/max(a0.z,.001),lado*(c<0.?-1.:1.)); vN2=n; vC=c; vS=s*lado; vF=a2.w; vK=vec4(a0.x,a0.y*smoothstep(0.,.02,t)*smoothstep(1.,.98,t),a0.w,t);
  gl_Position=projectionMatrix*vec4(v,1.);
}`;
const FRAG = `
uniform vec3 uA[${TRAZOS.length}], uB[${TRAZOS.length}], uC[${TRAZOS.length}]; uniform float uT, uNoche;
varying vec2 vL; varying vec2 vN2; varying vec4 vK; varying float vC, vS, vF;
float h1(float x){return fract(sin(x*127.1)*43758.5453);}
void main(){
  int k=int(vK.x+.5); float u=vL.x, v=vL.y, a=vK.y, av=abs(v);
  vec3 A=uA[k], B=uB[k], C=uC[k]; float cara=smoothstep(-.10,.10,vC); vec3 col=mix(B,A,cara);
  // Estrías del azúcar estirado.
  float es=sin(v*8.5+sin(u*.35)*.7); col=mix(col,mix(col,C,.55),smoothstep(.55,.98,es)*.55*cara);
  if(k==0||k==10){ // una espiga que corre por la cinta
    col=mix(col,C,smoothstep(.07,.03,av)*.8); float q=u*1.25; for(int i=0;i<2;i++){ float si=i==0?1.:-1.; vec2 g=vec2(fract(q+float(i)*.5)-.5,v-si*.30); g=vec2(g.x*.86-g.y*si*.5,g.x*si*.5+g.y*.86); float d=length(g*vec2(1.,1.75)); col=mix(col,C,smoothstep(.34,.27,d)); col=mix(col,A*.86,smoothstep(.13,.07,length(g*vec2(1.,2.4)))*.7);} }
  else if(k==1){ float x=fract(u*.42+v*.55-uT*.9); col=mix(col,C,smoothstep(.16,.04,abs(x-.5))*smoothstep(.95,.55,av)*.95); a*=.90; }
  else if(k==2){ float z=abs(fract(u*.55)-.5)*2.; if(vF<.5&&av>.70+.30*z)discard; col=mix(col,C,smoothstep(.10,.05,av)); col=mix(col,C,smoothstep(.10,.03,abs(av-(1.-fract(u*.55+.5))*.8))*.55*cara); }
  else if(k==3){ for(int i=0;i<2;i++){ float q=u*.42+float(i)*.5-uT*.28, f=floor(q), r=.16+.22*h1(f+float(i)*7.); vec2 g=vec2((fract(q)-.5)*2.3,v-(h1(f*3.+float(i))-.5)*.9); float d=length(g); col=mix(col,C,smoothstep(r,r-.07,d)*.9); col=mix(col,A,smoothstep(r-.09,r-.15,d)*.65);} }
  else if(k==4){ float x=fract(v*1.35+u*.13+.5); col=mix(col,B,smoothstep(.42,.30,abs(x-.5))*.55*cara); float f=floor(u*3.2)+floor((v+1.)*3.)*17.; vec2 g=vec2(fract(u*3.2)-.5,fract((v+1.)*3.)-.5); col=mix(col,C,smoothstep(.22,.12,length(g))*step(.62,h1(f))); }
  else if(k==5){ col=mix(col,C,smoothstep(.16,.04,abs(v+.42))*.8*cara); }
  else if(k==6){ float f=floor(u*.9), y=(h1(f*5.3)-.5)*1.3; vec2 g=vec2((fract(u*.9)-.5)*1.15,v-y); float d=length(g)*(1.+.45*cos(atan(g.y,g.x)*4.)), b=.55+.45*sin(uT*2.6+f*2.4); col=mix(col,C,smoothstep(.26,.12,d)*b); }
  else if(k==7){ float z=abs(sin(u*1.05)); if(vF<.5&&av>.74+.26*z)discard; col=mix(col,C,smoothstep(.15,.08,av)*.9*cara); col=mix(col,B,smoothstep(.10,.02,z)*.6*cara); }
  else if(k==9){ // caramelo con su azúcar perlado y sus trozos de fruta
    float f=floor(u*1.15), y=(h1(f*3.7)-.5)*1.05, q=h1(f*9.1); vec2 g=vec2((fract(u*1.15)-.5)/1.15,(v-y)*.62); vec3 fr=q<.36?vec3(.62,.03,.03):q<.68?vec3(.90,.28,.02):vec3(.10,.34,.07); col=mix(col,fr,smoothstep(.155,.125,length(g*vec2(1.,1.35)))*step(.24,h1(f*1.7)));
    vec2 gp=vec2(u*3.1,(v+1.)*2.6), ip=floor(gp); float ph=h1(ip.x+ip.y*31.7); col=mix(col,C,smoothstep(.24,.15,length(fract(gp)-.5+.22*(vec2(h1(ph*7.),h1(ph*13.))-.5)))*step(.58,ph)*.95); }
  // Filo: cuando la cinta es letra, un borde tostado la separa del cielo.
  col=mix(col,B*.74,smoothstep(.60,.72,av)*vF);
  // Volumen: la luz viene de arriba a la izquierda, como en todo el pueblo.
  vec3 n=normalize(vec3(vN2*(vS*.85+v*.42),abs(vC)*.9+.25)); vec3 l=normalize(vec3(-.42,.72,.62));
  float d=dot(n,l), e=pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),22.);
  col*=.86+.34*max(d,0.)+.10*uNoche; col=mix(col,col*vec3(.60,.42,.46),smoothstep(.70,1.,av)*(k==7?.80:.60)*(1.-vF*.7)); col+=vec3(1.,.96,.88)*e*.42*(k==5?.5:1.);
  col*=mix(1.,1.18,uNoche);
  a*=1.-smoothstep(.93,1.,av)*.6;
  if(a<.01)discard;
  gl_FragColor=vec4(col,a);
  #include <colorspace_fragment>
}`;
const tono = (i) => TRAZOS.map(k => new THREE.Color(TONOS[k][i]));

export class Cintas {
  /** plana: para la capa de delante, donde el mundo no se curva. */
  constructor(max = 16, o = {}) {
    this.max = max; this.vivas = []; this.t = 0; this.k = 1; const W = SEG + 1; this.W = W; this.d = new Float32Array(W * max * 4);
    this.tex = new THREE.DataTexture(this.d, W, max, THREE.RGBAFormat, THREE.FloatType); this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.tex.needsUpdate = true;
    const g = new THREE.InstancedBufferGeometry(), p = new Float32Array((VER + 1) * 6), ix = []; for (let i = 0; i <= VER; i++) { p[i * 6] = p[i * 6 + 3] = i / VER; p[i * 6 + 1] = -1; p[i * 6 + 4] = 1; if (i < VER) ix.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(ix); this.at = {};
    for (const [k, n] of [['a0', 4], ['a1', 4], ['a2', 4], ['fila', 1]]) { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); this.at[k] = a; }
    g.instanceCount = 0;
    this.m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uP: { value: this.tex }, uBendK: bend.k, uBendZ: bend.z, uCurva: { value: o.plana ? 0 : 1 }, uT: { value: 0 }, uNoche: { value: 0 }, uA: { value: tono(0) }, uB: { value: tono(1) }, uC: { value: tono(2) } } });
    this.malla = new THREE.Mesh(g, this.m); this.malla.frustumCulled = false; this.malla.renderOrder = o.orden ?? 6; this.malla.visible = false; this.g = g;
  }
  /** Una cinta nueva. o: ancho, giros, vel, alfa, n (puntos), punta (largo del afilado). */
  nueva(tipo, o = {}) {
    if (this.vivas.length >= this.max) return null; const C = this;
    const c = { tipo: TRAZOS.indexOf(tipo), id: tipo, ancho: .12, giros: 1.6, vel: 1.1, alfa: 1, cabo: 0, punta: 1, afila: .5, n: 44, semilla: Math.random(), largo: 1, pts: null, ...o, viva: true,
      /** Coloca los puntos: fn(t, i) → escribe en `q` y lo devuelve. */
      traza(fn) { const n = c.n; if (!c.pts || c.pts.length !== (n + 1) * 3) c.pts = new Float32Array((n + 1) * 3); let L = 0; for (let i = 0; i <= n; i++) { const q = fn(i / n, i); c.pts[i * 3] = q[0]; c.pts[i * 3 + 1] = q[1]; c.pts[i * 3 + 2] = q[2]; if (i) L += Math.hypot(q[0] - c.pts[i * 3 - 3], q[1] - c.pts[i * 3 - 2], q[2] - c.pts[i * 3 - 1]); } c.largo = L; return c; },
      en(t) { const x = Math.min(.9999, Math.max(0, t)) * c.n, k = Math.floor(x), f = x - k, p = c.pts; return [0, 1, 2].map(j => p[k * 3 + j] + (p[k * 3 + 3 + j] - p[k * 3 + j]) * f); },
      suelta() { c.viva = false; const i = C.vivas.indexOf(c); if (i >= 0) C.vivas.splice(i, 1); } };
    this.vivas.push(c); return c;
  }
  pinta(dt) {
    this.t += dt; const { a0, a1, a2, fila } = this.at; let n = 0;
    for (const c of this.vivas) {
      if (!c.pts || !(c.alfa * this.k > .004) || c.punta - c.cabo < .002) continue; const o = n * this.W * 4, p = c.pts; for (let i = 0; i <= c.n; i++) { this.d[o + i * 4] = p[i * 3]; this.d[o + i * 4 + 1] = p[i * 3 + 1]; this.d[o + i * 4 + 2] = p[i * 3 + 2]; }
      a0.setXYZW(n, c.tipo, c.alfa * this.k, c.ancho, c.semilla); a1.setXYZW(n, c.cabo, c.punta, c.giros, c.vel); a2.setXYZW(n, c.n, c.largo, c.afila, c.filo || 0); fila.setX(n, n); n++;
    }
    this.g.instanceCount = n; this.malla.visible = n > 0 && !this.oculta; if (!n) return; this.m.uniforms.uT.value = this.t; this.m.uniforms.uNoche.value = light.night; this.tex.needsUpdate = true; for (const a of [a0, a1, a2, fila]) a.needsUpdate = true;
  }
  destruye() { this.vivas.length = 0; this.malla.removeFromParent(); this.g.dispose(); this.m.dispose(); this.tex.dispose(); }
}

// ---------- el remolino: el mismo olor, dibujado en papel ----------
const fotos = new Map();
/** Dibuja el remolino de un olor en un lienzo, con el centro en x,y y radio r. */
export function remolino(g, id, x, y, r) {
  const [A, B, C] = TONOS[id] || TONOS.humo, p = []; for (let i = 0; i <= 90; i++) { const t = i / 90, a = 1.2 + t * 10.6, d = r * (.10 + .62 * t ** .9); p.push([x + Math.cos(a) * d, y + Math.sin(a) * d * .96]); }
  const u = p.at(-1), w = p.at(-2), dx = u[0] - w[0], dy = u[1] - w[1], l = Math.hypot(dx, dy); for (let i = 1; i <= 12; i++) { const q = i / 12; p.push([u[0] + dx / l * r * .62 * q + r * .10 * q * q, u[1] + dy / l * r * .62 * q - r * .22 * q * q]); }
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const pasa = (c, k, dd = 0) => { g.strokeStyle = c; for (let i = 1; i < p.length; i++) { const t = i / p.length, f = Math.min(1, t * 5) * Math.min(1, (1 - t) * 6 + .16); g.lineWidth = Math.max(.6, r * k * (.72 + .28 * Math.sin(t * 9)) * f); g.beginPath(); g.moveTo(p[i - 1][0], p[i - 1][1] + dd); g.lineTo(p[i][0], p[i][1] + dd); g.stroke(); } };
  pasa('rgba(80,40,30,.25)', .36, r * .07); pasa(B, .33); pasa(A, .25); g.globalAlpha = .85; pasa(C, .055, -r * .055); g.globalAlpha = 1; g.restore();
}
/** Su imagen, para la libreta y los papeles. */
export function remolinoURL(id, s = 96) { const k = id + s; if (!fotos.has(k)) { const c = document.createElement('canvas'); c.width = c.height = s; remolino(c.getContext('2d'), id, s * .47, s * .54, s * .44); fotos.set(k, c.toDataURL()); } return fotos.get(k); }
