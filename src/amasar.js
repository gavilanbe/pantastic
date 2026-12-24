// Amasar. Quien amasa está al otro lado de la mesa, con la calle detrás, y la
// masa en medio. Se estira hasta donde da de sí y se suelta justo antes de que
// se rompa: cada harina avisa a su manera.
import { THREE, cam, scene, clamp, lerp, Spring, burst, toScreen } from './gfx.js';
import { lamina } from './lamina.js';
import { makeBread, makeTray, conPunto, releaseSprinkles, DOUGH_TINT } from './breads.js';
import { family, variations, garnish, textures } from './acabados.js';
import { BREADS } from './data.js';
import { W } from './world.js';
import { bollo } from './masa.js';
import { COSAS, nace, muere, tinta, papel, recorte, px, py, ancho, alto, K, letra } from './colgadero.js';
import { globo, parrafo } from './bocadillos.js';
import { tacto } from './enseres.js';
import { RIN } from './rincon.js';
import { capa } from './capa.js';
import { telon } from './telon.js';
import { sfx, tirante } from './audio.js';
import { TACTO, caeMasa, pliegaMasa } from './tacto.js';

const { sin, cos, abs, min, max, PI, exp, hypot, random, round, floor } = Math;
const $ = (s) => document.querySelector(s), tactil = matchMedia('(pointer:coarse)').matches;
/** Cómo se porta cada masa: hasta dónde da, lo deprisa que corre y lo caprichosa que es. */
const TIPOS = {
  trigo: { da: 1, corre: 1, capricho: .10, dice: 'Elástica' },
  corta: { da: .72, corre: .80, capricho: .08, mota: .5, motaC: '#6b4a2c', dice: 'Se rompe pronto' },
  grano: { da: .88, corre: .95, capricho: .24, mota: 1, motaC: '#6d3f1c', dice: 'Caprichosa' },
  agua: { da: 1.26, corre: 1.45, capricho: .12, dice: 'Se escapa' },
  manteca: { da: 1.14, corre: .86, capricho: .06, dice: 'De seda' },
};
const DE = { centeno: 'corta', chapata: 'agua', coca: 'agua', semillas: 'grano', nueces: 'grano', margarita: 'grano', brioche: 'manteca', caracola: 'manteca', rosca: 'manteca', lazo: 'manteca', estrella: 'manteca', trenza: 'manteca', calabaza: 'manteca' };
export const caracter = (id) => TIPOS[DE[id] || 'trigo'];
const TIRONES = { fast: 2, normal: 4, chef: 5 };
const MX = .19, MY = 1.056, MZ = -4.80, PZ = -4.31, PEANA = .36;
const ROTAS = ['Se ha abierto. No pasa nada, se junta y a otra cosa.', '¡Ay! Por ahí no daba más.', 'Rota. La masa no guarda rencor. Yo tampoco, casi.'];

/**
 * Empieza a amasar. `o`: { id, estilo, calma, prefiere, guarda(f), fin(calidad, acabado), pan, gente(), nuevo, para }.
 * Devuelve el mismo mando que usa el bucle: tick, press, lift, toca, mueve, suelta.
 */
