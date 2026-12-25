// La cámara de la abuela: una tostadora con un ojo. Se mira por ella a la altura
// de Pan y se dispara bajando la palanca; la foto salta como una tostada y se
// hace en la miga. Del cordel cuelga lo que Hogaza echa de menos.
import { THREE, scene, camera, clamp, lerp, Spring, render, renderer, toScreen, fx } from './gfx.js';
import { ponte } from './faena.js';
import { G, asas, sinAsas, consejo, calla, novato, hilo, suave, alta, tactil, ocupa } from './oficio.js';
import { escena, nace, muere, tinta, papel, granos, recorte, letra, cosa, enPagina, px, py, ancho, alto, K } from './colgadero.js';
import { cordel } from './enseres.js';
import { corteza, cristal, penumbra, fotoPan, sueltaFoto, migajas, muerde, tuesta, postal, baja, achica } from './fotopan.js';
import { ESTAMPAS, cuelgan, garabato, renglones } from './estampas.js';
import { makeBread } from './breads.js';
import { sfx, note } from './audio.js';
import { reduced } from './feel.js';
import { K as clave, mano, palma, dedos as dedea, carita } from './anima.js';

const { sin, cos, abs, min, max, PI, exp, atan, atan2, tan, hypot, floor, random } = Math, RAD = PI / 180;
const PUNTO = [0, 1, 2, 3].map(i => PI * (.75 - .34 * i) - PI / 2), VELO = [[0xfff2dc, .26], [0xffffff, 0], [0xb06a2c, .30], [0x2a120a, .58]], MESES = ['temprano', 'por la mañana', 'a mediodía', 'por la tarde', 'al caer la tarde', 'de noche'];
const momento = (h) => MESES[h < 8.5 ? 0 : h < 12.5 ? 1 : h < 15 ? 2 : h < 18 ? 3 : h < 20.5 ? 4 : 5];
const lista = (l) => l.length < 2 ? l[0] || '' : l.slice(0, -1).join(', ') + ' y ' + l.at(-1);

/** Lo que pide Hogaza, en un papel con su pinza. */
function notita(e) {
  const g = new THREE.Group(), W = 112, H = 128; let si = false; const t = tinta(W, H, (c) => {
    recorte(c, 2, 2, W - 4, H - 4, 4, 1.1, e.id.length); c.fillStyle = si ? '#fff6d8' : '#fff1d2'; c.fill(); if (si) { c.save(); c.clip(); c.fillStyle = 'rgba(244,176,72,.38)'; c.beginPath(); c.arc(W / 2, 46, 38, 0, 7); c.fill(); c.restore(); } garabato(c, e, W / 2, 46, 66, si ? '#b8382a' : '#6a3a28', 5.4);
    c.font = '400 16.5px "Patrick Hand"'; const l = renglones(c, e.pide, W - 24); l.slice(0, 3).forEach((r, i) => letra(c, r, W / 2, 91 + (i - (min(3, l.length) - 1) / 2) * 15 + 4, 16.5, { mano: 1, p: 400, c: '#54291d' })); granos(c, W, H, .04);
  });
  const p = papel(W, H, t, { comba: 6, y0: -H / 2 + 6 }); p.userData.suelta = 1; g.add(p); cosa('pinza', 20, { en: g, p: [0, 4, 8] });
  return { e, g, a: random() - .5, v: 0, y: new Spring(1.6, 80, 10), s: new Spring(1, 200, 12), pon(q) { if (q === si) return; si = q; t.pinta(); if (q) { this.v += 5; this.s.kick(2.4); sfx('page', { v: .35 }); note(4, .07); } }, get si() { return si; } };
}
/** La tecla de cada mando, en un papelito pegado. */
function chuleta(tx, x, y, z, en) { const w = 22 + tx.length * 9, m = papel(w, 26, tinta(w, 26, (c) => { c.fillStyle = '#7a3f2a'; c.beginPath(); c.roundRect(1, 2, w - 2, 23, 7); c.fill(); c.fillStyle = '#fff6e2'; c.beginPath(); c.roundRect(2, 1, w - 4, 20, 6); c.fill(); letra(c, tx, w / 2, 11.5, 14, { p: 900, c: '#6a3322' }); }), { comba: 0 }); m.userData.suelta = 1; m.scale.setScalar(1 / 150); m.position.set(x, y, z); en.add(m); return m; }

/**
 * o: { W, hora, lluvia, zona, dentro, gente(), gato(), patos(), gorriones(), puntos(), ctx, heroe, est,
 *      retrato(quienes[]), guarda(id, {u,p,d,t}), fin() }
 */
