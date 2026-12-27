// Las cuentas, jugadas: una panadera apañada lleva el obrador semanas enteras sin
// que se dibuje nada, y al acabar hay una tabla por semanas y una curva en texto.
//   node tools/sim.mjs [días=28] [maneras=tranquila,normal,tope] [semillas=1,2]
//        [--json=ruta]      guarda cada jornada
//        [--contra=ruta]    pone al lado lo que midió otra vez (el antes y el después)
//        [--solo-tabla]     no juega: enseña lo de --json
//        [--par=3] [--de=copia] [--dias]
//        [--con=ruta.mjs]   rellena game.sim.{carta,cartel,pasan,dicen}: exporta default (game) => {}. El robot los llama
//                           cada mañana: carta([panes]) devuelve los que quedan escritos; cartel(null, pan) busca sitio; pasan y dicen(ganas)
//        [--consulta=a&b]   lo que se añade a la dirección del juego (?test&…)
//        [--guarda=carpeta] deja la partida del último día; [--partida=carpeta o archivo.json] sigue desde ella
// El reloj y el azar son del juego, no de la máquina: la misma semilla da casi la misma partida
// (lo que tarda en cargar un módulo a medio día aún puede mover alguna cosa de sitio).
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2).filter(a => !a.startsWith('--')), opt = Object.fromEntries(process.argv.slice(2).filter(a => a.startsWith('--')).map(a => { const [k, ...v] = a.slice(2).split('='); return [k, v.join('=') || true]; }));
const aqui = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), root = opt.de ? path.resolve(opt.de) : aqui;
const DIAS = Number(args[0] || 28), COMO = (args[1] || 'tranquila,normal,tope').split(','), SEMILLAS = (args[2] || '1,2').split(',').map(Number), PAR = Number(opt.par || 3);

/** Tres maneras de jugar. `pausa`: segundos entre una cosa y la siguiente. `ofrece`: lo que se hace esperar antes de ofrecer otro pan.
    `ratos`: [hora, segundos] fuera del obrador. `compra`: cosas que se compran por mañana, con `colchon` veces su precio en la caja:
    una vez lo más barato y otra lo más caro que cabe, que es como se gasta el dinero cuando hay de los dos. Y si ayer se fue
    gente sin pan, antes lo que da más pan. */
const PAN = ['bandeja', 'bandejas', 'horno2', 'amasadora', 'horno', 'ferment', 'fermenta', 'mostrador'];
const MANERAS = {
  tranquila: { pausa: 4, ofrece: 24, ratos: [[10.6, 40], [16.2, 40]], compra: 1, colchon: 1.8, hasta: 17.3, vapor: .35, punto: 17.5, amasa: .64, calle: .5 },
  normal: { pausa: 2, ofrece: 10, ratos: [[15.4, 28]], compra: 2, colchon: 1.3, hasta: 18.1, vapor: .7, punto: 16, amasa: .8, calle: 1 },
  tope: { pausa: 1, ofrece: 6, ratos: [], compra: 40, colchon: 1, hasta: 18.5, vapor: 1, punto: 14.6, amasa: .94, calle: 1.5 },
};

