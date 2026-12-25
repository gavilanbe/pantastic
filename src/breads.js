// Modelos de los panes (geometría deformada + color por vértice) e iconos.
import { THREE, mat, mesh, group, G, blob, rnd, smoothNoise, bend, clamp } from './gfx.js';
import { BREAD_ORDER } from './data.js';
import { garnish } from './acabados.js';
import { CORTE, firmada, pintaCorte, vale } from './corte.js';
import { bandejaGrande, esmalte } from './bandeja.js';

const C = (h) => new THREE.Color(h);
const PALE = C('#f3dcab'), GOLD = C('#dc9a40'), DARK = C('#a25f26'), CREAM = C('#fbe9c0'), FLOUR = C('#fff8ea');
const ss = THREE.MathUtils.smoothstep;
const gauss = (x, w) => Math.exp(-(x * x) / (w * w));
const tmp = new THREE.Vector3();

function crust(y, a = PALE, b = GOLD, c = DARK) {
  const col = a.clone().lerp(b, ss(y, -0.5, 0.35));
  return col.lerp(c, ss(y, 0.55, 1) * 0.55);
}
function shaped(fn, o = {}) {
  let last = null;
  const g = blob((x, y, z, v) => { const r = fn(x, y, z); last = r[1]; return v.set(r[0][0], r[0][1], r[0][2]); }, { ws: o.ws || 44, hs: o.hs || 26, color: () => last });
  return mesh(g, mat(0xffffff, { vc: true, rough: o.rough ?? 0.78, rim: o.rim ?? 0.3, nocache: true }));
}
function sprinkle(parent, n, seed, posFn, geo, colors, o = {}) {
  const r = rnd(seed);
  const im = new THREE.InstancedMesh(geo, mat(0xffffff, { rough: o.rough ?? 0.7, nocache: true }), n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const pt = posFn(r, i); p.set(pt[0], pt[1], pt[2]);
    e.set(r() * 6, r() * 6, r() * 6); q.setFromEuler(e);
    const k = (o.s || 1) * (0.75 + r() * 0.5);
    s.set(k, k * (o.flat || 1), k * (o.long || 1));
    m.compose(p, q, s); im.setMatrixAt(i, m); im.setColorAt(i, C(colors[Math.floor(r() * colors.length)]));
  }
  im.castShadow = true; im.frustumCulled = false; parent.add(im); return im;
}
const flat = (y, k = 0.45) => (y < 0 ? y * k : y);

