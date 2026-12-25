// Leer La Hoja: de pie y con la espalda en un poste del quiosco. Pan la coge del fajo, la abre de un tirón y queda
// un periódico con patas: por encima solo asoman los ojos. Se le da la vuelta en el aire, se ríe por detrás del
// papel y, la primera vez, se recorta la portada con los dedos. Queda un agujero. Por el agujero se ve a Pan.
//   montaHoja(W)            el cajón y el fajo del quiosco. Salen solos la semana que hay número
//   juntoALaHoja(x, z, pide)   la acción de al lado del cajón, para findAction
//   lee()                   la faena. estado(): { fase, u, recorte }
import { THREE, scene, camera, clamp, lerp, burst, patch, Spring } from './gfx.js';
import { pieza, onda } from './pueblo.js';
import { G, v3, suave, alta, novato, consejo, calla, madreEn, asas, sinAsas, ocupa, anda, hilo, tactil } from './oficio.js';
import { ponte, faena } from './faena.js';
import { pagina, retrato, hay, hojaDe, HOJA, RECORTE } from './hoja.js';
import { palma, dedos, mano, carita, AIRE } from './anima.js';
import { sacude, esparce } from './jugo.js';
import { acude } from './porte.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, hypot, floor } = Math, [PW, PH] = HOJA, AN = .77, AL = AN * PH / PW, NX = 14, NY = 24, [RX, RY, RW, RH] = RECORTE;
/** El quiosco: su centro y cuánto está girado. Todo lo de aquí se mide desde él. */
const QX = 17.7, QZ = -1.5, QR = -.12, SUELO = .29, en = (x, z) => [QX + x * cos(QR) + z * sin(QR), QZ - x * sin(QR) + z * cos(QR)], CAJON = en(.92, 1.34), PIE = en(1.52, .70), DELANTE = en(1.18, 2.35);
/** Papel de imprenta: algo menos blanco que el pan, para que al sol no deslumbre. */
const PAPEL = 0xded6c6; let K = null; const mx = (x) => (x / PW - .5) * AN, my = (y) => (.5 - y / PH) * AL;

