// Personajes: Pan, Isart, la abuela y los vecinos. El cuerpo sale de figura.js,
// la ropa de ropero.js y el movimiento de anima.js. Aquí se juntan.
import { THREE, group, mesh, G, canvasTex, rnd, Spring, clamp, basic, camera } from './gfx.js';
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
  vivos.add(ch);
  return ch;
}
/** Quién está hecho ahora mismo. Lo mira el vigía de las pruebas. */
export const vivos = new Set();
export function releaseCharacter(ch) { vivos.delete(ch); ch.root.removeFromParent(); ch.F.suelta(); }

const _p = new THREE.Vector3();
const HOSPEDAN = new Set(['trasto', 'pipa', 'espino', 'leva', 'miga', 'brasa']);
const vuelta = (a) => Math.atan2(Math.sin(a), Math.cos(a)), GIRO = 21;
/** Volverse tiene su arranque y su frenada. `yawV` es lo que se ve: aunque un guion la plante mirando a otro lado, el cuerpo da la vuelta. */
function gira(ch, dt) {
  if (ch.yaw !== ch.yawP) ch.vg = 0; // La han girado desde fuera.
  for (let n = Math.max(1, Math.ceil(dt / .017)), h = dt / n, i = 0; i < n; i++) { const e = vuelta(ch.yawTo - ch.yaw); ch.vg = clamp((ch.vg || 0) + (e * 270 - (ch.vg || 0) * 31) * h, -GIRO, GIRO); ch.yaw += ch.vg * h; }
  const jx = ch.x - (ch.xV ?? 1e3), jz = ch.z - (ch.zV ?? 1e3), j = Math.hypot(jx, jz), e = vuelta(ch.yaw - (ch.yawV ?? ch.yaw)), se = !!ch.sit !== !!ch.sitV;
  // Sentarse, levantarse o bajarse de un sitio no es aparecer allí: es un salto corto.
  if ((se || ch.apea) && j > .10 && j < 2.4) { const o = ch.arco; ch.arco = { x: -jx + (o ? o.x * o.k : 0), z: -jz + (o ? o.z * o.k : 0), t: 0, d: .24 + .08 * j, al: ch.sit ? .10 : .07 + .05 * j, k: 1 }; }
  const lejos = j > .45 && !ch.arco; ch.apea = false; ch.sitV = ch.sit; ch.xV = ch.x; ch.zV = ch.z; ch.yawP = ch.yaw;
  if (lejos) ch.arco = null; ch.arcoY = 0;
  if (ch.arco) { const o = ch.arco; o.t += dt; const u = Math.min(1, o.t / o.d); o.k = 1 - u * u * (3 - 2 * u); ch.arcoY = o.al * 4 * u * (1 - u); if (u >= 1) { ch.arco = null; ch.pop?.(3); } }
  ch.yawV = lejos || Math.abs(e) < .02 ? ch.yaw : ch.yawV + clamp(e, -GIRO * dt, GIRO * dt);
}
/** ¿Cae en pantalla, o casi? Con lo que se movió en el fotograma anterior basta. */
function asomado(ch) {
  // Quien va suelto por el mundo está donde dice; a quien no se dibuja no se le actualiza la matriz.
  if (ch.root.parent?.isScene) _p.copy(ch.root.position); else _p.setFromMatrixPosition(ch.root.matrixWorld);
  _p.y += .7; _p.applyMatrix4(camera.matrixWorldInverse); if (_p.z > 1) return false;
  const t = Math.tan(camera.fov * Math.PI / 360) * Math.max(.5, -_p.z); return Math.abs(_p.y) < t * 1.15 + 1.7 && Math.abs(_p.x) < t * camera.aspect * 1.15 + 1.7;
}
export function updateChar(ch, dt) {
  dt = Math.min(dt, .1); ch.t += dt; ch.at += dt;
  gira(ch, dt);
  ch.root.position.x = ch.x + (ch.arco ? ch.arco.x * ch.arco.k : 0); ch.root.position.z = ch.z + (ch.arco ? ch.arco.z * ch.arco.k : 0); ch.root.rotation.y = ch.yawV;
  // Quien atiende un puesto saluda la primera vez que te acercas.
  if (ch.lookAt?.L?.sp === 'pan' && HOSPEDAN.has(ch.L.persona)) { if (!ch.visto) { ch.visto = true; ch.hola = 1.35; } ch.lejos = 0; } else if ((ch.lejos = (ch.lejos || 0) + dt) > 2.5) ch.visto = false;
  // Quien no sale en pantalla se anima uno de cada cuatro fotogramas, con el tiempo que debe: al volver a cuadro ya va entero.
  if (ch.L.sp !== 'pan' && !ch.cerca && !ch.arco && !asomado(ch)) { ch.debe = (ch.debe || 0) + dt; if ((ch.turno = (ch.turno || 0) + 1) & 3) return; dt = Math.min(.1, ch.debe); } ch.debe = 0;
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
/** Cómo se viste cada pueblo: por la ropa se sabe de dónde vienen y qué pan les va. */
const TRAJE = {
  puerto: { shirt: ['#33507f', '#3f7fb0', '#5a86a8'], shirtB: '#f6efdf', pat: ['raya'], tocado: 'gorramar' },
  eras: { shirt: ['#f1c13f', '#eab04a', '#f6cf55'], shirtB: '#fff3cf', pat: ['liso', 'raya', 'cuadros'], tocado: 'pajizo', scale: .78 },
  villaseca: { shirt: ['#8a5b3a', '#6d4a35', '#7d5a48'], shirtB: '#d9b98a', pat: ['cuadros'], tocado: 'boina', sp: ['oveja', 'tejon'] },
  molla: { shirt: ['#ef8fa6', '#f2a3b4', '#e27a97'], shirtB: '#fff4f2', pat: ['punto'], tocado: 'lazote' },
};
export function randomLook(seed, pueblo) {
  const r = rnd(seed * 7919 + 13); const sp = V_SP[Math.floor(r() * V_SP.length)];
  const f = V_FUR[sp];
  const visitor={ sp, fur: f[Math.floor(r() * f.length)], skin: V_SKIN[sp], shirt: V_SHIRT[Math.floor(r() * V_SHIRT.length)], pat: V_PAT[Math.floor(r() * V_PAT.length)], acc: r() < 0.18 ? ['cinta', 'lazo', 'gorra'][Math.floor(r() * 3)] : null, scale: 0.92 + r() * 0.1 };
  if(visitor.acc&&(sp==='rana'||sp==='oveja'||sp==='erizo'))visitor.acc='lazo';
  if(visitor.acc==='cinta'&&sp==='buho')visitor.acc='gorra';
  const T=TRAJE[pueblo];
  if(T){ const q=(l,k)=>l[(seed*k>>>0)%l.length], e=T.sp?T.sp[seed%T.sp.length]:sp; if(e!==sp)Object.assign(visitor,{sp:e,fur:q(V_FUR[e],7),skin:V_SKIN[e]}); Object.assign(visitor,{shirt:q(T.shirt,5),shirtB:T.shirtB,pat:q(T.pat,3),acc:null,tocado:T.tocado,pueblo}); if(T.scale)visitor.scale*=T.scale; }
  return visitor;
}
export const HOGAZA_LOOK = { sp: 'hogaza', fur: '#d9d3cf', skin: '#eec3a0', scale: 1.02 };
