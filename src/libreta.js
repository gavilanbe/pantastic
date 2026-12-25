// La libreta de Pan por dentro: qué hay en cada hoja. La forma se la da el
// vestidor (vestidos.js) y las figuras salen del muestrario; aquí van el hueco,
// la letra y lo que se lee en voz alta.
import { THREE } from './gfx.js';
import { nace, muere, px, py, lente } from './colgadero.js';
import { obra } from './obra.js';
import { SECO } from './viste.js';
import { reduced } from './feel.js';
import { capa } from './capa.js';
import { sfx } from './audio.js';
import { LOGROS, RADIO, UPG, UPG_ORDER, CAPS, REP } from './data.js';
import { coin } from './ui.js';
import { estampa, tachon } from './notas.js';
export { deQue } from './muestrario.js';

const { min, max, round, sin, cos, PI } = Math, parte = (p) => p ? THREE.MathUtils.clamp(p[0] / p[1], 0, 1) : 0;
/** El hueco de una figura del muestrario. `t`: 0 cruda, 1 cocida. */
export const fg = (id, t = 1, cls = '', mas = '') => `<i class="fg ${cls}" data-f="${id}" data-t="${(+t).toFixed(3)}" ${mas}></i>`;
/** La maestría de un pan: tres piezas, de masa las que faltan. */
export const maestria = (n) => `<span class="van tres" data-n="3" data-hay="${n}" role="img" aria-label="Maestría ${n} de 3"></span>`;

/** Cinco galletas de corazón: las que hay, horneadas. */
export const corazones = (n, de = 5) => `<div class="hearts" role="img" aria-label="${n} de ${de} corazones">${Array.from({ length: de }, (_, i) => fg('c:corazon', i < n ? 1 : 0, '', 'data-gira="0"')).join('')}</div>`;

// ---------- las pestañas ----------
let ultima = null;
/** Cada pestaña asoma con su cosa. De pie van abajo, donde llega el pulgar, y solo dice su nombre la que está abierta. */
export function visteLibreta(sh, sigue) {
  const orden = [...sh.querySelectorAll('.btab')].map(b => b.dataset.tab), va = orden.indexOf(sh.dataset.section) - orden.indexOf(ultima); if (sigue && ultima && va) pasaHoja(sh, Math.sign(va)); ultima = sh.dataset.section;
  for (const b of sh.querySelectorAll('.btab')) { const n = b.textContent.trim(), nuevo = b.querySelector('.dot'); b.innerHTML = `${fg('t.' + b.dataset.tab, 1, '', 'data-gira="0"')}<span class="n">${n}</span>${nuevo ? '<i class="dot"></i>' : ''}`; b.title = n; b.setAttribute('aria-label', n + (nuevo ? ', con algo nuevo' : '')); }
  sh.querySelectorAll('.day.past').forEach((el, i) => tachon(el, i + 1));
}

// ---------- pasar la hoja ----------
/**
 * Cambiar de pestaña es pasar una hoja: se levanta por la esquina, se comba, cae al otro
 * lado, y lo de la página nueva asoma según queda al aire. Echada gira sobre las anillas;
 * de pie, hacia arriba, como un bloc.
 */