const MAKE = {
  barra() {
    const f = (x, y, z) => {
      const tp = 1 - Math.pow(Math.abs(x), 4) * 0.4;
      const q = (x * 0.5 + z * 0.14) / 0.19 + 0.5, s = q - Math.floor(q);
      const top = ss(y, 0.2, 0.6) * (Math.abs(x) < 0.86 ? 1 : 0);
      const V = CORTE.t ? 0 : 1, m = gauss(s - 0.5, 0.17) * top * V;
      const ear = gauss(Math.abs(s - 0.5) - 0.24, 0.07) * top * V;
      const col = crust(y).lerp(CREAM, m * 0.9).lerp(DARK, ear * 0.55);
      col.lerp(FLOUR, ss(smoothNoise(x * 9, y * 9, z * 9), 0.45, 0.8) * 0.3 * top);
      return [[x * 0.5, flat(y) * 0.105 * tp + m * 0.012 - ear * 0.004, z * 0.115 * tp], col];
    };
    return firmada(shaped(f, { ws: 64, hs: 28 }), .5, .108, 3);
  },
  hogaza(ws = 56, hs = 30) {
    const f = (x, y, z) => {
      const top = ss(y, 0.3, 0.7);
      const V = CORTE.t ? 0 : 1, m = Math.max(gauss(Math.abs(x) - 0.36, 0.075), gauss(Math.abs(z) - 0.36, 0.075)) * top * V;
      const r = Math.hypot(x, z), ring = ss(Math.sin(r * 34) + smoothNoise(x * 7, y * 7, z * 7) * .9, 0.0, 0.8) * ss(y, 0.15, 0.5);
      const col = crust(y, PALE, C('#cf8a35'), C('#94531f')).lerp(FLOUR, ring * 0.36 * (1 - m)).lerp(CREAM, m * 0.9);
      col.lerp(DARK, gauss(Math.abs(Math.abs(x) - 0.36) - 0.1, 0.03) * top * 0.3 * V);
      const k = 1 + smoothNoise(x * 3, y * 3, z * 3) * 0.03;
      return [[x * 0.26 * k, (y > 0 ? y * 0.19 : y * 0.07) + m * 0.014, z * 0.26 * k], col];
    };
    return firmada(shaped(f, { ws, hs }), .245, .245);
  },
  mollete() {
    const f = (x, y, z) => {
      const n = smoothNoise(x * 6 + 3, y * 6, z * 6);
      const col = C('#f4dfb4').lerp(C('#e2b877'), ss(y, -0.6, 0.1) * (1 - ss(y, 0.1, 0.6)) * 0.9).lerp(FLOUR, ss(y, 0.2, 0.7) * (0.55 + n * 0.45));
      const dimple = gauss(Math.hypot(x, z), 0.25) * (y > 0 ? 1 : 0);
      return [[x * 0.25, (y > 0 ? y * 0.1 : y * 0.045) - dimple * 0.012, z * 0.2], col];
    };
    return firmada(shaped(f, { rough: 0.95 }), .22, .175, 1, 1);
  },
  centeno() {
    const f = (x, y, z) => {
      const n = smoothNoise(x * 5.5, y * 5.5 + 2, z * 5.5), crack = gauss(n, 0.16);
      const top = ss(y, -0.1, 0.4);
      const col = C('#8a5a34').lerp(C('#5e3a20'), ss(y, 0.5, 1) * 0.4).lerp(C('#efe2c8'), top * (1 - crack) * 0.75).lerp(C('#4f2f1a'), crack * top * 0.7);
      return [[x * 0.24, (y > 0 ? y * 0.17 : y * 0.06) - crack * top * 0.01, z * 0.24], col];
    };
    return firmada(shaped(f, { ws: 56, hs: 30, rough: 0.9 }), .225, .225);
  },
  semillas() {
    const pos = (x, y, z) => { const tp = 1 - Math.pow(Math.abs(x), 3) * 0.3; return [x * 0.34, flat(y) * 0.15 * tp, z * 0.17 * tp]; };
    const f = (x, y, z) => {
      const m = CORTE.t ? 0 : gauss(z, 0.2) * ss(y, 0.4, 0.8) * (Math.abs(x) < 0.8 ? 1 : 0);
      const p = pos(x, y, z); p[1] += m * 0.012;
      return [p, crust(y, C('#d9b27a'), C('#b0733a'), C('#7c4a22')).lerp(C('#e9cfa0'), m * 0.9)];
    };
    const g = group({}, firmada(shaped(f), .33, .155, 2));
    sprinkle(g, 90, 7, (r) => {
      const a = r() * Math.PI * 2, e = 0.15 + r() * 0.8; tmp.set(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e) * 0.99);
      if (Math.abs(tmp.z) < 0.22 && tmp.y > 0.5) tmp.z += 0.3 * Math.sign(tmp.z || 1); tmp.normalize();
      const p = pos(tmp.x, tmp.y, tmp.z); return [p[0], p[1] + 0.004, p[2]];
    }, G.sph(0.011, 6, 5), ['#3a2e20', '#f0e2b8', '#f0e2b8', '#8c8a5c', '#5b4630'], { flat: 0.5, long: 1.6 });
    return g;
  },
  chapata() {
    const pos = (x, y, z) => {
      const n = smoothNoise(x * 4, y * 4, z * 4) * 0.02;
      return [Math.sign(x) * Math.pow(Math.abs(x), 0.62) * 0.34, (y > 0 ? y * 0.085 : y * 0.035) + n * (y > 0 ? 1 : 0), Math.sign(z) * Math.pow(Math.abs(z), 0.62) * 0.2];
    };
    const f = (x, y, z) => {
      const n = smoothNoise(x * 7 + 1, y * 7, z * 7);
      return [pos(x, y, z), C('#f0d6a0').lerp(C('#d9a558'), ss(n, -0.3, 0.5) * 0.8).lerp(FLOUR, ss(n, 0.35, 0.8) * ss(y, 0, 0.5) * 0.7)];
    };
    const g = group({}, firmada(shaped(f), .33, .19, 2, 1));
    sprinkle(g, 11, 21, (r) => { const x = (r() - 0.5) * 1.5, z = (r() - 0.5) * 1.3; tmp.set(x, 0.75, z).normalize(); const p = pos(tmp.x, tmp.y, tmp.z); return [p[0], p[1] - 0.006, p[2]]; },
      G.sph(0.024, 10, 8), ['#55622f', '#3c4424', '#2f2a2a', '#6b7a3a'], { rough: 0.35, flat: 0.8 });
    return g;
  },
  nueces() {
    const pos = (x, y, z) => { const tp = 1 - Math.pow(Math.abs(x), 3) * 0.3; return [x * 0.3, flat(y) * 0.16 * tp, z * 0.18 * tp]; };
    const f = (x, y, z) => {
      const q = (x * 0.3 - z * 0.12) / 0.2 + 0.5, s = q - Math.floor(q), top = ss(y, 0.3, 0.7) * (Math.abs(x) < 0.8 ? 1 : 0);
      const m = CORTE.t ? 0 : gauss(s - 0.5, 0.15) * top; const p = pos(x, y, z); p[1] += m * 0.01;
      return [p, crust(y, C('#c99a66'), C('#99612f'), C('#6b3f1c')).lerp(C('#e2c090'), m * 0.9).lerp(FLOUR, ss(smoothNoise(x * 8, y * 8, z * 8), 0.3, 0.8) * 0.35 * top)];
    };
    const g = group({}, firmada(shaped(f), .29, .165, 2));
    sprinkle(g, 12, 33, (r) => { const a = r() * 6.28, e = 0.2 + r() * 0.9; tmp.set(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); const p = pos(tmp.x, tmp.y, tmp.z); return [p[0], p[1], p[2]]; },
      G.ico(0.024, 1), ['#b98a58', '#a47446', '#caa06e'], { flat: 0.8 });
    return g;
  },
  brioche() {
    const base = shaped((x, y, z) => {
      const a = Math.atan2(z, x), fl = 1 + 0.09 * Math.cos(a * 10) * (1 - ss(y, 0.0, 0.7));
      const w = 0.2 * fl * (y < 0 ? 0.8 + 0.2 * (1 + y) : 1);
      return [[x * w, y > 0 ? y * 0.13 : y * 0.1, z * w], C('#f3cf82').lerp(C('#e39a33'), ss(y, -0.2, 0.35)).lerp(C('#b9661e'), ss(y, 0.5, 1) * 0.8)];
    }, { rough: 0.38, rim: 0.4 });
    base.position.y = 0.1;
    const head = shaped((x, y, z) => [[x * 0.1, y * 0.09, z * 0.1], C('#e39a33').lerp(C('#b05f1b'), ss(y, 0, 0.9) * 0.9)], { ws: 24, hs: 16, rough: 0.34, rim: 0.4 });
    head.position.y = 0.245;
    const g = group({}, base, head);
    sprinkle(g, 9, 5, (r) => { const a = r() * 6.28, d = r() * 0.06; return [Math.cos(a) * d, 0.325 - d * 0.5, Math.sin(a) * d]; }, G.sph(0.012, 6, 5), ['#ffffff', '#fff6e0'], { rough: 0.5 });
    return g;
  },
  caracola() {
    const pts = [];
    for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * Math.PI * 5.2, r = 0.035 + t * 0.19; pts.push(new THREE.Vector3(Math.cos(a) * r, 0.07 + (1 - t) * 0.035, Math.sin(a) * r)); }
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 120, 0.058, 12, false);
    const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      c.copy(C('#f1cf8c')).lerp(C('#dd9a3c'), ss(y, 0.05, 0.11)).lerp(C('#b5681f'), ss(y, 0.115, 0.15) * 0.7);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const roll = mesh(geo, mat(0xffffff, { vc: true, rough: 0.42, rim: 0.4, nocache: true }));
    const g = group({}, roll);
    // tapa del extremo y pepitas de chocolate entre las vueltas
    mesh(G.sph(0.058, 12, 10), mat('#dd9a3c', { rough: 0.42 }), { p: pts[60].toArray(), parent: g });
    sprinkle(g, 22, 12, (r) => { const t = 0.08 + r() * 0.9, a = t * Math.PI * 5.2 + 0.2, rr = 0.035 + t * 0.19 + (r() - 0.5) * 0.05; return [Math.cos(a) * rr, 0.128 + (1 - t) * 0.03, Math.sin(a) * rr]; },
      G.sph(0.016, 7, 6), ['#4a2a1b', '#3a1f14', '#5c3524'], { rough: 0.3, flat: 0.8 });
    return g;
  },
  coca() {
    const pos = (x, y, z) => [x * 0.33, y > 0 ? y * 0.045 : y * 0.025, z * 0.2];
    const g = group({}, shaped((x, y, z) => { const n = smoothNoise(x * 9, y * 9, z * 9), edge = ss(Math.hypot(x, z * 1.1), 0.7, 1); return [pos(x, y, z), C('#f6dfae').lerp(C('#dd9a3c'), edge * 0.9 + ss(n, 0.1, 0.7) * 0.35).lerp(C('#fff8ea'), ss(n, -0.6, -0.1) * 0.5 * (1 - edge))]; }, { rough: 0.6 }));
    sprinkle(g, 46, 4, (r) => { const a = r() * 6.28, d = Math.sqrt(r()) * 0.8; tmp.set(Math.cos(a) * d, 0.6, Math.sin(a) * d).normalize(); const p = pos(tmp.x, tmp.y, tmp.z); return [p[0], p[1] + 0.004, p[2]]; }, G.sph(0.009, 6, 5), ['#ffffff', '#fff6e0'], { rough: 0.4 });
    sprinkle(g, 16, 9, (r) => { const a = r() * 6.28, d = Math.sqrt(r()) * 0.75; tmp.set(Math.cos(a) * d, 0.7, Math.sin(a) * d).normalize(); const p = pos(tmp.x, tmp.y, tmp.z); return [p[0], p[1] + 0.006, p[2]]; }, G.sph(0.016, 8, 6), ['#f1dcae', '#e9cf9a'], { flat: 0.6, long: 1.9 });
    return g;
  },
  calabaza() {
    const g = group({}, shaped((x, y, z) => { const a = Math.atan2(z, x), lobe = 1 + Math.cos(a * 8) * 0.07 * (1 - Math.abs(y) * 0.6), groove = gauss(Math.cos(a * 8) + 1, 0.35); return [[x * 0.24 * lobe, y > 0 ? y * 0.17 : y * 0.07, z * 0.24 * lobe], C('#f2b45a').lerp(C('#d9812a'), ss(y, -0.2, 0.7) * 0.8).lerp(C('#a85a1c'), groove * 0.5 * ss(y, 0, 0.5))]; }, { ws: 56, hs: 28 }));
    mesh(G.cyl(0.02, 0.03, 0.06, 6), mat('#6a7a3a'), { parent: g, p: [0, 0.185, 0] });
    sprinkle(g, 14, 6, (r) => { const a = r() * 6.28, d = 0.03 + r() * 0.1; return [Math.cos(a) * d, 0.168 - d * 0.25, Math.sin(a) * d]; }, G.sph(0.014, 7, 5), ['#dfe8c0', '#c9d3a0'], { flat: 0.5, long: 1.8 });
    return g;
  },
  lazo() {
    // Una tira continua, cruzada dos veces sobre sí misma.
    const path = new THREE.CatmullRomCurve3([
      [-.17,.102,.136],[.016,.12,-.028],[.185,.06,-.164],[.28,.054,-.11],
      [.25,.055,.085],[0,.055,.192],[-.25,.055,.085],[-.28,.054,-.11],
      [-.185,.06,-.164],[-.016,.057,-.028],[.17,.102,.136],
    ].map(p=>new THREE.Vector3(...p)));
    const crustM=mat('#b95717',{rough:.38}), g=group();
    mesh(new THREE.TubeGeometry(path,92,.055,12),crustM,{parent:g});
    for(const i of [0,1]) mesh(G.sph(.055,12,8),crustM,{parent:g,p:path.getPoint(i).toArray()});
    sprinkle(g,42,19,r=>{
      const a=path.getPointAt(r()), dx=r()*.076-.038;
      return [a.x+dx,a.y+.051,a.z];
    },G.ico(.009,0),['#fff4cd','#fffdf7']);
    return g;
  },
  margarita() {
    const g=group();
    const petal=shaped((x,y,z)=>[[x*.104,flat(y)*.114+.047,z*.13],crust(y,CREAM,C('#efab47'),DARK)],{ws:22,hs:12,rough:.52});
    for(let i=0;i<6;i++) {
      const a=i*Math.PI/3, p=petal.clone();
      p.position.set(Math.sin(a)*.177,0,Math.cos(a)*.177);p.rotation.y=a;g.add(p);
    }
    mesh(G.sph(.126,20,12),mat('#a35c23'),{parent:g,p:[0,.086,0],s:[1,.8,1]});
    sprinkle(g,40,52,r=>{
      const a=r()*6.28,d=.11*Math.sqrt(r());
      return [d*Math.cos(a),.089+.1*Math.sqrt(1-(d/.126)**2),d*Math.sin(a)];
    },G.sph(.014,6,5),['#ffde81','#72512c','#ffc042'],{long:1.55,flat:.6});
    return g;
  },
  trenza() {
    const g=group();
    for(let i=0;i<3;i++) {
      const pts=[];
      for(let j=0;j<=60;j++){
        const t=j/60, a=4*Math.PI*t+2*Math.PI*i/3, taper=Math.sin(t*Math.PI)**.35;
        pts.push(new THREE.Vector3(.69*(t-.5),.088+.042*Math.sin(2*a)*taper,.104*Math.sin(a)*taper));
      }
      const m=mat(['#ef9737','#682e1a','#ffbd5b'][i],{rough:.38});if(i===1)m.userData.cacao=1;
      mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),64,.062,12),m,{parent:g});
      if(!i)for(const p of [pts[0],pts.at(-1)])mesh(G.sph(.064,12,8),m,{parent:g,p:p.toArray()});
    }
    return g;
  },
  estrella() {
    const g=group();
    g.add(shaped((x,y,z)=>{
      const a=Math.atan2(z,x), r=.244+.078*Math.sin(5*a);
      return [[x*r,.065+flat(y)*.114,z*r],crust(y,CREAM,GOLD,DARK)];
    },{ws:70}));
    for(let i=0;i<5;i++){
      const a=(i*.4+.1)*Math.PI;
      mesh(G.sph(.031,10,7),mat('#5d2b20'),{parent:g,p:[Math.cos(a)*.147,.167,Math.sin(a)*.147],s:[1,.62,1]});
      mesh(G.sph(.019,8,6),mat('#ffeed0'),{parent:g,p:[Math.cos(a)*.225,.148,Math.sin(a)*.225],s:[1,.65,1]});
    }
    mesh(G.tor(.067,.009),mat('#ffedc4'),{parent:g,p:[0,.175,0],r:[Math.PI/2,0,0]});
    return g;
  },
  rosca() {
    const geo = new THREE.TorusGeometry(0.19, 0.08, 18, 48);
    geo.rotateX(-Math.PI / 2); geo.scale(1, 0.82, 1); geo.translate(0, 0.066, 0);
    const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), cut = gauss(((a * 8 / (Math.PI * 2)) % 1 + 1) % 1 - 0.5, 0.12) * ss(y, 0.08, 0.12);
      c.copy(C('#f2d291')).lerp(C('#d98c2e'), ss(y, 0.02, 0.09)).lerp(C('#a85c1c'), ss(y, 0.1, 0.132) * 0.75).lerp(C('#f6dfae'), cut * 0.6);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const g = group({}, mesh(geo, mat(0xffffff, { vc: true, rough: 0.36, rim: 0.4, nocache: true })));
    const on = (r, jitter = 0.035) => { const a = r() * 6.28, rr = 0.19 + (r() - 0.5) * jitter * 2; return [Math.cos(a) * rr, 0.128, Math.sin(a) * rr]; };
    sprinkle(g, 40, 3, (r) => on(r, 0.045), G.sph(0.011, 6, 5), ['#ffffff'], { rough: 0.5 });
    sprinkle(g, 7, 8, (r, i) => { const a = i / 7 * 6.28 + 0.2; return [Math.cos(a) * 0.19, 0.134, Math.sin(a) * 0.19]; }, G.box(0.05, 0.022, 0.03, 0.01), ['#e2485a', '#59b56a', '#f09a3a'], { rough: 0.25 });
    sprinkle(g, 10, 14, (r) => on(r), G.sph(0.02, 8, 6), ['#f5e3bf', '#ecd5a8'], { flat: 0.25, long: 1.7 });
    return g;
  },
};