// ---------- lo que se ejecuta en la página ----------
/** Reloj y azar propios, desde antes de que cargue el juego. */
function enCuarentena(semilla) {
  let a = 0; window.siembra = (n) => { a = (n * 7919 + 13) | 0; }; window.siembra(semilla);
  Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const R = window.requestAnimationFrame.bind(window), T = window.setTimeout.bind(window), C = window.clearTimeout.bind(window), I = window.setInterval.bind(window), CI = window.clearInterval.bind(window), canal = new MessageChannel(), espera = [];
  const PN = performance.now.bind(performance), DN = Date.now.bind(Date); let on = true, ahora = 0, id = 1e8, cola = []; const p0 = 1000, d0 = Date.UTC(2026, 3, 1, 9); canal.port1.onmessage = () => espera.shift()?.();
  const mete = (f, ms, args, cada) => { cola.push({ id: ++id, t: ahora + Math.max(0, +ms || 0), f, args, cada }); return id; }, saca = (i) => { cola = cola.filter(x => x.id !== i); };
  const siguiente = (hasta) => { let q = null; for (const x of cola) if (x.t <= hasta && (!q || x.t < q.t)) q = x; if (!q) return false; ahora = Math.max(ahora, q.t); if (q.cada) q.t = ahora + q.cada; else saca(q.id); try { q.f(...q.args); } catch (e) { console.error('[temporizador] ' + e.message); } return true; };
  window.requestAnimationFrame = f => !on ? R(f) : f.name === 'loop' ? 0 : mete(() => f(performance.now()), 16, []);
  window.setTimeout = (f, ms, ...r) => on && typeof f === 'function' ? mete(f, ms, r) : T(f, ms, ...r);
  window.clearTimeout = i => { saca(i); C(i); };
  window.setInterval = (f, ms, ...r) => on ? mete(f, ms, r, Math.max(10, ms)) : I(f, ms, ...r);
  window.clearInterval = i => { saca(i); CI(i); };
  performance.now = () => on ? p0 + ahora : PN(); Date.now = () => on ? d0 + ahora : DN();
  /** Deja que terminen las promesas pendientes. */
  const respira = () => new Promise(r => { espera.push(r); canal.port2.postMessage(0); });
  // Mientras carga, el reloj avanza a mano; el bucle del juego no llega a arrancar nunca.
  const carga = I(() => { const hasta = ahora + 40; while (siguiente(hasta)); ahora = hasta; }, 8);
  window.relojero = { para() { CI(carga); cola = []; ahora = 60000; }, respira,
    /** Corren `ms` de temporizadores, en su orden. */
    async pasa(ms) { const hasta = ahora + ms; for (let n = 0; n < 5000 && siguiente(hasta); n++) await respira(); ahora = hasta; await respira(); },
    /** Lo mismo, sin esperar promesas: para ir a la par del reloj del juego. */
    corre(ms) { const hasta = ahora + ms; for (let n = 0; n < 5000 && siguiente(hasta); n++); ahora = hasta; } };
}

