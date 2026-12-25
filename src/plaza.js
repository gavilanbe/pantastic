// Quien está en la plaza sin ser vecino de llamar: Don Espino, que baja a mediodía a ver a los
// patos y se vuelve al caer la tarde.
//
//   pasoEspino(dt, o)   o: { R, ch, pan, habla }. R.espino es cierto solo cuando está sentado en su banco.
import { scene } from './gfx.js';
import { W, walkingHeight } from './world.js';
import { updateChar } from './chars.js';
import { actua, corta, sigue, va, saleDeCasa, entraEnCasa, mira } from './calle.js';

const { hypot, abs, sin, cos } = Math, E = { dia: null, antes: 0, c: null };
const delante = (s) => [s.x + sin(s.yaw) * .8, s.z + cos(s.yaw) * .8];
function* baja(c, R) {
  const ch = c.ch, s = W.espinoSeat, [x, z] = delante(s); scene.add(ch.root); ch.root.visible = true; yield* saleDeCasa(c, 'pua', 1.3); yield va(c, x, z, 1.75, { yaw: s.yaw }); yield .2; if (s.used) yield () => !s.used?.ch.root.parent || s.used.seat !== s;
  Object.assign(ch, { x: s.x, z: s.z, yawTo: s.yaw, sit: true, seatHeight: .49, speed: 0 }); ch.root.position.y = 0; R.espino = true; yield .6; ch.say('happy', 2);
}
function* vuelve(c, R) {
  const ch = c.ch, s = W.espinoSeat; ch.act('bosteza'); yield 1.5; R.espino = false; const [x, z] = delante(s); Object.assign(ch, { x, z, sit: false }); yield .7; mira(ch, { x: 12, z: 8.6, alto: .3 }, 1.6); ch.act('wave'); yield 1.4;
  yield* entraEnCasa(c, 'pua', 1.8); ch.root.removeFromParent();
}
export function pasoEspino(dt, o) {
  const { R, ch, pan } = o, h = R.time / 60, seco = R.weather !== 'lluvia', on = seco && h > 12 && h < 18.4, c = E.c?.ch === ch ? E.c : E.c = { ch };
  // Si la hora ha dado un salto, ya estaba (o ya se había ido).
  if (E.dia !== R || abs(R.time - E.antes) > 15) {
    corta(c); E.dia = R; const s = W.espinoSeat; R.espino = on; if (on) { Object.assign(ch, { x: s.x, z: s.z, yaw: s.yaw, yawTo: s.yaw, sit: true, seatHeight: .49, speed: 0, action: null }); ch.root.position.y = 0; ch.root.visible = true; scene.add(ch.root); } else ch.root.removeFromParent();
  }
  E.antes = R.time; if (!c.plan && !o.habla) { if (!R.espino && !ch.root.parent && seco && h > 11.5 && h < 18) actua(c, baja(c, R)); else if (R.espino && !on) actua(c, vuelve(c, R)); }
  if (c.plan && o.habla !== ch) sigue(c, dt); if (!ch.root.parent) return; if (!ch.sit) ch.root.position.y = walkingHeight(ch.x, ch.z);
  if (o.habla !== ch) ch.lookAt = R.espino && hypot(pan.x - ch.x, pan.z - ch.z) < 3.5 ? pan : null; updateChar(ch, dt);
}