// ---------- la hoja ----------
/** Una hoja de periódico con sus dos caras: se dobla por la mitad, se le vence la punta de arriba y se le puede quitar el recorte. */
export class Diario {
  constructor(s, foto) {
    const lienzo = (d) => { const c = document.createElement('canvas'); c.width = PW; c.height = PH; pagina(c.getContext('2d'), s, d, foto); return c; }, tela = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    this.c = [lienzo(0), lienzo(1)]; this.limpio = this.c[0].cloneNode(); this.limpio.getContext('2d').drawImage(this.c[0], 0, 0); this.t = this.c.map(tela); this.g = new THREE.Group(); const m = (t, side) => patch(new THREE.MeshStandardMaterial({ map: t, color: PAPEL, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .06, roughness: .97, side, alphaTest: .5 }), { rim: 0 });
    this.geo = new THREE.PlaneGeometry(AN, AL, NX, NY); this.m = [new THREE.Mesh(this.geo, m(this.t[0], THREE.FrontSide)), new THREE.Mesh(this.geo, m(this.t[1], THREE.BackSide))];
    // La cara de atrás se lee del derecho al darle la vuelta.
    this.m[1].material.map = this.t[1]; this.t[1].wrapS = THREE.RepeatWrapping; this.t[1].repeat.x = -1; this.t[1].offset.x = 1; this.m[1].material.emissiveIntensity = .10; for (const q of this.m) { q.castShadow = q === this.m[0]; q.receiveShadow = q === this.m[0]; q.userData.vivo = true; q.frustumCulled = false; this.g.add(q); }
    this.p0 = this.geo.attributes.position.array.slice(); this.abre = 0; this.cae = new Spring(0, 60, 7); this.onda = 0; this.t0 = 0; this.rasga = 0; this.forma(0, 0);
  }
  /** Dónde queda un punto de la hoja, en su marco. */
  punto(x, y, v = v3()) {
    const T = this.t0, comba = .050 * (1 - (2 * x / AN) ** 2), r = .0045 * sin(y * 17 + T * 2.2) * this.aire + .004 * sin(x * 13 + y * 9), a = (1 - this.abre) * PI * .965; let Y = y, Z = comba * this.abre + r;
    if (y > 0 && a > .001) { const R = .012 + .05 * (1 - abs(cos(a / 2))); const s = max(0, y - R); Y = min(y, R) * cos(a * .5) + s * cos(a); Z += min(y, R) * sin(a * .5) + s * sin(a) + (y > 0 ? .006 : 0); }
    // La punta de arriba se vence hacia delante, y con el golpe de abrirla vuelve a su sitio.
    const y0 = .10 * AL, c = this.cae.v + .16 * this.onda * sin(T * 34); if (y > y0 && a < 1.2 && abs(c) > .004) { const L = AL / 2 - y0, u = (y - y0) / L, A = c * 2.2; Y = y0 + L * (abs(A) < .01 ? u : sin(A * u) / A * 1); Z = comba * this.abre + r + L * (abs(A) < .01 ? 0 : (1 - cos(A * u)) / A); }
    return v.set(x, Y, Z);
  }
  forma(dt, aire = 0) {
    this.t0 += dt; this.aire = .5 + aire; this.cae.step(min(dt, .033)); this.onda *= exp(-dt * 6); const p = this.geo.attributes.position, a = p.array, v = this.v ||= v3(); for (let i = 0; i < p.count; i++) { this.punto(this.p0[i * 3], this.p0[i * 3 + 1], v); a[i * 3] = v.x; a[i * 3 + 1] = v.y; a[i * 3 + 2] = v.z; } p.needsUpdate = true; this.geo.computeVertexNormals();
    if (this.r) { const q = this.r.geometry.attributes.position, b = q.array; for (let i = 0; i < q.count; i++) { const x = this.r0[i * 3], y = this.r0[i * 3 + 1]; this.punto(x, y, v); const s = this.suelto(x, y); b[i * 3] = v.x; b[i * 3 + 1] = v.y - .012 * s; b[i * 3 + 2] = v.z + .002 + .070 * s * s; } q.needsUpdate = true; this.r.geometry.computeVertexNormals(); }
  }
  /** El filo rasgado: recorre el rectángulo desde arriba a la izquierda, en el sentido de las agujas. Devuelve el punto en píxeles. */
  filo(u) { const P = 2 * (RW + RH), d = clamp(u, 0, 1) * P; return d < RW ? [RX + d, RY] : d < RW + RH ? [RX + RW, RY + d - RW] : d < 2 * RW + RH ? [RX + RW - (d - RW - RH), RY + RH] : [RX, RY + RH - (d - 2 * RW - RH)]; }
  /** Cuánto ha perdido el papel por ahí: lo ya cortado se despega y se abarquilla. */
  suelto(x, y) { const P = 2 * (RW + RH), u = this.rasga, X = clamp((x / AN + .5) * PW, RX, RX + RW) - RX, Y = clamp((.5 - y / AL) * PH, RY, RY + RH) - RY, l = [[Y, X / P], [RW - X, (RW + Y) / P], [RH - Y, (RW + RH + RW - X) / P], [X, (2 * RW + RH + RH - Y) / P]]; let s = 0; for (const [d, q] of l) s = max(s, clamp((u - q) * 7, 0, 1) * clamp(1 - d / 230, 0, 1)); return s; }
  /** Marca por dónde se corta y saca el recorte a su propia pieza. */
  marca() {
    if (this.r) return; const c = document.createElement('canvas'); c.width = PW; c.height = PH; this.rc = c; this.rt = new THREE.CanvasTexture(c); this.rt.colorSpace = THREE.SRGBColorSpace; this.rt.anisotropy = 8; const g = new THREE.PlaneGeometry((RW + 16) / PW * AN, (RH + 16) / PH * AL, 12, 12), cx = mx(RX + RW / 2), cy = my(RY + RH / 2), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { p.setXY(i, p.getX(i) + cx, p.getY(i) + cy); uv.setXY(i, p.getX(i) / AN + .5, p.getY(i) / AL + .5); }
    this.r0 = p.array.slice(); this.r = new THREE.Mesh(g, patch(new THREE.MeshStandardMaterial({ map: this.rt, color: PAPEL, emissiveMap: this.rt, emissive: 0xffffff, emissiveIntensity: .06, roughness: .97, side: THREE.DoubleSide, alphaTest: .5 }), { rim: 0 })); this.r.castShadow = true; this.r.userData.vivo = true; this.r.frustumCulled = false; this.g.add(this.r); this.pinta(0);
  }
  /** Los dientes del corte, siempre los mismos. */
  diente(d) { return 3.4 * sin(d * .11) + 2.6 * sin(d * .31 + 1) + 1.8 * sin(d * .83 + 2); }
  camino(g, u0, u1, k = 0) { const P = 2 * (RW + RH), n = max(2, Math.ceil((u1 - u0) * P / 7)); for (let i = 0; i <= n; i++) { const u = lerp(u0, u1, i / n), [x, y] = this.filo(u), d = u * P, e = this.diente(d) + k, s = d < RW ? [0, 1] : d < RW + RH ? [-1, 0] : d < 2 * RW + RH ? [0, -1] : [1, 0]; g[i ? 'lineTo' : 'moveTo'](x + s[0] * e, y + s[1] * e); } }
  pinta(u) {
    this.rasga = u; const g = this.c[0].getContext('2d'), q = this.rc.getContext('2d'), h = this.c[1].getContext('2d');
    // La hoja se queda sin el trozo; el trozo, sin la hoja.
    g.globalCompositeOperation = 'copy'; g.drawImage(this.limpio, 0, 0); g.globalCompositeOperation = 'destination-out'; g.beginPath(); this.camino(g, 0, .9999); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over';
    q.globalCompositeOperation = 'copy'; q.drawImage(this.limpio, 0, 0); q.globalCompositeOperation = 'destination-in'; q.beginPath(); this.camino(q, 0, .9999, -1.5); q.closePath(); q.fill(); q.globalCompositeOperation = 'source-over';
    // Lo que falta por cortar va a rayas; lo cortado enseña el blanco del papel.
    q.lineCap = 'butt'; if (u < 1) { q.strokeStyle = '#a93424'; q.lineWidth = 5; q.setLineDash([17, 12]); q.lineDashOffset = 0; q.beginPath(); this.camino(q, u, .9999, 9); q.stroke(); q.setLineDash([]); } if (u > .002) { for (const [z, k] of [[q, 2], [g, -3]]) { z.strokeStyle = '#fffaf0'; z.lineWidth = 7; z.beginPath(); this.camino(z, 0, u * .9999, k); z.stroke(); } }
    if (u >= 1 && !this.hueco) { this.hueco = 1; h.save(); h.globalCompositeOperation = 'destination-out'; h.translate(PW, 0); h.scale(-1, 1); h.beginPath(); this.camino(h, 0, .9999); h.closePath(); h.fill(); h.restore(); this.t[1].needsUpdate = true; } this.t[0].needsUpdate = this.rt.needsUpdate = true;
  }
  /** El recorte se va con la mano: deja de ser de la hoja. */
  corta() { this.pinta(1); const r = this.r, w = this.g; w.updateWorldMatrix(true, true); this.r = null; const g = r.geometry, p = g.attributes.position, c = v3(); for (let i = 0; i < p.count; i++) { p.setXYZ(i, this.r0[i * 3], this.r0[i * 3 + 1], .010 * sin(this.r0[i * 3 + 1] * 12)); } g.computeBoundingBox(); g.boundingBox.getCenter(c); g.translate(-c.x, -c.y, 0); g.computeVertexNormals(); this.suelta0 = r; w.localToWorld(r.position.copy(c)); w.getWorldQuaternion(r.quaternion); scene.add(r); return r; }
  quita() { this.g.removeFromParent(); this.geo.dispose(); for (const m of this.m) m.material.dispose(); for (const t of this.t) t.dispose(); const r = this.r || this.suelta0; if (r) { r.removeFromParent(); r.geometry.dispose(); r.material.dispose(); this.rt.dispose(); } }
}

