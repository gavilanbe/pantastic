// La calle: cómo anda la gente de Migas. Aquí no se decide quién sale ni a qué;
// solo por dónde pasa, cómo arranca, a quién esquiva, por dónde entra y por dónde se va.
//
// Para montarse encima (paseantes, corrillos, repartos…):
//
//   Una persona es cualquier objeto `c` con `c.ch`, la figura de makeChar.
//
//   paso(c, x, z, dt, v, o)        un paso hacia (x, z); true al llegar. Busca camino, arranca, frena, toma la
//                                  curva y no atraviesa a nadie. o: { sigue: es un punto de paso, no frena;
//                                  yaw: cómo queda al llegar; libre: sin paredes (cruzar una puerta) }
//                                  Si el destino cae dentro de algo, da true donde aún se cabe, y tras cinco intentos
//                                  de pasar por donde no se puede, donde esté: quien necesite estar allí, que mida.
//   recorre(c, [[x,z],…], dt, v, o)  lo mismo por varios puntos. true al acabar.
//   brio(ch)                       lo ligero que es cada cual: multiplica la velocidad que se le pida.
//   BOCAS, boca(azar, menos)       por dónde se entra y se sale: 'oeste' 'este' 'puente' 'arco'.
//   asoma(c, boca, v)              la coloca fuera de cuadro, ya andando hacia dentro.
//   seVa(c, boca, dt, v)           se va por ahí; true cuando ya no la ve nadie. Hasta entonces no se quita.
//   actua(c, generador)            un guion escrito de corrido. Dentro se espera con `yield 1.2` (segundos)
//                                  o con `yield (dt) => ¿ya?`. Para andar: `yield va(c, x, z, v, o)`.
//   sigue(c, dt), corta(c)         lo hace avanzar (true al acabar) y lo deja a medias: corre su `finally`.
//   interrumpe(c, generador)       un imprevisto (se le vuela el gorro): lo atiende y vuelve a lo que hacía.
//   saleDeCasa(c, nb), entraEnCasa(c, nb)   trozos de guion (`yield*`): abren, cruzan el umbral y cierran.
//                                  portal(nb) da sus puntos: { hondo, dentro, fuera, yaw }.
//   mira(ch, foco, seg)            un vistazo a algo o a alguien sin dejar de andar.
//   hueco(x, z, ch, r)             el sitio libre más cercano, para no quedarse encima de otro.
//   planta(c, x, z, v, o)          trozo de guion (`yield*`): va hasta ahí para quedarse; si al llegar ya hay alguien, se corre.
//   junto(o, ch, d)                un sitio libre a un paso de la figura `o`, para que `ch` le hable o le dé algo. null si no lo hay.
//   seVe(x, z)                     ¿lo coge la cámara ahora mismo?
//   lleno()                        ¿hay ya bastante gente a la vista? Pregúntalo antes de traer a nadie que solo venga
//                                  a pasear o a sentarse. turno(): ¿puede asomar otro ahora? (llegan de uno en uno).
//   hueleAPan(x, z)                el olor sale de ahí y va levantando narices por la calle.
//   ch.corre                       multiplica la velocidad de todo lo que ande esa figura (cuando llueve y no hay paraguas).
//   gente()                        a quién hay que esquivar en este fotograma: [{ ch, r, vx, vz, sit }]. Quien empuje algo
//                                  por delante lo dice con ch.estorbo = { d: a qué distancia, r: cuánto ocupa }.
//                                  Los que lleven `cede` tienen preferencia: la gente se para y los deja pasar.
//   estorba(ch, quien, cámara)     en un primer plano de `quien`, ¿tapa la cara? Lo usa el dibujo para retirarlo.
//   asomaDelante(ch, L, cámara)    en una escena con cámara propia, ¿está entre el objetivo y lo que se mira?
//
// Quien ande por aquí tiene que estar en enCalle() (main.js): de esa lista sale a quién se esquiva.
import { camera, toScreen, burst } from './gfx.js';
import { W, walkingHeight } from './world.js';
import { route, cabe, aparta } from './paths.js';
import { puerta } from './casas.js';