/** La panadera. Una jornada entera por llamada, para poder contarla según pasa. */
async function preparaRobot([M, semilla, sigue, PAN]) {
  const g = game, sm = g.sim, H = 1 / 20, rl = window.relojero;
  rl.para(); for (let i = 0; i < 20; i++) await rl.respira(); window.siembra(semilla); if (sigue) { for (const k in g.S) delete g.S[k]; Object.assign(g.S, sigue); } g.S.tut = 7; g.S.day = sigue ? sigue.day - 1 : 0; g.vida.next(); await rl.pasa(200);
  const corre = sm.corre || ((s, h) => g.step(s, h, false)), anda = (s) => { corre(s, H); rl.corre(s * 1000); };
  const tecla = (c) => { window.dispatchEvent(new KeyboardEvent('keydown', { key: c })); window.dispatchEvent(new KeyboardEvent('keyup', { key: c })); };
  let az = semilla * 131 + 7; const dado = () => { az = (az * 16807) % 2147483647; return az / 2147483647; };
  const receta = (id) => sm.pide ? sm.pide(id) : sm.breads[id].ing, suma = o => Object.values(o).reduce((a, b) => a + b, 0);
  // Los pueblos de fuera también piden: lo siguiente de cada uno, si allí ya se habla de este pan.
  const hucha = await import('/src/hucha.js').catch(() => null);
  const C = await import('/src/comarca.js'), porHacer = () => C.ORDEN.filter(id => C.escalon(id) > 0).map(id => [id, C.obrasDe(id).find(o => !o.hecha)]).filter(o => o[1]);
  let apuro = 0;
  window.jornada = async () => {
    const S = g.S, ini = { dia: S.day, caja0: S.money, rep0: S.rep, clima: g.R.weather, regla: g.R.air.rule, vienen: g.R.spawns.length, encargos: g.R.orders.length };
    const comprado = []; let inver = 0, ingr = 0, hornadas = 0, ofrecidos = 0, delCarro = 0, entregas = 0, sinDinero = 0, quieta = 0, seg = 0, bloqueo = 0, colaMax = 0; const otras = {};
    // Hierbas no coge: van con las faenas de fuera, y al lado de una puerta le quitarían el sitio al encargo.
    if (g.R.forage) g.R.forage.length = 0;
    // La mañana: lo que se compra, dejando para harina y jornales.
    const opciones = () => [...sm.tracks.map(id => ['track', id]), ...sm.staffs.map(id => ['staff', id]), ...sm.works.map(id => ['work', id])].map(([k, id]) => [k, id, sm.cost(k, id)]).filter(o => isFinite(o[2])).sort((a, b) => a[2] - b[2]);
    for (let k = 0; k < M.compra; k++) { const I = sm.info(), l = opciones().filter(o => I.money >= o[2] * M.colchon + 55 + I.lvl * 20 + I.wages * .5), o = apuro > .1 && !k && PAN.map(id => l.find(q => q[1] === id)).find(Boolean) || ((S.day + k) % 2 ? l[0] : l.at(-1)); if (!o || !sm[o[0]](o[1])) break; comprado.push(o[1]); inver += o[2]; }
    let obras = 0; for (const [id, o] of porHacer()) if (o.toca && S.money > o.precio * M.colchon + 80 + sm.info().lvl * 30 && C.hazObra(id, o.i)) { hucha?.sale(g.R, 'pueblos', o.precio); C.suma(id, o.da, 'obra'); obras += o.precio; comprado.push(id + ' ' + o.n); }
    const buy = (k, n) => { const antes = S.money; if (!sm.buy(k, n)) return false; ingr += antes - S.money; return true; };
    const margen = (r, n) => sm.price(r) * n - Object.entries(receta(r)).reduce((a, [k, m]) => a + sm.ingPrice(k) * m, 0);
    // Lo de las demás ramas, si game.sim lo sabe hacer: la carta de hoy (lo que más deja y algo sencillo), un cartel cada tres días y dejarse ver.
    const mejores = I0 => I0.recipes.filter(r => r !== 'rosca').sort((a, b) => (g.R.antojo === b) - (g.R.antojo === a) || margen(b, I0.n) - margen(a, I0.n)), top = mejores(sm.info()), menu = sm.carta?.([...new Set([...top.slice(0, 4), [...top].sort((a, b) => sm.price(a) - sm.price(b))[0]])]) || null;
    if (S.day % 3 === 1) sm.cartel?.(null, top[0]); sm.pasan?.(M.calle); sm.dicen?.(M.calle);
    const ten = (r) => { for (const [k, n] of Object.entries(receta(r))) { const hay = S.ing[k] || 0; if (hay < n && !buy(k, n - hay)) return false; } return true; };
    let espera = 0, tope = 0; const ratos = M.ratos.map(r => [...r]);
    while (g.mode !== 'summary' && S.day === ini.dia && tope++ < 2400) {
      anda(1); seg++; const R = g.R, F = g.faena.a;
      if (tope % 40 === 0) await rl.respira();
      if (F?.nombre === 'mostrador') { const s = F.estado?.(); if (s?.ids && s.fase === 'elige') { const i = s.ok.indexOf(true); if (i < 0) document.querySelector('#hands [data-q]')?.click(); else if (i !== s.sel) F.tecla(String(i + 1), true); else { F.pulsa(); F.suelta(); ofrecidos++; } } else if (!s?.ids) document.querySelector('#hands [data-q]')?.click(); continue; }
      if (g.rodando) { g.rodando.salta(g.rodando.prisa); anda(.3); await rl.pasa(120); continue; }
      if (F?.viva) { otras[F.nombre] = (otras[F.nombre] || 0) + 1; tecla('Escape'); anda(.5); continue; }
      if (g.ui.modalOpen) { g.ui.closeModal(); continue; }
      for (let q = 0; g.ui.dialogOpen && q < 30; q++) { tecla('e'); anda(.15); }
      if (g.mode !== 'play') continue;
      for (const b of R.oven) if (b && !b.steam && b.t >= 6.2 && b.t < 8 && !b.ojeado) { b.ojeado = 1; if (dado() < M.vapor) b.steam = 2; }
      if (R.fire < .4 && !(R.spare > 0)) sm.fire();
      const I = sm.info(), c = R.carry, hay = suma(I.shelf), bocas = g.S.up.horno2 ? 2 : 1, libre = R.oven.filter((b, i) => !b && i < bocas).length, cola = R.cust.filter(x => ['wait', 'find', 'toSlot'].includes(x.st)).length;
      colaMax = Math.max(colaMax, cola); if (R.slots.length && R.slots.every(x => x && x.st === 'wait' && !(I.shelf[x.want] > 0))) bloqueo++;
      if (espera-- > 0) continue;
      // Con la luna puesta en la fermentadora, lo último del día es dejar la masa de mañana.
      const luna = (g.S.tr?.ferment || 0) >= 3 && R.time > 18.3 * 60;
      const act = (x, z) => { g.tp(x, z); anda(.15); tecla('e'); anda(.5); espera = M.pausa; };
      // Un rato en la calle: el obrador sigue solo, con quien haya contratado.
      if (ratos.length && !c && R.time > ratos[0][0] * 60 && !R.oven.some(Boolean)) { espera = ratos.shift()[1]; g.tp(-6, 6); continue; }
      // El primero del día es del horno, si está para comer.
      if (c?.stage === 'baked' && g.genio && S.day > 1 && S.genio?.b !== S.day && R.fire > .13) { act(4.35, -3.3); if (S.genio?.b === S.day) continue; }
      if (c?.stage === 'baked') { act(-1, -3); continue; }
      if (!c) { let li = -1; R.cart.forEach((x, k) => { if (x && !x.lleva) li = k; }); if (li >= 0 && R.cart[li].stage === 'baked') { act(4.95, -.45); delCarro++; continue; } }
      if (!c && R.oven.some(b => b && (b.t >= M.punto || b.t >= 14 && b.t === b.visto || (b.visto = b.t, false)))) { act(4.35, -3.3); hornadas++; continue; }
      if (c?.stage === 'proofed') { if (libre) act(4.35, -3.3); else if (R.cart.some(x => !x)) act(4.95, -.45); continue; }
      if (c?.stage === 'dough') { if (R.ferm.some(x => !x)) act(2.5, -4.2); continue; }
      const viene = id => [...R.ferm, ...R.oven, ...R.cart].some(y => y?.id === id);
      const esperan = R.slots.filter(x => x && x.st === 'wait').sort((a, b) => b.wait - a.wait);
      if (c?.stage === 'order') { const q = R.orders[c.o], h = q && g.W.homes[q.who]; if (h) { act(h.out[0], h.out[1]); espera += 6; entregas++; } continue; }
      const pide = R.orders.find(q => !q.done && !q.out);
      if (!c && pide && !cola && (I.shelf[pide.bread] || 0) >= pide.n) { act(g.W.boardPos[0], g.W.boardPos[1] + .6); continue; }
      const cu = esperan.find(x => (I.shelf[x.want] || 0) > 0) || (hay > 0 && esperan.find(x => x.wait > (viene(x.want) ? 42 : M.ofrece) && !x.sinSuerte));
      if (cu) { if (!(I.shelf[cu.want] > 0)) cu.sinSuerte = 1; g.tp(-1, cu.ch.z); anda(.15); tecla('e'); anda(.4); espera = Math.ceil(M.pausa / 2); continue; }
      if (!luna && !c && libre && R.ferm.some(b => b && b.t >= b.need)) { act(2.5, -4.2); continue; }
      if (!c && libre && R.cart.some(x => x && x.stage === 'proofed')) { act(4.95, -.45); continue; }
      const tubo = {}; for (const b of [...R.ferm, ...R.oven, ...R.cart]) if (b?.id) tubo[b.id] = (tubo[b.id] || 0) + b.n; const enTubo = suma(tubo) - (luna ? R.ferm.reduce((a, b) => a + (b?.n || 0), 0) : 0);
      const vienen = R.spawns.filter(s => s.t < R.time + 110).length + cola, faltan = R.spawns.length + cola;
      const urge = R.slots.find(x => x?.st === 'wait' && !I.shelf[x.want] && I.recipes.includes(x.want) && !tubo[x.want])?.want || (pide && I.recipes.includes(pide.bread) && (I.shelf[pide.bread] || 0) + (tubo[pide.bread] || 0) < pide.n && I.time < 17 * 60 ? pide.bread : null);
      if (!c && (luna ? !cola : I.time < M.hasta * 60) && R.ferm.some(x => !x) && (luna || urge || hay + enTubo < Math.min(vienen + 5, faltan + 2))) {
        const l = I.recipes.filter(r => r !== 'rosca').map(r => { const pop = (R.antojo === r ? 3 : 1) * (!menu || menu.includes(r) ? 1 : .15), q = (I.shelf[r] || 0) + (tubo[r] || 0); return { r, k: Math.sqrt(Math.max(1, margen(r, I.n))) * pop / (1 + q * .7) }; }).sort((a, b) => b.k - a.k);
        const id = [urge, ...l.map(x => x.r)].filter(Boolean).find(r => ten(r) && sm.dough(r));
        if (id) { if (R.carry) R.carry.knead = M.amasa; espera = M.pausa; } else sinDinero++;
        continue;
      }
      quieta++;
      if (I.time > 18.8 * 60 && !cola && !enTubo && !R.spawns.length) g.endDay();
    }
    if (g.mode !== 'summary' && S.day === ini.dia) { const R = g.R, q = b => b && b.id + '×' + b.n + ' ' + (b.stage || '') + ' ' + (b.t || 0).toFixed(1); throw Error('Atasco el día ' + S.day + ' a las ' + (R.time / 60).toFixed(2) + ' en ' + g.mode + ' ' + JSON.stringify({ faena: g.faena.a?.nombre, dialogo: g.ui.dialogOpen, hoja: g.ui.modalOpen, toma: g.rodando && (g.rodando.nombre || Object.keys(g.rodando).join(' ')), lleva: q(R.carry), horno: R.oven.map(q), ferm: R.ferm.map(q), carro: R.cart.map(q), huecos: R.slots.map(c => c && c.st + ' ' + c.want + ' ' + (c.wait || 0).toFixed(0)), cola: R.cust.length, faltan: R.spawns.length, leña: S.wood, fuego: +R.fire.toFixed(2), espera, zona: R.zone, caja: S.money })); }
    const d0 = ini.dia, T = JSON.parse(JSON.stringify(S.day === d0 ? g.R.today : S.night?.today || g.R.today)), idos = (T.lost || 0) + (T.cola || 0); apuro = idos / Math.max(1, T.sold + idos); const R = S.day === d0 ? g.R : { spawns: [], cust: [] }, quedan = R.spawns.length, fuera = R.cust.filter(x => ['wait', 'find', 'toSlot', 'enter'].includes(x.st)).length;
    const res = { net: S.night?.net, resto: S.night?.resto || 0, stall: S.night?.stall || 0, wg: S.night?.wg || 0, inter: S.night?.inter || 0, sobras: S.night?.left || 0, gift: S.night?.gift || 0,
      // Lo que se ha amasado, a precio de hoy: comprado o no.
      masa: Math.round(Object.entries(S.gasto?.d === d0 ? S.gasto.hoy : {}).reduce((a, [k, n]) => a + n * sm.ingPrice(k), 0)), sup: { ...S.sup } };
    for (let q = 0; q < 200 && S.day === d0; q++) { await rl.pasa(100); if (g.ui.dialogOpen) tecla('e'); else { const bt = document.querySelector('[data-sleep]'); if (bt) { if (!bt.dado) { bt.dado = 1; bt.click(); } } else if (g.ui.modalOpen) g.ui.closeModal(); else if (g.faena.a?.viva) tecla('Escape'); } anda(.2); }
    if (S.day === d0) throw Error('No se duerme el día ' + d0 + ': ' + g.mode + ' ' + (g.faena.a?.nombre || ''));
    await rl.pasa(500); anda(.5);
    for (let q = 0; (g.ui.modalOpen || g.mode !== 'play') && q < 80; q++) { if (g.ui.modalOpen && !document.querySelector('[data-sleep]')) g.ui.closeModal(); if (g.ui.dialogOpen) tecla('e'); anda(.3); await rl.pasa(60); }
    const I = sm.info(), F = I.recipes.filter(r => r !== 'rosca'), op = opciones();
    const lejos = porHacer().map(o => o[1].precio).sort((a, b) => a - b);
    return { ...ini, T, inver, obras, ingr, hornadas, ofrecidos, delCarro, entregas, sinDinero, quieta, seg, bloqueo, colaMax, otras, quedan, fuera, comprado, caja: I.money, rep: I.rep, nivel: I.lvl + 1, n: I.n, jornal: I.wages, recetas: I.recipes.length, tr: { ...I.tr }, up: I.up, staff: I.staff, ganado: S.total.earned, precio: F.reduce((a, r) => a + sm.price(r), 0) / F.length,
      vista: Math.min(op[0]?.[2] ?? Infinity, lejos[0] ?? Infinity), cara: Math.max(op.at(-1)?.[2] ?? 0, lejos.at(-1) ?? 0, ...(sm.vista?.() || []).map(x => x.p)), ...res };
  };
}

