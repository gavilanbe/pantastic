// Leer una carta es cosa de dos: a un lado, el papel; al otro, Pan, que la va
// leyendo por lo bajo. Vale para cualquier carta y en cualquier sitio.
import { THREE, scene, cam, burst, clamp, lerp, mat, canvasTex } from './gfx.js';
import { rueda } from './tomas.js';
import { K, mano, palma, dedos, carita } from './anima.js';
import { acude } from './porte.js';
import { alta, suave, v3 } from './oficio.js';
import { colorDe } from './carta.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, min, max, abs, PI, exp } = Math;
const RENGLON = 1.05, ROSCA = 'Detrás del horno había una carta';

/** Lo que le va pasando por la cara: [segundo, cara, cuánto]. Con `abraza`, al acabar se la aprieta contra el pecho. */
const VECINO = { l: [[.7, 'sonrie', 1.1], [2.3, 'risa', 1.0], [4.3, 'happy', 1.4]] }, TONO = {
  'Ha contestado la abuela': { l: [[.6, 'wow', .8], [2.0, 'sonrie', 1.3], [3.9, 'risa', .9], [5.6, 'lagrima', 1.4]], abraza: 7.2 },
  // Se la escribió Hogaza a sí misma: primero no se entiende; luego, sí.
  'Una carta de Hogaza para Hogaza': { l: [[.7, 'duda', 1.3], [3.0, 'focused', 1.0], [4.9, 'sad', 1.4], [6.6, 'sonrie', 1.2]], abraza: 8.0 },
  'Hogaza ha oído la radio': { l: [[.6, 'wow', .8], [1.9, 'canta', .5], [2.7, 'canta', .5], [4.0, 'happy', 1.6]], abraza: 6.2 },
  [ROSCA]: { l: [[.6, 'wow', .9], [2.4, 'sonrie', 1.2], [4.4, 'lagrima', 1.6], [6.6, 'sonrie', 1.4]], abraza: 8.4 },
};

/** La hoja que tiene en las manos: por delante, renglones; por detrás, papel. */
function hojita(papel) {
  const A = colorDe(papel), an = papel === 'postal' ? .31 : .27, al = papel === 'postal' ? .20 : .27, g = new THREE.Group(), geo = new THREE.PlaneGeometry(an, al, 8, 8), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / an, y = p.getY(i) / al; p.setZ(i, .10 * x * x - .030 * max(0, y - .2) + .006 * sin(y * 12)); } geo.computeVertexNormals();
  // Por detrás se trasluce lo escrito.
  const [tx, tb] = [0, 1].map(d => canvasTex(128, 152, (c) => { c.fillStyle = d ? A.b : A.a; c.fillRect(0, 0, 128, 152); if (d) { c.translate(128, 0); c.scale(-1, 1); } c.strokeStyle = A.tinta; c.globalAlpha = d ? .13 : .55; c.lineWidth = 2.2; c.lineCap = 'round'; for (let j = 0; j < 9; j++) { const w = j === 8 ? 40 : 104 - (j * 37) % 30; c.beginPath(); for (let x = 12; x < 12 + w; x += 4) { const y = 18 + j * 15 + sin(x * .9 + j * 3) * 1.8; x > 12 ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } if (d) { c.globalAlpha = .16; c.strokeStyle = '#7a5a3c'; c.lineWidth = 1.6; for (const y of [51, 101]) { c.beginPath(); c.moveTo(0, y); c.lineTo(128, y + 1); c.stroke(); } } }));
  const de = new THREE.Mesh(geo, mat('#ffffff', { map: tx, rough: .95, nocache: true })), at = new THREE.Mesh(geo, mat('#ffffff', { map: tb, rough: .97, emissive: A.b, ei: .20, side: THREE.BackSide, nocache: true })); de.receiveShadow = true; g.add(de, at);
  g.userData.suelta = () => { g.removeFromParent(); geo.dispose(); tx.dispose(); tb.dispose(); de.material.dispose(); at.material.dispose(); }; return g;
}

