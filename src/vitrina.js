// La vitrina de casa. Arriba, un pan de cada receta que se tuesta según se
// domina; abajo, tres cajones: las galletas de los logros, el diario y el tarro
// de masa madre vieja, que es la que se lleva una cuando traspasa el obrador.
import { THREE, scene, clamp, lerp, Spring, burst, group, canvasTex, toScreen } from './gfx.js';
import { ponte } from './faena.js';
import { trasLaMano } from './cuerpo.js';
import { G, ocupa, asas, sinAsas, consejo, calla, v3, suave, alta, novato, hilo, anda, tactil } from './oficio.js';
import { pieza, geometria, materia } from './pueblo.js';
import { dicho } from './repisa.js';
import { LOGROS, BREADS, BREAD_ORDER, NEIGH, NEIGH_ORDER, MUE_ORDER } from './data.js';
import { ICON, XI } from './ui.js';
import { foto } from './enseres.js';
import { letra, granos } from './colgadero.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';

const { sin, cos, abs, min, max, PI, exp, random, hypot, floor, round } = Math;
const X0 = 59.4, HITOS = [16, 48, 120], ORO = new THREE.Color('#e6b273'), CRUDA = new THREE.Color('#fffdf6');
const FORMA = { v50: 'pan', venta1: 'pan', v200: 'pan', v1000: 'pan', toque: 'pan', rec5: 'pan', rec10: 'pan', rec16: 'pan', s10: 'estrella', s100: 'estrella', m3: 'estrella', racha: 'estrella', hornada: 'estrella', hornada3: 'estrella', huerta1: 'hoja', zurron: 'hoja', brillo: 'hoja', hacha: 'hoja', alm3: 'hoja', alm: 'hoja', h2: 'corazon', h5: 'corazon', regalo: 'corazon', gustos: 'corazon', cumple: 'corazon', gato: 'corazon', aupa: 'corazon', espalda: 'corazon', ob6: 'casa', ob12: 'casa', casa: 'casa', ratos: 'casa', equipo: 'casa', guiso1: 'casa', guisos: 'casa', foto1: 'pan', album: 'pan', pesca5: 'pez', patos: 'pez', patitos: 'pez', anio: 'luna', dial: 'luna', cestas: 'luna' };
/** Cincuenta galletas: diez por cinco. */
const COL = 10, FIL = 5, BLANCO = new THREE.Color('#ffffff'), TINTA = '#5a2f22', ROJA = '#c2452f';

