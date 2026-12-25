// Lo que cuelga de la hucha: la tablilla de los que se han ido contentos y lo
// que uno se gana, que cae con su cordel, pesa, se deja leer y va al bolsillo.
import { THREE, Spring, clamp, lerp, toScreen } from './gfx.js';
import { nace, muere, tinta, papel, cosa, tira, panecito, recorte, granos, Pendulo, px, py, ancho, alto, K, contexto } from './colgadero.js';
import { EN, hilo, HILOM, foto } from './enseres.js';
import { parrafo, migas, sube } from './bocadillos.js';
import { MADRE } from './rincon.js';
import { conPunto } from './breads.js';
import { PAPELERIA, figura, hayFigura } from './muestrario.js';
import { marca, sella } from './notas.js';
import { bollo } from './masa.js';
import { ICON, XI } from './ui.js';
import { reduced } from './feel.js';
import { sfx, note } from './audio.js';

const { sin, cos, min, max, PI, random, exp, abs, round } = Math;

// ---------- lo que uno se gana ----------
const HUECO = () => ancho - 62 * K;
/** De qué va un aviso, por su dibujo: un pan, una cara, una moneda… */
function deQueVa(html) {
  const src = html.match(/<img[^>]*src="([^"]+)"/)?.[1]; if (src) { for (const id in ICON) if (ICON[id] === src) return id === '_masa' ? { masa: 1 } : { pan: id }; for (const q in XI.face || {}) for (const c in XI.face[q]) if (XI.face[q][c] === src) return { cara: src }; return { cara: src, suelta: 1 }; }
  const t = html.replace(/<[^>]*>/g, ''); for (const [re, c] of TEMAS) if (re.test(t)) return { cosa: c }; return { cosa: /class="coin/.test(html) ? 'moneda' : 'medalla' };
}
/** Lo que no está en el libro de la capa viene del mío: la papeleta de la Verbena y el haz de espigas del renombre. */
const MIAS = { papeleta: 62, espigas: 74 };
const TEMAS = [[/papeleta/, 'papeleta'], [/^(Nivel|Renombre) |, nivel \d/, 'espigas'], [/♥|Lazo|corazón/, 'corazon'], [/sobre|excursión|trato|correo/i, 'carta'], [/^Logro|sello/, 'medalla'], [/monedas/, 'moneda']];
function objeto(v) {
  const g = new THREE.Group(); let gira = .35;
  if (v.pan) { const p = panecito(v.pan, v.pan === 'barra' ? 150 : 172); p.rotation.x = .75; g.add(p); p.position.y = -12; g.cuerpo = p; }
  else if (v.masa) { const m = cosa('miga', 46, { propia: 1 }); m.userData.m.tueste = .1; g.add(m); g.cuerpo = m; }
  else if (v.cara) { const W = 78, H = 88, t = tinta(W, H, (c, w, h) => { recorte(c, 2, 2, w - 4, h - 4, 4, 1, 3); c.fillStyle = '#fffaf0'; c.fill(); granos(c, w, h, .05); const gr = c.createLinearGradient(0, 8, 0, 66); gr.addColorStop(0, '#f9d79c'); gr.addColorStop(1, '#fbeac6'); c.fillStyle = gr; c.fillRect(9, 9, w - 18, 60); const f = foto(v.cara, () => t.pinta()); if (f) c.drawImage(f, w / 2 - 31, 8, 62, 62); }); const m = papel(W, H, t, { comba: 5 }); m.userData.suelta = 1; g.add(m, cosa('pinza', 24, { p: [0, H / 2 - 4, 7] })); g.cuerpo = m; gira = .10; }
  else if (MIAS[v.cosa]) { const q = PAPELERIA.geometria(v.cosa), m = bollo(q, true); q.computeBoundingBox(); const b = q.boundingBox, s = MIAS[v.cosa] / max(b.max.x - b.min.x, b.max.y - b.min.y); m.scale.setScalar(s); m.position.y = -(b.max.y + b.min.y) / 2 * s; g.add(m); g.cuerpo = m; }
  else { const m = cosa(v.cosa, { corazon: 40, moneda: 46, medalla: 60 }[v.cosa] || 44, { propia: 1 }); g.add(m); g.cuerpo = m; gira = .5; }
  g.gira = gira; return g;
}
let puesto = null;
/** Cuelga un premio con su etiqueta. Devuelve lo que tarda en irse, en milisegundos; 0 si ahora no se vería. */
export function premio(html, o = {}) {
  const c = contexto(); if (!c?.visible() || !EN) return 0; puesto?.vete();
  const v = o.que || deQueVa(html), txt = html.replace(/<img[^>]*>/g, '').replace(/^\s*[★♥]\s*/, '').trim(), n = txt.replace(/<[^>]*>/g, '').length, dura = o.dura || clamp(1.5 + n * .046, 2.3, 5.6);
  const g = new THREE.Group(), cu = new THREE.Group(), ob = objeto(v), so = hilo(0, 0, 0, -100, 1.25, HILOM, -70), pe = new Pendulo(cu, 150); g.add(cu); cu.add(so, ob);
  const s = max(16, 12.4 / K), p = parrafo(txt, min(250, (ancho - 150 * K) / K - 40), s, { parejo: 1 }), W = p.w + 38, H = p.h + 20, tt = tinta(W, H, (q, w, h) => { recorte(q, 1.5, 1.5, w - 3, h - 3, 9, 1.4, 4); q.fillStyle = '#fff3d6'; q.fill(); granos(q, w, h, .07); q.save(); q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.arc(w - 12, h / 2, 4.2, 0, 7); q.fill(); q.restore(); q.lineWidth = 2; q.strokeStyle = 'rgba(190,92,60,.55)'; q.beginPath(); q.arc(w - 12, h / 2, 6, 0, 7); q.stroke(); p.pinta(q, 14, 10, 'left', () => tt.pinta()); });
  const eti = new THREE.Group(), pa = papel(W, H, tt, { comba: 5, orden: 7 }); pa.userData.suelta = 1; pa.position.x = -W / 2 + 12; eti.add(pa); const pt = { a: 1.1, v: 0 }, atado = hilo(0, 0, 26, 6, 1, HILOM); eti.add(atado); g.add(eti);
  const y = new Spring(150, 105, 8.5); let L = racha?.a() ? 296 : 214; y.t = 0; let a = 0, sale = 0, vy = 0, alt = 0, tensa = 0; if (reduced()) y.v = 0;
  const yo = nace({ g, sale: [90, 320], vete() { if (!sale) sale = .001; }, paso(dt, t) {
    a += dt; const X = px(HUECO()), Y0 = py(0); if (!sale) { y.step(dt); if (!tensa && y.v < 0) { tensa = 1; pe.s.kick(4); pe.v += .42; pt.v -= 4; sfx('tira', { v: .45 }); sfx('place', { v: .7 }); note(6, .08); note(9, .06); MADRE?.act('salta'); } }
    L += ((racha?.a() ? 296 : 214) - L) * (1 - exp(-dt * 7)); pe.step(dt, 0, sin(t * .9) * .10); const l = L - y.v; g.position.set(X, Y0, 40); g.scale.setScalar(K);
    if (a > dura && !sale) sale = .001;
    if (sale) { sale += dt; if (sale < .13) { pe.s.kick(.8); } else { vy += dt * 2300; alt += vy * dt; if (!yo.corta) { yo.corta = 1; sfx('cut', { v: .4 }); } } }
    // Al soltarlo, el cordel se recoge y lo demás cae al bolsillo.
    so.scale.y = max(.02, (l - 26) / 100 * (yo.corta ? max(0, 1 - (sale - .13) * 5) : 1)); so.position.y = -(so.scale.y * 100) / 2; ob.position.set(0, -l - alt, 0); ob.rotation.y = sin(t * 1.5) * ob.gira; if (yo.corta) { ob.rotation.z += dt * 5; const bx = px(EN.bolsillo.boca().x) - X; ob.position.x = bx / K * min(1, (sale - .13) * 2.6); }
    const e = yo.corta ? max(0, 1 - (sale - .13) * 3.4) : min(1, max(0, (a - .10) * 5)); pt.v += (-pt.a * 60 - pt.v * 5.5 + pe.v * 3) * dt; pt.a += pt.v * dt; eti.position.set(-34 + sin(pe.a) * l * .9, -l * cos(pe.a) + 4 - (yo.corta ? (sale - .13) * 60 : 0), 24); eti.rotation.z = pt.a * .35 + (yo.corta ? (sale - .13) * 1.4 : 0); eti.scale.setScalar(max(.001, e * (2 - e)));
    if (yo.corta && py(0) - (l + alt) * K < py(alto - 96 * K)) { fin(); } } });
  function fin() { const b = EN.bolsillo; if (contexto().visible()) { b.golpe?.(); b.llama(o.a || '#btn-lib'); sfx('tela', { v: .7 }); sfx('pop', { v: .5, pitch: .8 }); const c = b.boca(); migas(c.x, c.y, 6, 'harina'); } if (puesto === yo) puesto = null; ob.traverse(m => { if (m.userData.m && m.material) m.material.dispose(); }); muere(yo); }
  yo.dura = dura; puesto = yo; return (dura + .55) * 1000;
}
let racha = null, sellos = 0;