/**
 * Se llama justo antes de abrir la ventana de la carta. o: { pan, titulo, papel?, vista?, sentada? }.
 * Devuelve lo que hay que hacer al cerrarla: soltar la hoja y, después, `luego`.
 */
export function leeConElla(o, luego) {
  const P = o.pan, al = alta(), Q = TONO[o.titulo] || VECINO, baila = o.titulo === 'Hogaza ha oído la radio', H = hojita(o.papel || (o.titulo === ROSCA ? 'rosca' : 'estraza')), c = v3(), ojos = [0, 0, 0, 0], yaw0 = P.yaw, dicho = new Set(); let T0 = null, t = 0, L = null, a = 0, fuera = false, murmura = .8, seca = 0;
  const una = (n, f) => { if (!dicho.has(n)) { dicho.add(n); f(); } };
  const ba = o.sentada ? .20 : 0; let F = null;
  // La carta, a la derecha; de pie el móvil, arriba. Y Pan, en lo que queda.
  // (La hoja entra creciendo: valen sus medidas de maquetación, no las que ocupa ahora.)
  const coloca = () => {
    const sh = F ? null : document.querySelector('.lettersheet'); if (!sh || fuera) return F;
    const R = sh.getBoundingClientRect(), W0 = innerWidth, H0 = innerHeight, mide = sh.offsetHeight, arriba = R.top + R.height / 2 - mide / 2, sube = max(14, (H0 - mide) * .07); if (al) sh.style.top = Math.round(sube - arriba) + 'px'; else sh.style.left = Math.round(min(W0 * .19, (W0 - sh.offsetWidth) / 2 - 26)) + 'px';
    // De pie el móvil: entera de cintura para arriba, desde el botón hasta el borde.
    const pie = sube + mide + 12, h = clamp(H0 * .5 * 1.24 / max(60, H0 - pie), 1.42, 2.5);
    return F = o.vista || (al ? { x: P.x, y: 1.50 - ba, z: P.z + 4.0, mx: P.x, my: 1.64 - ba - h * (1 - pie / (H0 / 2)), mz: P.z, ancho: h * W0 / H0, alto: h } : { x: P.x + .60, y: 1.40 - ba, z: P.z + 3.7, mx: P.x + .66, my: .93 - ba, mz: P.z, ancho: 1.24, alto: 1.24 * H0 / W0 });
  };
  queueMicrotask(coloca);
  const cuerpo = (p, ch) => {
    const k = suave(t / .30), h = Q.abraza ? K(t, Q.abraza, 0, Q.abraza + .45, 1) : 0, b = sin(t * 1.35), rie = Q.l.some(([s, q, d]) => q === 'risa' && t > s && t < s + d) ? 1 : 0; a = h;
    if (!o.sentada) { p.lz += .035 * b * k; p.hx -= .038 * b * k; p.v0 -= .25 * max(0, -b) * k; }
    p.lx += .03 * k + .05 * h; p.cx += .05 * k; p.y += .010 * abs(sin(t * 15)) * rie - .012 * h; p.kz += (.05 * sin(t * .9) + .13 * h * sin(t * 1.6 + .5)) * k; p.lz += .06 * h * sin(t * 1.6); p.kh -= .012 * h; if (baila) { p.hx += .05 * sin(t * 5.2) * k; p.kz += .09 * sin(t * 5.2) * k; }
    for (const i of [0, 1]) { const g = i ? 1 : -1; mano(p, ch, i, 'pecho', g * lerp(.158, .055, h), ch.med.hombro[1] - lerp(.115, .13, h) + (i ? 0 : .012 * h), lerp(.35, .235, h), k); palma(ch, i, -g * lerp(.42, .1, h), .12, -1, k); dedos(p, i, lerp(.34, .24, h), .75, k); }
    // La lágrima se la quita con el dorso, sin soltar el papel.
    const ll = Q.l.find(q => q[1] === 'lagrima'); if (ll) { const w = seca = K(t, ll[0] + .55, 0, ll[0] + .85, 1, ll[0] + 1.25, 1, ll[0] + 1.55, 0); if (w > 0) { mano(p, ch, 1, 'cabeza', ...carita(ch, .40 - .12 * w, -.02, 1.06), w); p.kz += .10 * w; p.lx += .03 * w; } }
  };
  rueda(function* (T) {
    T0 = T; try {
      yield coloca; T.vivos.add(P); P.action = null; P.goto = null; P.lookAt = null; P.sinManias = true; P.guion = cuerpo; P.mirada = ojos; if (!o.sentada) P.yawTo = al ? .10 : .34; scene.add(H); H.scale.setScalar(.001); sfx('page', { v: .5 });
      // Se corta a ella: acercándose desde la calle, la cámara se metería por los toldos.
      L = cam.libre = { curva: .0092, cerrado: true, luz: [P.x + 2.4, 3.6, P.z + 4], luzA: [P.x, .9, P.z], luzK: .42, sube: 0, oscuro: .20, ver: [P.x, 1.0, P.z, .9], ...F, mezcla: 1 };
      T.paso = (dt) => {
        t += dt; if (cam.libre !== L) cam.libre = L; const ce = reduced() ? 1 : 1.10 - .10 * suave(t / .6); L.ancho = F.ancho * ce; L.alto = F.alto * ce;
        // Los ojos van por los renglones y la cabeza los sigue un poco; de cuando en cuando, vuelve a empezar.
        const n = t / RENGLON, u = n % 1, x = u < .84 ? lerp(.60, -.60, u / .84) : lerp(-.60, .60, (u - .84) / .16), y = -.22 - .055 * (Math.floor(n) % 7), k = 1 - a, m = [.05 * x, .23 + .012 * (Math.floor(n) % 7) - .06 * a, x * k, (y - .10) * k]; for (let i = 0; i < 4; i++) ojos[i] += (m[i] - ojos[i]) * (1 - exp(-dt * (i < 2 ? 7 : 24)));
        for (const [s, q, d] of Q.l) if (t >= s) una(s, () => { P.di(q, d); if (q === 'risa') P.pop?.(1.6); if (q === 'lagrima') note(4, .06); }); if (Q.abraza && t > Q.abraza) una('abraza', () => { P.di('cierra', 2.2); sfx('page', { v: .25, pitch: .9 }); P.pop?.(-1.5); });
        // Entre cara y cara, los labios.
        if (!a && !Q.l.some(([s, , d]) => t > s - .1 && t < s + d) && (murmura -= dt) < 0) { murmura = .30 + .16 * abs(sin(t * 7.3)); P.di('talk', .20); }
        const [p0, p1] = P.palmas || []; if (p0 && p1) { p0.getWorldPosition(H.position); p1.getWorldPosition(c); H.position.lerp(c, .5); if (seca > 0) { p0.getWorldPosition(c); c.x += cos(P.yaw) * .158; c.z -= sin(P.yaw) * .158; H.position.lerp(c, seca); } H.position.y += lerp(.055, .02, a); H.position.x -= sin(P.yaw) * .012; H.position.z -= cos(P.yaw) * .012; } H.rotation.set(lerp(-.40, -.10, a) + .02 * sin(t * 1.9), P.yaw + PI, .03 * sin(t * 1.3), 'YXZ'); H.scale.setScalar(max(.001, suave(t / .26)));
      };
      yield () => fuera;
    } finally { T.paso = null; T.vivos.delete(P); H.userData.suelta(); if (P.guion === cuerpo) P.guion = null; if (P.mirada === ojos) P.mirada = null; P.sinManias = false; if (!o.sentada) P.yawTo = P.yawTo ?? yaw0; if (cam.libre === L) cam.libre = null; }
  }, { nombre: 'lee', saltable: false });
  return () => { if (!fuera) { fuera = true; T0?.salta(true); } luego?.(); };
}
