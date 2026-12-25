// El bocado: lo que convierte vender en dar de comer. Quien prueba su pan
// muerde, mastica y lo celebra a su manera; el calor sale de sus pies. La
// primera vez, la cámara va hasta su casa a ver cómo sube.
import { burst, toScreen, cam, light } from './gfx.js';
import { W } from './world.js';
import { ZONAS, onda, calor } from './pueblo.js';
import { bocado, templa, calorDe } from './lumbre.js';
import { rueda } from './tomas.js';
import { capa } from './capa.js';
import { rotulo } from './masa.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { dura as gracias } from './propinas.js';
import { updateChar } from './chars.js';
import { recuerda } from './recuerdos.js';
import { devuelve, planoRepisa, ponRepisa } from './repisa.js';
import { THREE, scene, clamp } from './gfx.js';

const { min, max, sin, PI } = Math;
/** Lo que está listo para probar viaja con el cliente en `c.mordisco`. */
export const sirve = (c, o) => { c.mordisco = { paso: 0, f: 1, ...o }; };
/** Segundos que tarda en probarlo antes de irse. */
export const dura = (c) => c.mordisco ? c.mordisco.recuerdo ? 99 : c.mordisco.largo ? 5.2 : 2.55 : gracias(c);
export const probado = (c) => !c.mordisco || c.mordisco.paso > 2 && c.t > 2.4;

export function prueba(c, g) {
  const b = c.mordisco, ch = c.ch; if (!b) return;
  if (b.paso === 0 && c.t > .46 && ch.bag) { b.paso = 1; ch.lookAt = null; ch.act('muerde'); }
  else if (b.paso === 1 && ch.action === 'muerde' && ch.at > .50 || b.paso === 1 && c.t > 1.4) {
    b.paso = 2; const { S, R } = g; sfx('bocado', { pitch: 1.25 + Math.random() * .2 }); sfx('squish', { v: .35, pitch: 1.5 });
    burst('crumb', ch.x + sin(ch.yaw) * .3, 1.12 * ch.scale, ch.z + .3, 9, { spread: .7 });
    if (b.f > .4 && !b.solo) { const p = toScreen(ch.x, 1.75 * ch.scale, ch.z); if (p.vis) capa.sello?.('¡Ñam!', p.x + 34, p.y - 26, { alto: 42, dura: .62 }); g.hit(.045); if (!reduced()) cam.shake = max(cam.shake, .16 * b.f); }
    b.antes = { ...calor.ahora }; onda(ch.x, ch.z, b.f);
    if (b.primera) b.guarda = true; else templa(S);
    note(b.f > .8 ? 4 : 2, .12);
  } else if (b.paso === 2 && ch.at > (ch.action === 'muerde' ? 1.42 : 0) && c.t > 1.5) {
    b.paso = 3; if (b.recuerdo) { ch.act('huele'); ch.say('huele', 4); g.R.porAcordar = { id: c.nb, c }; return; } if (b.mal) { ch.act('doubt'); ch.say('duda', 1.4); } else { ch.act(b.suya ? 'huele' : 'gozo'); ch.say(b.suya ? 'huele' : 'happy', 2); }
    if (b.frase) g.say(c, b.frase, b.largo ? 4300 : 2300);
    if (b.primera) setTimeout(() => enciende(c, g), 0);
  }
}