// ---------- partidas ----------
const MIOS = new Set(), cierra = () => { for (const f of MIOS) try { f(); } catch {} MIOS.clear(); };
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { cierra(); process.exit(130); }); process.on('exit', cierra);
async function partida(manera, semilla) {
  const { chromium } = createRequire(root + '/package.json')('playwright');
  const port = 5600 + Math.floor(Math.random() * 3800), srv = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(port)]); await once(srv.stdout, 'data'); const mata = () => srv.kill(); MIOS.add(mata);
  const cache = process.env.HOME + '/Library/Caches/ms-playwright', exe = fs.existsSync(cache) ? fs.readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().map(d => `${cache}/${d}/chrome-headless-shell-mac-arm64/chrome-headless-shell`).filter(f => fs.existsSync(f)).pop() : undefined;
  const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), filas = [], t0 = Date.now(); let fallo = null;
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 180 } }); page.setDefaultTimeout(600000);
    page.on('pageerror', e => console.error(`[${manera} ${semilla}]`, e.message)); page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load/.test(m.text())) console.error(`[${manera} ${semilla}]`, m.text().slice(0, 240)); });
    const de = opt.partida && (fs.statSync(opt.partida).isDirectory() ? path.join(opt.partida, `${manera}-${semilla}.json`) : opt.partida);
    const sigue = de && (s => ({ ...s, mid: null, post: { ...s.post, cena: null } }))(JSON.parse(fs.readFileSync(de, 'utf8')));
    await page.addInitScript(enCuarentena, semilla); await page.goto(`http://127.0.0.1:${port}/?test=1${opt.consulta ? '&' + opt.consulta : ''}`); await page.waitForFunction('window.game && window.game.ready');
    await page.evaluate(preparaRobot, [MANERAS[manera], semilla, sigue, PAN]);
    if (opt.con) { const m = fs.readFileSync(path.resolve(opt.con), 'utf8'); await page.evaluate(async (t) => { const u = URL.createObjectURL(new Blob([t], { type: 'text/javascript' })); (await import(u)).default(game); }, m); }
    for (let d = 0; d < DIAS; d++) { filas.push(await page.evaluate(() => window.jornada())); if ((d + 1) % 7 === 0) console.error(`${manera} ${semilla}: ${d + 1} días en ${Math.round((Date.now() - t0) / 1000)} s`); }
    if (opt.guarda) { fs.mkdirSync(opt.guarda, { recursive: true }); fs.writeFileSync(path.join(opt.guarda, `${manera}-${semilla}.json`), await page.evaluate(() => JSON.stringify({ ...game.S, mid: null }))); }
  } catch (e) { fallo = e.message.split('\n')[0]; }
  await browser.close(); mata(); MIOS.delete(mata);
  return { manera, semilla, dias: DIAS, seg: Math.round((Date.now() - t0) / 1000), fallo, filas };
}