function pasaHoja(sh, dir) {
  if (reduced() || SECO) return; const N = 22, A = sh.querySelector('.bpage.l'), B = sh.querySelector('.bpage.r'), geo = new THREE.BufferGeometry(), P = new Float32Array((N + 1) * 6), Q = new Float32Array((N + 1) * 6), I = [], S = new Float32Array(N + 1), Z = new Float32Array(N + 1);
  for (let i = 0; i < N; i++) I.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); geo.setIndex(I); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('aQ', new THREE.BufferAttribute(Q, 3));
  const mt = obra('rayado', { c1: '#fff8e8', c2: '#f3e3c0', t: 27, s: 2, doble: 1, comba: 0 }), pinta = mt.onBeforeCompile, clave = mt.customProgramCacheKey; mt.onBeforeCompile = (s) => { pinta(s); s.vertexShader = 'attribute vec3 aQ;\n' + s.vertexShader.replace('vP=position;', 'vP=aQ;'); }; mt.customProgramCacheKey = () => clave() + 'q';
  const m = new THREE.Mesh(geo, mt), g = new THREE.Group(); m.frustumCulled = false; m.castShadow = true; g.add(m); let t = 0, cayo = 0, eje = 0, hueco = 0, onda = 0;
  /** Deja a la vista solo la franja [a, b] de una página. */
  const franja = (el, R, pie, a, b) => { const z = R.width / el.offsetWidth || 1, x = ((a - (pie ? R.top : R.left)) / z).toFixed(1), y = (((pie ? R.bottom : R.right) - b) / z).toFixed(1); el.style.clipPath = pie ? `inset(${x}px -60px ${y}px -60px)` : `inset(-40px ${y}px -40px ${x}px)`; };
  const libre = (el, x, y) => { const p = el.closest('.bpage'); if (!p || p === el) return true; const s = ((yo.pie ? y : x) - eje) * dir; return s > 0 ? s > hueco : -s < onda; };
  const yo = nace({ g, fijo: () => 1, fin() { geo.dispose(); mt.dispose(); if (capa.pasa === libre) capa.pasa = null; A.style.clipPath = B.style.clipPath = ''; }, paso(dt) {
    if (!sh.isConnected || !sh.classList.contains('vestido') && t > .2) return muere(yo); t += min(dt, .034) / .38; const a = A.getBoundingClientRect(), b = B.getBoundingClientRect(), pie = yo.pie = b.bottom <= a.top + 2, D = lente.position.z, z0 = -13, k = (D - z0) / D;
    const [mas, menos] = pie ? [a, b] : [b, a], largo = (r) => pie ? r.height : r.width; eje = pie ? (b.bottom + a.top) / 2 : (a.right + b.left) / 2; const W = largo(dir > 0 ? mas : menos) + (largo(dir > 0 ? menos : mas) - largo(dir > 0 ? mas : menos)) * min(1, t), c0 = pie ? a.left : a.top, c1 = pie ? a.right : a.bottom; mt.userData.u.uM.value.set(pie ? (c1 - c0) / 2 : W / 2, pie ? W / 2 : (c1 - c0) / 2);
    let s = 0, z = 0; hueco = 0; for (let i = 0; i <= N; i++) { const u = i / N, q = THREE.MathUtils.clamp(t * 1.6 - .6 * (1 - u), 0, 1), an = PI * q * q * (3 - 2 * q); if (i) { s += cos(an) / N; z += sin(an) / N; } S[i] = s * W; Z[i] = z * W * .46; hueco = max(hueco, S[i] * (1 + Z[i] / D)); }
    for (let i = 0; i <= N; i++) for (let j = 0; j < 2; j++) { const o = (i * 2 + j) * 3, e = eje + S[i] * dir, c = j ? c1 : c0, x = pie ? c : e, y = pie ? e : c; P[o] = px(x) * k; P[o + 1] = py(y) * k; P[o + 2] = z0 + Z[i]; Q[o] = pie ? (j - .5) * (c1 - c0) : (i / N - .5) * W * dir; Q[o + 1] = pie ? (.5 - i / N) * W * dir : (.5 - j) * (c1 - c0); }
    geo.attributes.position.needsUpdate = geo.attributes.aQ.needsUpdate = true; geo.computeVertexNormals(); m.visible = t < 1; if (t >= .92 && !cayo++) sfx('base', { v: .22, pitch: 1.7 });
    onda = W * THREE.MathUtils.clamp((t - .78) / .42, 0, 1); const sale = dir > 0 ? mas : menos, cae = dir > 0 ? menos : mas, el = (r) => r === a ? A : B; if (dir > 0) { franja(el(sale), sale, pie, eje + hueco, 1e4); franja(el(cae), cae, pie, eje - onda, 1e4); } else { franja(el(sale), sale, pie, -1e4, eje - hueco); franja(el(cae), cae, pie, -1e4, eje + onda); }
    if (t >= 1.25) muere(yo);
  } }); capa.pasa = libre; yo.pie = false; onda = 0; hueco = 1e5;
}

