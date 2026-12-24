// Los olores en la interfaz: dan vueltas en el tarro del rincón hasta que se gastan.
import { THREE, Spring, clamp, lerp } from './gfx.js';
import { Cintas } from './cinta.js';
import { escena, nace } from './colgadero.js';
import { RIN, MADRE } from './rincon.js';

const { sin, cos, PI, max, exp, random } = Math;
export function montarAromas(S) {
  const C = new Cintas(16, { plana: true, orden: 30 }), v = new THREE.Vector3(), tarro = []; escena.add(C.malla);
  let firma = '', van = [];
  nace({ g: null, paso(dt, t) {
    // Dentro del tarro.
    const l = S()?.olor || [], k = l.join(); if (k !== firma) {
      firma = k; const libres = [...tarro]; const quedan = []; for (const ol of l) { const i = libres.findIndex(x => x.ol === ol); quedan.push(i >= 0 ? libres.splice(i, 1)[0] : { ol, k: new Spring(0, 150, 10), s: random() * 6, c: C.nueva(ol, { ancho: 3, n: 40, giros: 2.2, vel: .8, afila: 8 }) }); }
      for (const x of libres) { x.sale = .001; van.push(x); } tarro.length = 0; tarro.push(...quedan); if (libres.length && MADRE) MADRE.pop(3);
    }
    const g = MADRE?.g, ver = !!RIN?.g.visible && !RIN.fuera && !!g; tarro.forEach((d, i) => { d.k.t = 1; d.k.step(dt); d.y = lerp(d.y ?? i, i, 1 - exp(-dt * 5)); if (!d.c) return; const s = g ? g.getWorldScale(v).y : 1; d.c.alfa = ver ? 1 : 0; d.c.ancho = max(.01, .045 * s * d.k.v); if (ver) d.c.traza((q) => { const b = q * PI * 2 * 1.3 + t * (1 + i * .2) + d.s; v.set(cos(b) * .455, .17 + d.y * .165 + .05 * sin(b * 2 + d.s), sin(b) * .455); g.localToWorld(v); return [v.x, v.y, v.z]; }); });
    // El que se gasta sale del tarro hacia la mesa.
    for (const d of [...van]) { d.sale += dt * 1.5; if (!d.c || d.sale >= 1 || !ver) { d.c?.suelta(); van.splice(van.indexOf(d), 1); continue; } g.getWorldPosition(v); const s = g.getWorldScale(new THREE.Vector3()).y, x = v.x, y = v.y; d.c.alfa = 1 - d.sale; d.c.traza((q) => { const u = clamp(d.sale * 1.7 - (1 - q) * .7, 0, 1), a = q * 5 + t * 8; return [x + u * s * 1.9 + cos(a) * s * .18 * (1 - u), y + s * (.7 + 1.3 * sin(u * PI * .5)) + sin(a) * s * .12, 60]; }); }
    C.pinta(dt);
  } });
}