/** La primera vez que alguien come de tu pan se ve subir su rincón. */
export function enciende(c, g) {
  const id = c.nb, z = ZONAS[id], { S } = g; if (!z) return templa(S); const m = calorDe(S);
  if (!g.libre()) { templa(S); return; }
  const lejos = Math.hypot(z[0], z[1]) > 26, ancho = innerWidth > innerHeight; let rot = null;
  rueda(function* (T) {
    try {
      yield .55;
      yield* T.telon(() => { T.plano({ x: z[0] * .97, z: z[1] + 3.1, y: .35, zoom: (ancho ? .50 : .80) * (lejos ? 1.06 : 1), pitch: .02, yaw: z[0] < 0 ? .12 : -.12, fuera: 1, corte: true });
        rot = rotulo(g.nombre(id), { alto: 1.25, aire: .02 }); rot.position.set(z[0] + (z[0] < 0 ? .4 : -.4), .72, z[1] + 5.4); rot.rotation.set(-.30, 0, 0); rot.scale.multiplyScalar(min(1, (ancho ? 7.4 : 5.4) / rot.userData.ancho)); for (const l of rot.letras) { l.s.v = .02; l.s.t = 0; l.v.tueste = .02; l.h.v = .3; } scene.add(rot); T.paso = (dt) => { rot.mueve(dt); for (const l of rot.letras) if (l.on) l.v.tueste = min(1, l.v.tueste + dt * 1.5); }; }, z[0] < 0 ? -1 : 1, 1.15);
      yield .30;
      sfx('fire', { v: .7 }); onda(z[0], z[1] + 1.5, 1); templa(S); cam.zoomTo *= .90;
      for (let i = 0; i < 5; i++) { burst('flour', z[0] + (i - 2) * 1.3, .5, z[1] + 2.2, 5, { spread: 1.6 }); note(i * 2, .10); rot.letras.forEach((l, j) => { if (j % 5 === i) { l.s.t = 1; l.s.kick(5); l.h.kick(5); l.on = 1; } }); yield .13; }
      yield .25; sfx('heart'); burst('steam', z[0], 3.2, z[1] + .6, 10, { spread: 1.4 });
      yield 1.35;
      yield* T.telon(() => { T.suelta(); rot.suelta(); }, z[0] < 0 ? 1 : -1, 1.3);
    } finally { templa(S); rot?.suelta(); }
  }, { nombre: 'enciende' });
}

/** Su pan con su olor: el vapor levanta algo que no sabía que recordaba. */
export function acordarse(id, c, g) {
  const { S, R } = g, hecho = () => { if (R.porAcordar?.id === id) R.porAcordar = null; g.acordado(id); templa(S); ponRepisa(S); if (c) { c.mordisco = null; c.t = 9; c.ch.lookAt = null; } };
  if (!g.libre()) { R.porAcordar = { id, c }; return; }
  const ch = c && c.ch.root.parent ? c.ch : null, o = { x: innerWidth / 2, y: innerHeight * .6 };
  recuerda(id, Object.assign(o, {
    vista: () => planoRepisa(1), fin: hecho,
    *antes(T) {
      if (!ch) return; T.vivos.add(ch); const h = 1.06 * ch.scale, an = innerWidth > innerHeight, L = { x: ch.x + .95, y: h + .75, z: ch.z + 3.4, mx: ch.x + (an ? .25 : .05), my: h + .06, mz: ch.z, ancho: an ? 1.5 : .72, alto: an ? .84 : 1.0, curva: .0092, luz: [ch.x + 1.6, 3.2, ch.z + 2.4], luzA: [ch.x, h, ch.z], luzK: .32, sube: 0, mezcla: 0 }; let bien = false; cam.libre = L; ch.yawTo = .55; ch.act('huele'); ch.say('huele', 4); sfx('whoosh', { pitch: .55, v: .5 }); note(0, .12);
      let a = 0, m = 0; try { T.paso = (dt) => { m = min(1, m + dt / .5); L.mezcla = m * m * (3 - 2 * m); if ((a -= dt) < 0) { a = .07; burst('steam', ch.x + sin(ch.yaw) * .3, 1.15 * ch.scale, ch.z + .25, 2, { spread: .5, tam: .8 }); } }; yield .55; note(2, .12); yield .55; const p = toScreen(ch.x + sin(ch.yaw) * .3, 1.2 * ch.scale, ch.z + .2); o.x = p.x; o.y = p.y; T.paso = null; T.vivos.delete(ch); bien = true; } finally { if (!bien && cam.libre === L) cam.libre = null; }
    },
    luego: (T) => devuelve(T, ch ? c : null, id),
  }));
}