const protos = {};
export const FIRMADOS = ['barra', 'hogaza', 'mollete', 'centeno', 'semillas', 'chapata', 'nueces'];
/** Desde ahora los panes salen con este corte (o con el de siempre, si no hay). */
export function firma(trazos) {
  // Una lista vacía es masa lisa, a medio firmar; nada, el corte que ya traía el horno.
  const t = vale(trazos) || trazos?.length === 0 ? trazos : null, cambia = !!t !== !!CORTE.t; CORTE.t = t; CORTE.k.value = t ? 1 : 0; pintaCorte(t);
  // Los moldes traían su dibujo hecho: se vuelven a hacer lisos para que solo se vea el corte.
  if (cambia) for (const id of FIRMADOS) { const p = protos[id]; if (!p) continue; const una = (g) => { let r = null; g.traverse(o => { if (!r && o.isMesh && !o.isInstancedMesh) r = o; }); return r; }, v = una(p), n = MAKE[id](), m = una(n); for (const k of ['position', 'normal', 'color']) { v.geometry.attributes[k].array.set(m.geometry.attributes[k].array); v.geometry.attributes[k].needsUpdate = true; } m.geometry.dispose(); m.material.dispose(); releaseSprinkles(n); }
}
// Una pieza colocada en la cesta puede reaparecer al vender su vecina.
// Comparte los materiales de tostado en lugar de crear nuevos por reconstrucción.
const toastPalette=new WeakMap();
function toasted(src,tone){
  if(!toastPalette.has(src))toastPalette.set(src,new Map());
  const shades=toastPalette.get(src),level=Math.min(40,Math.round(tone*40));
  if(!level)return src;
  if(!shades.has(level)){
    const m=src.clone(),t=level/40;
    m.onBeforeCompile=src.onBeforeCompile;m.customProgramCacheKey=src.customProgramCacheKey;
    m.color.setRGB(1-t*.42,1-t*.5,1-t*.55);shades.set(level,m);
  }
  return shades.get(level);
}
/** Devuelve un pan nuevo (clonado). tone: 0 normal, 1 muy tostado. */
export function makeBread(id, tone = 0) {
  // El pan ya sale hecho: si adorna el pueblo, no se vuelve masa con él.
  if (!protos[id]) { protos[id] = MAKE[id](); protos[id].traverse(o => { if (!o.isMesh) return; o.material.userData.cocido = true; if (!o.isInstancedMesh && !esAdorno(o.geometry)) crece(o.geometry); }); }
  const b = protos[id].clone(true);
  b.traverse(o=>{
    if(!o.isMesh)return;
    if(tone>0)o.material=toasted(o.material,tone);
    o.castShadow=true;o.frustumCulled=true;
  });
  b.userData.bread = id;
  return b;
}