// ---------- la bandeja de galletas ----------
function hazBandeja(S) {
  const g = group({ parent: scene }), d = new THREE.Object3D(), k = new THREE.Color(), por = {}, vistas = S.galletas ||= {}; pieza('bandejalog', { parent: g, s: [1, 1, 1.34], rol: 'fresco' });
  const L = LOGROS.map(([id], i) => { const f = FORMA[id] || 'redonda', l = por[f] ||= [], on = !!S.ach[id], q = { id, i, f, j: l.length, x: (i % COL - (COL - 1) / 2) * .186, z: (floor(i / COL) - (FIL - 1) / 2) * .204, gi: ((i * 2.7) % 1 - .5) * .55, on, nueva: on && !vistas[id], s: new Spring(0, 230, 13), bota: new Spring(1, 260, 10) }; q.c = q.g = on && !q.nueva ? 1 : 0; l.push(q); return q; }), M = {};
  for (const f in por) M[f] = ['g_' + f, 'gl_' + f].map(id => { const m = new THREE.InstancedMesh(geometria(id), materia('fresco'), por[f].length); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; g.add(m); return m; });
  d.rotation.order = 'XYZ';
  return {
    g, L, hechas: L.filter(q => q.on).length, nuevas: L.filter(q => q.nueva),
    paso(dt, sel) {
      for (const q of L) {
        q.s.t = q === sel ? 1 : 0; q.s.step(min(dt, .033)); q.bota.step(min(dt, .033)); const s = q.s.v, e = .50 * (1 + .62 * s) * clamp(q.bota.v, .5, 1.6), [a, b] = M[q.f]; if (q.hornea) { q.c = min(1, q.c + dt / .5); if (q.c > .7) { if (!q.g) { q.bota.kick(5); sfx('pop', { v: .3, pitch: 1.2 + (q.i % 5) * .06 }); } q.g = min(1, q.g + dt / .16); } }
        d.position.set(q.x, .024 + .13 * s, q.z + .03 * s); d.rotation.set(-PI / 2 + .52 * s, 0, q.gi * (1 - s * .8)); d.scale.setScalar(e); d.updateMatrix(); a.setMatrixAt(q.j, d.matrix); a.setColorAt(q.j, k.copy(CRUDA).lerp(ORO, q.c)); d.scale.setScalar(max(.0001, e * q.g)); d.updateMatrix(); b.setMatrixAt(q.j, d.matrix); b.setColorAt(q.j, BLANCO);
      }
      for (const f in M) for (const m of M[f]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    },
    cerca(x, y) { let m = null, b = 62; for (const q of L) { const w = g.localToWorld(v3(q.x, .04, q.z)), p = toScreen(w.x, w.y, w.z), e = hypot(p.x - x, p.y - y); if (e < b) { b = e; m = q; } } return m; },
    tira() { g.removeFromParent(); for (const f in M) for (const m of M[f]) m.dispose(); },
  };
}

// ---------- el diario ----------
const PW = 620, PH = 820;
function pagina(pinta, n) { let tx; const ya = () => { const c = tx.userData.g; c.clearRect(0, 0, PW, PH); hoja(c); }, hoja = (c) => { c.fillStyle = '#fdf3dc'; c.fillRect(0, 0, PW, PH); const s = c.createLinearGradient(n % 2 ? 0 : PW, 0, n % 2 ? 90 : PW - 90, 0); s.addColorStop(0, 'rgba(120,70,40,.30)'); s.addColorStop(1, 'rgba(120,70,40,0)'); c.fillStyle = s; c.fillRect(0, 0, PW, PH); c.strokeStyle = 'rgba(111,147,201,.20)'; c.lineWidth = 2; for (let y = 150; y < PH - 30; y += 54) { c.beginPath(); c.moveTo(34, y + 24); c.lineTo(PW - 34, y + 24); c.stroke(); } granos(c, PW, PH, .05); pinta(c, () => { ya(); tx.needsUpdate = true; }); }; tx = canvasTex(PW, PH, hoja); return tx; }
const titulo = (c, t) => { letra(c, t, PW / 2, 74, 60, { mano: 1, p: 700, c: ROJA, max: PW - 80 }); c.strokeStyle = ROJA; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 30; i++) c.lineTo(PW / 2 - 110 + i * 7.4, 112 + sin(i * 1.3) * 3); c.stroke(); };
const renglon = (c, i, a, b) => { const y = 176 + i * 54 * 1.5; letra(c, a, 44, y, 44, { mano: 1, p: 400, al: 'left' }); letra(c, String(b), PW - 44, y, 42, { al: 'right', c: TINTA }); };
const cuore = (c, x, y, s, si) => { c.beginPath(); c.moveTo(x, y + s * .9); c.bezierCurveTo(x - s * 1.5, y - s * .2, x - s * .6, y - s * 1.1, x, y - s * .3); c.bezierCurveTo(x + s * .6, y - s * 1.1, x + s * 1.5, y - s * .2, x, y + s * .9); c.fillStyle = si ? '#e0574a' : 'rgba(120,70,40,.16)'; c.fill(); };
function paginas(o) {
  const { S, R } = o, tot = Object.values(S.baked).reduce((a, b) => a + b, 0), mas = BREAD_ORDER.filter(id => S.baked[id]).sort((a, b) => S.baked[b] - S.baked[a]).slice(0, 5), D = o.datos;
  return [
    (c) => { titulo(c, 'Mi diario'); [['Días en Migas', S.day], ['Panes horneados', tot], ['Panes vendidos', S.total.sold], ['Monedas ganadas', S.total.earned], ['Hornadas', S.hornadas || 0], ['Renombre', D.renombre || '—'], ['Obrador número', (S.runs || 0) + 1]].forEach(([a, b], i) => renglon(c, i, a, b)); },
    (c, ya) => { titulo(c, 'Lo que más sale'); if (!mas.length) letra(c, 'Todavía nada.', PW / 2, 400, 50, { mano: 1, p: 400 }); const tope = S.baked[mas[0]] || 1; mas.forEach((id, i) => { const y = 206 + i * 122, f = foto(ICON[id], ya), l = max(46, 300 * S.baked[id] / tope); if (f) c.drawImage(f, 34, y - 58, 116, 116); c.fillStyle = '#d58f45'; c.beginPath(); c.roundRect(168, y - 22, l, 46, 23); c.fill(); c.strokeStyle = '#fbe0ae'; c.lineWidth = 6; c.lineCap = 'round'; for (let x = 192; x < 168 + l - 22; x += 38) { c.beginPath(); c.moveTo(x, y + 9); c.lineTo(x + 15, y - 9); c.stroke(); } letra(c, String(S.baked[id]), 168 + l + 16, y + 2, 38, { al: 'left' }); }); },
    (c, ya) => { titulo(c, 'Los de siempre'); NEIGH_ORDER.forEach((id, i) => { const y = 190 + i * 88, f = foto(XI.face[id]?.[D.cariño(id) > 2 ? 'happy' : 'idle'], ya); if (f) c.drawImage(f, 40, y - 44, 88, 88); letra(c, NEIGH[id].n, 146, y + 2, 42, { mano: 1, p: 400, al: 'left', max: 190 }); for (let k = 0; k < 5; k++) cuore(c, 362 + k * 46, y - 2, 17, k < D.cariño(id)); }); },
    (c, ya) => { titulo(c, 'Mis ratitos'); MUE_ORDER.forEach((id, i) => { const x = 118 + (i % 3) * 192, y = 246 + floor(i / 3) * 208, f = foto(XI.mue[id], ya), n = S.ratos?.[id] || 0; c.save(); if (!S.home[id]) c.globalAlpha = .16; if (f) c.drawImage(f, x - 76, y - 84, 152, 152); c.restore(); if (S.home[id]) letra(c, '×' + n, x, y + 86, 36, { c: n ? TINTA : '#b79a80' }); }); },
    (c) => { titulo(c, 'El obrador'); [['Recetas', `${S.recipes.length} de ${BREAD_ORDER.length}`], ['Obras', D.obras], ['Muebles', `${D.comodo} de ${MUE_ORDER.length}`], ['Gente a sueldo', Object.keys(S.staff).filter(k => S.staff[k]).length], ['Masa madre vieja', S.pm ? `${S.pm} cuch.` : '—'], ['Logros', `${LOGROS.filter(l => S.ach[l[0]]).length} de ${LOGROS.length}`]].forEach(([a, b], i) => renglon(c, i, a, b)); },
    (c, ya) => { titulo(c, 'Recuerdos'); const f = S.foto && foto(S.foto, ya); c.save(); c.translate(PW / 2, 380); c.rotate(-.045); c.shadowColor = 'rgba(80,40,20,.4)'; c.shadowBlur = 18; c.shadowOffsetY = 8; c.fillStyle = '#fffaf0'; c.fillRect(-238, -176, 476, 370); c.shadowColor = 'transparent'; c.fillStyle = '#ead7b6'; c.fillRect(-216, -154, 432, 270); if (f) c.drawImage(f, -216, -154, 432, 270); letra(c, f ? 'la última Hornada' : 'aún sin foto', 0, 156, 42, { mano: 1, p: 400 }); c.fillStyle = 'rgba(240,200,120,.75)'; c.fillRect(-60, -200, 120, 42); c.restore(); letra(c, D.recuerdos ? 'Abrir el álbum' : 'El álbum está por estrenar', PW / 2, 700, 50, { mano: 1, p: 700, c: D.recuerdos ? ROJA : '#a98a70' }); },
  ].map(pagina);
}
function hazLibro(o) {
  const g = group({ parent: scene }), A = .52, H = A * PH / PW, T = paginas(o), N = T.length / 2, mt = [0, 1, 2, 3].map(() => new THREE.MeshStandardMaterial({ roughness: .9 })); let s = 0, va = null;
  const lado = (l, m) => { const q = new THREE.PlaneGeometry(A, H, 10, 1), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / A + .5, d = l > 0 ? u : 1 - u; p.setX(i, l > 0 ? u * A : (u - 1) * A); p.setZ(i, .050 * sin(min(1, d * 1.25) * PI * .8)); } q.computeVertexNormals(); const k = new THREE.Mesh(q, m); k.receiveShadow = true; return k; };
  const iz = lado(-1, mt[0]), de = lado(1, mt[1]), piv = new THREE.Group(), fr = lado(1, mt[2]), tr = lado(-1, mt[3]); tr.rotation.y = PI; piv.add(fr, tr); piv.visible = false; piv.position.z = .006; const tapa = new THREE.Mesh(new THREE.BoxGeometry(A * 2 + .06, H + .06, .02), new THREE.MeshStandardMaterial({ color: '#b5342b', roughness: .55 })); tapa.position.z = -.022; tapa.castShadow = true; g.add(tapa, iz, de, piv);
  const pon = () => { mt[0].map = T[s * 2]; mt[1].map = T[s * 2 + 1]; for (const m of mt) m.needsUpdate = true; }; pon();
  return {
    g, get s() { return s; }, get n() { return N; }, get va() { return !!va; },
    pasa(d) { if (va || s + d < 0 || s + d >= N) return false; const n = s + d; mt[2].map = T[(d > 0 ? s : n) * 2 + 1]; mt[3].map = T[(d > 0 ? n : s) * 2]; if (d > 0) mt[1].map = T[n * 2 + 1]; else mt[0].map = T[n * 2]; for (const m of mt) m.needsUpdate = true; va = { d, n, k: 0 }; piv.visible = true; sfx('page', { v: .7, pitch: .95 + n * .05 }); return true; },
    paso(dt) { if (!va) return; va.k = min(1, va.k + dt / (reduced() ? .12 : .48)); const k = suave(va.k); piv.rotation.y = -PI * (va.d > 0 ? k : 1 - k); if (va.k >= 1) { s = va.n; va = null; piv.visible = false; pon(); } },
    tira() { g.removeFromParent(); g.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); for (const t of T) t.dispose(); },
  };
}

