// Personajes: Pan, Isart, la abuela y los vecinos. El cuerpo sale de figura.js,
// la ropa de ropero.js y el movimiento de anima.js. Aquí se juntan.
import { THREE, group, mesh, G, canvasTex, rnd, Spring, angLerp, basic, camera } from './gfx.js';
import { reduced } from './feel.js';
import { vestir } from './ropero.js';
import { prepara, anima } from './anima.js';

let _suelo;
const suelo = () => _suelo ||= new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, map: canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(74,38,30,.55)'); r.addColorStop(.55, 'rgba(74,38,30,.26)'); r.addColorStop(1, 'rgba(74,38,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }) });
/** Cuánto hincha la lana, la papada o las púas de cada especie. */
const HINCHA = { oveja: .034, rana: .085, erizo: .030, buho: .022, tejon: .012, zorro: .02, liebre: .012, raton: .012 };

export function makeChar(look) {
  const L = { ...look }, sp = L.sp, F = vestir(L), root = group(), body = group({ parent: root }), H = F.H;
  body.add(F.root);
  const sombra = mesh(G.plane(1, 1), suelo(), { parent: root, p: [0, .018, 0], r: [-Math.PI / 2, 0, 0], cast: false, recv: false }); sombra.renderOrder = 1;
  const carryAnchor = group({ parent: H.pecho.parent });
  const ch = {
    L, F, u: F.u, root, body, sombra, head: H.cabeza, arms: [H.brazo0, H.brazo1], legs: [H.pierna0, H.pierna1], palmas: [H.palma0, H.palma1], carryAnchor, faceMat: F.mat,
    tipo: sp === 'pan' ? L.who === 'isart' ? 'isart' : 'pan' : sp, semilla: Math.random() * 100,
    x: 0, z: 0, yaw: 0, yawTo: 0, speed: 0, phase: Math.random() * 6, t: Math.random() * 10,
    carry: false, action: null, at: 0, talking: false, expr: 'idle', exprT: 0, blinkT: 1 + Math.random() * 3,
    sq: new Spring(1, 260, 11), scale: L.scale || 1, sit: false, lookAt: null, headYaw: 0, fidT: 1 + Math.random() * 3, fidYaw: 0, maniaT: 2 + Math.random() * 6, vez: Math.floor(Math.random() * 3),
    hola: 0, cruce: 0, pufK: HINCHA[sp] ?? 0, mej0: F.u.uMej.value.x, harina: sp === 'pan' ? .12 : 0,
    say(ex, time = 1.2) { this.expr = ex; this.exprT = time; }, di(ex, time = 1.2) { this.expr = ex; this.exprT = time; },
    act(name) { this.action = name; this.at = 0; },
    pop(f = 3) { this.sq.kick(f); },
    /** Pone algo en la mano (0 la derecha, 1 la izquierda) y lo devuelve. */
    coge(o, i = 1, p = [0, -.02, .05], r) { o.position.set(...p); if (r) o.rotation.set(...r); H['palma' + i].add(o); return o; },
    /** Saludo breve al cruzarse, sin parar. */
    cruza() { this.cruce = 1.13; },
  };
  // El anclaje de la bandeja va con el tronco, no con la cadera que se balancea.
  body.add(carryAnchor);
  prepara(ch);
  const ancho = ch.med.ancho * 3.5; sombra.scale.set(ancho, ancho, 1);
  root.scale.setScalar(ch.scale);
  updateChar(ch, 1e-4);
  return ch;
}
export function releaseCharacter(ch) { ch.root.removeFromParent(); ch.F.suelta(); }