// Perlas, frutas y pipas: cuando la corteza engorda, ellas salen con ella sin deformarse. Hacia dónde sale
// cada una viaja junto a su color, que es lo único que conservan las bandejas agrupadas.
const esAdorno = (g) => { if (!g.boundingSphere) g.computeBoundingSphere(); return g.boundingSphere.radius < .05 || g.type === 'TorusGeometry' && g.parameters.tube < .02; }, SALE = .052, SALIDA = new Map();
/** Hacia dónde crece cada punto de la corteza: las normales, cosidas en los polos y alisadas, para que al levar ni se abra ni le salgan picos. */
export function crece(g) {
  if (g.attributes.aCrece || !g.index) return g; const P = g.attributes.position, N = g.attributes.normal, I = g.index.array, n = P.count, de = new Int32Array(n), sitio = new Map(); let k = 0;
  for (let i = 0; i < n; i++) { const c = Math.round(P.getX(i) * 4000) + ',' + Math.round(P.getY(i) * 4000) + ',' + Math.round(P.getZ(i) * 4000); if (!sitio.has(c)) sitio.set(c, k++); de[i] = sitio.get(c); }
  const una = (v) => { for (let i = 0; i < v.length; i += 3) { const l = Math.hypot(v[i], v[i + 1], v[i + 2]) || 1; v[i] /= l; v[i + 1] /= l; v[i + 2] /= l; } return v; };
  let a = new Float32Array(k * 3); for (let i = 0; i < n; i++) { const d = de[i] * 3; a[d] += N.getX(i); a[d + 1] += N.getY(i); a[d + 2] += N.getZ(i); } una(a);
  for (let v = 0; v < 5; v++) { const b = a.slice(); for (let i = 0; i < I.length; i += 3) for (let j = 0; j < 3; j++) { const p = de[I[i + j]] * 3, q = de[I[i + (j + 1) % 3]] * 3; for (let e = 0; e < 3; e++) { b[p + e] += a[q + e] * .5; b[q + e] += a[p + e] * .5; } } a = una(b); }
  const r = new Float32Array(n * 3); for (let i = 0; i < n; i++) r.set(a.subarray(de[i] * 3, de[i] * 3 + 3), i * 3); g.setAttribute('aCrece', new THREE.BufferAttribute(r, 3)); return g;
}
const TINTE_CHICO = `
#ifdef USE_INSTANCING_COLOR
 vColor.rgb*=mod(instanceColor.rgb,4.)/instanceColor.rgb;
#endif
`, SUBE = `
#if defined(USE_INSTANCING_COLOR)
 transformed+=(floor(instanceColor.rgb/4.)-128.)/200.*uLeva;
#elif defined(USE_INSTANCING)
 transformed+=inverse(mat3(instanceMatrix))*vec3(0.,uLeva*uTalla*${SALE},0.);
#else
 transformed+=inverse(mat3(modelMatrix))*vec3(0.,uLeva*${SALE}*length(modelMatrix[0].xyz),0.);
#endif
`;
function empuja(pan) {
  let chicos = null, n = 0; pan.traverse((o) => { if (!o.isInstancedMesh || !o.instanceColor || !esAdorno(o.geometry) || o.userData.sale) return; const k = pan.userData.bread + '/' + n++; let d = SALIDA.get(k);
    if (!d || d.length !== o.count * 3) {
      // La corteza más cercana dice hacia dónde es fuera.
      if (!chicos) { chicos = []; pan.updateWorldMatrix(true, true); const inv = new THREE.Matrix4().copy(pan.matrixWorld).invert(), M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3(); pan.traverse((m) => { if (!m.isMesh || m.isInstancedMesh || esAdorno(m.geometry)) return; M.multiplyMatrices(inv, m.matrixWorld); N.getNormalMatrix(M); const P = m.geometry.attributes.position, Q = m.geometry.attributes.aCrece || m.geometry.attributes.normal; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); const l = [v.x, v.y, v.z]; v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize(); chicos.push(l.concat(v.x, v.y, v.z)); } }); }
      d = new Float32Array(o.count * 3); const A = new THREE.Matrix4(), I = new THREE.Matrix3(), v = new THREE.Vector3(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, A); v.setFromMatrixPosition(A); let q = null, m = 9; for (const c of chicos) { const e = (c[0] - v.x) ** 2 + (c[1] - v.y) ** 2 + (c[2] - v.z) ** 2; if (e < m) { m = e; q = c; } } if (!q) continue; v.set(q[3], q[4], q[5]).multiplyScalar(SALE).applyMatrix3(I.setFromMatrix4(A).invert()).toArray(d, i * 3); }
      SALIDA.set(k, d);
    }
    const c = o.instanceColor.array; for (let i = 0; i < d.length; i++) c[i] = Math.min(3.99, c[i]) + 4 * (128 + Math.max(-120, Math.min(120, Math.round(d[i] * 200)))); o.instanceColor.needsUpdate = true; o.userData.sale = 1; });
}
/**
 * Un pan (o una bandeja entera) con su punto de horno a la vista: 0 es masa,
 * 1 dorado y 2 pasado. Copia los materiales, así cada pieza va a su ritmo.
 */