const { hypot, sin, cos, atan2, min, max, sqrt, abs, sign, PI, exp } = Math;
const vuelta = (a, b) => atan2(sin(b - a), cos(b - a)), tope = (v, a, b) => max(a, min(b, v)), NADA = {};
/** Azar de cada cual, siempre el mismo: no gasta el del día ni el de las pruebas. */
export const dado = (n) => { const x = sin(n * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x); };

let ctx = null, lista = [];
/** ctx: { R, pan, enCalle(), otros(), habla(): con quién habla Pan al aire libre } leídos al vuelo. `otros`: lo que anda por el suelo y no es gente, con la forma de gente() y, si hay que dejarlo pasar, `cede`. */
export function montaCalle(c) { ctx = c; }
export const gente = () => lista;

// ---------- quién hay ----------
const vel = (q) => { const p = q.pisada; return p ? [p.vx * q.scale, p.vz * q.scale] : [0, 0]; };
/** Una vez por fotograma, antes de mover a nadie. */
export function pasoCalle(dt) {
  lista = []; if (!ctx?.R) return;
  for (const ch of ctx.enCalle()) if (ch.sit) lista.push({ ch, r: .27 * ch.scale + .02, vx: 0, vz: 0, sit: 1 }); else if (!ch.vuelo && !ch.flotando) { const [vx, vz] = vel(ch); lista.push({ ch, r: .27 * ch.scale + .02, vx, vz }); if (ch.estorbo) lista.push({ de: ch, ch: { x: ch.x + sin(ch.yaw) * ch.estorbo.d, z: ch.z + cos(ch.yaw) * ch.estorbo.d }, r: ch.estorbo.r, vx, vz }); }
  if (ctx.otros && !ctx.R.zone) lista.push(...ctx.otros());
  // Nadie pasa entre la cámara y dos que hablan: se rodea la charla.
  const h = ctx.habla?.(); if (h && !ctx.R.zone && h.z > 1.2) { const dx = camera.position.x - h.x, dz = camera.position.z - h.z, l = hypot(dx, dz) || 1; for (let k = .9; k < min(l, 3.6); k += .8) lista.push({ de: h, ch: { x: h.x + dx / l * k, z: h.z + dz / l * k }, r: .5, vx: 0, vz: 0 }); }
  const P = ctx.pan; if (!ctx.R.zone && !P.sit) { const [vx, vz] = vel(P); lista.push({ ch: P, r: .33, vx, vz, pan: 1 }); }
  for (const { ch, pan, de } of lista) if (!pan && !de && ch.miraT > 0 && (ch.miraT -= dt) <= 0) ch.atento = null;
  saludos(dt); pasoOlor(dt);
}
export function mira(ch, foco, seg = 1.4) { ch.atento = foco; ch.miraT = seg; }
/** Quien se cruza con un conocido lo mira, y a veces levanta la mano. */
const pares = new Map(); let saT = 0, reloj = 0, olor = null;
/** Se ha abierto el horno: el olor sale por la puerta y va alcanzando a la gente, que levanta la nariz. */
export function hueleAPan(x = -4.4, z = .9) { if (!olor || olor.r > 5) olor = { x, z, r: .5, ya: new Set() }; }
function pasoOlor(dt) {
  if (!olor || ctx.R.zone) return; olor.r += 2.9 * dt; for (const ch of ctx.enCalle()) if (!olor.ya.has(ch) && ch.z > -.5 && hypot(ch.x - olor.x, ch.z - olor.z) < olor.r) { olor.ya.add(ch); if (ch.talking || ch.action || ch.posa || ch.vuelo) continue; mira(ch, { x: olor.x, z: olor.z, alto: 1.2 }, 1.7); ch.di('huele', 1.5); if (!(ch.speed > .3) && !ch.ademan && !ch.guion && !ch.carry && !ch.sit) ch.act('huele'); }
  if (olor.r > 14) olor = null;
}
function saludos(dt) {
  reloj += dt; if ((saT -= dt) > 0) return; saT = .2;
  for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) {
    const A = lista[i], B = lista[j]; if (A.pan || B.pan || A.de || B.de) continue; const a = A.ch, b = B.ch, dx = b.x - a.x, dz = b.z - a.z, l = hypot(dx, dz); if (l > 2.7 || l < .6 || a.z < 1.4 || a.action || b.action || a.talking || b.talking) continue;
    const va = hypot(A.vx, A.vz), vb = hypot(B.vx, B.vz); if (va < .5 && vb < .5 || (dx * (B.vx - A.vx) + dz * (B.vz - A.vz)) > -.5 * l) continue;
    const k = a.semilla < b.semilla ? a.semilla + ':' + b.semilla : b.semilla + ':' + a.semilla; if (reloj - (pares.get(k) ?? -99) < 45) continue; pares.set(k, reloj);
    // Los que se conocen se saludan; los demás solo se miran.
    const conocidos = a.L.persona && b.L.persona && a.L.persona !== b.L.persona; if (!conocidos && dado(reloj + l) < .55) continue; mira(a, b, 1.3); mira(b, a, 1.3);
    if (conocidos) { if (!a.carry && !A.sit) a.cruza(); if (!b.carry && !B.sit && dado(reloj) < .7) b.cruza(); a.di('happy', 1); b.di('happy', 1); }
  }
  if (pares.size > 240) pares.clear();
}

