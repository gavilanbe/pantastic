// Vida ambiental: mariposas, gorriones que echan a volar y un gato de plaza.
import {sparrow,butterfly} from './wildlife.js';
import { scene, burst } from './gfx.js';
import { hazGato } from './gato.js';
import { acurruca } from './vivos.js';

const flies = [], birds = []; export const cat = { x: -13.9, z: 7.0, g: null, t: 0, purr: 0 };
const SPOTS = [[-12.5, 4.6], [-6, 5.2], [2.5, 5.6], [8, 4.4], [-3, 8.2], [6.5, 9], [-15, 8.5], [13.5, 4.5], [-9, 2.4], [10.5, 1.2]];
const PERCH = [[-11.5, 3.6, 1.2], [3.2, 3.4, 8.6], [15.3, 3.3, 3.2], [-14.5, 3.6, 9.4], [-4.5, 3.2, 9.6], [11.6, 3.4, 0.6]];

/** Dónde anda cada gorrión que va por el aire. */
export const alVuelo = () => birds.filter(b => b.g.visible && b.st !== 'ground' && b.g.position.y > .5 && b.wings[0].rotation.z).map(b => [b.g.position.x, b.g.position.y, b.g.position.z]);
export function initLife() {
  for(let i=0;i<6;i++){
    const {g,wl,wr}=butterfly(i);
    const s = SPOTS[i % SPOTS.length]; g.position.set(s[0], 0.8, s[1]);
    flies.push({ g, wl, wr, to: [s[0], s[1]], t: Math.random() * 9, ph: Math.random() * 6 });
  }
  for (let i = 0; i < 5; i++) {
    const {g,wings}=sparrow(i); g.name = 'gorrion';
    const s = SPOTS[(i * 3 + 1) % SPOTS.length]; g.position.set(s[0] + i * 0.35, 0, s[1] + (i % 2) * 0.4);
    birds.push({ g, wings, st: 'ground', t: Math.random() * 3, hop: 0, vy: 0, home: [s[0] + i * 0.35, s[1] + (i % 2) * 0.4], to: null });
  }
  cat.C = hazGato(scene); cat.g = cat.C.g; cat.g.position.set(cat.x, .47, cat.z); cat.g.rotation.y = 1.2; cat.C.base = 'duerme'; cat.C.di('duerme'); cat.C.encoge = .6;
}
/** Un grito: los posados que anden cerca se levantan, revolotean un momento y se van. */
export function espanta(x, z, r = 9) { let n = 0; for (const b of birds) if (b.g.visible && !b.ocupado && b.st === 'ground' && Math.hypot(b.g.position.x - x, b.g.position.z - z) < r) { b.susto = .06 + Math.random() * .34; n++; } return n; }
/** Los de la plaza, para quien se los lleve un rato (casualidades): con `ocupado` no deciden nada, ni si se les ve. */
export const gorriones = () => birds;
export const mariposas = () => flies;
/** En el aire las alas se abren enteras; posado, van pegadas al cuerpo. */
export const alas = (b, a) => b.wings.forEach((w, i) => { const s = i ? -1 : 1; w.rotation.z = a == null ? 0 : s * (-1.25 + .85 * a); w.scale.set(1, a == null ? 1 : 2.5, a == null ? 1 : 1.12); });
const alza = (b, o) => { const p = b.g.position, pe = PERCH[Math.floor(Math.random() * PERCH.length)]; b.st = 'fly'; b.to = [pe[0] + Math.random() - 0.5, pe[1], pe[2] + Math.random() - 0.5]; b.t = 7 + Math.random() * 6; b.g.rotation.x = 0; o.onFlush?.(p.x, p.z); };
/** Alguien ha echado migas ahí: que bajen los gorriones. */
export function pican(x, z) { const b = birds.filter(b => b.st !== 'land' && !b.ocupado).sort((a, c) => Math.hypot(a.g.position.x - x, a.g.position.z - z) - Math.hypot(c.g.position.x - x, c.g.position.z - z))[0]; if (!b || Math.hypot(b.g.position.x - x, b.g.position.z - z) < 1.2) return; b.st = 'land'; b.to = [x, 0, z]; b.t = 1; }
/** ¿Andan por aquí? Con lluvia, de noche y en invierno, no. */
export const hayGorriones = () => birds.some(b => b.g.visible);
/** Migas en el suelo: bajan `n` a por ellas y, mientras dura (`seg`), Pan no les da miedo si no los pisa. */
export function banquete(x, z, n = 1, seg = 5) {
  birds.filter(b => b.g.visible && !(b.fiel > 0) && !b.ocupado).map(b => [Math.hypot(b.g.position.x - x, b.g.position.z - z), b]).sort((a, c) => a[0] - c[0]).slice(0, n)
    .forEach(([, b], i) => { const a = i * 2.4 + x * 3, r = .32 + .10 * (i % 3); b.st = 'land'; b.to = [x + Math.sin(a) * r, 0, z + Math.cos(a) * r]; b.fiel = seg + i * .5; b.gira = b.susto = 0; });
}
export function updateLife(dt, t, pan, o = {}) {
  const hide = !!o.rain||!!o.away;
  for (const f of flies) {
    if (f.ocupado) continue; f.g.visible = !hide && !o.night; if (!f.g.visible) continue; f.t -= dt;
    if (f.t < 0) { const s = SPOTS[Math.floor(Math.random() * SPOTS.length)]; f.to = [s[0] + Math.random() * 3 - 1.5, s[1] + Math.random() * 3 - 1.5]; f.t = 3 + Math.random() * 5; }
    const p = f.g.position, dx = f.to[0] - p.x, dz = f.to[1] - p.z, d = Math.hypot(dx, dz) || 1, sp = Math.min(1.1, d);
    p.x += dx / d * sp * dt + Math.sin(t * 3 + f.ph) * 0.5 * dt; p.z += dz / d * sp * dt + Math.cos(t * 2.3 + f.ph) * 0.5 * dt; p.y = 0.75 + Math.sin(t * 2.1 + f.ph) * 0.25 + Math.sin(t * 5.3 + f.ph) * 0.06;
    f.g.rotation.y = Math.atan2(dx, dz); const w = -0.37 + Math.sin(t * 16 + f.ph) * 0.88; f.wl.rotation.z = w; f.wr.rotation.z = -w;
  }
  for (const b of birds) {
    if (b.ocupado) continue; b.g.visible = !hide&&!o.night; if (!b.g.visible) continue; const p = b.g.position; b.t -= dt;
    const come = b.fiel > 0, near = Math.hypot(pan.x - p.x, pan.z - p.z) < (come ? pan.speed > 1.2 ? .9 : .45 : 2.3);
    if (b.st === 'ground') {
      if (come) b.fiel -= dt;
      if (b.susto > 0 && (b.susto -= dt) <= 0) { b.susto = 0; alza(b, o); b.gira = 1.9; b.eje = [p.x, p.z, Math.random() * 6]; }
      else if (near) alza(b, o);
      else if (b.t < 0 && come) {
        b.t = .20 + Math.random() * .5; if (Math.random() < .4) { b.hop = 1; b.g.rotation.y = Math.atan2(b.to[0] - p.x, b.to[2] - p.z) + (Math.random() - .5) * 2; }
        else { b.peck = .5; burst('crumb', p.x + Math.sin(b.g.rotation.y) * .17, .05, p.z + Math.cos(b.g.rotation.y) * .17, 2, { tam: .4 }); }
      } else if (b.t < 0) { b.t = 0.5 + Math.random() * 1.8; if (Math.random() < 0.6) { b.hop = 1; b.g.rotation.y += (Math.random() - 0.5) * 1.6; } else b.peck = 0.5; }
      if (b.hop > 0) { b.hop -= dt * 4; const k = Math.max(0, b.hop); p.y = Math.sin((1 - k) * Math.PI) * 0.09; p.x += Math.sin(b.g.rotation.y) * dt * 0.7; p.z += Math.cos(b.g.rotation.y) * dt * 0.7; }
      b.peck = Math.max(0, (b.peck || 0) - dt); b.g.rotation.x = b.peck > 0 ? Math.sin(b.peck * 25) * 0.5 + 0.4 : 0;
      alas(b, null);
    } else if (b.gira > 0) { // Asustado: sube en espiral sin saber adónde ir.
      b.gira -= dt; const u = 1.9 - b.gira, a = b.eje[2] + u * 4.6, r = .25 + .55 * Math.min(1, u * 1.6), x = b.eje[0] + Math.sin(a) * r, z = b.eje[1] + Math.cos(a) * r; b.g.rotation.y = a + Math.PI / 2; b.g.rotation.x = -.3; p.set(x, 1.55 * (1 - Math.exp(-u * 3.4)) + .10 * Math.sin(u * 9), z); alas(b, Math.sin(t * 38));
    } else {
      const dx = b.to[0] - p.x, dy = b.to[1] - p.y, dz = b.to[2] - p.z, d = Math.hypot(dx, dy, dz);
      if (d > 0.15) { const sp = 6; p.x += dx / d * sp * dt; p.y += dy / d * sp * dt + (b.st === 'fly' ? 0.9 * dt : 0); p.z += dz / d * sp * dt; b.g.rotation.y = Math.atan2(dx, dz); b.g.rotation.x = -0.3; alas(b, Math.sin(t * 34)); }
      else if (b.st === 'fly') { b.g.rotation.x = 0; alas(b, null); if (b.t < 0) { b.st = 'land'; const s = SPOTS[Math.floor(Math.random() * SPOTS.length)]; b.to = [s[0] + Math.random() * 2 - 1, 0, s[1] + Math.random() * 2 - 1]; } }
      else { b.st = 'ground'; p.y = 0; b.g.rotation.x = 0; b.t = come ? .15 : 1; }
    }
  }
  const C = cat.C; cat.dentro = !!o.cobijo && !o.away && !cat.ocupado; cat.g.visible = !hide || !!cat.ocupado || cat.dentro; cat.t += dt; cat.purr = Math.max(0, cat.purr - dt);
  if (cat.ocupado) { cat.x = cat.g.position.x; cat.z = cat.g.position.z; C.paso(dt); return; }
  if (cat.dentro) return acurruca(dt, C, cat.g, pan);
  // Acompaña por el paseo a saltitos y se tumba en la plaza sin entrar en el obrador.
  const tx=o.follow?Math.max(-15,Math.min(15,pan.x-.64)):-13.9;
  const tz=o.follow?Math.max(3,Math.min(7.7,pan.z+.85)):7;
  const dx=tx-cat.x,dz=tz-cat.z,dist=Math.hypot(dx,dz);
  const moving=!o.away&&dist>(o.follow?.59:.12);
  let salto = 0;
  if (moving) {
    const antes = Math.sin(cat.bote || 0); cat.bote = (cat.bote || 0) + dt * 8.4; salto = Math.abs(Math.sin(cat.bote)); if (antes * Math.sin(cat.bote) < 0) { C.sq.v = .80; C.sq.t = 1; }
    const stride = Math.min(dist, dt * Math.min(4, 1.3 + dist) * (.45 + 1.1 * salto)); cat.x += stride * dx / dist; cat.z += stride * dz / dist;
  } else cat.bote = 0;
  const cara = moving ? Math.atan2(dx, dz) : o.follow ? Math.atan2(pan.x - cat.x, pan.z - cat.z) : 1.2, da = cara - cat.g.rotation.y; cat.g.rotation.y += Math.atan2(Math.sin(da), Math.cos(da)) * (1 - Math.exp(-dt * (moving ? 9 : 2.5)));
  cat.g.position.set(cat.x, .05 + .42 * Math.max(0, 1 - Math.hypot(cat.x + 13.9, cat.z - 7) * 2) + salto * .13, cat.z);
  const close = Math.hypot(pan.x - cat.x, pan.z - cat.z) < 3, ve = close ? Math.atan2(Math.sin(Math.atan2(pan.x - cat.x, pan.z - cat.z) - cat.g.rotation.y), Math.cos(Math.atan2(pan.x - cat.x, pan.z - cat.z) - cat.g.rotation.y)) : 0;
  C.mira += (Math.max(-.8, Math.min(.8, ve)) - C.mira) * (1 - Math.exp(-dt * 5)); C.base = close || moving ? 'mira' : 'duerme'; if (C.an <= 0) C.di(cat.purr > 0 ? 'gusto' : C.base); C.encoge += ((moving || close ? 0 : .8) - C.encoge) * (1 - Math.exp(-dt * 3)); C.rr += ((cat.purr > 0 ? .5 : 0) - C.rr) * (1 - Math.exp(-dt * 4)); C.paso(dt);
}