// ---------- el quiosco ----------
export function montaHoja(W) {
  K = { g: new THREE.Group(), n: 0, t: 0 }; K.g.position.set(CAJON[0], SUELO, CAJON[1]); K.g.rotation.y = QR - .06; K.g.visible = false; scene.add(K.g); pieza('cajonhoja', { parent: K.g }); K.fajo = pieza('fajohojas', { parent: K.g, p: [0, .402, .01], r: [0, .05, 0], s: 1.10 });
  // La de arriba, con la portada de esta semana y una punta que se levanta con el aire.
  const c = document.createElement('canvas'); c.width = 384; c.height = 498; K.c = c; K.tx = new THREE.CanvasTexture(c); K.tx.colorSpace = THREE.SRGBColorSpace; K.tx.anisotropy = 4; const g = new THREE.PlaneGeometry(.43, .325, 10, 6); K.m = new THREE.Mesh(g, patch(new THREE.MeshStandardMaterial({ map: K.tx, color: PAPEL, roughness: .97, side: THREE.DoubleSide }), { rim: 0 })); K.p0 = g.attributes.position.array.slice(); K.m.rotation.set(-PI / 2, 0, .05); K.m.position.set(0, .402 + .1235, .01); K.m.userData.vivo = true; K.m.receiveShadow = true; K.g.add(K.m);
  // Doblada por la mitad: del fajo asoma la cabecera y media foto.
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, .42 + uv.getY(i) * .58);
}
/** La portada de esta semana, para llevarla en la mano: { geo, mat }. Null si no hay número. */
export function portada() { if (!K || !G?.S || !hay(G.S)) return null; return K.mano ||= { geo: new THREE.PlaneGeometry(.42, .545, 1, 1), mat: patch(new THREE.MeshStandardMaterial({ map: K.tx, color: PAPEL, roughness: .97, side: THREE.DoubleSide }), { rim: 0 }) }; }
const cerca = (x, z) => hypot(x - DELANTE[0], z - DELANTE[1]) < 1.25 || hypot(x - CAJON[0], z - CAJON[1] - .45) < .95;
/** Una vez por fotograma: el cajón sale los lunes y el fajo va bajando. */
export function pasoHoja(dt) {
  if (!K || !G?.S) return; const s = hay(G.S), fuera = !!G.R.zone; K.g.visible = !!s && !fuera; if (!K.g.visible) return; K.t += dt;
  // Desde el obrador no se oye a Zarza: los dos primeros números los anuncia Madre.
  if (K.dicho !== G.S.day && s.d === G.S.day && G.S.hoja.leida !== s.d && G.R.time > 7.6 * 60 && !(G.S.tut < 7) && !faena.a) { K.dicho = G.S.day; if (novato('avisohoja', 2)) G.R.avisos.push({ html: `Zarza vocea la Hoja en el quiosco. <b>${s.pan ? 'Sale tu pan.' : 'Sales tú.'}</b>`, cara: 'pillo', senala: { x: DELANTE[0], z: DELANTE[1], activity: 'hoja', label: 'La Hoja' } }); }
  if (K.n !== s.n) { K.n = s.n; retrato(s.pan || 'hogaza').then((f) => { if (K.n !== s.n) return; const q = K.c.getContext('2d'); q.save(); q.scale(K.c.width / PW, K.c.height / PH); pagina(q, s, 0, f); q.restore(); K.tx.needsUpdate = true; }); }
  if (hypot(G.pan.x - CAJON[0], G.pan.z - CAJON[1]) > 14) return; const p = K.m.geometry.attributes.position, a = p.array, w = abs(AIRE.x || 0), so = clamp(.25 + .5 * sin(K.t * .7) + w * .7 * (1 + .5 * sin(K.t * 5.3)), 0, 1.4) + (K.toma || 0) * 2; K.toma = max(0, (K.toma || 0) - dt * 2.5); for (let i = 0; i < p.count; i++) { const x = K.p0[i * 3] / .43 + .5, y = K.p0[i * 3 + 1] / .325 + .5, e = max(0, x + (1 - y) - 1.15); a[i * 3 + 2] = .10 * e * e * so * (1 + .15 * sin(K.t * 11 + x * 6)); } p.needsUpdate = true; K.m.geometry.computeVertexNormals();
}
export function juntoALaHoja(x, z, pide) {
  const s = G?.S && hay(G.S); if (!s || !K || G.R.carry || G.R.bulto || pide && pide !== 'hoja') return null; if (!cerca(x, z)) return null; return { activity: 'hoja', text: G.S.hoja.leida === s.d ? 'Releer La Hoja' : 'Leer La Hoja', pos: [CAJON[0], 1.35, CAJON[1]], fn: () => lee() };
}
/** Lo que se puede tocar con el dedo desde lejos. */
export function marcaHoja(check) { if (!K || !G?.S || !hay(G.S) || G.R.carry || G.R.bulto) return; check({ x: DELANTE[0], z: DELANTE[1], activity: 'hoja' }, CAJON[0], .75, CAJON[1], .5, .5); }