// ---------- por dónde ----------
/** Las bocas del pueblo: el último sitio de dentro y hacia dónde sigue el camino. */
export const BOCAS = { oeste: { p: [-23, 4.35], d: [-1, -.02], lejos: 3.4 }, este: { p: [23, 4.35], d: [1, .02], lejos: 3.4 }, puente: { p: [2, 12.9], d: [0, 1], lejos: 2.4 }, arco: { p: [-9.6, 12.7], d: [0, 1], lejos: 2.4 } };
const REPARTO = [['oeste', .38], ['este', .36], ['puente', .15], ['arco', .11]];
/** Una boca al azar (0..1), sin repetir la que se diga. */
export function boca(a, menos) { const l = REPARTO.filter(([n]) => n !== menos), t = l.reduce((s, [, w]) => s + w, 0); let k = a * t; for (const [n, w] of l) if ((k -= w) <= 0) return n; return l.at(-1)[0]; }
export const bocaCerca = (x, z) => Object.keys(BOCAS).reduce((a, b) => hypot(BOCAS[a].p[0] - x, BOCAS[a].p[1] - z) <= hypot(BOCAS[b].p[0] - x, BOCAS[b].p[1] - z) ? a : b);
export function seVe(x, z, m = .08) {
  if (!ctx?.R || ctx.R.zone) return false; if (z > camera.position.z - 1.2) return false;
  const a = toScreen(x, 0, z), b = toScreen(x, 2, z), w = innerWidth, h = innerHeight; return a.vis && max(a.x, b.x) > -w * m && min(a.x, b.x) < w * (1 + m) && b.y < h * (1 + m) && a.y > -h * m;
}
/** Con la plaza llena, quien compra no se sienta y quien venía tarda un poco más. En pantallas pequeñas se llena antes. */
export const lleno = () => ctx.enCalle().reduce((n, ch) => n + (ch.root.visible && seVe(ch.x, ch.z) ? 1 : 0), 0) >= (innerWidth < innerHeight ? 8 : 15);
/** ¿Le toca ya a otro asomar por la esquina? Si se han juntado varios (se ha saltado la hora, se quita el cartel), llegan de uno en uno. */
export function turno() { const d = reloj - llegada.t; if (d > 2.5) llegada.n = 0; if (llegada.n >= 3 && d < .8 || d < 7 && lleno()) return false; llegada.n++; llegada.t = reloj; return true; }
const llegada = { t: -9, n: 0 };
/** El primer punto de esa boca que no se ve. */
function trasBoca(n) { const { p, d, lejos } = BOCAS[n]; let k = lejos; while (k < 17 && seVe(p[0] + d[0] * k, p[1] + d[1] * k)) k += 1.1; return [p[0] + d[0] * k, p[1] + d[1] * k]; }
export function asoma(c, n, v = 2.4, carril = 0) {
  const ch = c.ch || c, { d } = BOCAS[n], [x, z] = trasBoca(n); ch.x = x + (d[1] > .5 ? carril * .5 : 0); ch.z = z + (d[1] > .5 ? 0 : carril); ch.yaw = ch.yawTo = atan2(-d[0], -d[1]); ch.speed = v; ch.root.position.y = 0; ch.root.visible = true; ch.ruta = { px: ch.x, pz: ch.z, vel: v, rum: ch.yaw, giro: 0 }; ch.apea = false; ch.yawV = ch.yaw; return n;
}
export function seVa(c, n, dt, v = 2.4, carril = 0) {
  const ch = c.ch || c, { p, d, lejos } = BOCAS[n], hondo = (ch.x - p[0]) * d[0] + (ch.z - p[1]) * d[1]; if (hondo > lejos * .6 && !seVe(ch.x, ch.z, .1)) return true;
  // Si aún se le ve, sigue camino adelante; de lejos se pierde detrás de la curva del mundo.
  paso(c, p[0] + d[0] * 17 + (d[1] > .5 ? carril * .5 : 0), p[1] + d[1] * 17 + (d[1] > .5 ? 0 : carril), dt, v, SIGUE); return hondo > 16.2;
}
const SIGUE = { sigue: true };
const dentro = (x, z) => abs(x) < 23.3 && z > -5.5 && z < 13.4;
const umbral = (x, z) => abs(x) >= 23.3 ? [sign(x) * 23, tope(z, 3.5, 5.3)] : [x < -5 ? -9.6 : 2, 13.1];
/** Los puntos por los que pasar, sin los que sobran: en línea recta siempre que se quepa. */
function camino(x0, z0, x, z, otros) {
  const l = []; let a = [x0, z0], b = [x, z], cola = null; const fa = !dentro(x0, z0), fb = !dentro(x, z);
  if (fa && fb && hypot(umbral(x0, z0)[0] - umbral(x, z)[0], umbral(x0, z0)[1] - umbral(x, z)[1]) < 3) return [b];
  if (fa) { a = umbral(x0, z0); l.push(a); } if (fb) { cola = b; b = umbral(x, z); }
  if (!otros && cabe(W, a[0], a[1], b[0], b[1])) l.push(b);
  else {
    const r = route(W, null, { x: a[0], z: a[1] }, { x: b[0], z: b[1] }, otros, true).map(p => [p.x, p.z]); let i = 0, q = a;
    while (i < r.length) { let j = i; for (let k = r.length - 1; k > i; k--) if (cabe(W, q[0], q[1], r[k][0], r[k][1], .30, otros)) { j = k; break; } q = r[j]; l.push(q); i = j + 1; }
    // Un destino que cae dentro de algo no se persigue: se acaba donde todavía se cabe.
    const falta = hypot(q[0] - b[0], q[1] - b[1]); if (falta > .05 && (falta < .6 || !l.length || cabe(W, b[0], b[1], b[0], b[1], .2))) l.push(b);
  }
  if (cola) l.push(cola); return l;
}
/** El sitio libre más cercano a ese, para no quedarse encima de nadie. */
export function hueco(x, z, ch, r = .62) {
  const libre = (a, b) => lista.every(q => q.ch === ch || q.de === ch || hypot(q.ch.x - a, q.ch.z - b) > r) && cabe(W, a, b, a, b, .24); if (libre(x, z)) return [x, z];
  for (let d = .45; d < 2; d += .38) for (let i = 0; i < 10; i++) { const w = i * .628 + d * 2, a = x + sin(w) * d, b = z + cos(w) * d; if (libre(a, b)) return [a, b]; } return [x, z];
}

