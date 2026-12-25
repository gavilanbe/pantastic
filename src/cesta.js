// La cesta, a solas. Pan coge cada pan, lo golpea con los nudillos y pone cara:
// así se sabe cuál ya no se vende. En el saco vive la pata blanca.
import { THREE, scene, cam, burst, toScreen, Spring, clamp, lerp } from './gfx.js';
import { W } from './world.js';
import { NEIGH } from './data.js';
import { pieza } from './pueblo.js';
import { duck } from './lagoon.js';
import { ponte } from './faena.js';
import { v3, suave, alta, novato, consejo, calla, asas, sinAsas, ocupa, anda, hilo, tactil, meVoy } from './oficio.js';
import { fila, carton } from './ofrecer.js';
import { TAPA } from './mostrador.js';
import { dicho } from './repisa.js';
import { carita } from './anima.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp } = Math, q = v3(), q2 = v3(), toca = (l) => l[Math.floor(Math.random() * l.length)];
const DICE = { bueno: ['Suena <b>a hueco.</b> Perfecto.', 'Toc, toc. <b>Está en casa.</b>'], normal: ['Este <b>cumple.</b>', 'Este está <b>bien.</b>'], flojo: ['Este salió <b>tímido.</b>'], ayer: ['Este es <b>de ayer.</b>', 'Este ya ha <b>dormido aquí.</b>'], quemado: ['Este ha <b>tomado el sol.</b>', 'Este ya es <b>carbón.</b>'] };

/**
 * o: { pan, z, grupos() → [{ k, l, n, precio, rasgo, id }], para: { nb, vale(l) } si hay una reserva por apartar, patos() → n,
 *      compost, hace('pato'|'resto'|'guarda', loaf), fin() }
 */