// ---------- cómo se cuenta ----------
const media = (l, f) => l.length ? l.reduce((a, r) => a + (f(r) || 0), 0) / l.length : 0, total = (l, f) => l.reduce((a, r) => a + (f(r) || 0), 0), pon = (x, n) => String(x).padStart(n), pct = x => Math.round(x * 100) + ' %';
// Lo que entra trabajando: los premios, que se cobran una vez, van aparte.
const CLAVES = ['income', 'tips', 'orders', 'reparto', 'fonda', 'pipa', 'post', 'club', 'zurron', 'feria', 'hornos', 'ayer', 'recados', 'sobres', 'suelo', 'almanaque', 'ausente'], entra = r => CLAVES.reduce((a, k) => a + (r.T[k] || 0), r.stall || 0);
const harina = r => r.T.en ? r.T.en.genero || 0 : Math.max(0, (r.T.spent || 0) - r.inver);
// La harina se mide contra lo que se cobra en el mostrador, sin propinas: es la vara con la que se puso la meta (18-24 %).
const venta = r => r.T.income || 0, idos = r => ((r.T.lost || 0) + (r.T.cola || 0)) / Math.max(1, r.T.sold + (r.T.lost || 0) + (r.T.cola || 0)), nivelEn = (l, n) => { const i = l.findIndex(r => r.nivel >= n); return i < 0 ? null : l[i].dia; };
function semanas(p) {
  const out = []; for (let i = 0; i < p.filas.length; i += 7) out.push(p.filas.slice(i, i + 7));
  return out.map((l, i) => ({ sem: i + 1, nivel: l.at(-1).nivel, vende: media(l, r => r.T.sold), entra: media(l, entra), prop: total(l, r => r.T.tips) / Math.max(1, total(l, r => r.T.income)), harina: total(l, harina) / Math.max(1, total(l, venta)), jornal: media(l, r => r.wg), inver: media(l, r => r.inver + (r.obras || 0)), sobra: media(l, r => r.sobras), idos: media(l, idos), peor: Math.max(...l.map(idos)), caja: l.at(-1).caja, vista: l.at(-1).vista, n: l.at(-1).n }));
}
function tabla(p) {
  const s = semanas(p), cab = ['sem', 'nivel', 'vende', 'entra', 'propinas', 'harina', 'jornal', 'invierte', 'sobran', 'se van', 'peor día', 'caja', 'lo sgte.', 'piezas'];
  const l = s.map(w => [w.sem, w.nivel, w.vende.toFixed(0), w.entra.toFixed(0), pct(w.prop), pct(w.harina), w.jornal.toFixed(0), w.inver.toFixed(0), w.sobra.toFixed(1), pct(w.idos), pct(w.peor), w.caja, w.vista > 1e8 || w.vista == null ? 'nada' : w.vista, w.n]);
  const an = cab.map((c, i) => Math.max(c.length, ...l.map(f => String(f[i]).length))), nv = [2, 3, 4, 5, 6, 7].map(n => `${n}: ${nivelEn(p.filas, n) ?? '—'}`).join('  ');
  const malos = p.filas.filter(r => idos(r) > .2).length, sueltos = p.filas.filter(r => r.resto);
  return [`${p.manera}, semilla ${p.semilla} (${p.filas.length} días, ${p.seg} s)${p.fallo ? '  FALLO: ' + p.fallo : ''}`, '  ' + cab.map((c, i) => pon(c, an[i])).join('  '), ...l.map(f => '  ' + f.map((x, i) => pon(x, an[i])).join('  ')), `  día en que llega a cada nivel   ${nv}`, `  días con más del 20 % fuera: ${malos}${sueltos.length ? `\n  NO CUADRAN: ${sueltos.map(r => `día ${r.dia} (${r.resto})`).join(', ')}` : ''}`].join('\n');
}
/** La caja, día a día, en texto. Cada columna, un día; `·` es lo más barato que queda por comprar. */
function curva(p, alto = 9) {
  const l = p.filas, max = Math.max(10, ...l.map(r => r.caja)), f = Array.from({ length: alto }, () => l.map(() => ' ')), y = v => alto - 1 - Math.min(alto - 1, Math.floor(v / max * alto * .999)), B = '▁▂▃▄▅▆▇█';
  l.forEach((r, x) => { const v = Math.max(0, r.caja) / max * alto, e = Math.floor(v); for (let k = 0; k < e && k < alto; k++) f[alto - 1 - k][x] = '█'; if (e < alto && v > e) f[alto - 1 - e][x] = B[Math.min(7, Math.floor((v - e) * 8))]; if (r.vista != null && r.vista <= max && f[y(r.vista)][x] === ' ') f[y(r.vista)][x] = '·'; });
  return [`  caja (hasta ${max})`, ...f.map(q => '  │' + q.join('')), '  └' + '─'.repeat(l.length), '   ' + l.map((r, i) => (i + 1) % 7 ? ' ' : '^').join('') + '  (^ cada semana)'].join('\n');
}
function resumen(ps) {
  const d28 = ps.map(p => ({ ...p, filas: p.filas.slice(0, 28) })), fila = p => { const s = semanas(p), l = p.filas; return [p.manera, p.semilla, nivelEn(l, 5) ?? '—', nivelEn(l, 7) ?? '—', ...[0, 1, 2, 3].map(i => s[i] ? pct(s[i].harina) : '—'), l.at(-1)?.caja ?? '—', Math.max(...l.map(r => r.caja)), l.filter(r => !r.cara || r.cara < r.caja).length, l.filter(r => idos(r) > .2).length, pct(total(l, r => r.T.tips) / Math.max(1, total(l, r => r.T.income))), total(l, entra)]; };
  const cab = ['manera', 'sem.', 'niv. 5', 'niv. 7', 'harina 1ª', '2ª', '3ª', '4ª', 'caja 28', 'caja máx.', 'días sin meta', '>20 % fuera', 'propinas', 'entró'], l = d28.filter(p => p.filas.length).map(fila), an = cab.map((c, i) => Math.max(c.length, ...l.map(f => String(f[i]).length)));
  return ['Los primeros 28 días', '  ' + cab.map((c, i) => pon(c, an[i])).join('  '), ...l.map(f => '  ' + f.map((x, i) => pon(x, an[i])).join('  '))].join('\n');
}