/** Un sitio libre a un paso de esa persona, para hablarle o darle algo: de frente si se puede y, si ya está con alguien, a un lado, cerrando el corrillo. null si está arrinconada. */
export function junto(o, ch, d = 1.02) {
  const libre = (x, z) => cabe(W, x, z, x, z, .26) && lista.every(({ ch: q, de }) => q === ch || q === o || de === ch || de === o || hypot(q.x - x, q.z - z) > .8);
  for (const a of o.sit ? [0, .6, -.6] : [0, .8, -.8, 1.6, -1.6, 2.4, -2.4]) { const w = o.yaw + a, x = o.x + sin(w) * d, z = o.z + cos(w) * d; if (libre(x, z)) return [x, z]; } return null;
}

// ---------- el andar ----------
const LIGERO = { tejon: .86, buho: .84, hogaza: .7, oveja: .95, erizo: 1.0, zorro: 1.06, liebre: 1.12, raton: 1.06, rana: .98 };
export const brio = (ch) => ch.ligero ??= (LIGERO[ch.L.sp] || 1) * (.93 + .16 * dado(ch.semilla));
/** ¿Se cabe pasando junto a esa figura por el lado (nx, nz)? */
const porAhi = (e, nx, nz, l) => { const x = e.x + nx * l, z = e.z + nz * l; return cabe(W, x + nz * .3, z - nx * .3, x - nz * .3, z + nx * .3, .2); };
export function paso(c, x, z, dt, v = 2.3, o = NADA) {
  const ch = c.ch || c, m = ch.ruta ||= { vel: 0, rum: ch.yaw, giro: 0 }; v *= ch.corre || 1;
  // Si otro lo ha movido mientras tanto, se empieza de nuevo desde donde esté.
  if (m.px !== ch.x || m.pz !== ch.z) { m.x = null; m.vel = min(v, ch.speed); m.rum = ch.yaw; m.giro = 0; }
  if (m.x !== x || m.z !== z) { m.x = x; m.z = z; m.P = o.libre ? [[x, z]] : camino(ch.x, ch.z, x, z); m.mejor = 1e9; m.parado = m.veces = m.pasa = 0; }
  const P = m.P; while (P.length > 1 && hypot(P[0][0] - ch.x, P[0][1] - ch.z) < .5) P.shift();
  const q = P[0], ult = P.length === 1, dx = q[0] - ch.x, dz = q[1] - ch.z, d = hypot(dx, dz); let resta = d + (o.sigue ? 2 : 0); for (let i = 1; i < P.length; i++) resta += hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  const llega = (justo) => { m.x = null; if (!o.sigue) { if (justo) { ch.x = q[0]; ch.z = q[1]; } m.vel = 0; ch.speed = 0; if (o.yaw != null) ch.yawTo = o.yaw; } m.px = ch.x; m.pz = ch.z; return true; };
  if (ult && d < (o.sigue ? .5 : .04)) return llega(true); if (!(dt > 0)) return false;
  // No hay manera de acercarse más: o ya está donde cabe, o se busca otro camino contando con quien estorba.
  if (resta < m.mejor - .04) { m.mejor = resta; m.parado = 0; }
  else if ((m.parado += dt) > (ult && d < .8 ? .5 : 1.1)) {
    if (hypot(ch.x - (m.sx ?? 1e9), ch.z - (m.sz ?? 1e9)) > 1) m.veces = 0; m.sx = ch.x; m.sz = ch.z;
    if (ult && d < .8 || m.veces > 4) return llega(false); m.parado = 0; m.mejor = 1e9; m.veces++; m.P = camino(ch.x, ch.z, x, z, lista.filter(e => e.ch !== ch && e.de !== ch && hypot(e.ch.x - ch.x, e.ch.z - ch.z) < 2.6).map(e => [e.ch.x, e.ch.z, e.r - .04])); if (m.veces > 1) m.pasa = .8; }
  m.pasa -= dt; m.cede = max(0, (m.cede || 0) - dt * .5);
  // Quien viene de frente se cruza por la derecha; a quien va delante se le sigue el paso; nadie atraviesa a nadie.
  let giro = 0, freno = 1, ax = 0, az = 0; const s = sin(m.rum), k = cos(m.rum), vx = s * m.vel, vz = k * m.vel, rr = .27 * ch.scale, x0 = ch.x, z0 = ch.z;
  for (const e of lista) {
    if (e.ch === ch || e.de === ch) continue; const ox = e.ch.x - ch.x, oz = e.ch.z - ch.z, l = hypot(ox, oz); if (l > 2.9 || l < .001) continue; const r = rr + e.r;
    if (l < r) { const w = (r - l) * (m.pasa > 0 ? 2 : 6.5); ax -= ox / l * w; az -= oz / l * w; } if (m.pasa > 0) continue;
    const fr = (ox * s + oz * k) / l; if (fr < .05) continue; const wx = e.vx - vx, wz = e.vz - vz, ww = wx * wx + wz * wz, t = ww > .05 ? tope(-(ox * wx + oz * wz) / ww, 0, 1.4) : 0, mx = ox + wx * t, mz = oz + wz * t, roce = hypot(mx, mz), hol = r + (e.pan ? .42 : .26); if (roce >= hol && l > r + .2) continue;
    // Unos patos en fila tienen preferencia: se para y los mira pasar.
    if (e.cede && fr > .3 && m.cede < 4 && l < r + .85) { freno = 0; m.parado = 0; m.cede += dt * 1.5; ch.atento = e.ch; ch.miraT = .5; continue; }
    const lado = mx * k - mz * s; let g = abs(lado) > .08 ? -sign(lado) : -1;
    // A quien está parado se le rodea por donde haya sitio, no por el lado que caiga.
    if (e.vx * e.vx + e.vz * e.vz < .04 && !porAhi(e.ch, g * k, -g * s, r + .08) && porAhi(e.ch, -g * k, g * s, r + .08)) g = -g;
    giro += g * tope((hol - roce) / hol + .15, 0, 1) * (1 - t / 1.9) * 1.6; if (l < r + .5 && fr > .6) freno = min(freno, tope((l - r * .8) / .5, .15, 1));
  }
  const cer = tope(resta - .5, 0, 1); m.giro += (tope(giro, -1.2, 1.2) * cer - m.giro) * (1 - exp(-dt * 9));
  const err = vuelta(m.rum, atan2(dx, dz) + m.giro), w = m.vel < .4 ? 8 : 3.6 + v; m.rum += tope(err * 9, -w, w) * dt;
  m.vel += tope(min(v, sqrt(5.2 * resta)) * tope(cos(err) * 1.25 - .12, 0, 1) * freno - m.vel, -8 * dt, 5 * dt);
  const di = ult && !o.sigue ? tope(1 - d / .5, 0, 1) : 0, n = min(m.vel * dt, ult ? d : 9), pe = min(1, 1.6 * dt / (hypot(ax, az) * dt + 1e-6));
  ch.x += (sin(m.rum) * (1 - di) + dx / (d || 1) * di) * n + ax * dt * pe; ch.z += (cos(m.rum) * (1 - di) + dz / (d || 1) * di) * n + az * dt * pe;
  if (!o.libre && dentro(ch.x, ch.z) && ch.z > 1.25) { const p = aparta(W, ch.x, ch.z, .22); ch.x = p[0]; ch.z = p[1]; }
  // Las piernas siguen lo que de verdad se avanza: si algo lo frena, se le paran los pies.
  m.real = (m.real ?? m.vel) + (hypot(ch.x - x0, ch.z - z0) / dt - (m.real ?? m.vel)) * min(1, dt * 16);
  m.px = ch.x; m.pz = ch.z; ch.speed = min(m.vel, m.real * 1.1 + .1); ch.yawTo = ult && o.yaw != null && d < .42 ? o.yaw : m.rum; return false;
}
export function recorre(c, pts, dt, v, o = NADA) { while (pts.length > 1) { if (!paso(c, pts[0][0], pts[0][1], dt, v, SIGUE)) return false; pts.shift(); dt = 0; } return !pts.length || paso(c, pts[0][0], pts[0][1], dt, v, o); }
export const va = (c, x, z, v, o) => (dt) => paso(c, x, z, dt, v, o);
export function* planta(c, x, z, v, o) {
  const ch = c.ch; for (let n = 0; n < 3; n++) { const [a, b] = hueco(x, z, ch); yield va(c, a, b, v, o); const [p, q] = hueco(ch.x, ch.z, ch, .5); if (hypot(p - ch.x, q - ch.z) < .1) return; x = ch.x; z = ch.z; }
}