// ---------- los logros ----------
/** La lata de los logros: cincuenta figuras de masa que se van cociendo según se acercan. */
export function hojaLogros(S, prog) {
  const n = LOGROS.filter(l => S.ach[l[0]]).length;
  return {
    list: LOGROS.map(l => l[0]), left: `<h2>Logros <small>${n} de ${LOGROS.length}</small></h2>
      <div class="thumbs lata seis scroll">${LOGROS.map(([id, nom]) => { const on = !!S.ach[id], t = on ? 1 : min(.96, parte(prog(id))); return `<button class="th logro ${on ? 'hecho' : ''}" data-id="${id}" aria-label="${nom}${on ? ', hecho' : ''}">${fg('l.' + id, t)}${!on && RADIO.some(r => r.need === id) ? fg('c:nota', 1, 'nota') : ''}</button>`; }).join('')}</div>`,
  };
}
export function fichaLogro(S, id, prog, abiertas) {
  const [, nom, que, da] = LOGROS.find(l => l[0] === id), on = !!S.ach[id], p = prog(id), i = RADIO.findIndex(r => r.need === id), st = RADIO[i];
  return `<div class="det logrado"><div class="big"><div class="doily">${fg('l.' + id, on ? 1 : min(.96, parte(p)), '', 'data-gira="1"')}</div><div><h3>${nom}</h3><div class="ds">${que}.</div></div></div>
    <div class="marcador">${on ? estampa('HECHO', 'verde', id.length) : p ? `<div class="minibar"><i style="width:${round(parte(p) * 100)}%"></i></div><b>${min(p[0], p[1])} de ${p[1]}</b>` : '<span class="ds">Aún por conseguir.</span>'}</div>
    <div class="lbl">${on ? 'Te dio' : 'Te dará'}</div><div class="prizes"><span class="pz1"><span class="pila"><i data-m="${min(11, 2 + round(da / 28))}"></i></span><b>${da}</b> ${coin}</span>${st ? `<span class="pz1">${fg('radiotecla' + i, on ? 1 : .2)}<span>${on ? `<b>«${st.n}»</b> suena en la radio` : 'Una emisora nueva para la radio'}</span></span>` : ''}</div>
    <div class="from pie"><span>Emisoras en el aire: <b>${abiertas} de ${RADIO.length}</b></span></div></div>`;
}

// ---------- las obras ----------
const estado = (S, id, L) => S.up[id] ? 'hecha' : S.build.includes(id) ? 'enobras' : (UPG[id].lvl || 0) > L ? 'cerrada' : S.money >= UPG[id].p ? 'cabe' : 'cara';
/** Los planos de la cuadrilla. Lo que aún no se fía va enrollado; lo hecho, cocido. */
export function hojaObras(S, L) {
  return {
    list: UPG_ORDER, left: `<h2>Obras <small>${UPG_ORDER.filter(x => S.up[x]).length} de ${UPG_ORDER.length}</small></h2>
      <div class="thumbs planos scroll">${CAPS.map((c, ci) => `<div class="chap">${c}</div>` + UPG_ORDER.filter(id => UPG[id].cap === ci).map(id => { const u = UPG[id], e = estado(S, id, L); return `<button class="th obra ${e}" data-id="${id}" aria-label="${e === 'cerrada' ? 'Obra por descubrir' : u.n + ({ hecha: ', hecha', enobras: ', en obras' }[e] || `, ${u.p} monedas`)}">${e === 'cerrada' ? fg('c:plano', 1) : fg('o.' + id, { hecha: 1, enobras: .6 }[e] || 0)}${e === 'enobras' ? fg('martillo', 1, 'util') : ''}${e === 'cabe' || e === 'cara' ? `<span class="precio">${u.p}</span>` : ''}</button>`; }).join('')).join('')}</div>`,
  };
}
export function fichaObra(S, id, L) {
  const u = UPG[id], e = estado(S, id, L), pinta = [['miel', 'Miel'], ['mar', 'Mar'], ['fresa', 'Fresa'], ['menta', 'Menta']];
  return `<div class="det obrado"><div class="big"><div class="blue">${e === 'cerrada' ? fg('c:plano', 1) : fg('o.' + id, { hecha: 1, enobras: .6 }[e] || 0, '', 'data-gira="1"')}</div><div><h3>${e === 'cerrada' ? 'Obra por descubrir' : u.n}</h3><div class="ds">${e === 'cerrada' ? `La cuadrilla no se fía todavía. Hace falta más fama: nivel ${u.lvl + 1}, «${REP[u.lvl].n}».` : u.d}</div></div></div>
    <div class="marcador">${e === 'hecha' ? estampa('HECHO', 'verde', id.length) + (id === 'reforma' ? `<span class="pintura">${pinta.map(([k, n]) => `<button class="btn sm ${S.style === k ? 'main' : ''}" data-style="${k}">${n}</button>`).join('')}</span>` : '')
    : e === 'enobras' ? `${estampa('EN OBRAS', 'azul', id.length)}<span class="ds">Estará mañana al abrir.</span>` : e === 'cerrada' ? '' : `<button class="btn ${e === 'cabe' ? 'main' : ''}" id="order" ${e === 'cabe' ? '' : 'disabled'}>Encargar · ${u.p} ${coin}</button><span class="ds">${e === 'cabe' ? 'La cuadrilla viene esta noche.' : `Te faltan ${u.p - S.money}.`}</span>`}</div>
    <div class="from pie"><span>${CAPS[u.cap]}</span><span>En la hucha: <b>${S.money}</b> ${coin}</span></div></div>`;
}