let partidas = [];
if (opt['solo-tabla']) partidas = JSON.parse(fs.readFileSync(opt.json, 'utf8'));
else {
  const cola = COMO.flatMap(m => SEMILLAS.map(s => [m, s])), hechas = [];
  await Promise.all(Array.from({ length: Math.min(PAR, cola.length) }, async () => { while (cola.length) { const [m, s] = cola.shift(), p = await partida(m, s); hechas.push(p); if (opt.json) fs.writeFileSync(opt.json, JSON.stringify(hechas)); } }));
  partidas = COMO.flatMap(m => SEMILLAS.map(s => hechas.find(p => p.manera === m && p.semilla === s))).filter(Boolean); if (opt.json) fs.writeFileSync(opt.json, JSON.stringify(partidas));
}
for (const p of partidas) { console.log(tabla(p)); if (p.filas.length) console.log(curva(p) + '\n'); if (opt.dias) for (const r of p.filas) console.log('   ', r.dia, 'nivel', r.nivel, 'vende', r.T.sold, 'entra', entra(r), 'harina', harina(r), 'jornal', r.wg, 'se van', (r.T.lost || 0) + '+' + (r.T.cola || 0), 'sobran', r.sobras, 'caja', r.caja, r.comprado.join(',')); }
console.log(resumen(partidas));
if (opt.contra) console.log('\nAntes\n' + resumen(JSON.parse(fs.readFileSync(opt.contra, 'utf8'))));
process.exit(partidas.some(p => p.fallo) ? 1 : 0);