const _p = new THREE.Vector3();
const HOSPEDAN = new Set(['trasto', 'pipa', 'espino', 'leva', 'miga', 'brasa']);
export function updateChar(ch, dt) {
  dt = Math.min(dt, .1); ch.t += dt; ch.at += dt;
  ch.yaw = angLerp(ch.yaw, ch.yawTo, 1 - Math.exp(-dt * 11));
  ch.root.position.x = ch.x; ch.root.position.z = ch.z; ch.root.rotation.y = ch.yaw;
  // Quien atiende un puesto saluda la primera vez que te acercas.
  if (ch.lookAt?.L?.sp === 'pan' && HOSPEDAN.has(ch.L.persona)) { if (!ch.visto) { ch.visto = true; ch.hola = 1.35; } ch.lejos = 0; } else if ((ch.lejos = (ch.lejos || 0) + dt) > 2.5) ch.visto = false;
  anima(ch, dt, reduced());
  // La sombra se encoge al saltar.
  const y = Math.max(0, ch.body.position.y); ch.sombra.visible = !(ch.sit && ch.seatHeight); const k = ch.med.ancho * 3.5 * (1 - Math.min(.45, y * .8)); ch.sombra.scale.set(k, k, 1);
  // De cerca, la malla fina; de lejos, la ligera.
  if (ch.cerca == null) { const d = _p.setFromMatrixPosition(ch.root.matrixWorld).distanceTo(camera.position), al = 1.6 * ch.scale / (2 * d * Math.tan(camera.fov * Math.PI / 360)) * innerHeight * Math.min(2, devicePixelRatio); ch.F.detalle(al > (ch.F.cerca ? 230 : 270)); } else ch.F.detalle(ch.cerca);
}

export const PAN_LOOK = { sp: 'pan', fur: '#f4cfae', skin: '#f4cfae', key: 'pan', acc: 'diadema' };
/** Isart: calvo, barba corta, gafas redondas y siempre con algo en la cabeza (de fábrica, el gorro de panadero). */
export const ISART_LOOK = { sp: 'pan', who: 'isart', fur: '#f1c9a8', skin: '#f1c9a8', key: 'isart', peto: '#34466b', tee: '#f6eedc', legs: '#bfa987', acc: 'gorro', capC: '#d8c4a0', glasses: 'redondas', scale: 1.05 };
export const MIGA_LOOK = { persona: 'miga', lash: true, sp: 'raton', fur: '#b9b3c4', skin: '#f6eef0', shirt: '#f08a7b', pat: 'raya', acc: 'delantal', scale: 0.72 };

const V_SP = ['liebre', 'tejon', 'zorro', 'raton', 'oveja', 'rana', 'erizo', 'buho'];
const V_FUR = { liebre: ['#e9dccb', '#b89a86', '#f1c9a0'], tejon: ['#77737f', '#9a8f86'], zorro: ['#d9773c', '#c9a27a', '#e9a35e'], raton: ['#c9bfb4', '#a59ab0', '#e6d2bd'], oveja: ['#fbf3e4', '#e9e0ee', '#d9c9b8'], rana: ['#7fc47a', '#a9cf63', '#6bb8a4'], erizo: ['#9a7a62', '#7d6a5c'], buho: ['#b79a7c', '#8f8fa3', '#c9a98a'] };
const V_SKIN = { liebre: '#fff3df', tejon: '#f4f1ea', zorro: '#fff6ea', raton: '#f6eef0', oveja: '#f0d5c0', rana: '#eaf6cf', erizo: '#f6dcc0', buho: '#f3e3c8' };
const V_SHIRT = ['#e07a5f', '#81b29a', '#f2cc8f', '#6d9dc5', '#b388c9', '#ef8fa6', '#5aa9a3', '#e9a03b', '#8d99ae'];
const V_PAT = ['liso', 'raya', 'punto', 'cuadros', 'rombos'];
export function randomLook(seed) {
  const r = rnd(seed * 7919 + 13); const sp = V_SP[Math.floor(r() * V_SP.length)];
  const f = V_FUR[sp];
  const visitor={ sp, fur: f[Math.floor(r() * f.length)], skin: V_SKIN[sp], shirt: V_SHIRT[Math.floor(r() * V_SHIRT.length)], pat: V_PAT[Math.floor(r() * V_PAT.length)], acc: r() < 0.18 ? ['cinta', 'lazo', 'gorra'][Math.floor(r() * 3)] : null, scale: 0.92 + r() * 0.1 };
  if(visitor.acc&&(sp==='rana'||sp==='oveja'||sp==='erizo'))visitor.acc='lazo';
  if(visitor.acc==='cinta'&&sp==='buho')visitor.acc='gorra';
  return visitor;
}
export const HOGAZA_LOOK = { sp: 'hogaza', fur: '#d9d3cf', skin: '#eec3a0', scale: 1.02 };
