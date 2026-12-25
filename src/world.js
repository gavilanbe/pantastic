// El pueblo de Migas y el obrador de Pan.
import { THREE, mat, basic, mesh, group, G, canvasTex, rnd, blob, scene, light, burst, patch, crudo, pisado, calorU } from './gfx.js';
import { updateRooms } from './hogar.js';
import { tours, patchCanvas } from './trails.js';
import { promenade, updatePromenade } from './promenade.js';
import { pondGarden,updatePond } from './lagoon.js';
import { lawn, setts, rambles } from './fieldArt.js';
import { blades, ear, makeRibbon } from './grove.js';
import { pave,waterPattern,field } from './country.js';
import { planoRio, alturaRio } from './rio.js';
import { planoMolino, HX as MOLX, HZ as MOLZ, ERA } from './molino.js';
import { hazHuerta, cota, HZ as HUERTAZ } from './huerta.js';
import { packScenery, tileInstances, apuntaDentro, cierraObrador } from './scenery.js';
import { hazNave, estiloNave } from './nave.js';
import { hazResol } from './resol.js';
import { hazBarra } from './barra.js';
import { hazFermentadora } from './fermentadora.js';
import { hazGrada } from './despensa.js';
import { hazRejilla } from './rejilla.js';
import { hazFrente } from './frente.js';
import { hazCesto } from './brazada.js';
import { hazTaller } from './mejoras.js';
import { hazAparador, hazReloj, hazAlfombra, cuelgaManojos, enharina } from './ajuar.js';
import { hazOlla, hazPizarra } from './cazuela.js';
import { dressBakery } from './bakery.js';
import { makeBread } from './breads.js';
import { pieza, siembra, cielo, moverCielo, tejado, casa, materia, geometria, hornoU, abreLibro } from './pueblo.js';
import { ponHorizonte } from './horizonte.js';
import { montaCartel } from './cartel.js';
import { montaEsquina } from './esquina.js';
import { montaRoce } from './roce.js';
import { levanta } from './gfx.js';
import { letrero, cartelCasa, farola, bombillas, muestra, buzon, lenera, hatillos, felpudo, floresPrado } from './aceras.js';
import { COSAS } from './colgadero.js';
import { hazHorno, llamas } from './horno.js';
import { makeItem } from './items.js';
import { levantaObras, hazReforma, hazCarrete, hazRincon } from './obras.js';
import { hazCaballete, pasoCaballete } from './pizarra.js';
import { hazGradilla } from './gradilla.js';

abreLibro(COSAS);
export const W = {
  obstacles: [], circles: [], up: {}, lamps: [], windows: [], sails: null, ducks: [], t: 0,
  st: {
    mesa: { x: 0.8, z: -3.95, ox: 0.8, oz: -5.0, yaw: Math.PI, label: 'Amasar' },
    ferm: { x: 2.5, z: -4.2, ox: 3.0, oz: -5.35, yaw: 2.72, label: 'Fermentadora', pisa: { x: 2.76, z: -4.46, yaw: 2.92 } },
    horno: { x: 4.35, z: -3.3, ox: 5.1, oz: -4.6, yaw: 2.55, label: 'Horno', pisa: { x: 4.56, z: -3.40, yaw: 2.62 } },
    despensa: { x: 5.1, z: -2.2, ox: 5.95, oz: -1.98, yaw: Math.PI / 2, label: 'Despensa' },
    mostrador: { x: -1.0, z: -2.7, ox: -1.9, oz: -2.7, yaw: -Math.PI / 2, label: 'Mostrador' },
    carro: { x: 4.95, z: -0.45, ox: 5.9, oz: -0.30, yaw: Math.PI / 2, label: 'Rejilla', pisa: { x: 5.14, z: -0.45, yaw: Math.PI / 2 } },
  },
  slots: [-4.35, -3.3, -2.25, -1.2].map(z => ({ x: -3.0, z })),
  slotSets: { 4: [-4.35, -3.3, -2.25, -1.2], 5: [-5.0, -4.05, -3.1, -2.15, -1.2], 6: [-5.2, -4.4, -3.6, -2.8, -2.0, -1.2] }, zones: {}, travel: { fonda: [23.2, 4.3], molino: [-23.2, 4.3], rio: [2.0, 13.3] }, homes: { tejo: { out: [-26, 4.3], edge: true }, charca: { out: [26, 4.3], edge: true } }, benchSeats: [],
  baskets: [-5.0, -4.2, -3.4, -2.6, -1.8].map(z => ({ x: -1.9, z })),
  fermSlots: [], ovenSlots: [], cartSlots: [], basketGroups: [], leafReg: new Map(),
};
const SPAN = 64, X0 = -32, Z0 = -40, PX = 4096;
const u = (x) => (x - X0) / SPAN * PX, v = (z) => (z - Z0) / SPAN * PX, S = PX / SPAN;