export function conPunto(g, v = 0, abre = 1, id = null) {
  const u = { value: v }, le = { value: 0 }, ab = { value: abre }, va = { value: 0 }, ma = { value: tinteMasa(id) }, ta = { value: g.userData.talla ?? 1 }, vistos = new Map(), menudos = new Map(); for (const p of g.userData.bread ? [g] : g.children) if (p.userData.bread) empuja(p);
  g.traverse(o => {
    if (!o.isMesh || !o.material.isMeshStandardMaterial || o.userData.madera) return; const chico = esAdorno(o.geometry), ya = chico ? menudos : vistos; let c = ya.get(o.material);
    if (!c) {
      const src = o.material; c = src.clone(); c.userData.abre = ab; c.onBeforeCompile = function (sh, r) {
        src.onBeforeCompile.call(this, sh, r); sh.uniforms.uPunto = u; sh.uniforms.uLeva = le; sh.uniforms.uVaho = va; sh.uniforms.uMasa = ma; sh.uniforms.uTalla = ta;
        sh.vertexShader = `uniform float uLeva; ${chico ? 'uniform float uTalla;' : 'attribute vec3 aCrece;'}\n` + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (chico ? SUBE : ` transformed+=aCrece*uLeva*${SALE};`)); if (chico) sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>' + TINTE_CHICO);
        sh.fragmentShader = 'uniform float uPunto; uniform float uVaho; uniform vec3 uMasa;\n' + sh.fragmentShader.replace('#include <lights_physical_fragment>', `{
          float lq=dot(diffuseColor.rgb,vec3(.3,.59,.11));vec3 cr=mix(vec3(.78,.59,.40),vec3(1.,.885,.69),smoothstep(-.02,.40,lq))*uMasa;
          ${src.userData.cacao ? 'cr=vec3(.29,.115,.055);' : ''}${chico ? 'cr=mix(cr,diffuseColor.rgb,.86);' : ''}
          float dq=smoothstep(.12,.98,uPunto);diffuseColor.rgb=mix(cr,diffuseColor.rgb,dq);roughnessFactor=mix(mix(.95,roughnessFactor,dq),.16,uVaho*.92);diffuseColor.rgb*=1.-.10*uVaho;
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.30,.19,.15),smoothstep(1.05,2.,uPunto));}
          #include <lights_physical_fragment>`);
      };
      // En crudo el corte es un surco: se ve por la sombra, no por el color.
      if (src.userData.firmada) { const an = c.onBeforeCompile; c.onBeforeCompile = function (sh, r) { an.call(this, sh, r); sh.fragmentShader = sh.fragmentShader.replace('float dq=smoothstep(.12,.98,uPunto);', 'if(uFD.w<.5){cr=mix(cr,vec3(1.,.90,.72)*uMasa,gFi*.55);cr=mix(cr,mix(vec3(.60,.40,.25),vec3(.84,.66,.46),gF*.9)*uMasa,gIn*.92);} float dq=smoothstep(.12,.98,uPunto);'); }; }
      const k = src.customProgramCacheKey?.() ?? ''; c.customProgramCacheKey = () => 'pt' + (src.userData.cacao ? 'c' : '') + (chico ? 'a' : '') + k; c.userData.noPack = true; ya.set(o.material, c);
    }
    o.material = c;
  });
  return { get v() { return u.value; }, set v(x) { u.value = x; }, get leva() { return le.value; }, set leva(x) { le.value = x; }, get abre() { return ab.value; }, set abre(x) { ab.value = x; }, get vaho() { return va.value; }, set vaho(x) { va.value = x; }, get masa() { return ma.value; }, u, suelta() { for (const m of [...vistos.values(), ...menudos.values()]) m.dispose(); } };
}

