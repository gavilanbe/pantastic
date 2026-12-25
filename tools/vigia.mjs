// El vigía: juega solo, andando y con teclas de verdad, y apunta lo que notaría quien mira.
// Gente que salta de sitio, que anda sin moverse, que se desliza, que se queda de cera o encajada
// en otra; faenas que no se acaban; memoria que no se suelta; errores.
//   node tools/vigia.mjs [guiones…] [--dias=1] [--par=3] [--semilla=7] [--fotos=carpeta [--peli=6 [--desde=40]]] [--h=30] [--w=960 --hh=540] [--tope=70]
// Con --vida pasa también lo que pasa solo (casualidades.js), que en las pruebas está callado; --dia=N elige el día.
// Con --peli guarda además una hoja con el día entero, un fotograma cada tantos segundos de juego (96 como mucho; --desde, a partir de qué segundo).
// Cada guion para a los `tope` segundos de reloj. Guiones: estreno (partida nueva), dia (obrador a pleno rendimiento), calle, zonas, casa.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import path from 'node:path'; import fs from 'node:fs';
import { once } from 'node:events'; import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), '1'] : [a.slice(2, i), a.slice(i + 1)]; }));
const RICO = 'rich&up&day=' + (flags.dia || 8) + (flags.vida ? '&vida' : ''), TODOS = { estreno: 'pasan&vida', dia: RICO, calle: RICO + '&pasan', zonas: RICO, casa: RICO }, guiones = args.filter(a => !a.startsWith('--')), lista = guiones.length ? guiones : Object.keys(TODOS);
const port = 7300 + Math.floor(Math.random() * 900), srv = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(port)]); await once(srv.stdout, 'data');
const cache = process.env.HOME + '/Library/Caches/ms-playwright', exe = fs.readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().map(d => `${cache}/${d}/chrome-headless-shell-mac-arm64/chrome-headless-shell`).filter(f => fs.existsSync(f)).pop();
const b = await chromium.launch({ executablePath: exe, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
if (flags.fotos) fs.mkdirSync(flags.fotos, { recursive: true });

const VIGIA = async ({ guion, dias, H, fotos, semilla, tope, peli, desde }) => {
  const T0 = performance.now(), hayTiempo = () => performance.now() - T0 < tope * 1000;
  const g = game, { vivos } = await import('/src/chars.js'), { route } = await import('/src/paths.js'), T = await import('/src/telon.js'), { guidance } = await import('/src/walk.js'), { RATOS } = await import('/src/alma.js'), gfx = await import('/src/gfx.js'), { camera } = gfx;
  const V = g.pan.root.position.constructor, v = new V(), w = new V(), { hypot, max, min, abs, floor } = Math, duerme = (ms) => new Promise(r => setTimeout(r, ms));
  let a = semilla * 7919 + 1; const az = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const K = (t, k) => dispatchEvent(new KeyboardEvent('key' + t, { key: k, bubbles: true, cancelable: true })), da = (k) => { K('down', k); K('up', k); };
  const casos = [], fichas = new Map(), faenas = {}, dichas = {}, notas = [], O = { t: 0, corte: 9, cam: new V().copy(camera.position), fotos: [] };
  const quien = (ch) => ch === g.pan ? 'pan' : ch.L.persona || ch.L.sp || '¿?', donde = () => g.rodando?.nombre || (g.faena.a?.viva ? 'faena ' + g.faena.a.nombre : g.R?.zone || (g.R?.inHome ? 'casa' : g.mode));
  const fase = () => { const a = g.faena.a, f = a?.viva && (a.fase?.() ?? a.estado?.()?.fase); return f ? ' en «' + f + '»' : ''; };
  const apunta = (tipo, ch, dato) => { const c = { tipo, quien: ch ? quien(ch) : '', en: donde(), t: +O.t.toFixed(1), hora: g.R ? +(g.R.time / 60).toFixed(2) : 0, dia: g.S.day, x: ch ? +ch.x.toFixed(2) : 0, z: ch ? +ch.z.toFixed(2) : 0, gesto: ch?.action || '', dato: dato + fase() }; casos.push(c); if (fotos && casos.filter(q => q.tipo === tipo).length <= 4) foto(c, ch); };
  function foto(c, ch) { g.step(1e-6, 1 / 480, true); const L = [...document.querySelectorAll('canvas')].sort((p, q) => q.width * q.height - p.width * p.height)[0], A = document.createElement('canvas'); A.width = 640; A.height = Math.round(640 * innerHeight / innerWidth); const x = A.getContext('2d'); x.drawImage(L, 0, 0, A.width, A.height); if (ch) { ch.H.cabeza.getWorldPosition(v).project(camera); x.strokeStyle = '#f0f'; x.lineWidth = 3; x.beginPath(); x.arc((v.x + 1) / 2 * A.width, (1 - v.y) / 2 * A.height, 34, 0, 7); x.stroke(); } x.fillStyle = '#fff'; x.fillRect(0, 0, 640, 20); x.fillStyle = '#111'; x.font = '13px Arial'; x.fillText(`${c.tipo} · ${c.quien} · ${c.en} ${c.gesto} · ${c.dato} · día ${c.dia} ${c.hora} h`, 6, 14); O.fotos.push([`${guion}-${c.tipo}-${O.fotos.length}.jpg`, A.toDataURL('image/jpeg', .8)]); }
  /** Qué tenía entre manos quien se mueve raro, para poder buscarlo. */
  const como = (ch) => ' ' + ([ch.action, ch.mania && 'manía ' + (Object.entries(ch.L?.sp === 'pan' ? RATOS : {}).find(([, f]) => f === ch.mania)?.[0] || '?'), ch.estar?.n && 'postura ' + ch.estar.n, ch.guion && 'guion', ch.manosA && 'manosA', ch.goto && 'camino', ch.brinco && 'brinco', ch.vuelve && 'se vuelve', ch.eje && 'pirueta', ch.carry && 'carga', ch.sube && 'sube', ch.arco && 'arco', ch.peana && 'peana', ch.pisada?.lib > .01 && 'suelto' + (ch.sit ? ' sentada' : ch.flotando ? ' en el aire' : (ch.flota || 0) > .06 ? ' cae' : ch.rueda ? ' rueda' : ch.giro ? ' giro' : ''), abs(Math.atan2(Math.sin(ch.yawTo - ch.yaw), Math.cos(ch.yawTo - ch.yaw))) > .05 && 'gira', ch.pisada?.anda && 'anda'].filter(Boolean).join(', ') || 'nada');
  // Quien sale de su casa nace detrás de la puerta, y Pipa, agachada tras el alféizar, donde nadie los ve: eso no es aparecer.
  const trasPuerta = (ch) => !g.R?.zone && ch.z < -5.6 && abs(ch.x) < 1.4 && ch.root.position.y < .4 || Object.values(g.W.homes).some(({ door: d, out: o }) => { if (!d) return false; const x = o[0] - d[0], z = o[1] - d[1], l = hypot(x, z) || 1; return hypot(ch.x - d[0] + x / l * .72, ch.z - d[1] + z / l * .72) < .45; });
  const seVe = (ch) => { for (let o = ch.root; o; o = o.parent) if (!o.visible) return false; else if (!o.parent && o !== g.scene) return false; if (!ch.sombra.layers.test(camera.layers) || g.R?.zone && hypot(ch.x - g.pan.x, ch.z - g.pan.z) > 26) return false; for (const alto of [.7, 1.2]) { ch.root.getWorldPosition(v); v.y += alto; v.project(camera); if (v.z < 1 && abs(v.x) < .98 && abs(v.y) < .98) return true; } return false; };
  // La bola del pie y el talón: al caer apoya uno y al empujar la otra, así que resbala lo que resbale el que menos se mueva.
  const suela = (ch, i) => { const pe = ch.H['pie' + i], pu = ch.H['puntera' + i]; if (!pe) return null; const al = ch.med.reposo['pie' + i][1]; return [pu ? pu.getWorldPosition(new V()) : pe.localToWorld(new V(0, -al, .078)), pe.localToWorld(new V(0, -al, -.062))]; };
  const resbala = (a, b) => min(hypot(a[0].x - b[0].x, a[0].z - b[0].z), hypot(a[1].x - b[1].x, a[1].z - b[1].z));

  /** Un vistazo a todo el mundo, después de cada fotograma. */
  function mira(dt) {
    O.t += dt; camera.updateMatrixWorld(); const hora = g.R?.time || 0, saltaElReloj = abs(hora - (O.hora ?? hora)) > 12; O.hora = hora; if (saltaElReloj || O.cam.distanceTo(camera.position) > 1.4 || T.conTelon() || T.conFuego() || g.mode !== 'play' && g.mode !== 'knead') O.corte = 0; else O.corte += dt; O.vc = O.cam.distanceTo(camera.position); O.cam.copy(camera.position);
    const gente = [];
    for (const ch of vivos) {
      let f = fichas.get(ch); if (!f) fichas.set(ch, f = { p: null, cera: 0, cinta: 0, rec: 0, pat: 0, m: [], junto: new Map() });
      if (![ch.x, ch.z, ch.yaw, ch.root.position.y].every(Number.isFinite)) { if (!f.nan) { f.nan = 1; apunta('sin número', ch, [ch.x, ch.z, ch.yaw].join()); } continue; }
      const ve = seVe(ch); if (!ve || O.corte < .12) { f.p = null; f.cera = f.mv = f.cinta = f.rec = f.pat = f.par = f.parT = 0; f.nuevo = !ve; if (ve) f.vio = O.t; continue; }
      gente.push(ch); const p = ch.root.getWorldPosition(new V()), pies = [suela(ch, 0), suela(ch, 1)], en = ch.pisada?.pies?.map((q, i) => !q.aire && !ch.flotando && !(pies[i] && min(pies[i][0].y, pies[i][1].y) - p.y > .035) && !(ch.P?.['u' + i] > .012 || abs(ch.P?.['p' + i] || 0) > .12)) || [0, 0], m = [ch.H.cabeza, ch.palmas[0], ch.palmas[1]].map(o => o.getWorldPosition(new V()).sub(p));
      if (f.p) {
        const d = hypot(p.x - f.p.x, p.z - f.p.z);
        if (d > max(.32, 9.5 * dt)) { apunta('salta', ch, `${d.toFixed(2)} m desde ${f.p.x.toFixed(2)},${f.p.z.toFixed(2)}`); f.rec = f.pat = 0; }
        else {
          // Andando se compara con lo que recorre; quieto, con el reloj: nadie está de pie moviendo los pies como si barriera.
          let res = 0; for (const i of [0, 1]) if (en[i] && f.en[i] && pies[i] && f.pies[i]) res += resbala(pies[i], f.pies[i]) * (en[1 - i] && f.en[1 - i] ? .5 : 1);
          if (ch.flotando) f.rec = f.pat = 0; else if (d > .3 * dt) { f.rec += d; f.pat += res; } else if (!ch.sit && !ch.arco && !ch.flotando) { f.par = (f.par || 0) + res; if (res > .002) { const k = como(ch); (f.por ||= {})[k] = (f.por[k] || 0) + res; } if ((f.parT = (f.parT || 0) + dt) > 2) { if (f.par > .4) { const [k, m] = Object.entries(f.por || {}).sort((a, b) => b[1] - a[1])[0] || ['', 0]; apunta('resbala parada', ch, `${f.par.toFixed(2)} m en 2 s · ${m.toFixed(2)} con${k}`); } f.par = f.parT = 0; f.por = null; } }
          if (f.rec > .9) { if (f.pat / f.rec > .5 && !ch.sit && !ch.arco) apunta('patina', ch, Math.round(f.pat / f.rec * 100) + ' %'); f.rec = f.pat = 0; }
          f.cinta = ch.pisada?.anda && d < .0015 ? f.cinta + dt : 0; if (f.cinta > .7 && !f.yaC) { f.yaC = 1; apunta('anda sin moverse', ch, ''); } if (!f.cinta) f.yaC = 0;
          let mv = d; for (let i = 0; i < 3; i++) mv = max(mv, m[i].distanceTo(f.m[i])); f.cera += dt; f.mv = (f.mv || 0) + mv; if (f.cera > 1.8) { if (f.mv < .006) { if (!f.yaE) { f.yaE = 1; apunta('de cera', ch, (f.mv * 1000).toFixed(1) + ' mm en 1,8 s'); } } else f.yaE = 0; f.cera = f.mv = 0; }
          // Pan, suelta y sin nada que hacer, no se queda de espaldas ni con un gesto que no se acaba.
          if (ch === g.pan) { const libre = d < .3 * dt && g.mode === 'play' && !g.faena.a && !g.rodando && !g.ui.dialogOpen && !g.ui.modalOpen && !ch.sit && !ch.guion && !ch.tarea && !g.cam.libre, c = Math.atan2(camera.position.x - ch.x, camera.position.z - ch.z), u = abs(Math.atan2(Math.sin(ch.yaw + (ch.giro || 0) - c), Math.cos(ch.yaw + (ch.giro || 0) - c)));
            f.nuca = libre && u > 2.1 ? (f.nuca || 0) + dt : 0; if (f.nuca > 3 && f.nuca - dt <= 3) apunta('de espaldas', ch, '3 s parada ·' + como(ch)); f.eterno = libre && ch.action && ch.action === f.act ? (f.eterno || 0) + dt : 0; f.act = ch.action; if (f.eterno > 5 && f.eterno - dt <= 5) apunta('gesto sin fin', ch, ch.action); }
        }
      } else if (f.nuevo && O.corte > .6 && O.t > 2 && O.vc < .03) { camera.getWorldPosition(w); v.copy(p); v.y += .7; v.project(camera); const bd = max(abs(v.x), abs(v.y)); if (bd < .72 && p.distanceTo(w) < 30 && !trasPuerta(ch)) apunta('aparece', ch, bd.toFixed(2)); }
      f.nuevo = false; f.p = p; f.pies = pies; f.en = en; f.m = m;
    }
    for (let i = 0; i < gente.length; i++) for (let j = i + 1; j < gente.length; j++) { const p = gente[i], q = gente[j], F = fichas.get(p), d = hypot(p.x - q.x, p.z - q.z), junto = d < .36 * (p.scale + q.scale) / 2 && !p.sit && !q.sit && p.action !== 'abraza' && q.action !== 'abraza', t = junto ? (F.junto.get(q) || 0) + dt : 0; F.junto.set(q, t); if (t > 1.4 && t - dt <= 1.4) apunta('encajados', p, 'con ' + quien(q) + ' a ' + d.toFixed(2)); }
    for (const ch of fichas.keys()) if (!vivos.has(ch)) fichas.delete(ch);
  }
  let n = 0, pel = desde; const paso = async (s) => { for (let t = 0; t < s - 1e-6; t += H) { g.step(H * .999, H, false); mira(H); if (++n % 24 === 0) await duerme(0); if (peli && O.t >= pel) { pel = O.t + peli; g.step(1e-6, 1 / 480, true); await window.fotograma(`${donde()} · día ${g.S.day} ${floor(g.R.time / 60)}:${String(floor(g.R.time % 60)).padStart(2, '0')}`); } } };

  /** Va andando con las flechas, como quien juega. */
  async function va(x, z, tope = 11) {
    const P = g.pan, pts = route(g.W, g.R.zone ? g.W.zones?.[g.R.zone] : null, { x: P.x, z: P.z }, { x, z }); let t = 0, i = 0, pulsa = new Set(), atasco = 0;
    const suelta = () => { for (const k of pulsa) K('up', k); pulsa = new Set(); };
    while (i < pts.length && t < tope) {
      if (g.mode !== 'play' || g.ui.dialogOpen || g.ui.modalOpen || g.faena.a?.viva || g.rodando) break; const q = pts[i]; if (hypot(q.x - P.x, q.z - P.z) < (i === pts.length - 1 ? .30 : .24)) { i++; continue; }
      const dx = q.x - P.x, dz = q.z - P.z, l = hypot(dx, dz), qu = new Set(); if (dx / l > .38) qu.add('d'); if (dx / l < -.38) qu.add('a'); if (dz / l > .38) qu.add('s'); if (dz / l < -.38) qu.add('w');
      for (const k of pulsa) if (!qu.has(k)) K('up', k); for (const k of qu) if (!pulsa.has(k)) K('down', k); pulsa = qu; const ax = P.x, azz = P.z; await paso(H * 2); t += H * 2; atasco = hypot(P.x - ax, P.z - azz) < .01 ? atasco + H * 2 : 0; if (atasco > 1.2) { apunta('Pan atascada', P, `hacia ${x.toFixed(1)},${z.toFixed(1)}`); break; }
    }
    suelta(); await paso(.12); return hypot(P.x - x, P.z - z) < 1;
  }
  // En la verbena cada puesto vuelve a la calle de la feria: a la octava seguida, se va.
  let ultima = '', seguidas = 0;
  /** Manos torpes: mantiene y suelta sin puntería, y si no sale, lo deja. */
  async function torpe() {
    const F = g.faena.a, nom = F.nombre || '¿?', f = faenas[nom] ||= { n: 0, s: 0, max: 0, colgada: 0 }; let t = 0; f.n++; seguidas = nom === ultima ? seguidas + 1 : 0; ultima = nom; if (seguidas > 7) { seguidas = 0; da('q'); await paso(.4); da('escape'); await paso(.4); }
    while (g.faena.a === F && F.viva && t < 45) { const q = .15 + az() * .9, s = .06 + az() * .45; if (az() < .12) da(['arrowleft', 'arrowright', 'a', 'd'][floor(az() * 4)]); K('down', 'e'); await paso(q); K('up', 'e'); await paso(s); t += q + s; if (t > 15 && t < 22) da('q'); if (t > 30) da('escape'); }
    if (g.faena.a === F && F.viva) { f.colgada++; apunta('faena que no acaba', null, nom); F.deja(true); } f.s += t; f.max = max(f.max, t);
  }
  /** Amasar: tirones a ojo hasta que la masa se da por buena. */
  async function amasa() {
    const f = faenas.amasar ||= { n: 0, s: 0, max: 0, colgada: 0 }; let t = 0; f.n++;
    while (g.mode === 'knead' && t < 50) { const q = .25 + az() * .8, s = .08 + az() * .3; K('down', 'e'); await paso(q); K('up', 'e'); await paso(s); t += q + s; }
    if (g.mode === 'knead') { f.colgada++; apunta('faena que no acaba', null, 'amasar'); da('escape'); await paso(1); } f.s += t; f.max = max(f.max, t);
  }
  /** Lo que haya en medio: charlas, ventanas, escenas y manos. true si ha hecho algo. */
  let atasco = 0;
  async function atiende() {
    if (g.rodando) { const r = g.rodando; let t = 0; while (g.rodando === r && t < 20) { await paso(.5); t += .5; if (t > 9 && t % 2 < .5) da('e'); } if (g.rodando === r) { apunta('escena que no acaba', null, r.nombre || '¿?'); da('escape'); await paso(1); } return true; }
    if (g.faena.a?.viva) { await torpe(); return true; }
    if (g.mode === 'knead') { await amasa(); return true; }
    if (g.ui.dialogOpen) { await paso(.35); da('e'); await paso(.2); if (++atasco > 40) { da('escape'); atasco = 0; } return true; }
    if (g.ui.modalOpen || g.mode !== 'play') { const bt = document.querySelector('[data-sleep]'); if (bt) bt.click(); else if (g.ui.modalOpen && ++atasco % 3 === 0) g.ui.closeModal?.(); else da(atasco % 2 ? 'escape' : 'e'); await paso(.3); await duerme(30); if (atasco > 60) { apunta('no se puede salir', null, g.mode); atasco = 0; g.ui.closeModal?.(); } return true; }
    atasco = 0; return false;
  }
  const abierto = () => { const e = [...document.querySelectorAll('.modal, .dialog, .hoja, [role=dialog]')].filter(e => e.offsetParent && e.textContent.trim()).at(-1); return `modo ${g.mode}${g.rodando ? ' · escena ' + (g.rodando.nombre || '¿?') : ''}${g.ui.dialogOpen ? ' · charla' : ''}${g.ui.modalOpen ? ' · hoja' : ''}${e ? ` · «${e.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)}»` : ''}`; };
  /** Atiende lo que salga hasta quedar libre; si no hay manera, lo cuenta y sigue. */
  async function libre(n = 90) { while (await atiende()) if (--n < 0) { apunta('no se puede salir', null, abierto()); g.faena.a?.deja?.(true); g.ui.closeDialog?.(); g.ui.closeModal?.(); await paso(1); return false; } return true; }
  // Hacer lo mismo una y otra vez no es jugar: a la tercera, se va a otra cosa.
  const ultimas = []; const pesada = (k) => ultimas.filter(q => q === k).length >= 3;
  async function haz() { const q = g.vida.accion(); if (!q) return false; const kk = String(q.text || '').replace(/<[^>]+>|[0-9]+/g, '').trim().slice(0, 34); ultimas.push(kk); if (ultimas.length > 9) ultimas.shift(); if (pesada(kk)) { if (g.S.tut === 6) { g.S.tut = 7; for (const k of ['harina', 'levadura']) g.S.ing[k] = 40; } return false; } const k = String(q.text || q.pide || '').replace(/<[^>]+>|[0-9]+/g, '').trim().slice(0, 34); dichas[k] = (dichas[k] || 0) + 1; da('e'); await paso(.35); return true; }
  const memoria = () => { const m = gfx.renderer.info.memory; return { dia: g.S.day, donde: donde(), geometrias: m.geometries, texturas: m.textures, figuras: vivos.size, dom: document.querySelectorAll('*').length }; };
  const paseo = async (l, n) => { for (let i = 0; i < n && hayTiempo(); i++) { await libre(); const [x, z] = l[floor(az() * l.length)]; await va(x + (az() - .5) * .5, z + (az() - .5) * .5, 9); if (!(await atiende()) && az() < .8) await haz(); await paso(.2 + az() * 1.2); } };

  notas.push(memoria());
  if (guion !== 'estreno') Object.assign(g.S, { tut: 9, olu: 1, ordTip: 1, volaron: 1, pmTip: 1, ffTip: 1, steamTip: true });
  if (guion === 'estreno' || guion === 'dia') {
    const fin = g.S.day + dias; let guarda = 0; if (guion === 'dia') for (const k of Object.keys(g.S.ing)) g.S.ing[k] = 60;
    while (g.S.day < fin && guarda++ < 900 * dias && hayTiempo()) {
      if (await atiende()) continue; const S = g.S, R = g.R, P = g.pan, W = g.W, st = W.st, c = R.carry; let o = guidance(S, R), a = null;
      if (o && !(ultimas.length > 8 && new Set(ultimas).size < 3)) a = [o.x, o.z]; else {
        const hay = Object.values(R.shelf).reduce((q, l) => q + l.length, 0), cu = R.slots.find(q => q?.st === 'wait' && R.shelf[q.want]?.length), h2 = S.up.horno2 ? 2 : 1;
        if (cu) a = [-.92, cu.ch.z]; else if (!c && R.oven.some(q => q && q.t >= 14)) a = [st.horno.x, st.horno.z]; else if (!c && R.ferm.some(q => q && q.t >= q.need) && R.oven.filter(Boolean).length < h2) a = [st.ferm.x, st.ferm.z];
        else if (!c && hay < 14 && R.ferm.some(q => !q) && R.time < 1050) a = [st.mesa.x, st.mesa.z]; else if (R.dirt?.length && az() < .5) a = [R.dirt[0].x ?? 1.2, R.dirt[0].z ?? -2.4]; else a = [[-1, -2.7], [1.6, -2.4], [3.2, -2.2], [-.9, -1.2], [2.8, .2], [2.2, 3.2]][floor(az() * 6)]; if (ultimas.length > 8 && new Set(ultimas).size < 3) ultimas.length = 0;
      }
      await va(a[0], a[1]); if (!(await atiende())) { await haz(); await paso(.25); } if (R === g.R && R.time > 1168 && g.mode === 'play' && !R.cust.length) g.endDay?.();
      if (g.S.day !== notas.at(-1).dia) notas.push(memoria());
    }
    if (g.S.day < fin && hayTiempo()) apunta('el día no acaba', null, `hora ${(g.R.time / 60).toFixed(1)} modo ${g.mode} tut ${g.S.tut}`);
  }
  if (guion === 'calle') { const l = []; for (let x = -20; x <= 20; x += 2.5) for (const z of [2.6, 4.4, 7.2, 9.5, 11.5]) l.push([x, z]); for (const h of [8.2, 11, 14, 17.2, 19]) { g.time(h); await paseo(l, 14 * dias); notas.push(memoria()); } }
  if (guion === 'zonas' || guion === 'casa') for (let v0 = 0; v0 < dias; v0++) for (const z of guion === 'casa' ? ['home', 'home'] : ['huerta', 'molino', 'fonda', 'rio']) {
    if (z === 'home') for (const k of ['planta', 'alfombra', 'tetera', 'lampara', 'baul', 'cuadro', 'sillon', 'libros', 'gramola']) g.S.home[k] = true;
    // La primera vez, la zona baja sus piezas y eso va por el reloj de verdad: hasta que Pan no sale, se espera más.
    await libre(); g.travel(z); for (let i = 0; i < 160 && !(g.R.zone === z && g.mode === 'play'); i++) { await paso(.05); await duerme(g.mode === 'play' ? 90 : 8); } if (g.R.zone !== z) { apunta('no se llega', null, z); continue; }
    const Z = g.W.zones?.[z], [x0, x1, z0, z1] = Z?.b || [g.pan.x - 5, g.pan.x + 5, g.pan.z - 4, g.pan.z + 4], l = []; for (let x = x0 + .6; x < x1; x += 1.6) for (let y = z0 + .6; y < z1; y += 1.4) l.push([x, y]); await paso(1); await paseo(l, 26); await libre();
    if (g.R.zone) g.travel(null); for (let i = 0; i < 160 && !(!g.R.zone && g.mode === 'play'); i++) { await paso(.05); await duerme(8); } if (g.R.zone || g.mode !== 'play') apunta('no se sale', null, z + ' · ' + abierto()); notas.push(memoria());
  }
  await paso(.5); const cuenta = {}; for (const c of casos) { const k = `${c.tipo} · ${c.quien} · ${c.en}`; (cuenta[k] ||= { n: 0, ej: c }).n++; }
  return { guion, minutos: +(O.t / 60).toFixed(1), fps: Math.round(O.t / H / ((performance.now() - T0) / 1000)), dia: g.S.day, hora: +(g.R.time / 60).toFixed(1), casos: cuenta, faenas, dichas, notas, fotos: O.fotos };
};

let mal = 0; const cola = [...lista];
async function obrero() {
  for (let guion; (guion = cola.shift());) {
    const ctx = await b.newContext({ viewport: { width: +(flags.w || 960), height: +(flags.hh || 540) }, deviceScaleFactor: 1 }), p = await ctx.newPage(), log = new Map(), t0 = Date.now(); const di = (m) => log.set(m, (log.get(m) || 0) + 1);
    p.on('console', m => { if (m.type() === 'error') di('[consola] ' + m.text().slice(0, 260)); }); p.on('pageerror', e => di('[error] ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ').slice(0, 260)));
    try {
      const sem = +(flags.semilla || 7); await p.addInitScript((s) => { let a = s; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }, sem);
      const hoja = []; if (flags.peli) await p.exposeFunction('fotograma', async (tx) => { if (hoja.length < 96) hoja.push([tx, (await p.screenshot({ type: 'jpeg', quality: 62, scale: 'css' })).toString('base64')]); });
      await p.goto(`http://127.0.0.1:${port}/?test=1&${flags.q ?? TODOS[guion] ?? RICO}`); await p.waitForFunction('window.game && window.game.ready', null, { timeout: 60000 });
      const r = await p.evaluate(VIGIA, { guion, dias: +(flags.dias || 1), H: 1 / +(flags.h || 30), fotos: !!flags.fotos, semilla: sem, tope: +(flags.tope || 70), peli: +(flags.peli || 0), desde: +(flags.desde || 0) });
      for (const [f, d] of r.fotos) fs.writeFileSync(path.join(flags.fotos, f), Buffer.from(d.split(',')[1], 'base64'));
      if (hoja.length) { const q = await ctx.newPage(), cw = p.viewportSize(), an = cw.width > cw.height ? 330 : 190; await q.setViewportSize({ width: (an + 6) * (cw.width > cw.height ? 6 : 10), height: 400 }); await q.setContent(`<body style="margin:0;font:12px Arial;display:flex;flex-wrap:wrap;gap:4px">${hoja.map(([t, d]) => `<div style="width:${an}px"><img src="data:image/jpeg;base64,${d}" width="${an}"><br>${t}</div>`).join('')}`); await q.waitForTimeout(300); fs.mkdirSync(flags.fotos || '.', { recursive: true }); await q.screenshot({ path: path.join(flags.fotos || '.', `${guion}-peli.jpg`), type: 'jpeg', quality: 82, fullPage: true }); await q.close(); }
      console.log(`\n== ${guion} · ${r.minutos} min de juego en ${Math.round((Date.now() - t0) / 1000)} s (${r.fps} fotogramas/s) · acaba el día ${r.dia} a las ${r.hora}`);
      for (const [k, c] of Object.entries(r.casos).sort((x, y) => y[1].n - x[1].n)) { mal++; const e = c.ej; console.log(`  ✗ ${k} ×${c.n}   (${e.dato} · en ${e.x},${e.z} · ${e.gesto} · día ${e.dia}, ${e.hora} h · t ${e.t})`); }
      console.log('  faenas: ' + (Object.entries(r.faenas).map(([k, f]) => `${k}×${f.n} ${(f.s / f.n).toFixed(1)} s${f.colgada ? ' COLGADA×' + f.colgada : ''}`).join(' · ') || '—'));
      console.log('  hecho: ' + (Object.entries(r.dichas).sort((x, y) => y[1] - x[1]).slice(0, 26).map(([k, n]) => `${k}×${n}`).join(' · ') || '—'));
      console.log('  memoria: ' + r.notas.map(m => `${m.donde} d${m.dia} g${m.geometrias} t${m.texturas} f${m.figuras} dom${m.dom}`).join(' → '));
    } catch (e) { mal++; console.log(`\n== ${guion} · SE HA ROTO · ${e.message.split('\n').slice(0, 3).join(' ')}`); }
    for (const [m, n] of log) { mal++; console.log(`  ✗ ${m}${n > 1 ? ' ×' + n : ''}`); }
    await ctx.close();
  }
}
await Promise.all(Array.from({ length: Math.min(cola.length, +(flags.par || 3)) }, obrero)); await b.close(); srv.kill(); console.log(mal ? `\n${mal} cosas que mirar` : '\nNada raro'); process.exit(0);