/** o: { W, S, R, datos, progreso(id), traspaso:{puede,cuanto,va()}, recuerdos(), fin(luego) } */
export function abreVitrina(o) {
  const { W, S } = o, P = G.pan, h = W.home, al = alta(), panes = [], e = Array(19).fill(0), caj = h.cajones, cz = caj.map(c => c.position.z), ab = caj.map(() => new Spring(0, 120, 14)); for (const b of h.trophies.children) if (b.userData.i != null) { panes[b.userData.i] = b; b.userData.p0 = b.position.clone(); b.userData.r0 = b.rotation.y; b.userData.toc = new Spring(1, 280, 11); }
  let F, t = 0, modo = 'llega', it = null, sel = max(0, panes.findIndex(Boolean)), vista = 'panes', va = null, voz = null, B = null, L = null, J = null, gal = null, pulso = 0, fijo = false, luego = null, dicho1 = -1;
  const vivos = [], dentro = [], LUG = [al ? 61.02 : 61.15, -4.96], CEN = [X0, -4.86], sale = v3(), pos = v3(), a = v3();
  // En vertical también se la ve: el mueble se encoge un poco para que quepan los dos.
  const VIS = al ? { panes: [59.6, 2.2, -.9, 59.92, 1.36, -5.7, 1.80, 3.12], cajon: [59.4, 3.5, -1.6, 59.42, .70, -5.5, 1.36, 2.4], bandeja: [59.4, 2.35, -.9, 59.4, .98, -4.4, .80, 1.55], libro: [59.4, 1.9, -.6, 59.4, 1.04, -4.2, .62, 1.20], tarro: [59.9, 1.8, -1.0, 59.4, 1.05, -4.5, .74, 1.35] }
    : { panes: [59.0, 2.35, -.9, 59.66, 1.47, -5.7, 2.52, 1.42], cajon: [59.1, 3.7, -1.7, 59.75, .66, -5.5, 2.06, 1.16], bandeja: [59.4, 2.45, -.9, 59.4, .92, -4.4, 1.50, .845], libro: [59.4, 1.9, -.6, 59.4, 1.06, -4.2, 1.24, .70], tarro: [59.9, 1.8, -1.0, 59.4, 1.10, -4.5, 1.32, .745] }, CL = ['x', 'y', 'z', 'mx', 'my', 'mz', 'ancho', 'alto'], VER = [X0, 1.4, -5.6, 1.3];
  let agacha = 0, ronda0 = 0; const toc = new Spring(0, 260, 12), cu = ocupa({ guion: (p, ch, dt) => { p.cr += .17 * agacha; p.lx += .50 * agacha; p.kx += .10 * agacha; if (modo === 'panes' && P.manosA) { trasLaMano(p, ch, H[0], dt, .7); p.kz += .05 * sin(t * 1.3); p.hz += .05 * sin(t * .9); p.sq += .04 * toc.v; } if (modo === 'bandeja' || modo === 'libro') { p.hz += .06 * sin(t * 1.2); p.px += .015 * sin(t * 1.2); } if (modo === 'bandeja') { p.kx += .10; p.sq += .008 * sin(t * 2.2); } if (modo === 'tarro') p.kz += .06 * sin(t * 24) * pulso; } }), H = cu.H;
  const di = (html, punta, l = 1) => { if (voz) voz.fuera(); voz = html ? dicho(html, punta, { lado: l, pitch: .9, mudo: 1 }) : null; if (voz) vivos.push(voz); };

  // ---- los panes ----
  const deSel = () => sel < 16 ? (panes[sel] ? panes[sel].getWorldPosition(a) : a.set(X0 + (sel % 4 - 1.5) * .545, .16 + [2, 1.5, 1, .5][floor(sel / 4)], -5.72)) : caj[sel - 16].getWorldPosition(a);
  function cuenta() {
    if (dicho1 === sel) return; dicho1 = sel; const l = sel < 16 ? sel % 4 < 2 ? -1 : 1 : 1, en = () => { const q = deSel(); return sel < 16 ? toScreen(q.x, q.y + .30, q.z + .1) : toScreen(q.x - .31, q.y + .10, q.z + .08); };
    if (sel >= 16) return di([`<b>Galletas</b><br>${LOGROS.filter(x => S.ach[x[0]]).length} de ${LOGROS.length}`, '<b>Diario</b>', '<b>Masa madre vieja</b>'][sel - 16], en, l);
    const id = BREAD_ORDER[sel]; if (!panes[sel]) return di('Aquí cabe otro pan.', en, l); const n = S.baked[id] || 0, m = o.maestria(id);
    di(`<b>${BREADS[id].n}</b><br>${m > 2 ? `${n} hechas, ya con los ojos cerrados` : n ? `${n} de ${HITOS[m]}` : 'Por estrenar'}`, en, l);
  }
  const elige = (n) => { if (n === sel || n < 0 || n > 18) return; sel = n; sfx('tick', { pitch: sel < 16 ? 1 + (sel % 4) * .05 : .8 }); cuenta(); };
  const cual = () => { let m = -1, b = 96; const de = sel; for (let i = 0; i < 19; i++) { sel = i; const q = deSel(), p = toScreen(q.x, q.y + (i < 16 ? .10 : 0), q.z + .15), d = hypot(p.x - F.px, p.y - F.py); if (d < b) { b = d; m = i; } } sel = de; return m; };
  function toca() {
    if (sel >= 16) return abre(sel - 16); const b = panes[sel], id = BREAD_ORDER[sel]; if (!b) { sfx('no', { v: .5 }); return; }
    // Un pan bien hecho suena a hueco.
    const m = o.maestria(id), q = deSel(); b.userData.toc.kick(-4); toc.kick(5); setTimeout(() => toc.kick(5), 130); [0, .13].forEach((s, i) => setTimeout(() => { sfx('knock', { v: .5, pitch: .8 + m * .16 + i * .05 }); }, s * 1000)); burst('crumb', q.x, q.y + .12, q.z + .16, 2 + m * 2, { tam: .35, spread: .12 }); if (m > 2) note(7, .10); P.di(m > 1 ? 'happy' : 'wink', .8);
  }

  // ---- los cajones ----
  /** Lo que se saca del cajón va del cajón a las manos y de las manos al cajón. */
  const COSA = [() => { B = hazBandeja(S); gal = B.L.find(q => q.nueva) || B.L.find(q => !q.on) || B.L[0]; return { g: B.g, p: [X0, .60, -4.20], rx: .62, s: .64 }; }, () => { L = hazLibro(o); return { g: L.g, p: [X0, .86, -4.20], rx: -.30, s: 1 }; }, () => { J = group({ parent: scene }); pieza('tarrovieja', { parent: J, s: 1.35, rol: 'fresco' }); return { g: J, p: [X0, .60, -4.36], rx: .06, s: 1 }; }];
  let C = null, cual0 = 0; const MODO = ['bandeja', 'libro', 'tarro'];
  function abre(i) {
    if (modo !== 'panes') return; modo = 'saca'; cual0 = i; di(''); sinAsas(); calla(); ab[i].t = 1; sfx('sweep', { v: .6, pitch: .8 }); cu.suelta();
    it = hilo((function* () {
      caj[i].getWorldPosition(sale); const w = anda([CEN], .45, PI + (sale.x - X0) * -.5); vista = MODO[i]; yield (dt) => w(dt); caj[i].getWorldPosition(sale); ronda0 = Math.atan2(sale.x - P.x, sale.z - P.z); H[0].set(sale.x - .16, sale.y + .06, sale.z + .10); H[1].set(sale.x + .16, sale.y + .06, sale.z + .10); if (Math.cos(P.yaw) < 0) [H[0], H[1]] = [H[1], H[0]]; P.goma = .4; cu.coge(); const q0 = t; if (!reduced()) yield () => (agacha = suave((t - q0) / .18)) >= 1; C = COSA[i](); C.k = 0; dentro.forEach((d, j) => { if (d.i === i) d.g.visible = false; }); sfx('whoosh', { v: .35 }); cu.coge();
      yield (dt) => (C.k = min(1, C.k + dt / (reduced() ? .15 : .56)), agacha = max(0, agacha - dt / .22), C.k) >= 1; agacha = 0; sfx('place', { v: .5 }); ab[i].t = 0; modo = MODO[i]; P.di('happy', 1.2);
      asas([{ tx: 'Guardar', te: 'Q', claro: 1, fn: guarda }], ['Bandeja de logros.', 'El diario.', 'El tarro de masa madre vieja.'][i]);
      if (i === 0) { const n = B.nuevas; if (n.length) { P.di('wow', 1.6); for (const [k, q] of n.entries()) { q.hornea = 1; S.galletas[q.id] = 1; if (k < 12) note([0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19][k], .10); yield F.mano ? .02 : max(.04, .22 - n.length * .02); } gal = n[0]; } cuentaGal(); if (novato('galletas', 1)) consejo(tactil ? 'Toca una y te digo cuál es.' : 'Con las flechas, de una en una.', 4); }
      if (i === 1 && novato('diario', 1)) consejo(tactil ? 'Desliza para pasar la hoja.' : 'Con <b>←</b> <b>→</b> se pasa la hoja.', 4);
      if (i === 2) cuentaTarro();
    })());
  }
  function guarda() {
    if (!MODO.includes(modo)) return; const i = cual0; modo = 'mete'; di(''); sinAsas(); calla(); ab[i].t = 1; fijo = false; pulso = 0; sfx('whoosh', { v: .3, pitch: .8 });
    it = hilo((function* () { yield (dt) => (C.k = max(0, C.k - dt / (reduced() ? .12 : .44)), agacha = suave((.45 - C.k) / .45), C.k) <= 0; tiraCosa(); cu.suelta(); agacha = 0; P.act('sacude'); ab[i].t = 0; vista = 'panes'; sfx('thud', { v: .35, pitch: 1.3 }); const w = anda([LUG], .5, -PI / 2 + .8); yield (dt) => w(dt); cu.coge(); vuelve(); })());
  }
  const tiraCosa = () => { B?.tira(); L?.tira(); J?.removeFromParent(); B = L = J = C = null; for (const d of dentro) d.g.visible = true; };
  function vuelve() { modo = 'panes'; dicho1 = -1; cuenta(); asas([{ tx: 'Cerrar', te: 'Q', claro: 1, fn: () => F.deja() }], 'La vitrina de casa.'); }
  function cuentaGal() { const q = gal, [id, n, d, p] = LOGROS[q.i], g = o.progreso(id), en = () => { const w = B.g.localToWorld(v3(q.x, .20, q.z - .02)); return toScreen(w.x, w.y + .05, w.z); }; di(`<b>${n}</b><br>${d}${q.on ? '' : g && g[1] > 1 ? `. <small>${min(g[0], g[1])} de ${g[1]}</small>` : ''}. <small>${p} monedas</small>`, en, q.i % COL < COL / 2 ? -1 : 1); }
  const eligeGal = (q) => { if (!q || q === gal) return; gal = q; sfx('tick', { pitch: .9 + (q.i % COL) * .035 }); cuentaGal(); };
  function cuentaTarro() {
    const T = o.traspaso, en = () => toScreen(X0 + .1, 1.50, -4.36), tengo = S.pm ? `<small>Con ${S.pm === 1 ? 'una cucharada' : S.pm + ' cucharadas'}, tu pan vale un ${S.pm * 6} % más y todo va un ${S.pm * 4} % más rápido.</small> ` : '';
    di(T.puede ? `Si traspasas el obrador, te llevas <b>${T.cuanto} ${T.cuanto === 1 ? 'cucharada' : 'cucharadas'}</b>. ${tactil ? 'Deja el dedo' : 'Mantén <b>E</b>'}.` : `${tengo}Cuando celebres la Hornada en este obrador, podrás llevarte la masa a otro.`, en, 1);
  }

  return ponte({
    nombre: 'vitrina', vista: Object.fromEntries([...CL.map((c, i) => [c, VIS.panes[i]]), ['luz', [59.1, 2.7, -3.5]], ['luzA', VIS.panes.slice(3, 6)], ['luzK', -.26], ['ver', VER]]), entra: .6, limpio: true,
    empieza(f) {
      F = f; F.estado = () => ({ modo, sel, hoja: L?.s, gal: gal?.id, hechas: B?.hechas, pulso: +pulso.toFixed(2) }); va = anda([LUG], .55, -PI / 2 + .8);
      // Lo que asoma al entreabrir cada cajón.
      const mete = (i, id, p, r, s, c) => { const g = group({ parent: caj[i], p, r, s }); if (c) { const m = new THREE.InstancedMesh(geometria(id), materia('fresco'), 1); m.setMatrixAt(0, new THREE.Matrix4()); m.setColorAt(0, new THREE.Color(c)); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; g.add(m); pieza(id.replace('g_', 'gl_'), { parent: g, rol: 'fresco' }); } else pieza(id, { parent: g, rol: 'fresco' }); dentro.push({ i, g }); };
      [['g_estrella', -.17, -.12, .4], ['g_corazon', .02, -.20, -.3], ['g_pan', .18, -.10, .9], ['g_pez', -.05, -.05, 2], ['g_casa', .14, -.26, 1.2]].forEach(([id, x, z, r], k) => mete(0, id, [x, -.06 + k * .012, z], [-PI / 2 + .25, 0, r], .74, '#e6b273'));
      mete(1, 'libreta', [0, -.05, -.16], [-PI / 2 + .12, 0, .25], .20); mete(2, 'tarrovieja', [0, -.10, -.18], [0, .4, 0], .52);
    },
    paso(f, dt) {
      t += dt; if (modo === 'panes') vista = sel >= 16 ? 'cajon' : 'panes'; const q = 1 - exp(-dt * (reduced() ? 40 : 6)); VIS[vista].forEach((x, i) => { F.vista[CL[i]] += (x - F.vista[CL[i]]) * q; }); F.vista.ver = vista === 'panes' || vista === 'cajon' ? VER : null;
      if (modo === 'llega' && va(dt)) { P.speed = 0; cu.coge(); vuelve(); if (novato('vitrina', 1)) consejo(tactil ? 'Toca un pan, o tira de un cajón.' : 'Flechas para mirar y <b>E</b> para tocar.', 4.5); }
      if (it?.(dt)) it = null; for (const d of [...vivos]) if (d.paso(dt, t)) { d.tira(); vivos.splice(vivos.indexOf(d), 1); if (voz === d) voz = null; }
      // Panes que se asoman y cajones que se entreabren.
      panes.forEach((b, i) => { if (!b) return; const u = b.userData, si = modo === 'panes' && sel === i ? 1 : 0; e[i] += (si - e[i]) * (1 - exp(-dt * 12)); u.toc.step(min(dt, .033)); const k = e[i], s = .90 * (1 + .16 * k); b.position.set(u.p0.x, u.p0.y + .035 * k + .010 * k * sin(t * 3), u.p0.z + .14 * k); b.rotation.y = u.r0 + .28 * k * sin(t * 1.4); b.scale.set(s * (2 - u.toc.v), s * u.toc.v, s * (2 - u.toc.v)); });
      caj.forEach((c, i) => { const s = ab[i], si = modo === 'panes' && sel === 16 + i; if (modo === 'panes') s.t = si ? .80 : 0; s.step(min(dt, .033)); c.position.z = cz[i] + .40 * clamp(s.v, 0, 1.05); });
      // Lo que Pan tiene en las manos.
      if (C) { const k = suave(C.k), an = lerp(ronda0, 0, k), r = lerp(Math.hypot(sale.x - P.x, sale.z - P.z), C.p[2] - P.z, k); pos.set(...C.p); /* gira con ella, del cajón al frente */ C.g.position.set(P.x + sin(an) * r + (C.p[0] - P.x) * k, lerp(sale.y, C.p[1], k) + .22 * sin(PI * k) + (modo === 'bandeja' ? .006 * sin(t * 2.2) : 0), P.z + Math.cos(an) * r); if (k < 1) P.yaw = P.yawTo = an; C.g.rotation.set(C.rx * k, an, 0, 'YXZ'); C.g.scale.setScalar(max(.05, lerp(.18, C.s, k))); C.g.updateMatrixWorld(true); }
      if (B) { B.paso(dt, modo === 'bandeja' ? gal : null); B.g.localToWorld(H[0].set(-1.05, .02, -.16)); B.g.localToWorld(H[1].set(1.05, .02, -.16)); P.goma = .6; P.mirada = [clamp((gal.x) * .25, -.2, .2), .22, gal.x * .5, .8]; }
      else if (L) { L.paso(dt); L.g.localToWorld(H[0].set(-.585, -.20, -.05)); L.g.localToWorld(H[1].set(.585, -.20, -.05)); P.goma = .4; P.mirada = [0, .16, 0, .7]; }
      else if (J) { const man = modo === 'tarro' && (F.mano || fijo) && o.traspaso.puede; pulso = clamp(pulso + (man ? dt / 1.5 : -dt * 1.6), 0, 1); J.position.x += sin(t * 46) * .010 * pulso; J.position.y += abs(sin(t * 23)) * .016 * pulso; J.scale.set(1 + .05 * pulso, 1 + .10 * pulso, 1 + .05 * pulso); if (man && random() < dt * 14) { sfx('squish', { v: .25, pitch: .7 + pulso * .8 }); burst('flour', X0, 1.42, -4.34, 1, { tam: .4 }); } J.localToWorld(H[0].set(-.31, .20, .05)); J.localToWorld(H[1].set(.31, .20, .05)); P.goma = .3; P.mirada = [0, .30, 0, .8]; if (pulso >= 1 && modo === 'tarro') { modo = 'fin'; luego = 'traspaso'; sfx('perfect'); F.deja(); } }
      else if (modo === 'saca') P.mirada = null; else { toc.step(min(dt, .033)); const q = deSel(); P.goma = .1; const dx = q.x - P.x, dy = q.y + .1 - 1.0, dz = q.z - P.z, l = hypot(dx, dy, dz) || 1; H[0].set(P.x - .22 + dx / l * (.40 + .05 * toc.v), .92 + dy / l * (.40 + .05 * toc.v), P.z - .14 + dz / l * (.40 + .05 * toc.v)); H[1].set(P.x + .27, .60, P.z + .26); const an = Math.atan2(dx, dz) - P.yaw; if (modo === 'panes') P.mirada = [clamp(Math.atan2(sin(an), cos(an)), -.55, .55), clamp(-dy * .35, -.3, .4), -.4, clamp(-dy * .5, -.6, .7)]; else P.mirada = null; }
    },
    pulsa() {
      calla(); if (modo === 'panes') { if (F.dedo != null) { const n = cual(); if (n < 0) return; if (n !== sel) { elige(n); if (n < 16) toca(); return; } } return toca(); }
      if (modo === 'bandeja') { if (F.dedo != null) { const q = B.cerca(F.px, F.py); if (q) { eligeGal(q); q.bota.kick(3); } } else gal.bota.kick(4), sfx('knock', { v: .25, pitch: 1.7 }); return; }
      if (modo === 'libro') { F.x0 = F.dedo == null ? null : F.px; if (F.dedo == null) { if (L.s === L.n - 1) return album(); L.pasa(1); } return; }
      if (modo === 'tarro' && G.conmuta) fijo = !fijo;
    },
    suelta() { if (modo === 'libro' && F.x0 != null) { const d = F.px - F.x0; F.x0 = null; if (F.dedo === undefined) return; if (abs(d) > 36) L.pasa(d < 0 ? 1 : -1); else if (F.py > 0) { const der = F.px > innerWidth / 2; if (der && L.s === L.n - 1) album(); else L.pasa(der ? 1 : -1); } } },
    tecla(f, k) {
      const dx = { arrowleft: -1, a: -1, arrowright: 1, d: 1 }[k] || 0, dy = { arrowup: -1, w: -1, arrowdown: 1, s: 1 }[k] || 0; if (!dx && !dy) return false;
      if (modo === 'panes') { calla(); if (sel >= 16) { if (dx) elige(clamp(sel + dx, 16, 18)); else if (dy < 0) elige([12, 13, 15][sel - 16]); } else { const c = sel % 4, r = floor(sel / 4); if (dx) elige(r * 4 + clamp(c + dx, 0, 3)); else if (r + dy > 3) elige(16 + [0, 1, 1, 2][c]); else if (r + dy >= 0) elige((r + dy) * 4 + c); } }
      if (modo === 'bandeja') { const c = gal.i % COL, r = floor(gal.i / COL); eligeGal(B.L[clamp(r + dy, 0, FIL - 1) * COL + clamp(c + dx, 0, COL - 1)]); }
      if (modo === 'libro' && dx) L.pasa(dx);
      return true;
    },
    mueve() { if (F.dedo != null) return; if (modo === 'panes') { const n = cual(); if (n >= 0) elige(n); } if (modo === 'bandeja') eligeGal(B.cerca(F.px, F.py)); },
    acaba() {
      sinAsas(); calla(); for (const d of vivos) d.tira(); vivos.length = 0; tiraCosa(); for (const d of dentro) d.g.removeFromParent(); caj.forEach((c, i) => { c.position.z = cz[i]; }); for (const b of panes) if (b) { b.position.copy(b.userData.p0); b.rotation.y = b.userData.r0; b.scale.setScalar(.90); }
      cu.deja(); P.apea = true; P.x = LUG[0]; P.z = LUG[1] + .1; o.fin?.(luego);
    },
  });
  function album() { if (!o.datos.recuerdos) { sfx('no', { v: .5 }); return; } luego = 'album'; F.deja(); }
}
