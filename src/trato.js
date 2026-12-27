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

/** o: { ch: quien despacha, cli: quien compra, obj: el pan, de: [x,y,z] de la cesta, bolsa: Group (bolsa.js), caliente, abierta: no se cierra, que viene otro, cae(): ya está dentro; devuelve lo que asoma, si asoma } */
export function aMano({ ch, cli, obj, de, bolsa, caliente, abierta, cae }) {
  const s = cli.scale || 1, sp = ch.scale || 1, dx = cli.x - ch.x, dz = cli.z - ch.z, d = hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, lejos = d > 2.55, y0 = ch.root.position.y;
  // Si la cesta le queda lejos, hay pan debajo del mostrador: nada viene volando a la mano.
  const D = hypot(de[0] - ch.x, de[2] - ch.z) > 1.0 ? new THREE.Vector3(ch.x + ux * .34, y0 + .46 * sp, ch.z + uz * .30) : new THREE.Vector3(...de), M = new THREE.Vector3(ch.x + ux * .62 * sp, y0 + 1.06 * sp, ch.z + (uz * .40 + (abs(uz) < .7 ? .14 : 0)) * sp);
  const H = V3(), B = V3(), I = [V3(), V3()], pa = bolsa.userData.B, s0 = obj.scale.x, peso = new Spring(0, 190, 10), chafa = new Spring(0, 260, 11), va = .13, sube = .18, vuelo = lejos ? .36 : .24; let t = 0, tc = 0, fuera = 0, den = 0, fin = 0, flap = 0, asoma = null, cierra = 0;
  if (obj.parent !== scene) scene.add(obj); obj.position.copy(D); obj.visible = false; scene.add(bolsa); bolsa.scale.setScalar(.01); const mano = ux * cos(ch.yaw) - uz * sin(ch.yaw) > -.45 ? 1 : 0, hombro = cli.root.position.y + cli.med.hombro[1] * s, frente = cli.x + .10 * s;
  // La bolsa, en alto sobre el canto; y de vuelta, contra el pecho.
  const x1 = max(cli.x + .24 * s, min(CANTO, cli.x + .62 * s)), y1 = min(ALTO, hombro + .44 * s), donde = (v, k) => v.set(lerp(cli.x + .26 * s, x1, k), lerp(hombro - .16 * s, y1, k), lerp(cli.z, cli.z + .10 * uz, k));
  const suelta = () => { fuera = 1; obj.visible = true; lanza(obj, { de: obj.position, a: (v) => v.copy(B).setY(B.y + .06), dura: vuelo, alto: lejos ? .72 : .44, gira: lejos ? 9 : 4, talla: [s0, s0 * .62], cae: () => {
    // El pan pesa: tira de la bolsa hacia abajo, se ve pasar el bulto y sale el vaho por la boca.
    den = .001; peso.kick(-4.6); chafa.kick(-4.2); pa.traga(1.4); sfx('bolsa', { v: .9, pitch: .92 }); sfx('pop', { pitch: .85 }); sfx('thud', { v: .22, pitch: 1.6 }); burst('crumb', B.x, B.y + .22, B.z, 6, { spread: .4, tam: .6 }); if (caliente) burst('steam', B.x, B.y + .20, B.z, 4, { spread: .16, tam: .5 }); cli.pop(4);
    asoma = cae?.(); if (asoma) pa.mete(asoma, asoma.position.y, .22); } }); };
  const acaba = () => { if (fin) return; fin = 1; if (!fuera) suelta(); if (!abierta && !cierra) { cierra = 1; asoma ? pa.cine(.8) : pa.dobla(); } bolsa.scale.setScalar(1); bolsa.rotation.set(0, 0, 0); cli.coge(bolsa, 1, [0, -.06, .02]); };
  sfx('pliega', { v: .4, pitch: 1.2 });
  pon(cli, (P, c, dt) => {
    tc += dt; if (den) den += dt; const e = min(dt, .033); peso.t = chafa.t = 0; peso.step(e); chafa.step(e); const saca = sua(tc / .13), abraza = den ? sua((den - .22) / .20) : 0, k = saca * (1 - abraza);
    // De un tirón: chasquea, se abre la boca y la enseña, vuelta hacia el pan.
    if (tc > .11 && !flap) { flap = 1; pa.abre(); chafa.kick(3.4); sfx('bolsa', { v: .7, pitch: 1.08 }); burst('flour', B.x, B.y + .16, B.z, 2, { tam: .3 }); }
    if (den > .17 && !cierra && !abierta) { cierra = 1; asoma ? pa.cine(.8) : pa.dobla(); sfx('pliega', { v: .5, pitch: asoma ? .95 : 1.15 }); }
    donde(B, k); B.y += peso.v * .16; if (fin) return false; bolsa.position.copy(B); const gi = c.yaw - .62 * k, abre = clamp(pa.boca, 0, 1), g = saca * lerp(1, 1.46, k) * s ** -.2; bolsa.rotation.set((.30 * (1 - (den ? sua(den / .16) : 0)) + .05 * sin(tc * 9)) * k, gi, .05 * sin(tc * 7) * k, 'YXZ'); bolsa.scale.set(g * (1 - chafa.v * .5), g * (1 + chafa.v), g * (1 - chafa.v * .5));
    // Las dos manos en los costados de la bolsa, y el cuerpo entero detrás, de puntillas.
    const x = cos(gi), z = -sin(gi); for (const i of [0, 1]) { const g = (i ? 1 : -1) * lerp(.10, .16, abre) * lerp(1, 1.2, k); I[i].set(B.x + x * g, B.y - .02, B.z + z * g); alcanza(P, c, i, I[i], min(1, saca * 1.3), true); }
    P.lx += .16 * k + .08 * bache(den / .22); P.pz += .05 * k; P.y += .055 * k + .03 * bache((den - .24) / .24); P.sq += .05 * k - .12 * bache(den / .20); P.kx += -.16 * k + .10 * abraza; P.kz += .08 * k * sin(tc * 7) + .16 * abraza; if (!den) c.ojea = obj.position;
    if (den > .44) { acaba(); return false; }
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