export function amasar(o) {
  const tipo = caracter(o.id), n = TIRONES[o.estilo] || 4, par = variations[family(o.id)], P = o.pan;
  const tactoMasa = TACTO[DE[o.id] || 'trigo'];
  const k = { id: o.id, fase: 'telon', stage: 'start', i: 0, n, e: 0, r: 0, L: 1, valores: [], combo: 0, finish: par.includes(o.prefiere) ? o.prefiere : par[0], quality: 0, montado: false };
  let t = 0, tf = 0, pendiente = null, tecla = null, modo = '', x0 = 0, y0 = 0, mano = 0, lado = 0, aviso = false, cansa = 0, suave = 0, sube = 0, hecho = false, desmonta = null;
  const alza = new Spring(0, 190, 17), kk = new Spring(0, 260, 15), sq = new Spring(1, 230, 10), ola = { v: 0 }, acerca = new Spring(0, 30, 11), cab = new Spring(0, 60, 12), parte = { v: 0, t: 0 }, fuerza = new Spring(0, 120, 14);
  const L = { x: 1.6, y: 2.0, z: -7.6, mx: 0, my: 1.4, mz: -4.5, ancho: 1.5, alto: .86, curva: .0092, luz: [4, 6, -9], luzK: .72 };
  const pos = new THREE.Vector3(MX, MY, MZ), H = [new THREE.Vector3(), new THREE.Vector3()]; let M = null, cuenta = [], muestra = null, bandeja = null, cartel = null, pista = null, etiqueta = null;

  const limite = () => { const f = n < 2 ? 1 : k.i / (n - 1); return tipo.da * (.66 + .34 * f) * (1 + (random() - .5) * 2 * tipo.capricho); };
  const ventana = () => o.calma ? .72 : o.mano ? .76 : .83;
  const rotura = () => !o.calma;

  // ---------- montar y desmontar ----------
  function monta() {
    k.montado = true; const antes = { x: P.x, z: P.z, yaw: P.yaw, sin: P.sinManias, harina: P.harina };
    P.goto = null; P.x = MX; P.z = PZ; P.yaw = P.yawTo = PI; P.peana = PEANA; P.sinManias = true; P.goma = .42; P.action = null; P.speed = 0; P.manosA = H; P.guion = guion; P.teleporta = true;
    W.trasera.visible = false; W.corteza.eje.visible = false; cam.libre = L; const ro = W.rodillo, r0 = [ro.position.clone(), ro.rotation.y]; ro.position.set(-1.03, 1.036, .02); ro.rotation.y = PI / 2 - .16; M = lamina(DOUGH_TINT[o.id] || '#f8ecd2', tipo); scene.add(M.m);
    // Una bolita por tirón, en el canto de la mesa: se doran según salen.
    for (let i = 0; i < n; i++) { const b = bollo(COSAS.geometria('bocanada')); b.userData.m.tueste = 0; b.position.set(MX + ((n - 1) / 2 - i) * .150, 1.03, -5.45); b.scale.setScalar(.066); b.s = new Spring(0, 260, 12); b.s.t = 1; b.r = 0; scene.add(b); cuenta.push(b); }
    root(); k.L = limite(); fase('entra'); if (o.nuevo) RIN?.dice(document.body.classList.contains('toggleHold') ? (tactil ? 'Toca para estirar. Vuelve a tocar para soltar.' : 'Pulsa <b>E</b> para estirar y otra vez para soltar.') : tactil ? 'Tira de la masa y suéltala justo antes de que se rompa.' : 'Mantén <b>E</b> para estirar. Suelta justo antes de que se rompa.', { ms: 5200, cara: 'happy' });
    desmonta = () => {
      cam.libre = null; ro.position.copy(r0[0]); ro.rotation.y = r0[1]; if (RIN) RIN.fija = null; W.trasera.visible = true; W.corteza.eje.visible = true; M.suelta(); for (const b of cuenta) { b.removeFromParent(); b.material.dispose(); } if (muestra) { releaseSprinkles(muestra.g); muestra.g.removeFromParent(); muestra.p.suelta(); } if (bandeja) { releaseSprinkles(bandeja.g); bandeja.g.userData.punto?.suelta(); bandeja.g.removeFromParent(); }
      Object.assign(P, { x: W.st.mesa.x, z: W.st.mesa.z, yaw: PI, yawTo: PI, peana: 0, sinManias: antes.sin, goma: 0, manosA: null, guion: null, mirada: null, teleporta: true }); P.harina = min(.55, (antes.harina || 0) + .12);
      $('#hands')?.remove(); if (pista) pista.muere = .001; if (etiqueta) etiqueta.muere = .001; if (cartel) cartel.fuera = true; tirante(0); for (const c of o.gente()) c.animo = 'idle';
    };
  }
  // Lo que no se ve: texto para quien escucha y botones debajo de los objetos.
  function root() {
    const r = document.createElement('div'); r.id = 'hands'; r.className = 'amasado'; r.innerHTML = `<p role="status" class="so-lee">${BREADS[o.id].n}. Estira la masa y suéltala antes de que se rompa.</p><button class="assist" aria-label="Terminar a máquina"></button><button class="cambia" data-d="-1" aria-label="Otro acabado"></button><button class="cambia" data-d="1" aria-label="Otro acabado"></button><button class="vale" aria-label="Darle forma"></button><button class="acepta" aria-label="Dar forma"></button>`; document.body.append(r);
    r.querySelector('.assist').onclick = () => press('escape'); r.querySelectorAll('.cambia').forEach(b => b.onclick = () => cambia(+b.dataset.d)); r.querySelector('.acepta').onclick = r.querySelector('.vale').onclick = () => { if (k.fase === 'moldea' && tf > .25) reparte(); };
    // Una etiqueta de papel con la salida de siempre.
    const w = 150, h = 34, tx = tinta(w, h, (g, w, h) => { recorte(g, 2, 2, w - 4, h - 4, 7, 1, 3); g.fillStyle = '#efd9b4'; g.fill(); g.fillStyle = '#54291d'; letra(g, 'A máquina', w / 2 - (tactil ? 0 : 12), h / 2 + 1, 14.5); if (tactil) return; g.fillStyle = '#54291d'; g.beginPath(); g.roundRect(w - 36, 8, 25, 18, 5); g.fill(); letra(g, 'Esc', w - 23.5, h / 2 + 1, 10.5, { c: '#fff3dc' }); }), g = new THREE.Group(), pa = papel(w, h, tx, { comba: 6 }); pa.userData.suelta = 1; g.add(pa); const s = new Spring(1.4, 90, 12);
    cartel = nace({ g, paso(dt, t) { s.t = cartel?.fuera || k.fase === 'moldea' || k.fase === 'reparte' || k.fase === 'sale' ? 1.4 : 0; s.step(dt); g.scale.setScalar(K); const X = ancho - (w / 2 + 16) * K + s.v * 200 * K, Y = alto - 34 * K; g.position.set(px(X), py(Y), 5); g.rotation.z = .02 + sin(t * 1.1) * .008; tacto('#hands .assist', X, Y, w * K, 44 * K); if (cartel?.fuera && s.v > 1.3) { cartel.muerta = true; quita(cartel); } } });
  }
  const quita = (s) => { if (s) queueMicrotask(() => muere(s)); };
  function fase(f) { k.fase = f; tf = 0; k.stage = f === 'tira' || f === 'lista' || f === 'entra' || f === 'suelta' ? 'pull' : f === 'moldea' ? 'shape' : f === 'reparte' || f === 'sale' ? 'finished' : f; }
  const di = (txt) => { const s = $('#hands [role=status]'); if (s) s.textContent = txt; };

  // ---------- tirar ----------
  function empieza(m) {
    // Durante el rebote final ya no hay otra bolita que puntuar.
    if (k.i >= n || hecho) return false;
    // Si la mano sigue abajo al abrirse el telón o al juntar la masa
    // rota, recoger el gesto en cuanto se pueda volver a estirar.
    if (k.fase === 'telon' || k.fase === 'rota') { pendiente = m; return false; }
    if (!['entra', 'suelta', 'lista'].includes(k.fase)) return false;
    if (k.fase !== 'lista') {
      if (tf <= (k.fase === 'entra' ? .42 : .30)) { pendiente = m; return false; }
      if (k.fase === 'suelta' && !k.nada) k.L = limite();
    }
    pendiente = null;
    fase('tira'); modo = m; k.e = 0; k.r = 0; aviso = false; cansa = 0; mano = 0;
    sfx('agarra', { pitch: tactoMasa.tono, v: .86 - suave * .16 }); P.di('focused', 6); if (pista) { pista.muere = .001; pista = null; } return true;
  }
  function suelta() {
    if (k.fase !== 'tira') return; tirante(0); const r = k.r;
    if (r < .28) {
      // Un toque corto no puntúa. Al interrumpir por pérdida de foco r vale cero.
      if (r > .035) sfx('pieza', { v: .45, pitch: .82 });
      fase('suelta'); k.nada = true; kk.t = 0; alza.t = 0; return;
    }
    const v = r >= ventana() ? 1 : r >= .60 ? .8 : .45; marca(v);
    pliegaMasa(tactoMasa, r, lado);
    fase('suelta'); k.nada = false; kk.t = 0; alza.t = 0; alza.vel = min(alza.vel, 0);
  }
  function rompe() {
    tirante(0); fase('rota'); parte.t = 1; M.centro((random() - .5) * .5, (random() - .5) * .3); marca(.2); sfx('split', { pitch: tactoMasa.tono }); cam.shake = .5; P.di('susto', .7); kk.t = kk.v * .75;
    for (const c of o.gente()) c.di?.('susto', .8); RIN?.M.act('susto'); const es = ancho / alto < .8, s = toScreen(MX + .74, 1.86, MZ); capa.sello?.('¡Rrris!', es ? ancho / 2 : s.x, es ? 104 * K : s.y, { alto: 50, dura: .7, silencioso: true }); burst('flour', pos.x, pos.y, pos.z, 8, { tam: .42 });
    if (random() < .55) setTimeout(() => k.fase !== 'fuera' && RIN?.dice(ROTAS[floor(random() * ROTAS.length)], { cara: 'duda' }), 500);
  }
  function marca(v) {
    k.valores.push(v); k.combo = v === 1 ? k.combo + 1 : 0; const b = cuenta[k.i]; b.meta = v === 1 ? 1 : v >= .8 ? .72 : v > .3 ? .42 : 1.9; b.s.kick(9);
    suave = clamp(suave + (v > .3 ? 1.12 / n : .4 / n), 0, 1); k.i++; if (v === 1) for (const c of o.gente()) if (random() < .6) c.di?.(random() < .5 ? 'wow' : 'happy', .9);
  }

  // ---------- dar forma ----------
  function calidad(maquina) { if (maquina) return .55; let a = 0, p = 0; k.valores.forEach((v, i) => { const w = i === n - 1 ? 1.5 : 1; a += v * w; p += w; }); return p ? a / p : .55; }
  function moldea(maquina) {
    if (hecho) return;
    hecho = true; pendiente = null; RIN?.calla();
    if (pista) { pista.muere = .001; pista = null; } k.quality = calidad(maquina); fase('moldea'); $('#hands').dataset.forma = 1; tirante(0); alza.t = 0; kk.t = 0; const oro = round(k.quality * 100) >= 96; M.m.visible = false;
    const g = makeBread(o.id), p = conPunto(g, 0), e0 = g.scale.clone(); g.position.set(MX, MY + .01, MZ - .02); muestra = { g, p, e0, s: new Spring(.2, 240, 11), gi: 0 }; muestra.s.t = 1; muestra.s.kick(4); viste(); scene.add(g); sfx('forma'); sfx('poof', { v: .46 }); burst('flour', MX, MY + .1, MZ, 14, { tam: .42 }); P.pop(3); P.di(k.quality > .8 ? 'happy' : 'sonrie', 1.4);
    if (oro) { const s = toScreen(MX, 1.95, PZ); capa.sello?.('¡Masa de seda!', ancho / 2, 66 * K, { dura: 1.0, alto: 46, silencioso: true }); sfx('seda'); for (const c of o.gente()) { c.di?.('happy', 2); c.act?.('clap'); } RIN?.M.act('palmas'); }
    const texto = parrafo(tactil ? '<b>Dar forma</b>' : '<b>Dar forma</b> <kbd>E</kbd>', 190, 21);
    const w = texto.w + 42, h = 52;
    const boton = globo(w, h, { tueste: .82, grosor: 15, dibuja: g => texto.pinta(g, 21, (h - texto.h) / 2) });
    const ser = nace({ g: boton.g, paso(dt, t) {
      const escala = max(.82, K), x = ancho - w * escala / 2 - 18, y = alto - 39 * escala;
      boton.en(x, y, 7);
      if (k.fase === 'moldea') tacto('#hands .acepta', x, y, w * escala, max(44, h * escala));
      else boton.muere ||= .001;
      if (boton.paso(dt, t, escala)) quita(ser);
    } });
    rotula(); di('Elige cómo la formas: ' + par.map(f => textures[f]).join(' o ') + '.');
  }
  function viste() { const m = muestra; m.g.scale.copy(m.e0); garnish(m.g, { finish: k.finish }); m.e1 = m.g.scale.clone(); }
  function rotula() {
    if (etiqueta) etiqueta.muere = .001; const p = parrafo((o.para && o.quiere === k.finish ? `<small>Para ${o.para}</small> ` : '') + `<b>${textures[k.finish]}</b>`, 260, 19), w = p.w + 86, h = 44; let e; e = etiqueta = globo(w, h, { tueste: .35, grosor: 12, k: 320, f: 13, dibuja: (g, w, h) => {
      p.pinta(g, (w - p.w) / 2, (h - p.h) / 2 + 1); g.fillStyle = '#54291d'; for (const s of [-1, 1]) { const x = w / 2 + s * (w / 2 - 20); g.beginPath(); g.moveTo(x - s * 4, h / 2 - 7); g.lineTo(x + s * 5, h / 2); g.lineTo(x - s * 4, h / 2 + 7); g.closePath(); g.fill(); } } });
    const se = nace({ g: e.g, paso(dt, t) {
      const s = toScreen(MX, MY, MZ - .32), escala = min(max(.78, K), (ancho - 32) / w);
      const margen = w * escala / 2 + 14;
      const x = clamp(s.x, margen, ancho - margen);
      const junto = x + margen > ancho - 195 * max(.82, K);
      const y = min(s.y + 30 * K, alto - (junto ? 106 * max(.82, K) : 34 * escala));
      e.en(x, y, 6);
      if (e === etiqueta && k.fase === 'moldea') {
        tacto('#hands .vale', s.x, s.y - 54 * K, 200 * K, 126 * K);
        document.querySelectorAll('#hands .cambia').forEach((b, i) => {
          tacto(b, x + (i ? 1 : -1) * (w / 2 - 22) * escala, y, 52, 52);
        });
      }
      if (e.paso(dt, t, escala)) quita(se);
    } });
  }
  function cambia() { if (k.fase !== 'moldea') return; k.finish = par[1 - par.indexOf(k.finish)]; o.guarda(k.finish); muestra.s.v = .72; muestra.s.kick(5); viste(); rotula(); sfx('forma', { v: .76, pitch: tactoMasa.tono }); P.pop(1.6); di(textures[k.finish]); }
  function reparte() {
    if (k.fase !== 'moldea') return; fase('reparte'); if (etiqueta) etiqueta.muere = .001; const g = makeTray(o.id, o.piezas, 'dough', 0, k.finish); g.position.set(MX, MY - .01, MZ + .01); g.scale.setScalar(.82); scene.add(g); bandeja = { g, l: (g.userData.items || []).map((m, i) => ({ m, e: m.scale.clone(), s: new Spring(0, 260, 12), i })) }; for (const l of bandeja.l) l.m.scale.setScalar(.001);
    muestra.s.t = 0; sfx('rasqueta'); P.pop(2.4);
  }
  function sale() { fase('sale'); telon(() => { k.fase = 'fuera'; desmonta?.(); desmonta = null; o.fin(k.quality, k.finish); }, { dir: -1, vel: 1.5 }); }

  // ---------- lo que hace quien amasa ----------
  function guion(p, ch, dt) {
    const r = k.r, al = clamp(alza.v, 0, 1), ult = k.i === n - 1 && k.fase === 'tira' ? al : 0;
    if (k.fase === 'moldea' || k.fase === 'reparte') { p.lx += .10; p.kx += .06; p.y += .012 * abs(sin(t * 5)); return; }
    const la = k.fase === 'lista' || k.fase === 'entra' ? sin(t * 4.6) : 0; p.lx += lerp(.16, -.05 - .10 * r, al); p.kx += lerp(.16, .10 - .12 * ult, al) + .05 * r * r * sin(t * 43) * al * .25; p.cr += .03 * (1 - al) + .05 * r * al; p.sq += -.03 * abs(la) * (1 - al) + .03 * al; p.cy += .10 * la * (1 - al) + lado * .10 * al; p.lz += lado * -.06 * al + .012 * r ** 4 * sin(t * 58); p.y += fuerza.v * .1;
    p.puf += r * .5 * al;
  }
  function manos() {
    const al = clamp(alza.v, 0, 1), a = M.a; if (k.fase === 'moldea' || k.fase === 'reparte' || k.fase === 'sale') { const ab = k.fase === 'moldea' ? .24 + (1 - muestra.s.v) * .1 : .44; H[0].set(MX + ab, MY + .06, MZ + .05); H[1].set(MX - ab, MY + .06, MZ + .05); return; }
    for (const i of [0, 1]) {
      const s = i ? -1 : 1, bt = k.fase === 'lista' || k.fase === 'entra' ? max(0, sin(t * 4.6 + i * PI)) : 0, X = pos.x + s * lerp(.105, a * .97, al), Y = lerp(MY + .20 - bt * .07 + (1 - sq.v) * -.05, pos.y - .015, al), Z = lerp(MZ + .02, pos.z + .015, al);
      H[i].set(X, Y, Z);
    }
  }

  // ---------- reloj ----------
  function tick(dt) {
    dt = min(dt, .05); if (!k.montado || k.fase === 'fuera') return; t += dt; tf += dt; for (const s of [alza, kk, sq, acerca, cab, fuerza]) s.step(min(dt, .03));
    // Si aún sostiene el mando al terminar de caer la masa, comienza el tirón.
    if (pendiente) empieza(pendiente);
    if (k.fase === 'entra') {
      // Cae a la mesa hecha un montón de harina, agua y prisa.
      const u = clamp((tf - .05) / .28, 0, 1); pos.set(MX, MY + (1 - u * u) * .75, MZ); if (u >= 1 && !k.cayo) { k.cayo = true; golpe(1); } if (tf > .62) { fase('lista'); ayuda(); }
    } else if (k.fase === 'lista') {
      pos.lerp(_v.set(MX, MY, MZ), min(1, dt * 14)); if (floor(t * 4.6 / PI) !== floor((t - dt) * 4.6 / PI)) { sq.kick(-1.5); if (random() < .5) burst('flour', MX + (random() - .5) * .3, MY + .05, MZ - .1, 2, { tam: .30 }); } if (tf > 3.4 && !pista) ayuda(true);
    } else if (k.fase === 'tira') {
      const v = .86 * tipo.corre * (o.calma ? .72 : 1), fr = 1 - .62 * clamp((k.r - .48) / .42, 0, 1); let me = modo === 'tecla' || modo === 'quieto' ? 9 : mano;
      const va = me > k.e ? min((me - k.e) * 9, modo === 'mano' ? v * 1.7 * fr : v * fr) : max((me - k.e) * 8, -2.4); k.e = max(0, k.e + va * dt); if (k.r > .7) { cansa += dt * .10; } k.r = k.e / (k.L * (1 - min(.3, cansa))); if (!rotura() && k.r > .985) { k.r = .985; k.e = k.L * (1 - min(.3, cansa)) * .985; }
      const ult = k.i === n - 1; alza.t = clamp(k.r * 2.4, 0, 1); kk.v = k.e / 1.26; kk.vel = 0; pos.set(MX + lado * .05 * alza.v, lerp(MY, ult ? 1.60 : 1.20, clamp(alza.v, 0, 1.1)), lerp(MZ, ult ? -4.76 : -4.70, clamp(alza.v, 0, 1)));
      tirante(clamp(k.r, 0, 1), tipo.corre, va, ventana(), tactoMasa.roce); acerca.t = .3 + .7 * k.r * (ult ? 1.25 : .7);
      if (k.r >= ventana() && k.r <= 1 && !aviso) { aviso = true; sfx('punto'); P.di('wow', 1.2); RIN?.M.di('wow', .8); for (const c of o.gente()) if (random() < .8) c.di?.('wow', .7); } if (k.r > 1) rompe();
    } else if (k.fase === 'suelta') {
      acerca.t = .15; const u = clamp(tf / .19, 0, 1); pos.lerp(_v.set(MX, lerp(pos.y, MY, u * u), MZ), min(1, dt * 26)); if (u >= 1 && !k.cayo) { k.cayo = true; golpe(k.nada ? .4 : 1.1); } if (tf > (k.i >= n ? .40 : .46)) { if (k.i >= n) return moldea(); fase('lista'); if (!k.nada) k.L = limite(); }
    } else if (k.fase === 'rota') {
      parte.v = min(1.5, parte.v + dt * 5.2); M.U.uRot.value = parte.v; if (tf > .55) { sfx('junta'); parte.t = 0; parte.v = 0; M.U.uRot.value = 0; kk.t = 0; kk.v = .3; alza.t = 0; alza.v = min(alza.v, .5); k.nada = false; fase('suelta'); P.di('sad', .5); }
    } else if (k.fase === 'moldea') {
      acerca.t = .55; const m = muestra; m.s.step(min(dt, .03)); m.gi += dt; const s = m.s.v, f = .92; m.g.scale.set(m.e1.x * f * (2 - s), m.e1.y * f * s, m.e1.z * f * (2 - s)); m.g.rotation.y = -.35 + sin(m.gi * .9) * .30; m.g.position.y = MY + .01 + max(0, sin(tf * 6.5)) * exp(-tf * 3) * .18;
    } else if (k.fase === 'reparte') {
      const m = muestra; m.s.step(min(dt, .03)); m.g.scale.copy(m.e1).multiplyScalar(max(.001, m.s.v)); m.g.visible = m.s.v > .04; let fin = true;
      for (const l of bandeja.l) { if (tf > .08 + l.i * .065 && !l.ya) { l.ya = true; l.s.t = 1; l.s.kick(10); sfx('pieza', { v: .84, pitch: tactoMasa.tono, pan: clamp(l.m.position.x * .58, -.35, .35) }); } l.s.step(min(dt, .03)); const s = max(.001, l.s.v); l.m.scale.set(l.e.x * s * (2 - min(1.5, s)), l.e.y * s, l.e.z * s * (2 - min(1.5, s))); if (!l.ya) fin = false; }
      if (fin && tf > .08 + bandeja.l.length * .065 + .28) sale();
    } else if (k.fase === 'sale') { bandeja.g.position.y += dt * .35; }
    if (k.fase !== 'suelta' && k.fase !== 'entra') k.cayo = false; if (k.fase === 'rota') pos.y = lerp(pos.y, MY + .16, min(1, dt * 5));
    ola.v = max(0, ola.v - dt * (1.5 + ola.v * 2.4)); if (k.fase === 'suelta' && tf < dt * 1.5) { ola.v = .5; if (!k.nada) { P.di(k.valores.at(-1) === 1 ? 'happy' : 'sonrie', .7); } }
    if (M?.m.visible) { const bt = k.fase === 'lista' || k.fase === 'entra' ? 1 : 0; M.m.position.copy(pos); M.m.rotation.x = -1.24 * clamp(alza.v, 0, 1.05); const hu = bt ? [[.105, .02, max(0, sin(t * 4.6)) * .8], [-.105, .02, max(0, -sin(t * 4.6)) * .8]] : null; M.forma(clamp(kk.v, -.1, 1), k.fase === 'tira' ? clamp(k.r, 0, 1) : k.fase === 'rota' ? .8 : clamp(kk.v * .8, 0, .6), clamp(sq.v, .45, 1.5), (1 - suave) * (1 - .3 * suave), ola.v, t, clamp(parte.v - .35, 0, 1), hu); M.U.uSeda.value = lerp(M.U.uSeda.value, suave, min(1, dt * 5)); }
    if (M) manos(); for (const b of cuenta) { b.s.step(min(dt, .03)); b.r = lerp(b.r, b.meta || 0, min(1, dt * 6)); b.userData.m.tueste = b.r; const s = max(.001, b.s.v) * .078 * (1 + .18 * clamp(b.r, 0, 1)), act = cuenta.indexOf(b) === k.i && !hecho; b.scale.set(s, s, s); b.position.y = 1.045 + (act ? abs(sin(t * 3.2)) * .018 : 0); }
    // La cámara respira con la tensión.
    const ac = acerca.v, es = ancho / alto < .8, fo = k.fase === 'moldea' || k.fase === 'reparte' || k.fase === 'sale' ? 1 : 0; sube += (fo - sube) * min(1, dt * 5);
    L.x = lerp(1.62, 1.18, ac * .6); L.y = 2.0 - .14 * ac; L.mx = lerp(es ? .2 : -.02, .16, ac); L.my = 1.40 + .04 * ac + .10 * sube; L.ancho = (es ? .69 : 1.52) * (1 - .24 * ac); L.alto = (es ? .98 : .86) * (1 - .22 * ac);
    // Los de la cola no pierden detalle.
    for (const c of o.gente()) { c.lookAt = { x: pos.x, z: pos.z, alto: pos.y }; } if (RIN) { const s = toScreen(pos.x, pos.y, pos.z); RIN.fija = [s.x, s.y]; }
    P.mirada = k.fase === 'tira' && k.i === n - 1 && alza.v > .7 ? [0, .02, 0, 0] : [clamp(lado * .15, -.2, .2), .10 - .06 * clamp(alza.v, 0, 1), 0, -.35];
  }
  const _v = new THREE.Vector3();
  function golpe(f) {
    sq.v = 1 - .42 * f; sq.kick(-2.5 * f); fuerza.kick(-3 * f);
    // El sonido grave coincide con la deformación, no con el gesto de soltar.
    const punto = k.fase === 'suelta' && !k.nada && k.valores.at(-1) === 1;
    caeMasa(tactoMasa, f, suave, k.i === n, punto ? k.combo : 0);
    cam.shake = max(cam.shake, .42 * f); burst('flour', MX, MY + .04, MZ - .06, round(18 * f), { tam: .40 }); if (f > .8) { RIN?.M.pop(3.2); P.pop(-1.4); } }
  /** La tecla o el dedo, encima de la masa. */
  function ayuda(otra) {
    if (pista || !(o.nuevo || otra) || k.fase !== 'lista') return; const alterna = document.body.classList.contains('toggleHold');
    const p = parrafo(alterna ? (tactil ? 'Toca dos veces' : 'Pulsa <kbd>E</kbd> y repite') : tactil ? '<b>Tira</b> y suelta' : 'Mantén <kbd>E</kbd>', 200, 18), w = p.w + 34, h = p.h + 20, es = ancho / alto < .8, e = globo(w, h, { cola: es ? [0, h / 2 + 12] : [-w / 2 - 14, 4], anchoCola: 11, tueste: .15, grosor: 11, dibuja: (g, w, h) => p.pinta(g, (w - p.w) / 2, (h - p.h) / 2) }); pista = e;
    const se = nace({ g: e.g, paso(dt, t) { const s = toScreen(MX - (es ? 0 : .26), MY + (es ? -.02 : .10), MZ - (es ? .3 : 0)), b = abs(sin(t * 3)) * 6; e.en(s.x + (es ? 0 : (w / 2 + 14 + b) * K), s.y + (es ? h / 2 + 16 + b : 0) * K, 8); if (e.paso(dt, t)) quita(se); } });
  }

  // ---------- mando ----------
  const TIRA = new Set(['e', ' ', 'enter', 'a', 'd', 'w', 's', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown']);
  function press(key) {
    if ((!k.montado && !TIRA.has(key)) || k.fase === 'sale' || k.fase === 'fuera') return;
    if (key === 'escape') { while (k.i < n && !hecho) { cuenta[k.i].meta = .5; k.i++; } if (!hecho) moldea(true); return; }
    if (k.fase === 'moldea') { if (tf < .22) return; if (['a', 'arrowleft', 'd', 'arrowright', 'z', 'x', 'w', 's', 'arrowup', 'arrowdown'].includes(key)) return cambia(); if (['e', ' ', 'enter'].includes(key)) reparte(); return; }
    if (!TIRA.has(key)) return; const alterna = document.body.classList.contains('toggleHold');
    if (alterna && k.fase === 'tira') return suelta();
    if (k.fase === 'tira' || pendiente) return;
    tecla = key; lado = ['a', 'arrowleft'].includes(key) ? 1 : ['d', 'arrowright'].includes(key) ? -1 : 0;
    empieza('tecla');
  }
  function lift(key) {
    if (key !== tecla || document.body.classList.contains('toggleHold')) return;
    if (pendiente === 'tecla') pendiente = null;
    if (modo === 'tecla') suelta();
  }
  function toca(x, y) {
    if (document.body.classList.contains('toggleHold') && k.fase === 'tira') return suelta();
    if (k.fase === 'tira' || pendiente) return;
    x0 = x; y0 = y; lado = 0; empieza('quieto');
  }
  function mueve(x, y) {
    if (k.fase !== 'tira' || modo === 'tecla') return;
    const d = hypot(x - x0, y - y0), u = min(ancho, alto) * .34;
    // Un pequeño temblor al mantener pulsado no debe detener el estirado.
    const estira = max(0, d - 6) / u * 1.05;
    if (modo === 'quieto' && (d < 14 || estira < .30 * k.L)) return;
    modo = 'mano'; mano = estira; lado = clamp((x - x0) / u, -1, 1) * -.8;
  }
  function alza_() {
    if (document.body.classList.contains('toggleHold')) return;
    if (pendiente === 'quieto') pendiente = null;
    if (modo !== 'tecla') suelta();
  }
  function interrumpe() {
    pendiente = tecla = null;
    if (k.fase === 'tira') { k.r = k.e = 0; suelta(); }
  }
  telon(monta, { dir: 1, vel: 1.5 });
  return Object.assign(k, { tick, press, lift, toca, mueve, interrumpe, suelta: alza_, reparte, cambia, cierra() { desmonta?.(); desmonta = null; k.fase = 'fuera'; } });
}