// ---------- guiones ----------
export function actua(c, g) { corta(c); c.plan = { g, w: 0 }; return c; }
export function corta(c) { const q = c.plan; c.plan = null; q?.g.return(); q?.antes?.g.return(); }
/** Un imprevisto (se le vuela el gorro): lo atiende y sigue con lo que estaba, donde lo dejó. */
export function interrumpe(c, g) { const antes = c.plan, tarea = c.tarea; c.tarea = null; c.plan = { g, w: 0, antes, tarea }; return c; }
export function sigue(c, dt) {
  const q = c.plan; if (!q) return true;
  for (let i = 0; i < 30; i++) {
    if (typeof q.w === 'function') { if (!q.w(dt)) return false; } else if ((q.w -= dt) > 0) { if (c.ch.ruta) c.ch.speed = c.ch.ruta.vel = 0; return false; }
    const r = q.g.next(); if (c.plan !== q) return true; if (r.done) { c.plan = q.antes || null; if (!q.antes) return true; c.tarea = q.tarea; return false; } q.w = r.value ?? 0; dt = 0; if (q.w > 0) { if (c.ch.ruta) c.ch.speed = c.ch.ruta.vel = 0; return false; }
  }
  return false;
}
const LIBRE = { libre: true }, LIBRE_S = { libre: true, sigue: true };
/** El umbral de una casa: por dentro del muro, en la hoja y ya en la acera. */
export function portal(nb) { const h = W.homes[nb], ux = h.out[0] - h.door[0], uz = h.out[1] - h.door[1], l = hypot(ux, uz) || 1; const en = (d) => [h.door[0] - ux / l * d, h.door[1] - uz / l * d]; return { dentro: en(.72), hondo: en(1.2), fuera: h.out, yaw: atan2(ux, uz) }; }
export function saleDeCasa(c, nb, v = 1.5) {
  const ch = c.ch, p = portal(nb); Object.assign(ch, { x: p.dentro[0], z: p.dentro[1], yaw: p.yaw, yawTo: p.yaw, yawV: p.yaw, speed: 0, sit: false, ruta: null }); ch.root.position.y = 0; ch.root.visible = true; return salida(c, nb, v, p);
}
function* salida(c, nb, v, p) {
  // Si en esto se la ha llevado otro (una escena, una prueba), no vuelve a la puerta.
  const ch = c.ch; let t = 0; const ida = () => hypot(ch.x - p.dentro[0], ch.z - p.dentro[1]) > 2.6 && (ch.speed = v);
  try { puerta(nb, 1); yield (dt) => (t += dt) > .34 || ida(); yield (dt) => ida() || paso(c, p.fuera[0], p.fuera[1], dt, v, LIBRE_S); } finally { puerta(nb, 0); }
}
export function* entraEnCasa(c, nb, v = 1.8) {
  const ch = c.ch, p = portal(nb); yield va(c, p.fuera[0], p.fuera[1], v, { yaw: p.yaw + PI }); ch.action = null;
  try { puerta(nb, 1); yield .3; yield va(c, p.hondo[0], p.hondo[1], 1.5, LIBRE); puerta(nb, 0); yield .55; ch.root.visible = false; } finally { puerta(nb, 0); }
}
/** La altura del suelo que pisa, para quien no sube a ningún sitio. */
export const apoya = (ch) => { ch.root.position.y = ch.sit ? 0 : walkingHeight(ch.x, ch.z); };
/** Un poco de polvo al echar a correr. */
export const levanta = (ch) => burst('dust', ch.x, .1, ch.z, 2, { tam: .7 });
/** En un primer plano, quién se pone delante: pegado a quien habla o entre esa cara y la cámara. Quien ya se ha retirado no vuelve hasta que está bien apartado. */
const retirados = new WeakSet();
export function estorba(ch, quien, camara) {
  const m = retirados.has(ch) ? .35 : 0, si = delante(ch, quien, camara, m); retirados[si ? 'add' : 'delete'](ch); return si;
}
/** `L` es la cámara de la escena (cam.libre): lo que se mira, y cuánto abre el plano. De lejos no molesta nadie. */
export function asomaDelante(ch, L, camara) {
  const ax = L.mx - camara.x, az = L.mz - camara.z, l = hypot(ax, az); if (l > 9 || l < .5) return false;
  const bx = ch.x - camara.x, bz = ch.z - camara.z, k = (ax * bx + az * bz) / l; return k > -.4 && k < l - .6 && abs(ax * bz - az * bx) / l < (L.ancho || 1.5) * max(0, k) / l + .5;
}
function delante(ch, quien, camara, m) {
  const ax = quien.x - camara.x, az = quien.z - camara.z, l = hypot(ax, az) || 1, bx = ch.x - camara.x, bz = ch.z - camara.z, k = (ax * bx + az * bz) / l;
  return hypot(ch.x - quien.x, ch.z - quien.z) < .55 + m || k > -.3 && k < l - .1 && abs(ax * bz - az * bx) / l < .55 + .1 * k + m;
}