// ---------- lo que va al bolsillo ----------
const enBolsillo = () => { const b = EN.bolsillo.boca(); return [px(b.x), py(b.y)]; };
/** Lo recogido da un bote donde estaba, gira en el aire y cae en el bolsillo del delantal, que se hunde con el peso. */
export function alBolsillo(id, x, y, n = 1) {
  if (!EN || !contexto()?.visible() || !hayFigura(id)) return; const b = EN.bolsillo, cae = (i) => { b.golpe(); if (!i) b.llama('#btn-lib'); sfx('tela', { v: .6 }); sfx('pop', { v: .4, pitch: .85 + i * .12 }); const c = b.boca(); migas(c.x, c.y, 4, 'harina'); }; if (reduced()) return cae(0);
  for (let i = 0; i < min(3, n); i++) {
    const m = bollo(figura(id), true), g = new THREE.Group(), s = new Spring(.1, 340, 12), lado = i ? i % 2 ? 1 : -1 : 0, T = .70 + i * .05, Gr = 1900; let a = -i * .10, x0, y0, vy = null, suena = 0; g.add(m); m.userData.m.tueste = m.userData.m.hincha = 1; s.t = 1; g.visible = false;
    const yo = nace({ g, fijo: () => 1, fin() { m.material.dispose(); }, paso(dt) {
      a += dt; if (a < 0) return; g.visible = true; s.step(dt); if (!suena) { suena = 1; sfx('squish', { v: .35, pitch: 1.2 + i * .1 }); }
      // Primero se abre sitio y coge aire; luego vuela con su peso.
      const h = clamp(a / .20, 0, 1), [bx, by] = enBolsillo(), X = px(x) + lado * 34 * K * h, Y = py(y) + sin(h * PI / 2) * 30 * K; let u = 0; if (a > .20) { if (vy == null) { x0 = X; y0 = Y; vy = (by - y0) / T + .5 * Gr * K * T; } const t = min(T, a - .20); u = t / T; g.position.set(lerp(x0, bx, u), y0 + vy * t - .5 * Gr * K * t * t, 60 + i); } else g.position.set(X, Y, 60 + i);
      const L = 60 * K * (1 - .34 * u * u), e = s.v; g.scale.set(L * (2 - e), L * e, L); m.rotation.set(u * 2.2, a * 5 + i, (lado || .6) * u * 2.4); if (u >= 1) { cae(i); muere(yo); } } });
  }
}
/** Guardado: jugando, el tampón sella la libreta del bolsillo y suelta su papelito; en la pausa, sella la foto. */
export function guarda(txt) {
  const ph = document.querySelector('.pausa .ph'); if (ph) return void setTimeout(() => { if (!ph.isConnected) return; ph.querySelector('.sellado')?.remove(); ph.insertAdjacentHTML('beforeend', marca('espiga', 'verde', sellos++, 'seco')); sella([{ el: ph.lastElementChild }], .02); });
  if (!EN || !contexto()?.visible()) return; const b = document.querySelector('#btn-lib'), r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top; sella([{ el: b, fuerza: .25, luego() { EN.bolsillo.golpe(); EN.bolsillo.llama('#btn-lib'); sube(txt, x - 34 * K, y); } }], .05);
}