// ---------- suelo pintado ----------
function groundTex() {
  const size=matchMedia('(pointer:coarse)').matches?2560:PX;
  return canvasTex(size,size,g=>{
    g.scale(size/PX,size/PX);
    const r = rnd(11);
    g.fillStyle = '#99d568'; g.fillRect(0, 0, PX, PX);
    for (let i = 0; i < 90; i++) {                       // manchas suaves
      const x = r() * PX, y = r() * PX, rad = 150 + r() * 420, gr = g.createRadialGradient(x, y, 0, x, y, rad);
      const c = r() < 0.5 ? '120,200,95' : '178,228,125';
      gr.addColorStop(0, `rgba(${c},.34)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    lawn(g,u,v,S);
    // caminos: capa aparte con adoquines y luego contorno
    const L = document.createElement('canvas'); L.width = L.height = size;
    const p = L.getContext('2d');p.scale(size/PX,size/PX);
    const paths = (c, extra, col) => {
      c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
      c.lineWidth = (3.3 + extra) * S; c.beginPath();
      for (let x = -32; x <= 32; x += 1) { const z = 4.25 + Math.sin(x * 0.22) * 0.45; x === -32 ? c.moveTo(u(x), v(z)) : c.lineTo(u(x), v(z)); }
      c.stroke();
      c.lineWidth = (2.2 + extra) * S; c.beginPath(); c.moveTo(u(-9.8), v(4)); c.bezierCurveTo(u(-9.5), v(-2), u(-8.6), v(-6), u(-8.4), v(-9.5)); c.bezierCurveTo(u(-8), v(-11.5), u(-2), v(-10.4), u(5), v(-10.6)); c.stroke();   // al molino y las casas
      c.lineWidth = (1.9 + extra) * S; c.beginPath(); c.moveTo(u(9.5), v(4.6)); c.quadraticCurveTo(u(11.5), v(1), u(13.2), v(-3.4)); c.stroke();
      c.beginPath(); c.arc(u(-10.2), v(7.0), (3.3 + extra / 2) * S, 0, 7); c.fill();                      // plazoleta
      c.beginPath(); c.roundRect(u(-7.6 - extra / 2), v(0.2), (15.2 + extra) * S, (3.4 + extra / 2) * S, 0.9 * S); c.fill();  // porche
    };
    // Una sola lectura de una máscara pequeña evita 1.500 lecturas síncronas
    // del lienzo grande. El margen abarca el diámetro de los adoquines.
    const mask=document.createElement('canvas'),N=512;
    mask.width=mask.height=N;
    const mc=mask.getContext('2d',{willReadFrequently:true});
    mc.scale(N/PX,N/PX);
    function coverage(extra){
      mc.clearRect(0,0,PX,PX);paths(mc,extra,'white');
      const data=mc.getImageData(0,0,N,N).data;
      return (x,y)=>data[4*(Math.floor(y*N/PX)*N+Math.floor(x*N/PX))+3]>0;
    }
    const pathAt=coverage(0),nearPath=coverage(.55);
    paths(g, 0.5, '#7fc063'); paths(g, 0.26, '#cdb98a');
    paths(p, 0, '#ecdcb6');
    p.globalCompositeOperation = 'source-atop';
    setts(p,nearPath,u,v,S);
    // baldosas del porche
    p.save(); p.beginPath(); p.roundRect(u(-7.35), v(0.4), 14.7 * S, 2.95 * S, 0.7 * S); p.clip();
    const ts = 0.74 * S;
    for (let j = 0; j < 6; j++) for (let i = 0; i < 22; i++) {
      p.fillStyle = (i + j) % 2 ? '#f0b995' : '#f8d3b4'; p.fillRect(u(-7.6) + i * ts, v(0.3) + j * ts, ts, ts);
      p.fillStyle = 'rgba(255,255,255,.25)'; p.fillRect(u(-7.6) + i * ts, v(0.3) + j * ts, ts, 3);
      p.strokeStyle = 'rgba(150,90,60,.35)'; p.lineWidth = 3; p.strokeRect(u(-7.6) + i * ts, v(0.3) + j * ts, ts, ts);
    }
    p.restore();
    g.drawImage(L,0,0,PX,PX);
    L.width=L.height=1;
    pave(g,u,v,S);
    rambles(g,u,v,S);
    // sombra de contacto alrededor del obrador y florecillas pintadas
    for (let i = 0; i < 740; i++) {
      const x = r() * PX, y = r() * PX; const d=pathAt(x,y);
      if (d > 0) continue;
      g.fillStyle = ['#ffffff', '#fff3a8', '#ffd0dc', '#d7f3ff'][Math.floor(r() * 4)]; g.globalAlpha = 0.79;
      for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.257) * 5, y + Math.sin(k * 1.257) * 5, 3.4, 0, 7); g.fill(); }
      g.fillStyle = '#ffc94d'; g.beginPath(); g.arc(x, y, 2.8, 0, 7); g.fill(); g.globalAlpha = 1;
    }
  });
}

// ---------- piezas ----------
const COPAS = { naranjo: ['naranjo'], alamo: ['alamo', 'alamo2', 'hogazo', 'hogazo2'], cipres: ['merengue', 'merengue2'], almendro: ['cerezo'], magdalena: ['magdalena', 'fresal'], hogazo: ['hogazo', 'hogazo2'] };
/** Árbol de horno. `kind` admite una familia o el nombre exacto de la pieza. */
function tree(x, z, s, kind, seed = 1) {
  const l = COPAS[kind], id = l ? l[seed % l.length] : kind;
  const m = pieza(id, { p: [x, 0, z], r: Math.sin(seed * 8) * 2.4, s: s * (id === 'magdalena' || id === 'fresal' ? 1.12 : 1.05), rol: id === 'naranjo' || id.startsWith('merengue') ? 'verde' : 'copa' });
  W.circles.push([x, z, .42 * s]); (W.arboles ||= []).push({ x, z, s, r: .42 * s, hoja: { cerezo: 0xffb7c9, magdalena: 0xe2a05c, fresal: 0xf29aa6, merengue: 0xfff3e2, merengue2: 0xfff3e2, hogazo: 0xd79a5a, hogazo2: 0xd79a5a, alamo: 0xb9cf62, alamo2: 0xb9cf62 }[id] }); (W.copas ||= []).push([x, z, (id === 'naranjo' ? 1.75 : id.startsWith('merengue') || id.startsWith('alamo') ? 1.35 : 1.7) * s]); return m;
}
const seto = (x, z, s, r = 0, id = 'seto') => pieza(id, { p: [x, 0, z], s, r, rol: 'copa' });
const lamp = (x, z, rot = 0) => farola(W, x, z, rot);
function bench(x, z, rot = 0) {
  const g = pieza('banco', { p: [x, 0, z], r: rot });
  const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot)); W.obstacles.push([x - .85 * c - .38 * s, z - .85 * s - .38 * c, x + .85 * c + .38 * s, z + .85 * s + .34 * c]);
  for (const sd of [-1, 1]) W.benchSeats.push({ x: x + sd * 0.4 * Math.cos(rot), z: z - sd * 0.4 * Math.sin(rot), yaw: rot, used: null });
  return g;
}
const flowers=floresPrado;

// Cota de la superficie bajo los zapatos. El escalón se interpola durante
// una zancada para que los pies no atraviesen el entarimado ni salten al salir.
export function walkingHeight(x,z,zone){
  const ERAX=MOLX+ERA[0],ERAZ=MOLZ+ERA[1];
  const step=THREE.MathUtils.smoothstep;
  if(!zone&&z>12.41&&z<14.76&&Math.abs(x-2)<1){
    const blend=step(z,12.41,12.86)*(1-step(z,14.4,14.76))*(1-step(Math.abs(x-2),.67,.95));
    return (.162+.044*Math.cos((z-13.56)*3.18))*blend;
  }
  if(zone==='home'||zone==='fonda')return .1;
  if(zone==='molino')return .014+.040*(1-step(Math.hypot(x-ERAX,z-ERAZ),2.88,3.06));
  if(zone==='huerta')return .014+cota(z-HUERTAZ);
  if(zone==='rio')return alturaRio(x,z-92);
  const edge=Math.max(Math.abs(x)-6.75,Math.abs(z+2.7)-3.45);
  return .1*(1-step(edge,-.05,.29));
}

// ---------- obrador ----------
function bakery() {
  const B = group(); scene.add(B);
  // Lo que tapa el contraplano del amasado va en su propio grupo: es todo lo de la pared del fondo.
  const Tr = W.trasera = group({ parent: B });
  hazNave(W, B, Tr); hazResol(W, B); hazBarra(W, B);
  W.chimney = [7.05, 8.5, -5.2]; // por donde sale el humo: la boca de la pieza «chimenea»
  // Cubo esmaltado con tapa: basura, o compost cuando hay huerta (entonces lleva la hoja).
  const Bn = group({ parent: B, p: [-0.92, 0.1, -5.42], r: [0, .25, 0], s: 1.28 }); pieza('cubo', { parent: Bn }); W.binLeaf = pieza('cubohoja', { parent: Bn }); W.binLeaf.visible = false;
  W.binLid = pieza('cubotapa', { parent: Bn, p: [0, .468, -.255] }); W.binPos = [-0.92, 1.0, -5.42]; W.binOpen = 0; W.circles.push([-0.92, -5.42, 0.36]);

  // ---- zona de tienda (izquierda) ----
  hazAparador(W, Tr); hazReloj(W, Tr); hazAlfombra(W, B); cuelgaManojos(W, B);
  // la pizarra: caballete de cara a la entrada
  W.boardPos = [-5.15, -0.55]; W.pizarra = hazCaballete(B, [W.boardPos[0], 0.1, W.boardPos[1]], .38);
  W.circles.push([W.boardPos[0], W.boardPos[1] - 0.3, 0.62]);
  pot(B, -6.05, -5.5, 1.1); pot(B, -6.05, 0.1, 0.9, '#9ad1c0');
  W.circles.push([-6.05, -5.5, 0.4], [-6.05, 0.1, 0.35]);

  // ---- mesa de amasar ----
  const M = group({ parent: B, p: [0.8, 0.1, -5.05] });
  pieza('mesaobrador', { parent: M }); pieza('tablamasa', { parent: M, p: [-0.612, 0.9185, 0.076] });
  const pin = W.rodillo = group({ parent: M, p: [-0.706, 0.983, -0.425], r: [0, 0.095, 0] }); pieza('rodillo', { parent: pin, s: 0.30 });
  pieza('cuencoharina', { parent: M, p: [0.62, 0.92, -0.27], r: [0, -0.25, 0] }); pieza('boteutensilios', { parent: M, p: [1.0, 0.92, -0.40] }); W.recien = group({ parent: M, p: [0.20, 0.92, -0.37] }); pieza('rasqueta', { parent: M, p: [-0.02, 0.938, 0.46], r: [-Math.PI / 2, 0, 0.35], s: 0.17 });
  W.enMesa = M.children.slice(-4).filter(x => x !== W.recien); // sueltos, para que salten cuando se golpea la masa
  const sc = W.bascula = group({ parent: M, p: [0.50, 0.92, 0.292], r: [0, -0.09, 0], s: 1.08 }); pieza('bascula', { parent: sc }); W.basculaPlato = group({ parent: sc, p: [0, 0.243, 0] }); pieza('basculaplato', { parent: W.basculaPlato }); W.basculaAguja = group({ parent: sc, p: [0, 0.12, 0.1405], r: [0, 0, 0.72] }); pieza('basculaaguja', { parent: W.basculaAguja });
  W.mixer = group({ parent: M, p: [0.90, 0.92, 0.225], s: 1.02 }); pieza('amasadora', { parent: W.mixer }); W.mixerHook = group({ parent: W.mixer, p: [0, 0.44, 0.125] }); pieza('amasadoragancho', { parent: W.mixerHook }); W.mixer.visible = false; W.mixerBoca = 0;
  // saco y cajón bajo la mesa
  sack(M, -0.6, 0.23, 0.05, 0.75); pieza('cajon', { parent: M, p: [0.45, 0.237, 0.02], s: 0.72 });
  W.dough = mesh(blob((x, y, z, v) => v.set(x * 0.3, y > 0 ? y * 0.2 : y * 0.08, z * 0.28), { ws: 24, hs: 16 }), mat('#f6e8cb', { rough: 0.9, rim: 0.4, nocache: true }), { parent: M, p: [-0.62, 1.0, 0.1] });
  W.dough.visible = false; W.doughWorld = [0.18, 1.15, -4.95];
  W.obstacles.push([-0.5, -5.8, 2.1, -4.35]);
  enharina(M);

  hazFermentadora(W, B);

  // ---- horno de leña: bóveda, boca en túnel con solera y llamas, hueco de abajo ----
  const H = group({ parent: B, p: [5.1, 0.1, -5.1] });
  const HF = W.hornoFuera = group({ parent: H }); W.horno = hazHorno(HF); W.hornoH = H;
  // Lecho de brasas y llamas de la boca de arriba; abajo, leña o la segunda boca.
  W.brasas = [pieza('brasas', { parent: HF, p: [-.27, 1.10, .34], s: .72, rol: 'horno' }), pieza('brasas', { parent: HF, p: [.28, 1.10, .30], r: 2.2, s: .72, rol: 'horno' })]; pieza('tizon', { parent: HF, p: [-.05, 1.22, .36], r: [.2, .5, .1], s: .8, rol: 'horno' });
  W.llamas = [llamas([[-.34, 1.13, .36, .62, .46], [-.16, 1.14, .26, .74, .62], [.03, 1.14, .38, .66, .52], [.20, 1.14, .24, .78, .66], [.36, 1.13, .36, .60, .44]], HF)];
  W.logs = group({ parent: HF, p: [0, .06, .98] }); for (const [x, y, a] of [[-.36, .13, .2], [-.05, .13, 1.7], [.27, .13, 2.9], [-.20, .36, 4.1], [.12, .36, .9]]) pieza(['lenop', 'lenoa', 'lenor'][Math.round(Math.abs(x) * 10) % 3], { parent: W.logs, p: [x, y, -.24], r: [Math.PI / 2, a, 0], s: .82, rol: 'horno' });
  W.mouth2 = group({ parent: HF }); W.brasas2 = pieza('brasas', { parent: W.mouth2, p: [0, .05, .72], s: [1.05, .72, .72], rol: 'horno' }); W.llamas.push(llamas([[-.32, .09, .70, .56, .32], [-.10, .10, .62, .64, .42], [.13, .10, .68, .62, .38], [.34, .09, .66, .56, .34]], W.mouth2)); W.llamas[1].lower = true; W.mouth2.visible = false;
  // La pala, apoyada en la pared entre el horno y la grada.
  W.pala = group({ parent: B, p: [6.30, 0.1, -3.42], r: [0, 0, .07] }); pieza('palahorno', { parent: W.pala, p: [0, 1.98, 0], r: [Math.PI / 2, 0, Math.PI / 2], s: [.62, 1, 1.08] });
  W.ovenLight = new THREE.PointLight(0xff9a3c, 0, 7, 1.6); W.ovenLight.position.set(5.1, 1.62, -4.27); scene.add(W.ovenLight);
  W.ovenSlots.push({ p: [5.1, 1.21, -4.06], holder: group({ parent: B, p: [5.1, 1.21, -4.06], s: 0.84 }) }, { p: [5.1, 0.16, -4.06], holder: group({ parent: B, p: [5.1, 0.16, -4.06], s: 0.86 }) });
  W.obstacles.push([3.85, -5.9, 6.4, -3.7]);
  W.dress = dressBakery(B, H, Tr);
  W.cortinas = dressBakery.cortinas; W.cazos = dressBakery.cazos; W.vista = dressBakery.vista;

  // ---- pared derecha: lo que tienes y lo que se enfría ----
  hazGrada(W, B); hazRejilla(W, B); hazCesto(W);
  W.muestras = hazGradilla(Tr);
  hazReforma(W, B); hazCarrete(W, B);
  // paredes
  W.obstacles.push([-6.95, -6.6, 6.95, -5.92], [-6.95, -6.6, -6.42, 0.62], [6.42, -6.6, 6.95, 0.62]);
  return B;
}
function pot(parent, x, z, s = 1, c = '#e9785e') {
  const g = group({ parent, p: [x, 0.1, z], s });
  mesh(G.lathe([[0.001, 0], [0.2, 0], [0.28, 0.4], [0.3, 0.42], [0.001, 0.42]], 14, false), mat(c, { rough: 0.7 }), { parent: g });
  for (let i = 0; i < 7; i++) { const a = i * 0.9; mesh(G.sph(1, 10, 8), mat(i % 2 ? '#58b368' : '#7ccf7f', { rough: 0.8, sway: 0.02 }), { parent: g, p: [Math.cos(a) * 0.14, 0.7 + (i % 3) * 0.16, Math.sin(a) * 0.14], s: [0.09, 0.3, 0.16], r: [Math.cos(a) * 0.5, a, Math.sin(a) * 0.5] }); }
}
/** Un saco de Tejo, con su espiga bordada. */
function sack(parent, x, y, z, s = 1, id = 'harina') { return pieza(id, { parent, p: [x, y + .41 * s, z], s: .62 * s, r: x * 1.7 % .5 }); }

// ---------- exterior ----------
function outside() {
  const r = rnd(77);
  // Horizonte: panes verdes con surcos y, detrás, los picos de azúcar.
  for (const [x, z, k, id, y] of [[-23, -30, 2.3, 'loma', .4], [-7, -33, 2.7, 'loma2', 1.2], [12, -31, 2.4, 'loma', 2.6], [29, -27, 2.1, 'loma2', .2], [-38, -24, 2.2, 'loma2', 1], [44, -25, 2.4, 'loma', 2], [-52, -36, 3, 'loma', 0], [58, -38, 3, 'loma2', .6]]) pieza(id, { p: [x, -.6, z], s: [k * 1.25, k * .78, k], r: y, rol: 'lejos', sombra: false });
  for (const [x, z, k, id] of [[-46, -62, 4.4, 'pico'], [-27, -70, 5.6, 'pico2'], [-6, -66, 4.2, 'pico'], [15, -72, 6, 'pico2'], [36, -64, 4.6, 'pico'], [58, -68, 5.4, 'pico2'], [-68, -60, 5, 'pico2']]) pieza(id, { p: [x, -6, z], s: [k * 1.2, k, k], r: x, rol: 'lejos', sombra: false });
  ponHorizonte();
  // Cada vecino vive en su pan.
  casa(W, 'lana', -21.6, -2.1, .55, { owner: 'lana', s: 1.06 }); casa(W, 'brinco', 22.5, -.35, -.62, { owner: 'brinco' }); casa(W, 'pua', -24.0, 11.2, 1.16, { owner: 'pua' });
  casa(W, 'zarza', 24.0, 11.0, -1.16, { owner: 'zarza', s: 1.04 }); casa(W, 'ulular', 19.2, -6.2, -.42, { owner: 'ulular', s: 1.08 }); casa(W, 'propia', 13.9, -4.9, -.35, { s: 1.04 });
  casa(W, 'fonda', 29.4, -.7, -.5, { s: 1.1 }); casa(W, 'molde', -12.6, -13.2, .16, { s: 1.12 }); casa(W, 'barras', -3.2, -14.6, .05, { s: 1.1 }); casa(W, 'bollo', 4.4, -13.2, -.1, { s: 1.12 }); casa(W, 'molde2', 10.6, -14.2, -.2, { s: 1.08 }); casa(W, 'bollo', -28.4, 5.8, 1.2);
  pieza('quiosco', { p: [17.7, 0, -1.5], r: -.12, s: 1.0 }); W.circles.push([17.7, -1.5, 1.85]);
  // El molino de Tejo, con aspas de barquillo.
  const mill = group({ parent: scene, p: [-25.2, 0, -9.4], r: [0, .42, 0], s: 1.28 });
  W.caserio.push({ id: 'molino', nb: 'molino', m: pieza('molino', { parent: mill, rol: 'fachada molino' }), x: -25.2, z: -9.4 });
  W.sails = group({ parent: mill, p: [0, 4.72, 1.92] });
  for (let i = 0; i < 4; i++) pieza('aspa', { parent: W.sails, r: [0, 0, i * Math.PI / 2], s: .92, rol: 'aspas' });
  W.obstacles.push([-27.9, -12, -22.5, -6.8]);
  // trigal con valla
  const N = 2600, stalk = new THREE.InstancedMesh(ear(), mat('#ffffff', { vc:true,side:THREE.DoubleSide,sway: 0.16, rough: 0.9, nocache: true }), N);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const x = -17.3 + r() * 8.6, z = -8.6 + r() * 7.6, h = 0.8 + r() * 0.5;
    e.set((r() - 0.5) * 0.2, r() * 6, (r() - 0.5) * 0.2); q.setFromEuler(e);
    m4.compose(new THREE.Vector3(x, h * 0.45, z), q, new THREE.Vector3(1.3, h, 1.3)); stalk.setMatrixAt(i, m4);
    stalk.setColorAt(i, c.set(['#f3cf63', '#e9bd4b', '#f7dc85', '#e2b140'][i % 4]));
  }
  stalk.receiveShadow=true;
  W.wheatMaterial=stalk.material;
  W.wheat=tileInstances(stalk,4.4,.35);scene.add(W.wheat);
  const colines = []; for (let i = 0; i < 5; i++) for (const z of [-.75, -9]) colines.push([-16.76 + i * 1.88, 0, z, 0]); for (let i = 0; i < 4; i++) for (const x of [-17.7, -8.3]) colines.push([x, 0, -1.78 - i * 2.06, Math.PI / 2, 1.1]);
  scene.add(W.valla = siembra('valla', colines)); W.valla.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  W.obstacles.push([-17.9, -9.2, -8.1, -0.55]);
  // espantapájaros
  const sc = group({ parent: scene, p: [-13, 0, -4.6] }); pieza('espantapan', { parent: sc, s: 1.42 });
  field(sc);
  // Delante, solo cosas bajas: la plaza se tiene que ver entera.
  const trees = [[-11.5, 1.2, 1, 'naranjo'], [15.3, 3.2, .98, 'naranjo'], [-15.4, 12.4, 1, 'naranjo'], [8.7, 12.0, .95, 'naranjo'],
    [10.6, -4.4, .95, 'cerezo'], [-25.6, 7.0, 1.0, 'cerezo'], [9.6, -7.4, 1.15, 'magdalena'], [17.0, -10.6, 1.2, 'fresal'], [-9.4, -11.6, 1.15, 'fresal'], [-19.4, -11.4, 1.2, 'hogazo'], [24.4, -4.4, 1.05, 'magdalena'],
    [8.0, -11.0, 1.05, 'merengue'], [-7.4, -13.6, 1.0, 'merengue2'], [14.4, -9.8, 1.05, 'merengue'], [-17.2, -13.8, 1.1, 'merengue'], [27.8, 9.2, 1.0, 'merengue2'], [-25.3, 1.2, 1.05, 'merengue'],
    [.6, -17.6, 1.2, 'alamo'], [1.9, -18.6, 1.2, 'alamo2'], [-10.2, -18.4, 1.2, 'alamo'], [-15.8, -18.8, 1.25, 'alamo2'], [8.2, -18.6, 1.25, 'alamo2'], [14.8, -17.4, 1.2, 'alamo'], [22.6, -11.6, 1.2, 'alamo2'], [24.2, -10.8, 1.1, 'alamo'],
    [26.0, 13.2, 1.15, 'hogazo'], [-25.8, 13.4, 1.15, 'hogazo2'], [26.6, 6.6, 1.05, 'fresal'], [30.6, -8.6, 1.3, 'hogazo'], [-31.2, -4.4, 1.3, 'magdalena'], [20.6, -16.4, 1.3, 'hogazo'], [-22.6, -17, 1.3, 'magdalena'], [4.6, -21, 1.3, 'hogazo2'], [-4.4, -21.6, 1.3, 'hogazo']];
  trees.forEach((t, i) => tree(t[0], t[1], t[2], t[3], i + 1));
    makeRibbon(W);
  // arbustos y matas
  for (const [x, z, s, r, id] of [[-7.95, -4.4, .82, 1.57], [-7.95, -2.2, .72, 1.57, 'mata'], [7.95, -5.6, .8, 1.57], [-18.6, 3.0 - 1.1, .85, .1], [9.4, 12.2, .72, .5, 'mata'], [18.4, 12.6, .85, .4], [-7.2, 11.9, .8, -.3], [-12.9, -.1, .7, 0, 'mata'], [18.2, 1.7, .8, .3], [10.95, -4.25, .8, .4, 'mata'], [-6.2, 12.3, .75, .1, 'mata'], [23.9, 6.6, .85, .1], [-24.2, 6.9, .85, 0]]) {
    seto(x, z, s, r, id || (Math.round(x) % 2 ? 'seto' : 'seto2')); (W.matas ||= []).push({ x, z, s, r: (id === 'mata' ? .45 : .8) * s });
    W.circles.push([x, z, (id === 'mata' ? .45 : .8) * s]);
  }
  // flores sueltas y briznas
  const fl = []; const fc = ['#ff8fa3', '#ffffff', '#ffd166', '#c9a0ff', '#ff9d5c', '#9fd8ff'];
  const free = (x, z) => !(z>12.71&&x>-8.2&&x<11.63) && !(x > -7.9 && x < 7.9 && z > -6.8 && z < 3.8) && !(z > 2.2 && z < 6.3) && !(x < -8 && x > -18 && z < -0.4 && z > -9.3) && Math.hypot(x + 10.2, z - 7) > 3.6 && Math.hypot(x - 12, z - 8.6) > 3.2 && !(x > -11.2 && x < -7.6 && z < 4);
  for (let i = 0; i < 46; i++) { const cx = -19 + r() * 38, cz = -9 + r() * 21, col = fc[Math.floor(r() * fc.length)]; for (let k = 0; k < 5; k++) { const x = cx + (r() - 0.5) * 1.3, z = cz + (r() - 0.5) * 1.3; if (free(x, z)) fl.push([x, z, col, 0.22 + r() * 0.16]); } }
  flowers(fl);
  const tuftN = 700, tuft = new THREE.InstancedMesh(blades(), mat('#ffffff', { vc:true,sway: 0.26, rough: 1 }), tuftN);
  for (let i = 0; i < tuftN; i++) { let x, z, k = 0; do { x = -24 + r() * 48; z = -16 + r() * 30; } while (!free(x, z) && k++ < 20); e.set(0, r() * 6, (r() - 0.5) * 0.5); q.setFromEuler(e); m4.compose(new THREE.Vector3(x, 0.12, z), q, new THREE.Vector3(1, 0.7 + r() * 0.8, 1)); tuft.setMatrixAt(i, m4); }
  tuft.receiveShadow=true;scene.add(tileInstances(tuft,12,.25));
  // farolas, bancos, buzón
  lamp(-9.5, 2.55, 0); lamp(9.2, 2.7, Math.PI); lamp(-15.6, 6.5, 0); lamp(17.2, 6.3, Math.PI); lamp(-8.6, -10.4, 0); lamp(19.9, 2.45, Math.PI); bombillas(W);
  bench(-10.2, 10.75, Math.PI); bench(-13.9, 7.0, Math.PI / 2); bench(4.2, 6.75, Math.PI);
  // El banco de la puerta. Un lado tiene cojín y nadie se sienta en él: es el de Hogaza.
  bench(2.66, 1.64, 0); W.benchSeats.splice(-2, 2); W.banco = { x: 2.66, z: 1.64, suyo: 2.25, pan: 3.09, y: .43 }; pieza('cojin', { p: [2.25, .488, 1.64], r: .08 });
  buzon(W, 8.5, 1.5, -.3, 1.08);
  // cartel de la panadería
  muestra(W, -8.2, 1.5);
  // La muestra de la calle es una hogaza colgada, con la firma de la casa por las dos caras.
  for (const s of [-1, 1]) { const b = makeBread('hogaza', .1); b.scale.setScalar(2.05); b.rotation.set(Math.PI / 2, s > 0 ? 0 : Math.PI, 0, 'YXZ'); b.position.set(0, -.62, s * .10); W.sign.add(b); }

  // leñera y tocón (para alimentar el horno)
  lenera(W, 8.0, -3.3);
  const St = group({ parent: scene, p: [9.6, 0, -2.3] }); pieza('tajo',{parent:St});
  // Los que esperan turno, sin partir.
  [['lenop',11.35,.19,-2.62,.1],['lenor',11.72,.19,-2.66,-.05],['lenoa',12.08,.19,-2.60,.06],['lenoa',11.55,.51,-2.64,.04],['lenop',11.90,.51,-2.62,-.08]].forEach(([id,x,y,z,g],i)=>pieza(id,{p:[x,y,z-.27],r:[Math.PI/2,i*1.3,g]}));
  W.obstacles.push([11.1,-3.0,12.35,-2.25]);
  W.axe = group({ parent: St, p: [.02, .70, -.06], r: [2.55, .5, .12, 'YXZ'] }); W.axe.rotation.order='YXZ'; pieza('hacha',{parent:W.axe,p:[0,-.80,-.18]});
  // Astillas alrededor del tocón.
  const oak=mat('#774331',{rough:.9}),sap=mat('#fcce83',{rough:.9});
  for(let j=0;j<9;j++){const phi=2.4*j,r=.62+.13*(j%3);mesh(G.box(.093,.026,.049),j%2?sap:oak,{parent:St,p:[Math.cos(phi)*r,.034,Math.sin(phi)*r],r:[0,2*phi,.19],cast:false});}
  W.circles.push([9.6, -2.3, 0.5]); W.obstacles.push([7.1, -3.95, 8.9, -2.7]);
  W.st.lena = { x: 8.0, z: -2.25, ox: 8.0, oz: -3.3, yaw: Math.PI, pisa: { x: 8.0, z: -2.36, yaw: Math.PI } };
  W.st.tocon = { x: 9.6, z: -1.45, ox: 9.6, oz: -2.3, yaw: Math.PI };
  // donde atiende Pipa; su carro es de carropipa.js, que viene y se va
  W.pipaSpot = [8.9, 8.15];
  // casa de Pan
  cartelCasa(W, 15.2, -1.9, -.35); felpudo(W, 12.66, -2.92, -.35); pieza('balconera', { p: [14.24, .50, -2.98], r: .01, s: 1.04 });
  W.homeSpot = [12.4, -2.35];
  // lo que brilla: hallazgos del día
  W.findSpots = [[-13, 4.2], [-6.5, 8.8], [1.5, 9.5], [6.5, 3.6], [14.5, 1.2], [15.5, 7.5], [-16, 8], [10.8, -1.2], [-9.5, -3.5], [-2, 6.5], [9.5, 10.5], [-12.5, 10.5]];
  hatillos(W);
  // fuente
  const F = group({ parent: scene, p: [-10.2, 0, 7.0] }); pieza('fuente', { parent: F });
    W.fountainDry = group({ parent: F }); for (let i = 0; i < 9; i++) mesh(G.sph(0.09, 6, 4), mat(i % 2 ? '#c9a05a' : '#b98445'), { parent: W.fountainDry, p: [Math.cos(i * 2.2) * (0.5 + (i % 3) * 0.3), 0.2, Math.sin(i * 2.2) * (0.5 + (i % 3) * 0.3)], s: [1, 0.2, 1.4], r: [0, i, 0] });
  W.water = waterMat('#7fd3f0');
  W.fountainWet = group({ parent: F }); mesh(G.cyl(1.38, 1.38, 0.02, 30), W.water, { parent: W.fountainWet, p: [0, 0.44, 0], cast: false }); mesh(G.cyl(0.5, 0.5, 0.02, 20), W.water, { parent: W.fountainWet, p: [0, 1.27, 0], cast: false });
  promenade(W);
  W.obstacles.push([-6.41,12.99,1.31,15.2],[2.69,12.99,10.96,15.2]);
  W.fountainWet.visible = false; W.fountainPos = [-10.2, 7.0];
  W.circles.push([-10.2, 7.0, 1.8]);
  // estanque con patos
  pondGarden(W);
  // banco de Don Espino, mirando al estanque
  bench(15.35, 7.7, -Math.PI / 2); W.benchSeats.splice(-2, 2); W.espinoSeat = { x: 15.35, z: 7.5, yaw: -Math.PI / 2 - 0.15 };

  // ---- mejoras visibles ----
  levantaObras(W, { mill });
  cielo(W);
}
function waterMat(col) {
  const t = canvasTex(512,512,g=>waterPattern(g,col),{repeat:[2,2]});
  return mat('#ffffff', { map: t, rough: 0.15, transparent: true, opacity: 0.92, rim: 0.5 });
}

// ---------- la casa por dentro: aquí solo el plano; las piezas las coloca hogar.js ----------
function home() {
  const HX = 60, HZ = -3, H = group({ parent: scene, p: [HX, 0, HZ] });
  W.home = { fur: {}, obst: [], g: H, trophies: group({ parent: scene, p: [HX - .6, 0, HZ - 2.80] }), tin: group({ parent: H }), mobile: group({ parent: H }), badges: {} };
  const ob = (x0, z0, x1, z1) => W.home.obst.push([HX + x0, HZ + z0, HX + x1, HZ + z1]);
  ob(1.75, -3.1, 3.75, -0.4); ob(-3.9, -2.95, -2.5, -1.95); ob(-1.95, -3.1, 0.75, -2.5); ob(2.58, 0.88, 3.82, 2.12); ob(-4.05, -1.35, -3.15, 0.25);
  for (const s of [-1, 1]) ob(s < 0 ? -4.2 : 3.22, 2.62, s < 0 ? -3.22 : 4.2, 3.4);
  for (const [id, x, z, r] of [['alfombra', 0, .4, 0], ['planta', 3.52, .24, 0], ['lampara', -3.42, 2.42, 0], ['cuadro', 1.2, -3.07, 0], ['sillon', -2.42, 1.86, 1.15], ['gramola', 1.78, 2.55, -.2], ['baul', 1.3, -.2, 0], ['libros', -3.74, 1.18, Math.PI / 2], ['tetera', -1.12, 2.66, 0]]) { const g = W.home.fur[id] = group({ parent: H, p: [x, id === 'cuadro' ? 0 : .1, z], r: [0, r, 0] }); g.visible = false; g.userData.home = [x, z, r]; }
  for (const key of tours) { const t = new THREE.CanvasTexture(patchCanvas(key)); t.colorSpace = THREE.SRGBColorSpace; const b = W.home.badges[key] = mesh(G.plane(.36, .36), basic('#fff', { map: t, transparent: true }), { parent: H, cast: false }); b.visible = false; } W.home.mobile.visible = false;
  W.home.light = new THREE.PointLight(0xffe2bd, 0, 14, 1.2); W.home.light.position.set(HX, 2.6, HZ + 0.5); scene.add(W.home.light);
  W.zones.home = { b: [56.45, 63.55, -5.6, -0.15], obst: W.home.obst, cam: [58.6, 61.4, -4.2, -2.84], zoom: 0.715, enter: [60, -0.9, Math.PI], back: [12.45, -2.5, .5] };
  W.home.st = { cama: [HX + 1.35, HZ - 1.7, Math.PI / 2], lata: [HX - 3.1, HZ - 1.55, Math.PI], vitrina: [HX - 0.6, HZ - 2.1, Math.PI], catalogo: [HX + 2.35, HZ + 1.5, Math.PI / 2], armario: [HX - 2.75, HZ - 0.55, -Math.PI / 2], salir: [HX, HZ + 2.6, 0] };
}

// ---------- la fonda de Charca y el molino de Tejo (maquetas aparte) ----------
function places() {
  // Textura de caminos curvada con el terreno. Se pinta una sola vez por zona.
  function fieldSurface(style){
    const grass=style==='grass',r=rnd(702);
    const map=canvasTex(512,512,g=>{
      if(grass){
        g.fillStyle='#98d470';g.fillRect(0,0,512,512);
        for(let i=0;i<1650;i++){
          const x=r()*512,y=r()*512;
          g.fillStyle=i%3?'#498b4527':'#effe894a';
          g.beginPath();g.ellipse(x,y,1+r()*7,1+r()*3,r()-.5,0,7);g.fill();
        }
        return;
      }
      g.fillStyle='#ebd3a5';g.fillRect(0,0,512,512);
      for(let j=0;j<3200;j++){
        const x=r()*512,y=r()*512;
        g.fillStyle=j%3?'#ad704021':'#fffff657';
        g.beginPath();g.ellipse(x,y,r()*5+.8,r()*3+.6,r()-.5,0,7);g.fill();
      }
    },{repeat:grass?[11,7]:[17,.43]});
    return mat('#ffffff',{map,rough:1,rim:0});
  }
  const grass=fieldSurface('grass'),path=fieldSurface('path');
  W.meadow=crudo(grass);
  const wood = mat('#c98a5a', { rough: 0.8 }), woodD = mat('#a36b42', { rough: 0.85 }), cream = mat('#fff6e4', { rough: 0.9 }), iron = mat('#4a4654', { rough: 0.55 });
  // --- fonda: el plano; las piezas, en hogar.js ---
  { const HX = 92, HZ = -3, H = group({ parent: scene, p: [HX, 0, HZ] }), obst = [], ob = (x0, z0, x1, z1) => obst.push([HX + x0, HZ + z0, HX + x1, HZ + z1]);
    ob(-4.4, -2.2, 0.2, -1.2); W.fonda = { g: H, mesas: [[1.9, -.9], [2.9, 1.4], [-2.4, 1.5]] }; W.fondaSeats = []; for (const [x, z] of W.fonda.mesas) { for (const sd of [-1, 1]) W.fondaSeats.push([HX + x + sd, HZ + z, -sd * Math.PI / 2]); ob(x - .75, z - .7, x + .75, z + .7); }
    ob(-4.7, 2.0, -3.6, 3.4); ob(3.65, 2.05, 4.7, 3.4);
    W.fondaOlla = hazOlla(H, [-3.0, 1.19, -1.68]); W.fondaPot = [HX - 3.0, 1.75, HZ - 1.68]; W.fondaPizarra = hazPizarra(H, [1.7, 2.2, -3.146]);
    W.fondaLight = new THREE.PointLight(0xffe2bd, 0, 14, 1.2); W.fondaLight.position.set(HX, 2.7, HZ + 0.5); scene.add(W.fondaLight);
    W.zones.fonda = { b: [HX - 4.4, HX + 4.4, HZ - 0.95, HZ + 2.95], obst, cam: [HX - 1.6, HX + 1.6, HZ - 1.4, HZ + 0.07], zoom: 0.732, enter: [HX, HZ + 2.3, Math.PI], back: [22.0, 4.3, -Math.PI / 2], st: { charca: [HX - 2.1, HZ - 0.85], salir: [HX, HZ + 2.75] }, npc: [HX - 2.1, HZ - 2.5, 0] }; }
  // --- el molino: el plano; las piezas, en molino.js ---
  planoMolino(W, scene);
  // --- el río: el plano; las piezas, en rio.js ---
  planoRio(W, scene);
  // --- la huerta de la abuela, por dentro ---
  hazHuerta(W, { scene, prado: grass });
  // --- sitios donde brotan cosas del monte ---
  W.forageSpots = { pueblo: [[-18.6, 9.6], [17.6, 10.4], [-20.4, 1.4], [19.6, 0.9], [12.6, 11.9], [-6.2, 12.2], [7.4, 12.4], [-13.4, 11.8], [-21, 6.6], [20.8, 7.4]], rio: [[-5.5, 92.7], [5.3, 92.4], [-6.6, 95.2], [6.9, 93.7], [-2.7, 94.9], [3.3, 96.3], [-7.2, 93.6]], molino: [[-96.35, -1.05], [-95.3, 1.0], [-87.75, .05], [-94.1, 1.95], [-88.55, 1.15], [-96.35, -2.1], [-89.85, 1.95]] };
  // --- la manta del buhonero y la mesa de las cestas: mismo rincón, días distintos ---
  W.evSpot = [5.0, 9.9]; hazRincon(W);
  // indicadores en los dos extremos de la calle
  for (const [x, z, id, ry] of [[15.4, 2.4, 'flechafonda', -.3], [-15.4, 6.3, 'flechamolino', .3], [22.4, 6.3, 'flechafonda', -.3], [-22.4, 2.4, 'flechamolino', .3]]) letrero(W, id, x, z, ry);
  W.alRio = letrero(W, 'pezrio', 3.3, 12.4, 0);
}
/** Estilo del obrador tras la reforma. */
export function setDucklings(n) { W.ducklings.forEach((d, i) => { d.g.visible = d.ring.visible = i < n; }); }
export function setStyle(st) { estiloNave(W, st); }

// ---------- API ----------
const vivo=o=>{for(let n=o;n;n=n.parent)if(n.userData.vivo)return true;return false;};
export async function buildWorld(checkpoint) {
  const first=scene.children.length;
  const gm = W.groundMat = mat('#ffffff', { map: groundTex(), rough: 1, rim: 0 });
  const pg = new THREE.PlaneGeometry(SPAN, SPAN, 8, 128); pg.rotateX(-Math.PI / 2);
  mesh(pg, gm, { parent: scene, p: [0, 0, -8], cast: false });
  await checkpoint('ground');
  const suelo=scene.children.length;bakery();
  await checkpoint('bakery');
  const antes=scene.children.length,dentro=scene.children.slice(suelo,antes);
  outside();tejado(W);hazFrente(W);hazTaller(W,W.trasera.parent,W.trasera);montaCartel(W);montaEsquina(W,scene);
  // Todo lo de fuera se cuece con el pueblo, menos lo que está vivo.
  montaRoce(W);pisado(gm);scene.children.slice(antes).forEach(r=>r.traverse(o=>{if(o.isMesh&&!vivo(o))crudo(o.material);}));
  home(); places();
  await checkpoint('village');
  apuntaDentro(dentro);packScenery(scene,W,scene.children.slice(first));
}
export function setUpgrade(id, on) {
  if (W.up[id]) W.up[id].visible = on;
  if (id === 'fuente') { W.fountainWet.visible = on; W.fountainDry.visible = !on; }
  if (id === 'horno2') { W.mouth2.visible = on; W.logs.visible = !on; }
  if (id === 'miga') W.stool.visible = on;
  if (id === 'huerto') W.binLeaf.visible = on;
  if (id === 'molino') W.millFast = on;
  if (id === 'terraza' && on) W.up.terraza.userData.viste();
}
/** Tiñe suelo, hojas caducas y trigal según la estación. */
export function setSeason(se) {
  W.estacion = se; W.trigal?.temporada(se);
  W.meadow.color.setRGB(...se.ground); W.meadow.emissive.setRGB(0,0,0);
  W.groundMat.color.setRGB(...se.ground); W.groundMat.emissive.setRGB(0, 0, 0);
  for (const [m, base] of W.leafReg) { m.color.set(base === 'ever' ? m.userData.base || (m.userData.base = '#' + m.color.getHexString()) : base); if (se.leaf && base !== 'ever') m.color.multiply(tmpC.setRGB(...se.leaf)); else if (se.leaf && se.n === 'invierno') m.color.lerp(tmpC.set('#e9f1f6'), 0.35); }
  const inv = se.n === 'invierno'; calorU.nieve.value = inv ? 1 : 0; calorU.pisa.value = inv ? .62 : 0;
  for (const rol of ['copa', 'verde']) { const c = materia(rol).color.set(0xffffff); if (se.leaf) c.lerp(tmpC.setRGB(...se.leaf), inv ? .25 : .8); }
  W.wheatMaterial.color.set(se.wheat || '#ffffff'); W.wheat.scale.y = se.n === 'invierno' ? 0.35 : se.n === 'otoño' ? 0.6 : 1;
}
let smokeT = 0; const tmpC = new THREE.Color();
const fireMatrix=new THREE.Matrix4(),firePiece=new THREE.Matrix4(),fireScale=new THREE.Vector3();
export function updateWorld(dt, hour, o = {}) {
  W.t += dt; const t = W.t, n = light.night;
  W.dress(t, hour, o.fire ?? .6);calorU.noche.value=n;cierraObrador(!!W.corteza&&W.corteza.a<.02&&W.corteza.b>.98);
  if (!W.quietas) { const k = levanta(-25.2, -9.4); W.sails.position.y = 4.72 * k; W.sails.scale.setScalar(k); }
  if (!W.quietas) W.sails.rotation.z -= dt * (o.wind ? 1.1 : 0.45) * (W.millFast ? 1.8 : 1);
  W.water.map.offset.x=t*.03;W.water.map.offset.y=Math.sin(t*.5)*.04;
  updatePond(W,dt,o);
  updatePromenade(W,t,o);
  if (W.binOpen > 0) { W.binOpen -= dt; } W.binLid.rotation.x += ((W.binOpen > 0 ? -1.5 : 0) - W.binLid.rotation.x) * (1 - Math.exp(-dt * 14));
  for (const m of W.lamps) m.emissiveIntensity = 0.25 + n * 2.6;
  for (const m of W.windows) m.emissiveIntensity = n * 1.8;
  if (W.up.farolillos.visible) W.farolillos.paso(dt, t, o.wind);
  W.gallo.rotation.y = Math.sin(t * .31) * .5 + (o.wind ? Math.sin(t * 1.9) * .5 : 0) + 2.2;
  updateRooms(W,o,t,n,dt);
  W.home.light.intensity = W.home.light.fijo ?? (o.zone === 'home' ? 1.0 + n * 5.2 + (W.home.mas || 0) : 0); W.fondaLight.intensity = W.fondaLight.fijo ?? (o.zone === 'fonda' ? 1.2 + n * 5.0 : 0); if(o.zone==='fonda')W.fondaOlla.paso(dt,t);
  { const d = W.fermDoor, q = d.tope; d.rotation.y += ((q ? q.a : o.fermOpen ? 1.75 : 0) - d.rotation.y) * (1 - Math.exp(-dt * (q?.w ?? 12))); }
  for (const l of W.llamas) { const co = o.baking?.[l.lower ? 1 : 0], br = (o.fire ?? .6); l.m.visible = br > .04; l.f.value = (.30 + .95 * br) * (co ? .74 : 1); }
  const f = 1.1 + Math.sin(t * 9) * 0.18 + Math.sin(t * 23) * 0.1;
  const fl = 0.04 + (o.fire ?? 0.6) * 1.54;
  hornoU.value = Math.max(0, Math.min(1, .10 + (o.fire ?? .6) * 1.15)) * (.92 + .10 * Math.sin(t * 9) + .06 * Math.sin(t * 23)); W.horno.paso(dt, { fire: o.fire, mira: o.panEn, crudo: o.crudo });
  W.ovenLight.intensity = W.ovenLight.fijo ?? (1.48 + n * 1.35) * f * .58 * fl * (W.ovenLight.k ?? 1);
  if(W.regOpen>0){
    W.regOpen=Math.max(0,W.regOpen-dt*1.3);
    const ro=Math.sin(Math.min(1,W.regOpen*1.6)*Math.PI/2);
    W.receipt.scale.y=.35+ro*.98;
    W.regDrawer.position.z=.02+ro*.24;W.regCrank.rotation.x=ro*1.1;
    W.regBell.scale.y=1+Math.sin(W.regOpen*40)*.17*W.regOpen;
    const pressed=W.regOpen>.75?Math.floor(t*20)%3:-1;
    if(pressed!==W.regPressed){
      for(const {keys,ids} of W.regKeys){
        for(let i=0;i<ids.length;i++)keys.instanceMatrix.array[i*16+13]=ids[i]%3===pressed?.02:.035;
        keys.instanceMatrix.needsUpdate=true;
      }
      W.regPressed=pressed;
    }
  }
  W.amasadora?.paso(dt);
  W.hh.rotation.z = -(hour % 12) / 12 * Math.PI * 2; W.mh.rotation.z = -(hour % 1) * Math.PI * 2;
  moverCielo(W, dt, hour, o); pasoCaballete(W.pizarra, dt, o.wind ? 1 : 0);
  // La chimenea no miente: si no hay lumbre, no hay humo.
  { const f = W.sinHumo ? 0 : Math.min(1, o.fire ?? 1); smokeT -= dt; if (f > .06 && smokeT < 0) { smokeT = .62 - .36 * f; burst('steam', W.chimney[0], W.chimney[1], W.chimney[2], 1, { spread: .3, tam: 1 + f }); } }
}
/** Colisión de un círculo (radio r) contra el decorado; devuelve posición corregida. */
export function collide(x, z, r = 0.3, zone = null) {
  if (zone) { for (const o of zone.obst) { const cx = Math.max(o[0], Math.min(x, o[2])), cz = Math.max(o[1], Math.min(z, o[3])); const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz); if (d < r && d > 0.0001) { x = cx + dx / d * r; z = cz + dz / d * r; } } return [Math.max(zone.b[0], Math.min(zone.b[1], x)), Math.max(zone.b[2], Math.min(zone.b[3], z))]; }
  for (let it = 0; it < 2; it++) {
    for (const o of [...W.obstacles, ...Object.keys(W.cond).filter(k => W.up[k].visible).map(k => W.cond[k])]) {
      const cx = Math.max(o[0], Math.min(x, o[2])), cz = Math.max(o[1], Math.min(z, o[3]));
      let dx = x - cx, dz = z - cz; const d = Math.hypot(dx, dz);
      if (d < r) {
        if (d < 0.0001) { const l = x - o[0], rr = o[2] - x, tt = z - o[1], b = o[3] - z, m = Math.min(l, rr, tt, b); if (m === l) x = o[0] - r; else if (m === rr) x = o[2] + r; else if (m === tt) z = o[1] - r; else z = o[3] + r; }
        else { x = cx + dx / d * r; z = cz + dz / d * r; }
      }
    }
    for (const c of [...W.circles, ...(W.up.farolillos.visible ? W.condCircles.farolillos : [])]) { const dx = x - c[0], dz = z - c[1], d = Math.hypot(dx, dz), m = r + c[2]; if (d < m && d > 0.0001) { x = c[0] + dx / d * m; z = c[1] + dz / d * m; } }
  }
  x = Math.max(-23.6, Math.min(23.6, x)); z = Math.max(-5.6, Math.min(13.8, z));
  return [x, z];
}