export function revisa(o) {
  const P = o.pan, al = alta(), Z = clamp(o.z, -4.3, -2.3), g = new THREE.Group(), mesa = new THREE.Group(); g.name = 'cesta'; g.add(mesa); scene.add(g);
  // Aquí se mira desde el lado de quien compra: x corre hacia la derecha y z viene hacia la cámara.
  mesa.position.set(-1.9, 1.312, Z); mesa.rotation.y = -PI / 2; mesa.updateMatrixWorld(true); const mundo = (x, y, z, v) => v.set(x, y, z).applyMatrix4(mesa.matrixWorld);
  const V = al ? { x: -6.0, y: 2.55, z: Z - .10, mx: -1.55, my: 1.62, mz: Z, ancho: 1.24, alto: 2.45 } : { x: -5.4, y: 2.30, z: Z - .30, mx: -1.6, my: 1.74, mz: Z, ancho: 1.50, alto: .845 };
  const debajo = W.basketGroups.filter((b, i) => abs(W.baskets[i].z - Z) < .95), etiquetas = debajo.map(b => b.tag.visible), chafa = new Spring(1, 210, 10), cae = new Spring(.9, 260, 15); let posada = false, F = null, t = 0, fase = 'llega', L = [], FI = null, sel = 0, voz = null, viejas = [], ocu = 0, toc = 9, corre = null, nota = 0, ido = 0, acabado = 0, puesto = 0;
  pieza('tablapan', { parent: mesa, s: [1.42, 1, 1.0] }); const E = { mesa, mundo, golpea: (k = 7) => chafa.kick(-k * .4) }, X = al ? .90 : 1.04;
  // El saco, con su inquilina, y el cubo de los restos.
  const saco = pieza('sacopatos', { parent: mesa, p: [-X, TAPA, .12], r: [0, .32, 0], s: 1.22 }), pata = duck(saco, 'blanco', .62, 0), hop = new Spring(0, 150, 15), sSaco = new Spring(1, 220, 10); pata.ring.visible = false; for (const m of [pata.body.children[0], ...pata.wings]) m.visible = false; pata.g.position.set(0, .09, -.07); pata.g.rotation.y = .5; let traga = 0;
  const cubo = new THREE.Group(); pieza('cubo', { parent: cubo }); if (o.compost) pieza('cubohoja', { parent: cubo }); const tapa = pieza('cubotapa', { parent: cubo, p: [0, .468, -.255], r: [-1.25, 0, 0] }), sCubo = new Spring(1, 220, 10), bis = new Spring(-1.25, 120, 9); cubo.position.set(X, TAPA, .06); cubo.rotation.y = -.30; cubo.scale.setScalar(.86); mesa.add(cubo);
  const cu = ocupa({ guion: (p) => { const k = toc < .5 ? sin(toc * 25) * exp(-toc * 5) : 0; p.kz += .20 * ocu + .06 * k; p.kx += .04 * ocu; p.ky += .10 * ocu; p.y += .006 * sin(t * 2.2); } }), H = cu.H, sitio = anda([[-.98, Z]], .30, -PI / 2);
  const di = (html) => { if (voz) { voz.fuera(); viejas.push(voz); } voz = dicho(html, () => { const c = carita(P, -.80, .30, .35), r = P.med.reposo.cabeza; q.set(c[0] - r[0], c[1] - r[1], c[2] - r[2]).applyMatrix4(P.H.cabeza.matrixWorld); return toScreen(q.x, q.y, q.z); }, { lado: 1, pitch: 1.12 }); voz.hasta = t + 30; };
  const suyo = (l) => !!o.para?.vale(l), tipo = (l) => l.burnt ? 'quemado' : l.old ? 'ayer' : l.q === 3 ? 'bueno' : l.q === 2 ? 'normal' : 'flojo', w = () => FI?.M[sel];
  const pon = () => { FI?.suelta(); L = o.grupos().slice(0, al ? 3 : 4); sel = clamp(sel, 0, max(0, L.length - 1)); FI = L.length ? fila(E, L.map(x => ({ ...x, loaf: x.l, ok: true })), { giro: 0, sep: al ? .36 : .38, de: () => [0, .05, -.1] }) : null; };
  const examina = () => { const x = L[sel]; if (!x) return; const k = tipo(x.l); toc = 0; sfx('nudillo', { v: .6, pitch: k === 'bueno' ? 1.25 : k === 'quemado' ? .7 : 1 }); setTimeout(() => sfx('nudillo', { v: .45, pitch: k === 'bueno' ? 1.35 : k === 'quemado' ? .72 : 1.04 }), 130); di(suyo(x.l) ? toca([`Este es el de <b>${NEIGH[o.para.nb].n}.</b> Clavado.`, `<b>${x.rasgo}.</b> Como lo pide <b>${NEIGH[o.para.nb].n}.</b>`]) : toca(DICE[k])); if (suyo(x.l)) { P.pop(6); note(9, .14); } P.di(suyo(x.l) ? 'wow' : { bueno: 'happy', normal: 'sonrie', flojo: 'duda', ayer: 'sad', quemado: 'cierra' }[k], 30); if (k === 'quemado') { mundo(0, .5, .1, q2); burst('dust', q2.x, q2.y, q2.z, 7, { color: 0x4a3b34, spread: .4, tam: .2 }); } };
  const elige = (i) => { if (fase !== 'elige' || !L.length) return; i = (i + L.length) % L.length; if (i === sel && puesto) return; sel = i; note(3 + i * 2, .12); sfx('page', { v: .4 }); FI.M[i].y.kick(1.4); puesto = 0; ocu = 0; esp = .20; }; let esp = 0;
  // De las manos al saco, al cubo o bajo el mostrador.
  const haz = (que) => { if (fase !== 'elige' || !L.length || que === 'pato' && o.patos() >= 6 || que === 'guarda' && (!o.para || L[sel].l.burnt)) { if (fase === 'elige') { sfx('no', { v: .4 }); P.act('niega'); if (que === 'pato') hop.kick(1); } return; } corre = hilo(tira(que)); };
  function* tira(que) {
    fase = 'tira'; const m = w(), l = L[sel].l, p0 = m.g.position.clone(), s0 = m.g.scale.x, b = que === 'pato' ? saco : cubo, a = que === 'guarda' ? [.0, -.30, -.62] : [b.position.x, TAPA + (que === 'pato' ? .52 : .40), b.position.z], seg = que === 'guarda' ? .34 : .40; m.sinPal = 1; voz?.fuera(); if (voz) { viejas.push(voz); voz = null; } calla(); ocu = 0; let k = 0; sfx('whoosh', { v: .5 }); P.di(que === 'resto' && !o.compost ? 'sad' : 'happy', 1.4);
    if (que === 'pato') hop.kick(1.3);
    yield (dt) => { k = min(1, k + dt / seg); const s = k; m.g.position.set(lerp(p0.x, a[0], s), lerp(p0.y, a[1], s) + .46 * sin(k * PI) * (que === 'guarda' ? .3 : 1), lerp(p0.z, a[2], s)); m.gi.rotation.x = -k * 5; m.g.scale.setScalar(lerp(s0, que === 'pato' ? .46 : .62, s)); return k >= 1; };
    o.hace(que, l);
    if (que === 'pato') { traga = .001; m.ido = 1; m.g.visible = false; sSaco.kick(-5); hop.v = min(hop.v, -.04); hop.vel = -2.2; sfx('quack', { rate: 1.25 }); mundo(saco.position.x, TAPA + .5, saco.position.z, q2); burst('crumb', q2.x, q2.y, q2.z, 8, { spread: .5, tam: .16 }); yield .34; sfx('squish', { v: .4, pitch: 1.4 }); yield .30; }
    else if (que === 'resto') { sfx('thud', { v: .5 }); sCubo.kick(-4); k = 0; const y = m.g.position.y; bis.t = 0; yield (dt) => { k = min(1, k + dt / .13); m.g.position.y = lerp(y, TAPA + .14, k); m.g.scale.setScalar(lerp(.62, .5, k)); return k >= 1; }; m.ido = 1; m.g.visible = false; yield .16; sfx('glass', { v: .3, pitch: .6 }); sCubo.kick(-3); mundo(cubo.position.x, TAPA + .5, cubo.position.z, q2); o.compost ? burst('leaf', q2.x, q2.y, q2.z, 7, { spread: .7, color: 0x7ccf7f, tam: .22 }) : burst('dust', q2.x, q2.y, q2.z, 7, { spread: .5, color: 0x9a8a80, tam: .24 }); if (o.compost) sfx('good', { v: .5 }); else P.act('sad'); yield .22; bis.t = -1.25; }
    else { sfx('cesta'); P.di('wink', 1.2); di(`Para <b>${NEIGH[o.para.nb].n}.</b> Que no lo vea nadie.`); o.para = null; yield 1.1; }
    pon(); botones(); fase = 'elige'; puesto = 0; if (!L.length) { yield .25; F.deja(); return; } esp = .30;
  }
  const botones = () => { const np = o.patos(), R = [];
    if (o.para) R.push({ tx: 'Guardar para ' + NEIGH[o.para.nb].n.replace(/^(Don|Doña) /, ''), te: 'E', fn: () => haz('guarda'), ok: () => fase === 'elige' && !L[sel]?.l.burnt });
    R.push({ tx: np >= 6 ? 'Saco lleno' : `Patos ${np}/6`, te: o.para ? 'F' : 'E', claro: o.para ? 1 : 0, fn: () => haz('pato'), ok: () => fase === 'elige' && o.patos() < 6 }, { tx: o.compost ? 'Compost' : 'Al cubo', te: o.para ? 'G' : 'F', claro: 1, fn: () => haz('resto'), ok: () => fase === 'elige' }, { tx: 'Ya está', te: 'Q', claro: 1, fn: () => F.deja() }); asas(R, 'Revisa la cesta'); };
  function acaba() { if (acabado) return; acabado = 1; sinAsas(); calla(); voz?.tira(); for (const v of viejas) v.tira(); FI?.suelta(); g.removeFromParent(); cu.deja(); debajo.forEach((b, i) => { b.tag.visible = etiquetas[i]; b.items.scale.y = 1; }); for (const c of tapan) c.visible = true; P.di('happy', .1); Object.assign(P, { x: -.95, z: Z, yaw: -PI / 2, yawTo: -PI / 2, apea: true }); o.fin?.(); }
  // Quien espera al lado no tapa: se aparta de la foto mientras dura.
  const tapan = []; o.gente?.forEach(ch => { if (abs(ch.z - Z) < 2.2 && ch.x < -2.2) tapan.push(ch.root); });
  return ponte({
    nombre: 'cesta', limpio: true, vista: { curva: 0, luz: [-3.6, 3.1, Z + .9], luzA: [V.mx, V.my, V.mz], luzK: .45, cerrado: true, ...V }, entra: .5, fija: 1,
    empieza(f) { F = f; F.estado = () => ({ fase, sel, n: L.length, tipos: L.map(x => tipo(x.l)), suyos: L.map(x => suyo(x.l)), donde: FI?.M.map(m => { mundo(m.x, TAPA + .1, .03, q); const p = toScreen(q.x, q.y, q.z); return [p.x, p.y]; }) }); cu.coge(); P.goma = .62; mundo(-.3, .3, -.4, H[1]); mundo(.3, .3, -.4, H[0]); for (const b of debajo) b.tag.visible = false; sfx('whoosh', { v: .5, pitch: .8 }); corre = hilo((function* () { yield () => posada && sitio(0); pon(); yield .5; fase = 'elige'; esp = .12; botones(); if (novato('cesta', 2)) consejo(tactil ? 'Toca un pan y <b>mírame la cara.</b>' : '<kbd>←</kbd> <kbd>→</kbd> Lo que diga <b>la cara de Pan.</b>', 5); })()); },
    pulsa(f) { if (fase !== 'elige') return; if (f.dedo != null) { const m = FI?.toca(f.px, f.py) ?? -1; if (m >= 0 && m !== sel) return elige(m); if (m < 0) { const p = [[saco, 'pato'], [cubo, 'resto']].find(([b]) => { mundo(b.position.x, TAPA + .2, b.position.z, q); const s = toScreen(q.x, q.y, q.z); return Math.hypot(s.x - f.px, s.y - f.py) < 90; }); if (p) haz(p[1]); return; } return; } haz(o.para ? 'guarda' : 'pato'); },
    tecla(f, k) { const d = { a: -1, arrowleft: -1, d: 1, arrowright: 1 }[k]; if (d) { elige(sel + d); return true; } if ('1234'.includes(k) && k.length === 1 && +k <= L.length) { elige(+k - 1); return true; } if (k === 'f') { haz(o.para ? 'pato' : 'resto'); return true; } if (k === 'g' && o.para) { haz('resto'); return true; } if (meVoy(k)) { f.deja(); return true; } return false; },
    paso(f, dt) {
      t += dt; const d = min(dt, .033); P.peana = .52 * suave(t / .34) + .16 * sin(clamp(t / .34, 0, 1) * PI); for (const c of tapan) c.visible = f.mezcla < .4 && !acabado; sitio(d); cae.t = 0; cae.step(d); if (!posada && cae.v < .02) { posada = true; chafa.kick(-6); chafa.t = .5; sfx('cesta'); sfx('knock', { v: .6, pitch: .7 }); for (const s of [-1, 1]) { mundo(s * .7, .03, .1, q2); burst('flour', q2.x, q2.y, q2.z, 5, { spread: .5, tam: .18 }); } if (!reduced()) cam.shake = max(cam.shake, .05); }
      chafa.step(d); for (const b of debajo) b.items.scale.y = clamp(chafa.v, .3, 1.3); mesa.position.y = 1.312 + max(-.012, cae.v); mesa.updateMatrixWorld(true); corre?.(d); toc += d;
      if (esp > 0 && (esp -= d) <= 0) { puesto = 1; examina(); }
      FI?.paso(d, t, sel, fase === 'elige', fase === 'tira' ? FI.M[sel]?.l : null);
      // El cartón de cada uno aparece al llamar a su puerta; luego se queda, pequeño.
      FI?.M.forEach((m, i) => { const on = i === sel && puesto && fase === 'elige'; if (on) m.visto = 1; m.ek = (m.ek || 0) + ((m.visto ? on ? 1 : .56 : 0) - (m.ek || 0)) * (1 - exp(-d * 13)); m.pal.scale.setScalar(max(.001, m.ek)); });
      // El elegido está en sus manos, a la altura de la oreja; los nudillos llaman dos veces.
      const m = w(); ocu += ((fase === 'elige' && puesto ? 1 : 0) - ocu) * (1 - exp(-d * 9)); if (m && fase === 'elige') { const s = suave(ocu); m.g.position.x = lerp(m.g.position.x, al ? .47 : .54, s); m.g.position.y = lerp(m.g.position.y, .425, s); m.g.position.z = lerp(m.g.position.z, -.52, s); m.g.scale.multiplyScalar(lerp(1, .92, s)); m.pal.rotation.z = .05 * sin(t * 2.4) * s; }
      const e = 1 - exp(-d * 14), kn = toc < .42 ? abs(sin(toc * 15)) * .06 : 0; if (m && ocu > .02) { mundo(m.g.position.x + .06, m.g.position.y - .02, m.g.position.z - .02, q); H[1].lerp(q, e); if (toc < .40) mundo(m.g.position.x - .10 + kn * .4, m.g.position.y + m.h * .75 + .05 + kn, m.g.position.z + .12, q); else mundo(-.36, TAPA + .03, -.34, q); H[0].lerp(q, e); } else { mundo(.34, TAPA + .03, -.34, q); H[1].lerp(q, e); mundo(-.34, TAPA + .03, -.34, q); H[0].lerp(q, e); }
      if (m) { mundo(m.g.position.x, m.g.position.y + .1, m.g.position.z, q); P.lookAt = fase === 'llega' ? null : fase === 'elige' && ocu > .5 ? { x: -5.2, y: 2.15, z: Z - .1 } : { x: q.x, y: q.y, z: q.z }; }
      // La pata: sigue el pan con la cabeza y se hunde en el saco con él.
      hop.t = traga ? -.34 : o.patos() >= 6 ? -.06 : 0; hop.step(d); sSaco.t = 1; sSaco.step(d); sCubo.t = 1; sCubo.step(d); bis.step(d); if (bis.v > 0) { bis.v = 0; if (bis.vel > 0) bis.vel *= -.3; } if (hop.v < -.30) { hop.v = -.30; hop.vel = max(0, hop.vel); } pata.g.visible = hop.v > -.22; if (traga && (traga += d) > .46) { traga = 0; hop.vel = 2.2; sfx('quack', { rate: 1.05, g: .6 }); }
      pata.body.position.y = hop.v + .012 * sin(t * 3); if (m) { q2.copy(m.g.position).sub(saco.position); const y = Math.atan2(q2.x, q2.z) - .32 - .5; pata.head.rotation.y += (clamp(y, -1.1, 1.1) - pata.head.rotation.y) * (1 - exp(-d * 6)); pata.head.rotation.x = -.12 - .10 * ocu; } pata.head.rotation.z = .12 * sin(t * 1.7) + (o.patos() >= 6 ? .4 : 0);
      saco.scale.set(1.22 * (2 - sSaco.v), 1.22 * sSaco.v, 1.22 * (2 - sSaco.v)); cubo.scale.set(.86 * (2 - sCubo.v), .86 * sCubo.v, .86 * (2 - sCubo.v)); tapa.rotation.x = bis.v;
      if (voz) voz.paso(d, t); viejas = viejas.filter(v => { if (v.paso(d, t)) { v.tira(); return false; } return true; });
    }, acaba,
  });
}