export function abreCamara(o) {
  const P = G.pan, S = G.S, al = alta(), y0 = (P.root.position.y || 0) + 1.30, V = {}, T = { yaw: P.yaw, pitch: -.02, fov: 44, sel: .3 }, A = { ...T }, tope = o.dentro ? 1.25 : 99, base = o.dentro ? PI : 0;
  if (o.dentro) { const d = atan2(sin(P.yaw - PI), cos(P.yaw - PI)); T.yaw = A.yaw = PI + clamp(d, -.9, .9); }
  const cu = ocupa({ guion: (p, ch, dt) => { if (yo) posando(p, ch, dt); } }), H = cu.H, M = { x: 0, y: 0, w: 1, h: 1 }, TO = new THREE.Group(), capa = new THREE.Group(), cor = cordel(44, 2.1);
  let F, modo = 'llega', yo = false, t = 0, cada = 0, v = null, tueste = 1, agarra = null, a0 = 0, b0 = 0, x0 = 0, y1 = 0, it = null, foto = null, se = null, notas = [], pose = 0, rie = 0, calor = 0, parpa = 0, pan = null, dedos = new Map(), pinza = 0, hechaYa = null, ultimo = null, mov = 0, bl0 = 1;
  const ty = new Spring(1.5, 70, 11), gi = new Spring(reduced() ? 0 : PI, 40, 9), pR = new Spring(.20, 260, 15), pL = new Spring(0, 160, 16), di = new Spring(PUNTO[1], 150, 11), toque = new Spring(1, 240, 12), fr = new Spring(.9, 130, 12);
  const colgadas = () => o.album ? cuelgan(S, { ...o.ctx, hora: o.hora }, caben()) : [];

  // ---------- la tostadora ----------
  cosa('tostadora', 1, { en: TO }); const palR = cosa('tostapalanca', 1, { en: TO, p: [.95, .2, 0] }), palL = cosa('tostapalanca', .86, { en: TO, p: [-.95, 0, 0], r: [0, PI, 0] }), dial = cosa('tostadial', 1, { en: TO, p: [-.40, -.085, .470] });
  const bras = [-1, 1].map(s => { const c = document.createElement('canvas'); c.width = 128; c.height = 32; const g = c.getContext('2d'), q = g.createRadialGradient(64, 16, 2, 64, 16, 64); q.addColorStop(0, 'rgba(255,190,90,1)'); q.addColorStop(.5, 'rgba(255,110,30,.7)'); q.addColorStop(1, 'rgba(255,70,10,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 32); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.20, .20), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(0, .455, s * .165 + .06); m.userData.sinSombra = m.userData.suelta = 1; TO.add(m); return m; });
  if (!tactil) { chuleta('E', 1.52, .20, 0, TO); chuleta('Z', -1.17, .52, .1, TO); chuleta('X', -1.17, -.50, .1, TO); chuleta('T', -.40, -.47, .52, TO); }
  let marco = null, vidrio = null, noche = null;
  function mide() {
    const r = al ? .90 : 1.18; if (al) { M.h = min((ancho * .90) / r, alto * .47); M.w = M.h * r; M.x = ancho / 2; M.y = 186 * (ancho / 390) ** .5 + M.h / 2; } else { M.h = alto * .665; M.w = M.h * r; M.x = ancho / 2; M.y = 26 + M.h / 2; }
    for (const m of [marco, vidrio, noche]) if (m) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); }
    marco = corteza(M.w, M.h, 24 * max(.72, K)); vidrio = cristal(M.w, M.h); noche = penumbra(M.w, M.h, ancho * 1.6, alto * 1.6); noche.userData.sinSombra = vidrio.userData.sinSombra = 1; noche.renderOrder = -6; vidrio.renderOrder = -5; capa.add(noche, vidrio, marco); M.an = ancho; M.al = alto;
  }
  const hueco = () => (ancho - M.w) / 2 - 24 * max(.72, K), caben = () => al || hueco() > 214 ? 3 : 2, tam = () => al ? min(1.02, ancho / 3 / 126) : clamp((hueco() - 14) / (caben() * 116 + 2), .60, 1.10), Y0 = () => al ? 16 : 30;
  /** Por dónde pasa el cordel, en píxeles de página. */
  const curva = (u) => { const x = al ? lerp(-20, ancho + 20, u) : lerp(-20, (ancho - M.w) / 2 - 4, u); return [px(x), py(Y0() + (al ? 16 : 26) * sin(u * PI) - (al ? 0 : 14) * u + mov * sin(u * 7)), 0]; };
  function cuelga() {
    const l = colgadas(); for (const n of [...notas]) if (!l.includes(n.e) && !n.ido && !(n.seca > 0)) { n.ido = 1; n.y.t = 1.7; }
    for (const e of l) if (!notas.some(n => n.e === e && !n.ido)) { const n = notita(e); n.y.v = 1.7; n.y.t = 0; n.k = l.indexOf(e); capa.add(n.g); notas.push(n); } for (const n of notas) if (!n.ido && l.includes(n.e)) n.k = l.indexOf(n.e);
  }

  // ---------- lo que se ve ----------
  const enc = (x, y, z) => { const q = toScreen(x, y, z); if (!q.vis) return null; const u = (q.x - M.x) / (M.w / 2), w = (q.y - M.y) / (M.h / 2); return abs(u) > .96 || abs(w) > .96 ? null : { u, w, d: hypot(x - V.x, z - V.z) }; };
  const casa = (x, z) => abs(x) < 6.7 && z < .8 && z > -6.4, tapa = (x, z) => { if (o.zona || casa(V.x, V.z) === casa(x, z)) return false; const q = V.x + (x - V.x) * (.8 - V.z) / (z - V.z || .001); return !(abs(q) < 1.55 || abs(q) > 2.75 && abs(q) < 6.05); };
  const talla = (x, y, z, h) => { const a = toScreen(x, y, z), b = toScreen(x, y + h, z); return abs(a.y - b.y) / M.h; };
  /** El mostrador, con sus cestas encima, tapa lo que quede al otro lado y más bajo. */
  const tras = (x, y, z) => { if (o.zona || (V.x + 1.9) * (x + 1.9) >= 0) return false; const k = (-1.9 - V.x) / (x - V.x), q = V.z + (z - V.z) * k; return q > -5.75 && q < -.25 && V.y + (y - V.y) * k < 1.38; }, cab = new THREE.Vector3();
  function mira() {
    const r = { gente: [], hora: o.hora, lluvia: o.lluvia, yo, patos: 0, vuelan: 0 };
    for (const q of o.gente()) { const c = q.ch, y = c.root.position.y, e = c.scale || 1, h = 1.25 * e; if (!c.root.visible || hypot(c.x - V.x, c.z - V.z) < .6 || tapa(c.x, c.z)) continue;
      // Cuenta si se le ve la cara, esté donde esté la cabeza de cada cual.
      c.head.getWorldPosition(cab); cab.y += .26 * e; if (tras(cab.x, cab.y, cab.z)) continue; const m = enc(cab.x, cab.y, cab.z); if (!m) continue; const s = talla(c.x, y, c.z, h); if (s > .09) r.gente.push({ ...q, ...m, s, cara: Math.cos(c.yaw + (c.headYaw || 0) - atan2(V.x - c.x, V.z - c.z)) > .1 }); }
    r.gente.sort((a, b) => b.s - a.s); const ct = o.gato?.(); if (ct && enc(ct.x, ct.y + .15, ct.z) && !tapa(ct.x, ct.z)) r.gato = { s: talla(ct.x, ct.y, ct.z, .5), duerme: ct.duerme };
    for (const d of o.patos?.() || []) if (enc(...d)) r.patos++; for (const b of o.gorriones?.() || []) if (enc(...b) && talla(b[0], b[1] - .13, b[2], .26) > .036) r.vuelan++;
    for (const [n, q] of Object.entries(o.puntos?.() || {})) { const [x, y, z, h] = q.p; if (enc(x, y, z) && !tapa(x, z)) r[n] = { s: talla(x, y - h / 2, z, h), ...q }; }
    r.chachara = r.gente.filter(q => q.habla).length >= 2; return r;
  }
  let duda = 0, pistas = 0; const cumple = (r) => o.album && ESTAMPAS.find(e => !S.album?.[e.id] && (!e.cuando || e.cuando({ ...o.ctx, hora: o.hora })) && e.si(r));
  function rotula(r) {
    const n = r.gente.filter(g => g.n && g.s > .16).map(g => g.n), q = r.gente[0], m = momento(o.hora);
    if (r.yo) return n.length ? 'Con ' + lista(n.slice(0, 2)) : `${o.heroe}, ${m}`; if (n.length > 3) return 'Medio Migas'; if (n.length > 1) return lista(n);
    if (n.length) return q.come ? n[0] + ', a dos carrillos' : q.cola ? n[0] + ', esperando' : `${n[0]}, ${m}`; if (r.gato?.s > .08) return r.gato.duerme ? 'El gato, dormido' : 'El gato'; if (r.patos) return r.patos > 1 ? 'Los patos' : 'Un pato'; if (r.horno) return 'El horno'; if (r.banco) return 'El banco de la puerta';
    return `${o.sitio}, ${m}`;
  }

  // ---------- la foto ----------
  function retrata() {
    const e = escena.visible, A0 = ancho / alto; let h = M.h * 1.01, w = h * A0; if (w < M.w * 1.01) { w = M.w * 1.01; h = w / A0; } escena.visible = false; camera.setViewOffset(ancho, alto, M.x - w / 2, M.y - h / 2, w, h); camera.updateProjectionMatrix(); const bl = fx.blur; fx.blur = .10; render(0, false); fx.blur = bl;
    const cv = renderer.domElement, q = cv.height / h, c = document.createElement('canvas'); c.width = Math.round(M.w * q); c.height = Math.round(M.h * q); c.getContext('2d').drawImage(cv, (w - M.w) / 2 * q, (h - M.h) / 2 * q, c.width, c.height, 0, 0, c.width, c.height);
    camera.clearViewOffset(); camera.updateProjectionMatrix(); escena.visible = e; return c;
  }
  function dispara() {
    if (modo !== 'mira') return; modo = 'tuesta'; calla(); sinAsas(); const r = v = mira(), e = cumple(r), c = retrata(), pie = e ? e.pie || o.heroe : rotula(r); hechaYa = e; parpa = 1; pR.t = -.24; sfx('foto'); toque.kick(-3.4); fr.kick(-1.2); cnt(r);
    const hecho = tuesta(c, tueste), img = { foto: hecho, pie, dia: S.day, est: o.est };
    it = hilo((function* () {
      yield .17; sfx('revela'); yield .63;
      // Salta como una tostada.
      const w = M.w * 1.0, h = M.h * 1.0, f = foto = { g: fotoPan(hecho, w, h, 27 * max(.72, K)), p: 0, y: 0, img, pie: null, k: new Spring(1, 180, 11), bz: 0, u: 0 }; f.g.traverse(m => { m.renderOrder = 4; }); capa.add(f.g); pR.t = .20; sfx('ding'); sfx('whoosh', { v: .4 }); toque.kick(4.4); calor = 0; f.migas = migajas(capa, enPagina(TO, 0, .5, 0));
      yield (dt) => (f.p = min(1, f.p + dt / (reduced() ? .3 : .78))) >= 1; f.k.kick(2.2); sfx('place'); yield .12; if (tueste === 3) sfx('meh');
      yield (dt) => (f.g.coc.value = min(1, f.g.coc.value + dt / (reduced() ? .4 : 1.5))) >= 1;
      f.pie = bandera(pie, f); sfx('pick'); modo = 'foto'; if (e) { note(4, .10); setTimeout(() => note(7, .10), 150); setTimeout(() => note(9, .08), 320); o.guarda(e.id, { u: achica(hecho, 420), p: pie, d: S.day, t: tueste }); } o.retrato?.(r.gente.filter(g => g.nb && g.s > .16).map(g => g.nb));
      const saca = { tx: 'Guardar', te: 'C', claro: 1, fn: () => { baja(postal(img), `Migas-dia-${S.day}.jpg`); sfx('stamp'); f.k.kick(-2.4); } }; asas(e ? [{ tx: 'Colgarla', te: 'E', fn: guardaYa }, saca, { tx: 'Dejarla', te: 'Q', claro: 1, fn: () => F.deja() }] : [{ tx: 'Comérsela', te: 'E', fn: comela }, ...(o.guardaMia ? [{ tx: 'Al álbum', te: 'A', claro: 1, fn: alAlbum }] : []), saca], `${pie}. ${e ? 'Es una de las que pedía Hogaza.' : ''}`);
      if (e && novato('estampa', 2)) consejo(o.fin1 || 'Esta <b>es para ella.</b> Va al álbum.', 4.5, 'happy'); else if (tueste === 3 && novato('quemada', 1)) consejo('Un poco <b>hecha</b>, ¿no?', 3.5, 'pillo');
    })());
  }
  function cnt(r) { o.cuenta?.(r); }
  function bandera(tx, f) {
    const g = new THREE.Group(); let W = 0; const m = document.createElement('canvas').getContext('2d'); m.font = '400 29px "Patrick Hand"'; W = clamp(m.measureText(tx).width + 62, 150, M.w / K * .92); const t = tinta(W, 54, (c) => { c.beginPath(); c.moveTo(8, 4); c.lineTo(W - 3, 2); c.lineTo(W - 17, 27); c.lineTo(W - 2, 51); c.lineTo(8, 50); c.closePath(); c.fillStyle = '#fffaf0'; c.fill(); granos(c, W, 54, .04); letra(c, tx, W / 2 - 1, 28, 29, { mano: 1, p: 400, c: '#54291d', max: W - 46 }); });
    const p = papel(W, 54, t, { comba: 4 }), pa = new THREE.Mesh(new THREE.CylinderGeometry(3, 2.2, 104, 8), new THREE.MeshStandardMaterial({ color: 0xe0b06c, roughness: .8 })); p.userData.suelta = pa.userData.suelta = 1; p.position.x = W / 2 - 6; pa.position.set(0, -6, 3); g.add(p, pa); g.userData = { W, s: new Spring(0, 190, 12) }; g.userData.s.t = 1; g.position.set(-W / 2 * K, -f.g.h / 2 - 6 * K, 26); f.g.add(g); return g;
  }
  /** La que ella pedía se queda en el cordel; las demás se guardan en el bolsillo. */
  function guardaYa() {
    if (modo !== 'foto') return; modo = 'guarda'; sinAsas(); calla(); const f = foto, n = hechaYa && notas.find(q => q.e === hechaYa && !q.ido); sfx('whoosh', { v: .4 }); f.sale = 0; f.a = n ? n : null; f.de = f.g.position.clone(); f.se = f.g.scale.x;
    it = hilo((function* () { yield (dt) => (f.sale = min(1, f.sale + dt / .62)) >= 1; if (n) { sfx('place', { v: .6 }); mov = 5; n.v += 4; } capa.remove(f.g); foto = null; if (n) { for (const c of n.g.children) if (c.userData.suelta) c.visible = false; f.pie?.removeFromParent(); f.migas?.tira(); f.g.rotation.set(0, 0, 0); f.g.position.set(0, -58, 4); f.g.scale.setScalar(100 / f.g.w); n.g.add(f.g); n.foto = f; n.seca = 1.9; n.s.kick(3); if (o.completo?.()) { yield 1.2; F.deja(); return; } } else tiraFoto(f); mira1(); })());
  }
  /** Las propias caben de ocho en ocho. Si no hay sitio, toca comerse alguna. */
  function alAlbum() { if (modo !== 'foto') return; const f = foto; if (!o.guardaMia({ u: achica(f.img.foto, 420), p: f.img.pie, d: S.day, t: tueste })) { sfx('no', { v: .4 }); f.k.kick(-2); return consejo('Las tuyas ya <b>no caben.</b> Cómete alguna del álbum.', 4, 'pillo'); } guardaYa(); }
  function comela() {
    if (modo !== 'foto') return; modo = 'come'; sinAsas(); calla(); const f = foto; it = hilo((function* () {
      for (let i = 0; i < 3; i++) { const [x, y] = muerde(f.g, i), p = enPagina(f.g, x, y, 0); sfx('squish', { v: .5, pitch: 1.5 - i * .15 }); sfx('knock', { v: .25, pitch: 1.9 }); vivos.push(migajas(capa, p, { n: 10, an: 60, f: .7, z: 130 })); f.k.kick(-1.8); if (i === 1) f.pie?.removeFromParent(); yield reduced() ? .14 : .30; }
      tiraFoto(f); capa.remove(f.g); foto = null; if (novato('comida', 1)) consejo(['Cruda.', 'En su punto.', 'Crujiente.', 'Sabe a <b>chamusquina.</b>'][tueste], 2.6, 'pillo'); mira1();
    })());
  }
  const tiraFoto = (f) => { f.migas?.tira(); sueltaFoto(f.g); }, vivos = [];
  function mira1() { modo = 'mira'; hechaYa = null; asas([{ tx: yo ? 'Otra pose' : 'Decid «pan»', te: 'R', claro: 1, fn: patata }, { tx: yo ? 'Mirar fuera' : 'Salir yo', te: 'F', claro: 1, fn: vuelta }, { tx: 'Dejarla', te: 'Q', claro: 1, fn: () => F.deja() }], 'La tostadora de fotos. E dispara, T cambia el tueste, Z y X acercan y alejan.'); }

  // ---------- quien posa ----------
  function patata() {
    if (modo !== 'mira') return; calla(); if (yo) { posa(pose + 1); return; } const l = (v || mira()).gente.slice(0, 5); sfx('bell', { v: .4 }); [2, 4, 7].forEach((n, i) => setTimeout(() => note(n, .08), i * 80)); toque.kick(2); rie = 3.4; o.grita?.(V.x, V.z);
    if (!l.length) return; l.forEach((q, i) => { const c = q.ch; c.lookAt = { x: V.x, z: V.z }; if (!c.sit && !q.cola) c.yawTo = atan2(V.x - c.x, V.z - c.z); c.di(['risa', 'happy', 'wink', 'sonrie', 'pillo'][(i + floor(t)) % 5], 3.4); if (!c.carry) setTimeout(() => c.act(['wave', 'joy', 'jarras', 'clap', 'reverencia'][(i * 2 + floor(t)) % 5]), 120 + i * 150); c.pop(2.2); q.quieto?.(3.6); });
  }
  // En la foto propia una mano lleva la cámara. La otra, y el cuerpo entero, posan. `h`: dónde va la mano; `b`: lo que hace lo demás.
  const POSES = [
    { c: 'risa', h: [.62, 1.24, .28], sal: 1, b(p, k, s) { p.hz -= .14 * k; p.px += .04 * k; p.cz += .12 * k; p.kz += (.16 + .05 * sin(t * 4.5)) * k; p.y += .02 * abs(sin(t * 4.5)) * s * k; p.d0 -= .2 * k; } },
    { c: 'wow', cara: [.62, -.46, .74], b(p, k) { p.lx -= .10 * k; p.kx -= .08 * k; p.y += .05 * k; p.v0 -= .55 * k; p.v1 -= .55 * k; p.kz -= .12 * k; p.o1 += .1 * k; } },
    { c: 'pillo', cad: [-.28, .10, .06], b(p, k) { p.hz += .20 * k; p.px -= .06 * k; p.cz -= .16 * k; p.kz -= .16 * k; p.kx -= .10 * k; p.v0 -= .5 * k; p.cy += .20 * k; } },
    { c: 'huele', h: [.36, .80, .54], pan: 1, b(p, k) { p.lx += (.10 + .05 * sin(t * 2.4)) * k; p.kx += .14 * k; p.kz += .10 * k; p.kh += .012 * sin(t * 2.4) * k; } },
    { c: 'wink', cara: [.86, .62, .80], v: 1, b(p, k) { p.kz += .24 * k; p.cz += .10 * k; p.hz -= .12 * k; p.v1 -= .6 * k; p.y += .02 * k; } },
    { c: 'sopla', cara: [.10, -.86, 1.12], beso: 1, b(p, k) { p.lx += .12 * k; p.kz -= .10 * k; p.kx -= .06 * k; p.v1 -= .7 * k; } },
    { c: 'risa', h: [.50, 1.52, .10], salta: 1, b(p, k, s) { const u = t * 1.6 % 1, v = 4 * u * (1 - u) * s; p.y += .20 * v * k; p.p0 += .5 * v * k; p.p1 -= .35 * v * k; p.r0 += .5 * v * k; p.r1 += .7 * v * k; p.kx -= .12 * k; } },
  ], manoP = new THREE.Vector3();
  let aseo = 1, tp = 0, ini = 0;
  /** Antes de la primera foto, el pelo y el lazo; luego, a posar. */
  function posando(p, ch, dt) {
    const q = POSES[pose], s = reduced() ? .15 : 1, k = suave(clamp(tp / .22, 0, 1)); tp += dt; if (aseo < 1) {
      aseo = min(1, aseo + dt / 1.15); const u = aseo * 1.15, a = clave(u, 0, 0, .14, 1, .50, 1, .62, 0), b = clave(u, .50, 0, .64, 1, .98, 1, 1.15, 0), c = clave(u, .12, 0, .46, 1), toc = max(0, sin((u - .64) * 20)) * b;
      mano(p, ch, 0, 'cabeza', ...carita(ch, -lerp(.86, .92, c), lerp(.42, -.74, c), .34), a); palma(ch, 0, 1, 0, 0, a); mano(p, ch, 0, 'cabeza', ...carita(ch, -.50, 1.00 + .10 * toc, .30), b); dedea(p, 0, .5, .6, b); p.kz += .24 * a - .10 * b; p.kx += .05 * a - .06 * b; p.hz -= .10 * a; p.cz -= .07 * a; if (aseo >= 1) { tp = 0; P.di(POSES[pose].c, 60); P.pop(2.4); }
      return;
    }
    if (q.cara) { mano(p, ch, 0, 'cabeza', ...carita(ch, -q.cara[0], q.cara[1], q.cara[2] + (q.beso ? .5 * max(0, sin(t * 3)) : 0)), k); palma(ch, 0, q.v ? 0 : .5, 0, 1, q.v ? k : 0); } if (q.cad) mano(p, ch, 0, 'cadera', q.cad[0], ch.med.reposo.cadera[1] + q.cad[1], q.cad[2], k); dedea(p, 0, q.v ? .1 : .3, .2, k);
    q.b(p, k, s); p.px += .010 * sin(t * 1.3); p.kz += .03 * sin(t * 1.7) * s;
  }
  function posa(k, calla2) { pose = k % POSES.length; tp = 0; const q = POSES[pose]; P.di(q.c, 60); if (calla2) return; P.pop(3); sfx('pop'); if (yo && k) saludan(); if (q.pan && !pan) { pan = makeBread(S.ultima || 'hogaza', 0); scene.add(pan); } if (!q.pan && pan) { pan.removeFromParent(); pan = null; } }
  /** Quien anda cerca mira al objetivo y hace el tonto, cada uno a su aire. */
  function saludan() { o.gente().filter(g => hypot(g.ch.x - P.x, g.ch.z - P.z) < 3.6 && !g.cola).slice(0, 4).forEach((g, i) => { const c = g.ch; c.lookAt = { x: V.x, z: V.z }; rie = 3.0; if (!c.sit) c.yawTo = atan2(V.x - c.x, V.z - c.z); g.quieto?.(3.2); setTimeout(() => { if (!c.carry) c.act(['wave', 'visera', 'joy', 'reverencia', 'jarras'][(i * 2 + pose) % 5]); c.di(['risa', 'happy', 'wink', 'pillo'][(i + pose) % 4], 2.6); }, 140 + i * 170); }); }
  function vuelta() {
    if (modo !== 'mira') return; yo = !yo; sfx('whoosh', { v: .4 }); toque.kick(2.4); if (!reduced()) gi.t += PI * 2; parpa = 1; calla(); if (yo) { T.sel = atan2(sin(A.yaw), cos(A.yaw)); if (o.dentro) T.sel = clamp(T.sel, -.7, .7); A.sel = T.sel; T.pitch = 0; cu.coge(); posa(0); ini = 1; aseo = 0; P.di('cierra', .7); saludan(); } else { P.di('idle', .1); cu.suelta(); posa(0, 1); if (pan) { pan.removeFromParent(); pan = null; } T.pitch = A.pitch = -.02; } mira1();
  }
  function gira(n) { if (modo !== 'mira') return; tueste = (n + 4) % 4; di.t = PUNTO[tueste]; sfx('tick', { pitch: 1.2 - tueste * .14 }); toque.kick(1.2); if (novato('tueste', 1)) consejo('Eso es <b>el tueste</b>. De blanca a quemada.', 4, 'pillo'); }
  const acerca = (k) => { T.fov = clamp(T.fov * k, 13, 62); };

  // ---------- cada fotograma ----------
  function encuadra(dt, k0) {
    const k = k0 ? 1 : 1 - exp(-dt * 13); for (const q of ['yaw', 'pitch', 'fov', 'sel']) A[q] += (T[q] - A[q]) * k; const th = tan(A.fov * RAD / 2), ts = th * alto / M.h, off = atan((alto / 2 - M.y) / (alto / 2) * ts), D = 6, res = reduced() ? 0 : .0032; let ex, ey, ez, dx, dy, dz;
    if (yo) { const a = A.sel, R0 = 2.5, wx = cos(a), wz = -sin(a), lado = al ? .22 : .46; ex = P.x + sin(a) * R0; ez = P.z + cos(a) * R0; ey = y0 + .05; const mx = P.x + wx * lado - ex, mz = P.z + wz * lado - ez, l = hypot(mx, mz), p = -.10 + A.pitch * .7 - off; dx = mx / l * cos(p); dz = mz / l * cos(p); dy = sin(p); }
    else { const p = A.pitch - off + res * sin(t * 1.3), y = A.yaw + res * sin(t * .9 + 1); ex = P.x; ez = P.z; ey = y0; dx = sin(y) * cos(p); dz = cos(y) * cos(p); dy = sin(p); }
    Object.assign(V, { x: ex, y: ey, z: ez, mx: ex + dx * D, my: ey + dy * D, mz: ez + dz * D, alto: ts * D, ancho: ts * D * ancho / alto, luz: [ex, ey + 1.6, ez], luzA: [ex + dx * D, ey + dy * D, ez + dz * D], luzK: yo ? .35 : .10 }); Object.assign(F.vista, V);
  }
  function pinta(dt) {
    const d = min(dt, .03); if (M.an !== ancho || M.al !== alto) { mide(); for (const n of notas) n.g.scale.setScalar(tam()); } for (const s of [ty, gi, pR, pL, di, toque, fr]) s.step(d); t += d; mov *= exp(-dt * 4); const s = (al ? 143 : 126) * K, sq = toque.v;
    TO.position.set(px(ancho / 2), py(alto - (al ? 176 : 90) * K - (al ? alto * .012 : 0)) - ty.v * 260 * K, 0); TO.rotation.set(.30 + .02 * sin(t * 1.4), gi.v + .03 * sin(t), .012 * sin(t * 1.1)); TO.scale.set(s * (1 + (1 - sq) * .30), s * sq, s); pL.t = lerp(-.26, .26, (T.fov - 13) / 49); palR.position.y = pR.v; palL.position.y = -pL.v; dial.rotation.z = di.v;
    calor += ((modo === 'tuesta' && !foto ? 1 : 0) - calor) * (1 - exp(-dt * 9)); for (const b of bras) b.material.opacity = calor * (.85 + .15 * sin(t * 40));
    const f0 = fr.v * (1 - suave(clamp(ty.v / 1.4, 0, 1)) * .0), [cx, cy] = [px(M.x), py(M.y)]; for (const m of [marco, vidrio, noche]) m.position.set(cx, cy, m === marco ? 8 : m === vidrio ? -20 : -30); marco.scale.set(f0, f0, 1); noche.scale.set(f0, f0, 1); vidrio.scale.set(f0, f0, 1); fr.t = 1; noche.material.opacity = .46 * F.mezcla;
    parpa = max(0, parpa - dt / .20); const [cv, ca] = parpa > 0 ? [0x1a0a08, suave(parpa)] : VELO[tueste]; vidrio.material.color.setHex(cv); vidrio.material.opacity = foto ? 0 : ca; vidrio.visible = vidrio.material.opacity > .004;
    cor.traza(curva, F.mezcla > .02 ? 1 : .01); const e = tam(); for (const n of [...notas]) { if (n.seca > 0 && (n.seca -= d) <= 0) { n.ido = 1; n.y.t = 1.7; cuelga(); } n.y.step(d); n.s.step(d); n.v += (-34 * n.a - 2.6 * n.v) * d; n.a += n.v * d; const u = al ? (n.k + .5) / 3 : (30 + (58 + n.k * 116) * e) / max(1, (ancho - M.w) / 2 + 16), [x, y] = curva(clamp(u, .02, .98)); n.g.position.set(x, y + n.y.v * 170 * e, 14); n.g.rotation.z = n.a * .16 + .02 * sin(t * 1.2 + n.k * 2); n.g.scale.setScalar(e * n.s.v); if (n.ido && n.y.v > 1.5) { capa.remove(n.g); if (n.foto) tiraFoto(n.foto); notas.splice(notas.indexOf(n), 1); } }
    for (const m of [...vivos]) if (m.paso(d)) { m.tira(); vivos.splice(vivos.indexOf(m), 1); }
    if (foto) { const f = foto; f.k.step(d); f.migas?.paso(d); const u = f.p, q = enPagina(TO, 0, .62, .1), a = suave(clamp(u * 2.2, 0, 1)), b = suave(clamp((u - .30) / .70, 0, 1)), sx = px(q.x), sy = py(q.y); if (f.sale == null) { f.g.position.set(lerp(sx, cx, b), lerp(sy - f.g.h * .16 + a * 120 * K, cy + 6 * K, b) + sin(u * PI) * 40 * K, lerp(26, 90, b)); const e2 = lerp(.30, 1, b) * f.k.v; f.g.scale.set(e2, e2, e2); f.g.rotation.set(-.06 + .012 * sin(t * 1.1), reduced() ? 0 : (1 - b) * PI * 2 + .02 * sin(t * .8), -.02 + (1 - b) * .2); } else { const w = suave(f.sale), n = f.a, X = n ? n.g.position.x : px(ancho + 260), Y = n ? n.g.position.y - 60 * e : py(alto * .8); f.g.position.set(lerp(f.de.x, X, w), lerp(f.de.y, Y, w) + sin(w * PI) * 60 * K, lerp(f.de.z, 20, w)); const e2 = lerp(f.se, n ? 104 * e / f.g.w : .4, w); f.g.scale.set(e2, e2, e2); f.g.rotation.z = lerp(-.02, n ? .05 : -.6, w); } if (f.pie) { const b2 = f.pie.userData; b2.s.step(d); f.pie.scale.set(K * max(.01, b2.s.v), K, K); f.pie.rotation.z = .03 + (1 - b2.s.v) * .4; } }
  }
  const alRueda = (e) => { if (modo !== 'mira') return; e.preventDefault(); acerca(exp(clamp(e.deltaY, -90, 90) * .0022)); }, alDedo = (e) => { if (e.type === 'pointerdown') dedos.set(e.pointerId, [e.clientX, e.clientY]); else if (e.type === 'pointermove') { if (dedos.has(e.pointerId)) dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 2 && modo === 'mira') { const [a, b] = [...dedos.values()], l = hypot(a[0] - b[0], a[1] - b[1]); if (pinza) acerca(clamp(pinza / l, .9, 1.1)); pinza = l; agarra = null; } } else { dedos.delete(e.pointerId); pinza = 0; } };
  const cerca = (x, y, z, r) => { const q = enPagina(TO, x, y, z); return hypot(F.px - q.x, F.py - q.y) < r * max(.8, K); };

  mide(); capa.add(TO, cor);
  return ponte({
    nombre: 'camara', vista: { x: P.x, y: y0, z: P.z, mx: P.x, my: y0, mz: P.z + 1, ancho: 3, alto: 2, cerca: .22, cerrado: true, curva: .0092 }, entra: reduced() ? .01 : .62, limpio: true,
    empieza(f) {
      F = f; F.estado = () => ({ modo, yo, tueste, fov: T.fov, yaw: T.yaw, pide: notas.filter(n => !n.ido).map(n => n.e.id), ve: v && { gente: v.gente.map(g => g.id), gato: !!v.gato, patos: v.patos, vuelan: v.vuelan, banco: !!v.banco, horno: !!v.horno, tejado: !!v.tejado }, pie: foto?.img.pie, coc: foto?.g.coc.value }); F.retrata = retrata; F.mira = mira; F.T = T; F.palanca = () => enPagina(TO, 1.12, pR.v, 0);
      bl0 = fx.blur; fx.blur = .34; encuadra(0, 1); ty.t = 0; gi.t = 0; cuelga(); se = nace({ g: capa, fijo: () => true, paso: pinta }); addEventListener('wheel', alRueda, { passive: false }); for (const e of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) addEventListener(e, alDedo, true); sfx('creak', { v: .16, pitch: 1.6 });
    },
    paso(f, dt) {
      o.espera?.(v, t); if (it?.(dt)) it = null; const q = F.teclas, vel = dt * A.fov * .036; if (modo === 'mira') { const x = (q.has('arrowright') || q.has('d') ? 1 : 0) - (q.has('arrowleft') || q.has('a') ? 1 : 0), y = (q.has('arrowup') || q.has('w') ? 1 : 0) - (q.has('arrowdown') || q.has('s') ? 1 : 0); if (yo) T.sel += x * dt * 1.3; else T.yaw -= x * vel; T.pitch += y * vel * .8; if (q.has('z') || q.has('+')) acerca(exp(-dt * 1.3)); if (q.has('x') || q.has('-')) acerca(exp(dt * 1.3)); }
      T.pitch = clamp(T.pitch, yo ? -.25 : -.62, yo ? .3 : o.dentro ? .30 : .72); if (o.dentro) { T.yaw = PI + clamp(T.yaw - PI, -tope, tope); T.sel = clamp(T.sel, -.75, .75); } encuadra(dt);
      const dentro1 = F.mezcla > .55; P.root.visible = yo || !dentro1; if (yo) { const a = A.sel, q0 = POSES[pose], fx = sin(a), fz = cos(a), rx = -cos(a), rz = sin(a), yy = P.root.position.y || 0; P.yaw = P.yawTo = a + .16; P.mirada = [-.12, .04, 0, .05]; const libre = aseo < 1 || !q0.h; if (libre) { if (P.manosA) P.manosA = [null, H[1]]; ini = 1; } else { const h = q0.h, gx = P.x + rx * h[0] + fx * h[2], gy = yy + h[1] + (q0.sal ? .05 * sin(t * 9) : q0.salta ? .06 * abs(sin(t * 5)) : .012 * sin(t * 2)), gz = P.z + rz * h[0] + fz * h[2]; if (ini) { ini = 0; const m = P.palmas?.[0]; m?.getWorldPosition ? m.getWorldPosition(H[0]) : H[0].set(gx, gy - .3, gz); } H[0].lerp(manoP.set(gx, gy, gz), 1 - exp(-dt * 15)); if (P.manosA) P.manosA = [H[0], H[1]]; } if (pan) { pan.position.set(P.x + rx * .20 + fx * .66, yy + .84, P.z + rz * .20 + fz * .66); pan.rotation.set(1.15, a + .1, .1, 'YXZ'); } H[1].set(P.x - rx * .50 + fx * 1.16, yy + .72, P.z - rz * .50 + fz * 1.16); P.goma = .85; P.speed = 0; }
      for (const g of o.gente()) { const c = g.ch, l = hypot(c.x - V.x, c.z - V.z) < .62; if (l !== !!c.calado) { c.calado = l; c.root.visible = !l; } }
      if (rie > 0 && (rie -= dt) <= 0) for (const g of o.gente()) if (g.ch.lookAt && g.ch.lookAt.x === V.x) g.ch.lookAt = null;
      if (modo === 'llega' && F.mezcla >= 1) { mira1(); if (novato('camara', 1)) consejo(tactil ? 'Era de Hogaza. Apunta y <b>baja la palanca roja.</b>' : 'Era de Hogaza. Apunta y <b>baja la palanca</b> con E.', 6, 'happy'); else if (notas.length && novato('estampas', 1)) consejo('Del cordel cuelga lo que <b>ella echa de menos.</b>', 6, 'idle'); }
      // Si se le resiste, Madre suelta una pista.
      if (modo === 'mira' && o.album && (duda += dt) > 17 && pistas < 3) { duda = 0; const n = notas.filter(n => !n.ido && !n.foto && !n.dicha)[0]; if (n) { n.dicha = 1; pistas++; n.s.kick(2.4); consejo(n.e.pista, 5, 'idle'); } }
      if ((cada -= dt) < 0 && modo === 'mira') { cada = .12; v = mira(); for (const n of notas) if (!n.ido && !n.foto) n.pon(n.e.si(v)); }
    },
    pulsa() {
      if (F.dedo == null) return modo === 'foto' ? hechaYa ? guardaYa() : comela() : dispara(); if (modo === 'foto') return; if (modo !== 'mira') return; x0 = F.px; y1 = F.py; a0 = yo ? T.sel : T.yaw; b0 = T.pitch;
      if (cerca(1.12, pR.v, 0, 52)) return dispara(); if (cerca(-1.12, -pL.v, 0, 52)) { agarra = 'zoom'; a0 = T.fov; return; } for (const n of notas) { const q = enPagina(n.g, 0, -58, 0); if (!n.ido && !n.foto && hypot(F.px - q.x, F.py - q.y) < 52 * tam()) { n.v += 5; n.s.kick(3); sfx('page', { v: .3, pitch: 1.4 }); return consejo(n.e.pista, 5, 'idle'); } } if (cerca(-.40, -.085, .47, 62)) return gira(tueste + 1); agarra = 'mira';
    },
    mueve() {
      if (modo !== 'mira' || !agarra || F.dedo == null || dedos.size > 1) return; const dx = F.px - x0, dy = F.py - y1; if (agarra === 'zoom') { T.fov = clamp(a0 + dy * .34, 13, 62); return; }
      const k = A.fov * RAD / M.h; if (yo) T.sel = a0 - dx * .0052; else T.yaw = a0 + dx * k * 1.15; T.pitch = b0 + dy * k * 1.1;
    },
    suelta() { agarra = null; },
    tecla(f, k) {
      if (modo === 'foto') { if (k === 'c') { document.querySelector(hechaYa || !o.guardaMia ? '#hands .a1' : '#hands .a2')?.click(); return true; } if (k === 'a' && !hechaYa) { alAlbum(); return true; } return false; }
      if (k === 'f' || k === 'tab') { vuelta(); return true; } if (k === 'r') { patata(); return true; } if (k === 't') { gira(tueste + 1); return true; } if (/^[1-4]$/.test(k)) { gira(k - 1); return true; } if (k === 'c') { F.deja(); return true; } return /^(arrow.*|[wasdzx+-])$/.test(k);
    },
    acaba() {
      fx.blur = bl0; sinAsas(); calla(); it = null; if (pan) { pan.removeFromParent(); } cu.deja(); P.di('idle', .1); P.root.visible = true; for (const g of o.gente()) { if (g.ch.calado) { g.ch.calado = false; g.ch.root.visible = true; } if (g.ch.lookAt?.x === V.x) g.ch.lookAt = null; }
      removeEventListener('wheel', alRueda); for (const e of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) removeEventListener(e, alDedo, true); if (foto) tiraFoto(foto); if (yo) { P.yaw = P.yawTo = A.sel; } else P.yaw = P.yawTo = A.yaw; muere(se); for (const m of [marco, vidrio, noche]) { m.geometry.dispose(); m.material.dispose(); } o.fin?.();
    },
  });
}
