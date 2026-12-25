// El trato de prisa, de mano a mano. Quien despacha saca el pan de la cesta (o de
// debajo del mostrador) y tiende el brazo; quien compra abre su bolsa de un tirón,
// se pone de puntillas y la acerca. El pan cae dentro, y pesa.
import { THREE, scene, clamp, lerp, burst, Spring } from './gfx.js';
import { alcanza, pon, lanza } from './manos.js';
import { sfx } from './audio.js';

const { sin, cos, min, max, hypot, PI, abs } = Math, V3 = () => new THREE.Vector3();
const sua = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, bache = (u) => u <= 0 || u >= 1 ? 0 : sin(PI * u);
/** Hasta dónde se asoma cada cual: el canto del mostrador del lado de la calle, y la altura a la que se ve la bolsa. */
const CANTO = -2.52, ALTO = 1.30;

/** o: { ch: quien despacha, cli: quien compra, obj: el pan, de: [x,y,z] de la cesta, bolsa: Group, cae(): ya está dentro } */
export function aMano({ ch, cli, obj, de, bolsa, cae }) {
  const s = cli.scale || 1, sp = ch.scale || 1, dx = cli.x - ch.x, dz = cli.z - ch.z, d = hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, lejos = d > 2.55, y0 = ch.root.position.y;
  // Si la cesta le queda lejos, hay pan debajo del mostrador: nada viene volando a la mano.
  const D = hypot(de[0] - ch.x, de[2] - ch.z) > 1.0 ? new THREE.Vector3(ch.x + ux * .34, y0 + .46 * sp, ch.z + uz * .30) : new THREE.Vector3(...de), M = new THREE.Vector3(ch.x + ux * .62 * sp, y0 + 1.06 * sp, ch.z + (uz * .40 + (abs(uz) < .7 ? .14 : 0)) * sp);
  const H = V3(), B = V3(), I = [V3(), V3()], s0 = obj.scale.x, abre = new Spring(.12, 360, 12), peso = new Spring(0, 190, 10), va = .13, sube = .18, vuelo = lejos ? .32 : .19; let t = 0, tc = 0, fuera = 0, den = 0, fin = 0, flap = 0;
  if (obj.parent !== scene) scene.add(obj); obj.position.copy(D); obj.visible = false; scene.add(bolsa); bolsa.scale.setScalar(.01); const mano = ux * cos(ch.yaw) - uz * sin(ch.yaw) > -.45 ? 1 : 0, hombro = cli.root.position.y + cli.med.hombro[1] * s, frente = cli.x + .10 * s;
  // La bolsa, en alto sobre el canto; y de vuelta, contra el pecho.
  const x1 = max(cli.x + .24 * s, min(CANTO, cli.x + .62 * s)), y1 = min(ALTO, hombro + .44 * s), donde = (v, k) => v.set(lerp(cli.x + .26 * s, x1, k), lerp(hombro - .16 * s, y1, k), lerp(cli.z, cli.z + .10 * uz, k));
  const suelta = () => { fuera = 1; obj.visible = true; lanza(obj, { de: obj.position, a: (v) => v.copy(B).setY(B.y + .20), dura: vuelo, alto: lejos ? .60 : .26, gira: lejos ? 9 : 4, talla: [s0, s0 * .7], cae: () => { den = .001; peso.kick(-3.4); abre.kick(-3); sfx('bolsa', { v: .8 }); sfx('pop', { pitch: .85 }); burst('crumb', B.x, B.y + .18, B.z, 4, { spread: .4, tam: .5 }); cli.pop(4); cae?.(); } }); };
  const acaba = () => { if (fin) return; fin = 1; if (!fuera) suelta(); bolsa.scale.setScalar(1); bolsa.rotation.set(0, 0, 0); cli.coge(bolsa, 1, [0, -.06, .02]); };
  sfx('pliega', { v: .4, pitch: 1.2 });
  pon(cli, (P, c, dt) => {
    tc += dt; if (den) den += dt; const e = min(dt, .033); abre.t = tc > .16 ? 1 : .12; abre.step(e); peso.t = 0; peso.step(e); const saca = sua(tc / .15), abraza = den ? sua((den - .12) / .20) : 0, k = saca * (1 - abraza); if (tc > .16 && !flap) { flap = 1; sfx('bolsa', { v: .5, pitch: 1.1 }); }
    donde(B, k); B.y += peso.v * .16; if (fin) return false; bolsa.position.copy(B); bolsa.rotation.set(0, c.yaw + .3 * (1 - k), .08 * sin(tc * 9) * k); const an = max(.10, abre.v), g = lerp(1, 1.25, k); bolsa.scale.set(saca * lerp(.7, 1, an) * g, saca * (1 + .10 * (1 - an)) * g, saca * an * g);
    // Las dos manos en los costados de la bolsa, y el cuerpo entero detrás, de puntillas.
    const x = cos(c.yaw), z = -sin(c.yaw); for (const i of [0, 1]) { const g = (i ? 1 : -1) * lerp(.09, .135, an); I[i].set(B.x + x * g, B.y - .02, B.z + z * g); alcanza(P, c, i, I[i], min(1, saca * 1.3), true); }
    P.lx += .16 * k + .08 * bache(den / .22); P.pz += .05 * k; P.y += .055 * k + .03 * bache((den - .16) / .24); P.sq += .05 * k - .10 * bache(den / .18); P.kx += -.16 * k + .10 * abraza; P.kz += .08 * k * sin(tc * 7) + .16 * abraza; if (!den) c.ojea = obj.position;
    if (den > .40) { acaba(); return false; }
  }, acaba);
  pon(ch, (P, p, dt) => {
    t += dt; const u = sua((t - va) / sube), k = t < va ? sua(t / va) : 1 - sua((t - va - sube - .24) / .24), busca = bache(t / (va * 1.9)); H.lerpVectors(D, M, u); H.y += .14 * bache(u) * (1 - u); obj.visible = t > va * .8;
    if (!fuera) { obj.position.copy(H); obj.position.y += .05; obj.rotation.set(0, p.yaw, .3 * bache(u)); }
    // Se agacha a por él, y de ahí sale el brazo: el cuerpo empuja y la cabeza va detrás del pan.
    const f = clamp((t - va - sube) / .16, 0, 1); alcanza(P, p, mano, H, k, t > va && !fuera); if (t > va + sube) { H.x += ux * .05 * bache(f); H.y += .07 * bache(f); }
    P.cr += .05 * busca; P.lx += .06 * busca + .06 * u * k + .06 * bache(f); P.cx += .10 * busca; P.pz += .05 * u * k; P.sq += -.05 * busca + .07 * bache(u); P.y += .035 * u * k; P.kx += .06 * busca - .34 * u * k; P.kz += .10 * u * k * (mano ? -1 : 1); P.cy += (mano ? -.12 : .12) * u * k; P.ky += (mano ? .52 : -.52) * u * k; P[mano ? 'o0' : 'o1'] = max(P[mano ? 'o0' : 'o1'], .5 * u * k); if (fuera) p.ojea = B;
    if (t >= va + sube && !fuera) suelta(); return t < va + sube + .54;
  }, () => { if (!fuera) suelta(); });
}