// Las semillas tienen matrices de instancia propias. Las cortezas, los
// materiales y las texturas siguen perteneciendo a los moldes compartidos.
export function releaseSprinkles(root){
  root.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
}

/** La misma hogaza con muchos más puntos, para verla de cerca. */
export const hogazaFina = () => MAKE.hogaza(150, 84);

let doughGeo;
export function makeDough(proofed = false, tint = '#f6e8cb') {
  if (!doughGeo) doughGeo = blob((x, y, z, v) => v.set(x * 0.15, y > 0 ? y * 0.11 : y * 0.05, z * 0.15), { ws: 20, hs: 14 });
  const m = mesh(doughGeo, mat(tint, { rough: 0.9, rim: 0.35 }));
  if (proofed) m.scale.set(1.25, 1.5, 1.25);
  return m;
}
export const DOUGH_TINT = { estrella:'#efbe79', lazo:'#e3aa65', margarita:'#f5cf8c', trenza:'#bb7648', calabaza: '#f0c27a', coca: '#f8e6b4', centeno: '#b99a7c', semillas: '#dcc39a', nueces: '#d2b48c', brioche: '#f8e2a0', caracola: '#f3dba0', rosca: '#f6dfa6' };
/** Cruda, cada masa conserva su color: el centeno es pardo y el brioche amarillea. La de la trenza es de mantequilla, y el cacao va en una sola hebra. */
export const masaCruda = (id) => id === 'trenza' ? '#f8e2a0' : DOUGH_TINT[id] || '#f8ecd2', CACAO = '#8d5a3c';
const TRIGO = new THREE.Color('#f8ecd2');
export function tinteMasa(id) { const c = new THREE.Color(masaCruda(id)); return new THREE.Vector3(c.r / TRIGO.r, c.g / TRIGO.g, c.b / TRIGO.b); }