// ---------- la faena ----------
export function lee() {
  const { S, R } = G, P = G.pan, s = hay(S); if (!s) return null; const al = alta(), q = reduced(), h = hojaDe(S), nueva = h.leida !== s.d, yaw = .05, y0 = SUELO; let F, it = null, fase = 'coge', tf = 0, t = 0, D = null, u = 0, uv = 0, son = 0, son2 = 0, tajo = null, vistos = [0, 0], rc = null, ha = 0, lado = 0, dado = 0, fin = false, sale = false, flojo = 0;
  const V = al ? { ancho: .425, alto: .7 } : { ancho: 1.0, alto: .70 }, C = [PIE[0] + .02, PIE[1]], my0 = y0 + (al ? .74 : .765), vista = { x: C[0] + sin(yaw) * 5.4, y: my0 + .52, z: C[1] + 5.4, mx: C[0], my: my0, mz: C[1] + .35, ...V, luz: [C[0] + 1.6, 3.4, C[1] + 3.2], luzA: [C[0], 1.0, C[1]], luzK: .30, curva: .0092, sube: 0 };
  const cu = ocupa({ guion: cuerpo }), H = cu.H, W0 = v3(), pie = v3(), pos = v3(), k0 = v3(), Q = new THREE.Quaternion(), eu = new THREE.Euler(), sitio = v3(), a = v3(), b = v3(); const FRENTE = [0, 0, 0, 0]; let ang = 0, alza = 0, ladea = 0, rie = 0, toma = 0, apoya = 0, vuelta = 0, plega = 1, guardo = 0, pliegue = 0;
  retrato(s.pan || 'hogaza').then((f) => { if (F?.viva !== false && !sale) D = new Diario(s, f); });
  const pasa = (f) => { fase = f; tf = 0; };

  // ---------- el cuerpo ----------
  function cuerpo(p, ch, dt) {
    const k = apoya, e = sin(t * 1.3); p.y += (y0) * suave(min(1, k * 1.6)); if (k < .02) return;
    // La espalda en el poste y un pie contra él.
    p.lx -= .10 * k; p.pz -= .05 * k; p.p1 -= .62 * k; p.u1 += .17 * k; p.v1 += .55 * k; p.r1 += .10 * k; p.hx += .02 * k; p.cx += .08 * k; p.kz += (.05 * sin(t * .8) + .07 * ladea) * k; p.lz += .012 * e * k; p.y += .016 * abs(sin(t * 17)) * rie; p.kx -= .10 * rie * abs(sin(t * 17)); p.cr += .025 * rie;
    for (const i of [0, 1]) { palma(ch, i, i ? -.9 : .9, 0, -.4, k); dedos(p, i, .55, .55, k); }
    if (fase === 'hueco') { const o = suave(tf / .22); p.kz += .20 * sin(tf * 5) * o; p.hz += .05 * sin(tf * 5) * o; }
    if (guardo > 0) { p.cx += .10 * guardo; p.kx += .22 * guardo; p.kz += .08 * guardo; }
  }
  /** Dónde tiene la hoja: por debajo de los ojos, o donde se la pida `alza`. */
  function pon(dt) {
    if (!D) return; const cy = y0 + 1.045 - AL / 2 + .07 * alza + .010 * sin(t * 1.3) + .012 * abs(sin(t * 17)) * rie, sy = sin(P.yaw), cz = cos(P.yaw); sitio.set(P.x + sy * (.47 + .03 * alza), cy + .035, P.z + cz * (.47 + .03 * alza)); const m = 1 - exp(-dt * 22); if (toma < 1) pos.lerpVectors(k0, sitio, suave(toma)).y += .16 * sin(PI * toma); else pos.lerp(sitio, toma > 1.5 ? m : 1); if (toma >= 1) toma = 2;
    D.g.position.copy(pos); const salto = vuelta > 0 ? .22 * 4 * vuelta * (1 - vuelta) : 0; D.g.position.y += salto; eu.set(lerp(-1.35, -.045, suave(toma)) - .05 * alza, P.yaw + ang + (q ? 0 : .012 * sin(t * 1.9) * rie * 4), .022 * sin(t * 1.1) + .05 * ladea + (salto ? .10 * sin(vuelta * PI) : 0), 'YXZ'); D.g.quaternion.setFromEuler(eu); D.g.scale.setScalar(1); D.forma(dt, abs(AIRE.x || 0)); D.g.updateMatrixWorld(true);
    // Las manos, en los cantos. Si la hoja está dando la vuelta, se abren y la esperan.
    const libre = vuelta > .05 && vuelta < .90; for (const i of [0, 1]) { const g = i ? 1 : -1; if (fase === 'recorta' && i && tajo && !fin) continue; if ((rc || guardo > 0) && i) continue; if (libre) { H[i].set(P.x + cz * g * (AN / 2 + .13) + sy * .42, y0 + .86, P.z - sy * g * (AN / 2 + .13) + cz * .42); continue; } const at = cos(ang) < 0; D.punto(g * (AN / 2 + (at ? .040 : .022)) * (at ? -1 : 1), (at ? -.20 : -.06) * AL, W0); W0.z -= at ? -.052 : .030; D.g.localToWorld(W0); H[i].lerp(W0, toma < 1 ? .5 : 1); }
  }
  const mide = () => { let m = 0; for (const i of [0, 1]) m = max(m, a.set(P.x, y0 + .755, P.z).distanceTo(H[i]) - .42); P.goma = clamp(m, .02, .55); };

  // ---------- lo que pasa ----------
  const arma = () => { sinAsas(); const l = fase === 'recorta' ? [{ tx: 'Recortar', te: 'E', fn: () => rasga() }, { tx: 'Dejarla', te: 'Q', claro: 1, fn: () => F.deja() }] : [{ tx: lado ? nueva && !h.recortada ? 'La portada' : 'Dar la vuelta' : 'Dar la vuelta', te: 'E', fn: () => gira() }, { tx: 'Dejarla', te: 'Q', claro: 1, fn: () => vuelve() }]; asas(l, lado ? voz(1) : voz(0)); };
  const voz = (d) => d ? `Fe de erratas. ${s.err.join(' ')} Anuncio: ${s.anu.join(' ')}` : `La Hoja de Zarza, número ${s.n}. ${s.tit}. ${s.pie} ${s.not.join('. ')}`;
  function* llega() {
    // Con la vista ya en el quiosco, coge una del fajo, se apoya y la abre de un tirón.
    const cam0 = hypot(P.x - DELANTE[0], P.z - DELANTE[1]); if (cam0 > .3 && P.z > DELANTE[1] - .6) yield anda([[...DELANTE]], .10 + cam0 / 4.6, PI + .5); else yield .02; const [x1, z1] = PIE, x0 = P.x, z0 = P.z; P.yawTo = PI; sfx('step_wood', { v: .4 }); let v = 0; yield (dt) => { v = min(1, v + dt / .34); const e = suave(v); P.x = lerp(x0, x1, e); P.z = lerp(z0, z1, e); P.speed = v < .9 ? 2.4 : 0; apoya = max(0, v - .5) * 1.0; return v >= 1; }; P.speed = 0; sfx('step_wood', { v: .5, pitch: .8 }); if (!D) { let w = 0; yield (dt) => D || (w += dt) > 2; if (!D) { F.deja(); return; } }
    P.yawTo = P.yaw + 0; cu.coge(); K.toma = 1; k0.set(CAJON[0], SUELO + .56, CAJON[1]); D.abre = 0; D.cae.v = D.cae.t = 0; D.g.visible = true; scene.add(D.g); pos.copy(k0); sfx('page', { v: .7, pitch: 1.1 }); H[0].copy(k0); H[1].copy(k0); P.yawTo = yaw; toma = .001; yield (dt) => { toma = min(1, toma + dt / .30); apoya += (1 - apoya) * (1 - exp(-dt * 12)); return toma >= 1; }; apoya = 1; P.yaw = P.yawTo = yaw; sfx('base', { v: .35, pitch: .8 }); yield .06;
    // El tirón.
    sfx('tela', { v: .7, pitch: 1.5 }); sfx('bolsa', { v: .55, pitch: 1.2 }); v = 0; yield (dt) => { v = min(1, v + dt / .15); D.abre = v; return v >= 1; }; D.abre = 1; D.onda = 1.2; D.cae.kick(-3.5); P.pop(-3.5); sacude(.10); sfx('pop', { v: .4, pitch: .8 }); note(5, .08); burst('dust', pos.x, pos.y + .3, pos.z + .1, 5, { tam: .5 }); h.leida = s.d; G.guarda?.(); pasa('lee'); arma(); if (novato('hoja', 1)) consejo(tactil ? 'Toca y le da <b>la vuelta</b>.' : 'Con <kbd>E</kbd> le da <b>la vuelta</b>.', 3.4);
  }
  function gira() {
    if (fase !== 'lee' || vuelta > 0) return; calla(); vuelta = .001; const a0 = lado ? PI : 0, a1 = lado ? 2 * PI : PI; sfx('whoosh', { v: .45, pitch: 1.3 }); sfx('page', { v: .6 }); P.pop(-2); flojo = 0; D.cae.t = 0;
    it = hilo((function* () { yield (dt) => { vuelta = min(1, vuelta + dt / (q ? .08 : .34)); ang = lerp(a0, a1, suave(vuelta)); return vuelta >= 1; }; vuelta = 0; ang = a1 % (2 * PI); lado = 1 - lado; D.onda = .8; sfx('agarra', { v: .45, pitch: 1.2 }); P.pop(-2.5); note(lado ? 4 : 2, .07); vistos[lado]++; dado = 0; if (!lado && nueva && !h.recortada && vistos[1]) aRecortar(); else arma(); })());
  }
  function aRecortar() { D.marca(); u = uv = 0; pasa('recorta'); arma(); note(6, .10); if (novato('recorte', 1)) consejo(tactil ? 'Sigue la raya <b>con el dedo</b>.' : 'Sigue la raya, o dale a <kbd>E</kbd>.', 3.4); }
  /** Un tirón: un lado entero. */
  function rasga() { if (fase !== 'recorta' || fin) return; calla(); const l = [RW, RW + RH, 2 * RW + RH, 2 * (RW + RH)].map(x => x / (2 * (RW + RH))); uv = l.find(x => x > max(u, uv) + .002) ?? 1; }
  function pasoRecorta(dt) {
    if (fin) return; const u0 = u; if (F.mano && F.dedo != null || F.raton && F.mano) { const f = F.frente(pos), v = f && D.g.worldToLocal(f); if (v) { const X = (v.x / AN + .5) * PW, Y = (.5 - v.y / AL) * PH; let m = u, dm = 1e9; for (let i = 0; i <= 26; i++) { const w = u + i / 26 * .20, [x, y] = D.filo(min(1, w)), d = hypot(x - X, y - Y); if (d < dm - .5) { dm = d; m = w; } } if (dm < 130) uv = max(uv, min(1, m)); else if (hypot(F.dx, F.dy) > 1.5) uv = max(uv, min(1, u + hypot(F.dx, F.dy) / 2600)); if (m > .985) uv = 1; } }
    u = min(uv, u + dt / .85 * (.35 + 2.4 * min(1, (uv - u) * 9))); tajo = D.filo(u); if (u > u0 + 1e-5) { D.pinta(u); if ((son -= u - u0) < 0) { son = .075; sfx('tira', { v: .7, pitch: .95 + .5 * u + .1 * sin(u * 40) }); } if ((son2 -= u - u0) < 0) { son2 = .035; D.punto(mx(tajo[0]), my(tajo[1]), a); D.g.localToWorld(a); esparce('crumb', a, 1, [0, .7, .8], { color: 0xfff6e2, tam: .34, abre: .6, dura: .6, g: -4 }); } P.di('focused', .3); }
    D.punto(mx(tajo[0]), my(tajo[1]), a); a.z += .02 + .03 * D.suelto(mx(tajo[0]), my(tajo[1])); D.g.localToWorld(a); H[1].lerp(a, 1 - exp(-dt * 26)); if (u >= 1) { fin = true; it = hilo(agujero()); }
  }
  /** Fuera el recorte. Y por el hueco, la cara que pone. */
  function* agujero() {
    sinAsas(); rc = D.corta(); sfx('pop', { v: .8, pitch: 1.2 }); sfx('page', { v: .6 }); note(9, .14); note(13, .12); P.pop(4); h.recortada = s.d; h.recortes = [...h.recortes.filter(z => z.n !== s.n), { d: s.d, n: s.n, pan: s.pan, foto: s.foto, tit: s.tit, pie: s.pie }].slice(-8); G.guarda?.(); burst('dust', pos.x, pos.y + .1, pos.z + .1, 5, { tam: .5 });
    const de = rc.position.clone(), qa = rc.quaternion.clone(), qb = new THREE.Quaternion(); let v = 0; const fuera = v3(P.x + .50, y0 + .74, P.z + .36); pasa('hueco'); P.di('wow', .7); P.mirada = FRENTE; yield (dt) => { v = min(1, v + dt / .26); const e = suave(v); rc.position.lerpVectors(de, fuera, e); rc.position.y += .10 * sin(PI * e); qb.setFromEuler(eu.set(-.25, yaw - .55, -.32, 'YXZ')); rc.quaternion.slerpQuaternions(qa, qb, e); rc.scale.setScalar(lerp(1, .50, e)); H[1].copy(rc.position); return v >= 1; }; yield .16;
    // Lo levanta hasta la cara: el hueco le hace de marco.
    v = 0; yield (dt) => { v = min(1, v + dt / .24); alza = 5.0 * suave(v); return v >= 1; }; ladea = 1; P.di('pillo', .7); P.act?.(null); sfx('silbido', { v: .35, pitch: 1.4 }); yield .55; ladea = -1; P.di('wink', .8); note(11, .10); yield .60; ladea = 0; P.di('risa', .8); rie = 1; yield .42; rie = 0; v = 0; yield (dt) => { v = min(1, v + dt / .2); alza = 5.0 * (1 - suave(v)); return v >= 1; };
    // Dos dobleces y al bolsillo del delantal, con una palmada.
    pasa('guarda'); P.mirada = [.16, .30, .4, -.6]; const m = rc.position.clone(), d1 = v3(P.x + .14, y0 + .60, P.z + .34); v = 0; guardo = 0; const qc = rc.quaternion.clone(), qd = new THREE.Quaternion().setFromEuler(eu.set(-.35, yaw, 0, 'YXZ')); for (const [ex, ey, no] of [[1, .5, 3], [.5, .5, 5]]) { const sx = rc.scale.x, sy = rc.scale.y; let w = 0; sfx('pliega', { v: .6, pitch: 1.1 + no * .03 }); yield (dt) => { w = min(1, w + dt / .15); rc.scale.set(lerp(sx, .50 * ex, w), lerp(sy, .50 * ey, w), rc.scale.z); return w >= 1; }; note(no, .08); }
    v = 0; yield (dt) => { v = min(1, v + dt / .24); const e = suave(v); guardo = e; rc.position.lerpVectors(m, d1, e); rc.quaternion.slerpQuaternions(qc, qd, e); H[1].copy(rc.position); return v >= 1; }; v = 0; const b0 = rc.position.clone(); sfx('tela', { v: .5 }); yield (dt) => { v = min(1, v + dt / .15); rc.position.y = b0.y - .16 * v; rc.position.z = b0.z - .14 * v; const z = .25 * (1 - .75 * v); rc.scale.set(z, z, 1); H[1].copy(rc.position); H[1].z += .03; return v >= 1; }; rc.visible = false; rc = null; for (const z of [.7, 1]) { H[1].z += .10; yield .07; H[1].z -= .10; sfx('punto', { v: .5 * z, pitch: 1.1 }); P.pop(-1.6); yield .07; } P.di('happy', 1); guardo = 0; vuelve();
  }
  /** La deja donde estaba, doblada otra vez. */
  function vuelve() {
    if (sale || !D) return F.deja(); sale = true; sinAsas(); calla(); pasa('vuelve'); D.cae.t = 0; sfx('page', { v: .6, pitch: .9 }); it = hilo((function* () { let v = 0; yield (dt) => { v = min(1, v + dt / .14); D.abre = 1 - v; return v >= 1; }; sfx('pliega', { v: .5 }); const m = pos.clone(), d = v3(CAJON[0], SUELO + .56, CAJON[1]); v = 0; k0.copy(d); yield (dt) => { v = min(1, v + dt / .24); toma = 1 - v * .999; apoya = 1 - v; return v >= 1; }; D.g.visible = false; K.toma = 1; sfx('plato', { v: .3, pitch: .7 }); sfx('page', { v: .4 }); P.act('nod'); P.di('happy', 1.4); F.deja(); })());
  }
  return ponte({
    nombre: 'hoja', vista, entra: .6, limpio: true,
    empieza(f) { F = f; F.estado = () => ({ fase, u: +u.toFixed(2), lado, listo: !!D, recorte: !!rc, leida: h.leida, vuelta: vuelta > 0 }); F.gira = gira; F.rasga = rasga; it = hilo(llega()); if (al) madreEn(innerHeight * .165); },
    paso(f, dt) {
      t += dt; tf += dt; if (fase === 'lee') dado += dt; { const g = it; if (g?.(dt) && it === g) it = null; } if (!F.viva) return; if (fase === 'recorta') pasoRecorta(dt); pon(dt); mide();
      if (fase === 'lee' && !vuelta) {
        // Los ojos van por los renglones. La punta se le vence poco a poco hasta que la endereza de una sacudida.
        const n = t / .85, x = n % 1; P.mirada = [(x < .82 ? lerp(.10, -.10, x / .82) : lerp(-.10, .10, (x - .82) / .18)), .20 + .02 * (floor(n) % 5), (x < .82 ? lerp(.7, -.7, x / .82) : 0), -.45 - .07 * (floor(n) % 5)]; flojo += dt; if (!q) D.cae.t = .30 * suave((flojo - 1.6) / 3.4); if (flojo > 5.6) { flojo = 0; D.cae.t = 0; D.cae.kick(-6); D.onda = 1; sfx('tela', { v: .45, pitch: 1.6 }); P.pop(-2); P.di('focused', .6); }
        // Se ríe con lo que lee: por delante, a los dos segundos; por detrás, antes.
        const en1 = lado ? 1.1 : 2.4; if (dado > en1 && dado - dt <= en1) { P.di(lado ? 'risa' : 'wow', lado ? 1.5 : .8); sfx('punto', { v: .3, pitch: 1.4 }); } rie += ((lado && dado > en1 && dado < en1 + 1.3 ? 1 : 0) - rie) * (1 - exp(-dt * 10));
      } else if (fase === 'recorta') { P.mirada = [clamp((tajo?.[0] ?? 450) / PW - .5, -.3, .3) * -.3, .24, 0, -.7]; rie = 0; }
    },
    pulsa() { if (F.dedo != null) { ha = 0; F.x0 = F.px; F.y0 = F.py; return; } if (fase === 'lee') { if (vuelta > 0) return 'luego'; gira(); } else if (fase === 'recorta') rasga(); else return 'luego'; },
    mueve() { if (F.mano) ha += hypot(F.dx, F.dy); },
    suelta() { if (F.x0 == null) return; F.x0 = null; if (fase === 'lee') gira(); else if (fase === 'recorta' && ha < 14) rasga(); },
    acaba() { sale = true; it = null; madreEn(0); sinAsas(); calla(); D?.quita(); rc?.removeFromParent(); const [x, z] = DELANTE; if (P.z < z - .35) { P.x = lerp(P.x, x + .25, .9); P.z = z; } cu.deja(); P.yaw = P.yawTo = yaw; },
  });
}