// ---------- la racha: los tres de la tablilla ----------
/**
 * Cada pan servido como lo pedían se queda en la tablilla. Con tres, saltan a
 * la hucha. Si se rompe la racha, se quedan duros y se caen.
 */
export function montarRacha() {
  const { hucha } = EN, base = new THREE.Group(), t = new THREE.Group(), pe = new Pendulo(t, 60), tb = cosa('tabla', 1, { propia: 1 }), sp = new Spring(0, 150, 13), YB = -150; base.position.y = YB; base.add(t); hucha.cu.add(base); tb.scale.set(29, 26, 30); tb.position.y = -46; t.add(tb, hilo(-33, 98, -45, -40, 1.1, HILOM, -6), hilo(33, 98, 45, -40, 1.1, HILOM, -6));
  // Una blonda por hueco: se ve cuántos faltan sin contarlos.
  const XS = [-28, 0, 28], bl = tinta(30, 30, (c, w) => { c.translate(w / 2, w / 2); c.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * 2 * PI, q = 12.4 + 1.5 * abs(sin(a * 6)); c.lineTo(cos(a) * q, sin(a) * q); } c.fillStyle = '#fffdf6'; c.fill(); c.strokeStyle = 'rgba(190,150,110,.55)'; c.lineWidth = 1.1; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.stroke(); for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(cos(i * PI / 6) * 10.6, sin(i * PI / 6) * 10.6, .8, 0, 7); c.fillStyle = 'rgba(170,120,80,.6)'; c.fill(); } }); for (const x of XS) { const b = papel(30, 30, bl, { comba: 0, s: 1, orden: 1 }); b.rotation.x = -.95; b.position.set(x, -31, 12); t.add(b); }
  const panes = []; let visto = null, vacia = 0, dia = null;
  const pone = (id, i, ya) => { const o = panecito(id, 74), c = conPunto(o.pan, 1); o.rotation.x = .55; t.add(o); panes.push({ o, c, i, t: ya ? 1 : 0, de: ya ? null : deDonde(), s: new Spring(1, 260, 10), modo: 'llega', r: random() * 6, ya }); };
  const deDonde = () => { const p = toScreen(-1.9, 1.9, contexto().pan?.z ?? -2); return [p.x, p.y]; };
  const local = (x, y) => { t.updateWorldMatrix(true, false); return t.worldToLocal(new THREE.Vector3(px(x), py(y), 30)); };
  const quita = (p) => { p.c.suelta?.(); tira(p.o); panes.splice(panes.indexOf(p), 1); };
  const yo = racha = nace({ g: null, panes, a: () => base.visible, paso(dt, T) {
    const { R } = contexto(); if (!R) return; if (R !== dia) { dia = R; visto = R.hotRun || 0; for (const p of [...panes]) quita(p); for (let i = 0; i < visto % 3; i++) pone(R.gustos?.[i] || 'mollete', i, 1); }
    const n = R.hotRun || 0; if (n > visto) { for (let k = visto; k < n; k++) pone(R.gusto || 'mollete', k % 3); } else if (n < visto) { let k = 0; for (const p of panes) if (p.modo !== 'salta') { p.modo = 'seca'; p.t = -.10 * k++; } if (k) { pe.toque(7); sfx('cruje', { v: .5, pitch: .7 }); } } visto = n;
    const viv = panes.length; vacia = viv ? 0 : vacia + dt; sp.t = viv || vacia < .7 && sp.v > .3 ? 1 : 0; sp.step(dt); base.visible = sp.v > .02; base.scale.setScalar(max(.01, sp.v)); base.position.y = YB + (1 - min(1, sp.v)) * 60; if (!base.visible && !viv) return; pe.step(dt, 0, sin(T * 1.1) * .10);
    for (const p of [...panes]) {
      p.s.step(dt); const x = XS[p.i], y = -33; let X = x, Y = y, Z = 10, e = 1;
      if (p.modo === 'llega') { if (p.t < 1) { p.t = min(1, p.t + dt / .46); const a = local(...p.de), u = p.t, k = u * u * (3 - 2 * u); X = lerp(a.x, x, k); Y = lerp(a.y, y, k) + sin(PI * u) * 60 / max(.4, K); Z = 40; e = .7 + .3 * u; p.o.rotation.z = (1 - u) * p.r; if (p.t >= 1) { p.s.kick(-5); pe.s.kick(-3.4); pe.v += (p.i - 1) * -.5; pe.w += .6; hucha.golpe(2.4); sfx('place', { v: .7, pitch: 1.1 + p.i * .12 }); note([2, 4, 7][p.i], .10); p.t = 1; p.en = 0; if (p.i === 2) panes.forEach((q, j) => { q.modo = 'espera'; q.en = -.10 * j; }); } } }
      if (p.modo === 'espera') { p.en += dt; if (p.en > .20) { p.modo = 'salta'; p.t = 0; p.s.kick(5); sfx('pop', { pitch: .9 + p.i * .12 }); } }
      if (p.modo === 'salta') { p.t += dt / .42; const u = min(1, p.t), b = hucha.boca(), a = local(b.x, b.y - 8 * K); X = lerp(x, a.x, u); Y = lerp(y, a.y, u) + sin(PI * u) * 46; Z = lerp(10, 0, u); e = 1 - .45 * u; p.o.rotation.z = u * 6; if (u >= 1) { hucha.golpe(3); sfx('coin'); migas(b.x, b.y, 3); quita(p); continue; } }
      if (p.modo === 'seca') { p.t += dt; const u = max(0, p.t); p.c.v = min(2, 1 + u * 5); if (u > .28) { const v = u - .28; X = x - v * 70 * (1 + p.i * .3); Y = y + 60 * v - 900 * v * v; p.o.rotation.z = v * 8; if (v > .75) { quita(p); continue; } } else X = x + sin(T * 60) * 1.4; }
      p.o.position.set(X, Y, Z); const s = 74 * e; p.o.scale.set(s * (2 - p.s.v), s * p.s.v, s);
    }
  } });
  return yo;
}