/** Dos masas en la misma bandeja, cada una con su color y su remate, y un solo punto de horno para las dos. */
const alaPar = (a, b) => { const o = { par: [a, b], u: a.u, get masa() { return a.masa; }, suelta() { a.suelta(); b.suelta(); } }; for (const k of ['v', 'leva', 'abre', 'vaho']) Object.defineProperty(o, k, { get: () => a[k], set(x) { a[k] = b[k] = x; } }); return o; };
/** Bandeja de madera con n piezas (masa, masa fermentada o pan). A medias, `otra` = { id, n, finish } y cada pan va a su lado. */
export function makeTray(id, n1, stage, tone = 0, finish = null, vol = 1, otra = null) {
  const g = group(), n = n1 + (otra?.n || 0);
  if (n > 5) mesh(bandejaGrande(), esmalte(), { parent: g }); else mesh(G.box(0.92, 0.035, 0.6, 0.015), mat('#c9a06a', { rough: 0.7 }), { parent: g, p: [0, 0.018, 0] });
  mesh(G.box(0.88, 0.012, 0.56, 0.005), mat('#f1e6d2', { rough: 0.95 }), { parent: g, p: [0, 0.04, 0] });
  const cols = n > 6 || otra && n > 4 ? 4 : n > 4 ? 3 : 2, rows = n > 8 ? 3 : 2;
  const talla = n > 8 ? 0.34 : n > 6 ? 0.4 : n > 4 ? otra ? 0.44 : 0.5 : 0.62, media = cols / 2, crudas = stage === 'baked' ? null : [group({ parent: g }), ...(otra ? [group({ parent: g })] : [])], items = [];
  for (let i = 0; i < n; i++) {
    const de = i < n1 ? 0 : 1, q = de ? otra.id : id, j = de ? i - n1 : i, largo = q === 'barra' || q === 'trenza' || q === 'semillas' || q === 'nueces' || q === 'chapata';
    // A medias, uno a cada lado. Lo largo y fino se pone codo con codo, que en dos filas se monta.
    const [co, fi] = !otra ? [i % cols, Math.floor(i / cols)] : [j % media + de * media, Math.floor(j / media)], m = de ? otra.n : n1, codo = otra && (q === 'barra' || q === 'trenza');
    const cx = codo ? (de ? .21 : -.21) + (j - (m - 1) / 2) * (.40 / m) : (co - (cols - 1) / 2) * (0.84 / cols), cz = codo ? 0 : (fi - (Math.ceil(otra ? m / media : 9) < rows ? Math.ceil(m / media) - 1 : rows - 1) / 2) * (0.54 / rows);
    // La masa ya tiene la forma del pan que será: cruda es más chica y, al levar, engorda.
    const it = makeBread(q, crudas ? 0 : tone); it.scale.setScalar(talla * (crudas ? .84 : 1) * (codo && q === 'trenza' ? .82 : 1)); if (vol !== 1) it.scale.y *= 1 + (vol - 1) * 3; it.rotation.y = largo ? Math.PI / 2 + (i % 2 ? 0.08 : -0.08) : i * 1.3;
    it.position.set(cx, 0.046, cz); if (crudas) { garnish(it, { finish: de ? otra.finish : finish }); }
    (crudas?.[de] || g).add(it); items.push(it);
  }
  g.userData.items = items;
  // Una bandeja cruda comparte su punto de horno, lo que ha levado y el color: es una sola masa.
  if (crudas) { const p = crudas.map((c) => { c.userData.talla = talla * .84; return conPunto(c, 0, CORTE.t ? -1 : .12, id); }); g.userData.punto = p[1] ? alaPar(...p) : p[0]; g.userData.punto.leva = stage === 'proofed' ? 1 : 0; }
  return g;
}

/** Dibuja un icono de cada pan con un renderizador pequeño y devuelve {id: dataURL}. */
export function renderIcons(size = 160) {
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setSize(size, size); r.setPixelRatio(1);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 10);
  cam.position.set(0, 1.25, 1.35); cam.lookAt(0, 0.06, 0);
  sc.add(new THREE.HemisphereLight(0xffffff, 0xd8b890, 1.5));
  const d = new THREE.DirectionalLight(0xfff2dc, 2.2); d.position.set(-1, 2, 1.5); sc.add(d);
  const k = bend.k.value; bend.k.value = 0;
  const out = {};
  for (const id of [...BREAD_ORDER, '_masa']) {
    const b = id === '_masa' ? makeDough(true) : makeBread(id);
    if (id === '_masa') b.scale.multiplyScalar(1.6);
    b.rotation.y = id === 'barra' ? -0.6 : -0.4;
    if (id === 'barra') b.scale.setScalar(0.76);
    sc.add(b); r.render(sc, cam); out[id] = r.domElement.toDataURL('image/webp',.96); sc.remove(b);
  }
  bend.k.value = k;
  r.dispose(); r.forceContextLoss?.();
  return out;
}
export { clamp };
