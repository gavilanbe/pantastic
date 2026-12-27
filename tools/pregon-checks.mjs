// Los que pasan de largo, la cesta de curruscos y el coche de línea: que la calle esté viva y que dar a probar,
// oler bien y tocar la campana traigan gente de verdad, andando y a la vista.
import assert from 'node:assert/strict';
import { VIGIA } from './calle-checks.mjs';

const DIA = '?test=1&rich&up&day=8&pasan';
/** Deja la calle sola y a mano lo que hace falta: __pr.PS (paseantes), .C (curruscos), .CO (coche), .CM (comarca). */
const AYUDA = async () => {
  const g = game, [PS, C, CO, CM, CA, K, FO] = await Promise.all(['paseantes', 'curruscos', 'coche', 'comarca', 'campana', 'calle', 'forasteros'].map(n => import(`./src/${n}.js`))); await FO.abreComarca();
  const P = window.__pr = { PS, C, CO, CM, CA, K };
  P.sola = (h = 10) => { const R = g.R; g.S.tut = 9; g.S.ordTip = 1; R.weather = 'sol'; R.spawns.length = 0; R.orders.length = 0; for (const id of ['barra', 'hogaza', 'mollete', 'centeno', 'brioche']) g.stock(id, 6); PS.vaciaPaseantes(); CO.vaciaCoche(); R.coche = []; g.time(h); R.spawns.length = 0; R.stroll.length = 0; R.routine = []; for (const c of [...R.cust]) { c.ch.root.removeFromParent(); R.cust.splice(R.cust.indexOf(c), 1); } R.slots.fill(null); R.waits.length = 0; g.step(.1, .1, false); __calle.olvida(); __calle.casos.length = 0; };
  // De lo que apunta el vigía, lo que toca a los que pasan: la fila de siempre tiene su propio recorrido.
  P.limpio = () => { const c = __calle.casos.splice(0).filter(c => /(solo|pareja|perro|prisa|familia) \d+:/.test(c)); return c.length ? c.slice(0, 5).join(' | ') : true; };
  P.cesta = (id, n = 6) => { g.R.curruscos = { id, n, old: 0, q: 3, tone: 0, en: 'brazo' }; g.R.probado = []; g.step(.1, .1, false); };
  /** Una semilla a la que ese pan, sin ser el de su pueblo, le guste o no. Repite la cuenta de curruscos.js. */
  P.semilla = (si) => { for (let s = 5000; s < 9000; s++) { const u = K.dado(s * 1.9 + g.S.day * 3.1); if (si ? u < .12 : u > .72) return s; } };
};
const prepara = async (o, q = DIA) => { await o.load(q); await o.p.evaluate(`(${VIGIA})()`); await o.p.evaluate(`(${AYUDA})()`); };

export async function paseantesChecks(o) {
  const { p, check } = o; await prepara(o);
  await check('Pasa gente por Migas todo el día, y nadie salta, se esfuma, se atasca ni sale de la nada', async () => {
    const g = game, V = __calle, R = g.R, vistos = new Set(), tipos = new Set(); let max = 0; g.S.tut = 9; for (const id of g.S.recipes) g.stock(id, 6);
    for (const [x, h] of [[0, 9], [11, 11.5], [-12, 15], [0, 17]]) { g.tp(x, 5.4, 0); g.time(h); V.olvida(); await V.anda(50, { hasta: () => { for (const q of R.pasan) { vistos.add(q.g.f.seed); tipos.add(q.tipo); } max = Math.max(max, R.pasan.length); } }); }
    if (vistos.size < 7 || tipos.size < 3) return `solo ${vistos.size} grupos, ${[...tipos]}`; if (max > 6) return 'hay ' + max + ' a la vez'; if (V.marcha / V.seg > .03) return `sin avanzar ${(V.marcha / V.seg * 100).toFixed(1)} %`; return __pr.limpio();
  });
  await check('El olor del horno los para en seco: levantan la nariz, dudan, y entran más que sin él', async () => {
    const g = game, V = __calle, { PS, K } = __pr, R = g.R, prueba = async (olor) => { let entran = 0, dudan = 0; for (let k = 0; k < 7; k++) { __pr.sola(10); g.tp(8, 5.6, 0); const G = PS.echa('solo', { pueblo: 'villaseca', de: 'este', x: 1.4, z: 4.4, seed: 7000 + k * 31 }), q = G.l[0]; if (olor) K.hueleAPan(); let d = 0; await V.anda(11, { sirve: false, hasta: () => { if (G.fase === 'duda') d = 1; return !R.pasan.includes(q) || q.ch.x < -9; } }); dudan += d; entran += R.cust.some(c => c.ch === q.ch); } return { entran, dudan }; };
    const a = await prueba(false), b = await prueba(true); return b.dudan >= 5 && a.dudan <= 2 && b.entran > a.entran && __pr.limpio() || JSON.stringify({ sin: a, con: b, casos: V.casos.slice(0, 3) });
  });
  await check('Quien se decide entra por su pie, con su cuerpo, y compra; los suyos lo esperan fuera y se van con él', async () => {
    const g = game, V = __calle, { PS } = __pr, R = g.R; __pr.sola(10); for (const id of g.S.recipes) g.stock(id, 3); g.tp(-1, -3, 0); const G = PS.echa('familia', { pueblo: 'puerto', de: 'este', x: -1, z: 4.4, seed: 7301 }), q = G.l[0], ch = q.ch, x0 = ch.x, otros = G.l.slice(1); const c = PS.entra(q); if (!c || c.ch !== ch || Math.abs(ch.x - x0) > .01) return 'no es la misma figura';
    let fuera = 0; const t = await V.anda(60, { hasta: () => { fuera = Math.max(fuera, otros.filter(o => o.g.fase === 'espera' && o.ch.z > 1.6).length); return c.st === 'leave' && c.bought && c.ch.z > 3; } }); if (t === false || fuera < 2) return `sale ${t}, esperan ${fuera}`;
    const f = await V.anda(80, { hasta: () => !otros.some(o => R.pasan.includes(o)) }); return f !== false && __pr.limpio() || 'los suyos no se van ' + otros.map(o => o.g.fase + ' ' + o.ch.x.toFixed(1));
  });
  await check('Con la tienda sin pan nadie entra, pero quien se quedó con las ganas vuelve mañana con más', async () => {
    const g = game, V = __calle, { PS, K } = __pr, R = g.R, S = g.S; __pr.sola(10); for (const id in R.shelf) R.shelf[id] = []; S.dudan = []; g.tp(8, 5.6, 0); const G = PS.echa('solo', { pueblo: 'molla', de: 'este', x: 1.4, z: 4.4, seed: 7411 }), q = G.l[0]; K.hueleAPan(); await V.anda(11, { sirve: false, hasta: () => G.fase === 'sigue' && !q.plan });
    if (R.cust.length || S.dudan.length !== 1 || S.dudan[0].s !== 7411) return `entran ${R.cust.length}, se acuerdan ${JSON.stringify(S.dudan)}`; PS.amanecePaseantes(); const f = R.pasos.find(f => f.seed === 7411); return f?.ganas === 1 && !S.dudan.length && f.pueblo === 'molla' || 'mañana ' + JSON.stringify(f);
  });
  await check('Un cartel por el que se pasa da un motivo y se mira donde está; el del puente no se ve desde la calle, y el caducado tampoco', async () => {
    const g = game, V = __calle, { PS } = __pr, S = g.S, antes = S.carteles, ve = async (s, x, hasta, x0) => { __pr.sola(10); g.tp(-1, -3, 0); S.carteles = [{ s, x, id: 'barra', hasta }]; const G = PS.echa('solo', { pueblo: 'puerto', de: 'este', x: x0, z: 4.4, seed: 7455 }); await V.anda(2.6, { sirve: false }); return [G.mot.has('cartel'), G.foco?.z].join(); };
    const l = [await ve('terraza', 9.2, 99, 11), await ve('este', 17.2, 99, 19), await ve('rio', 3.3, 99, 5), await ve('terraza', 9.2, S.day - 1, 11)]; S.carteles = antes; if (!antes) delete S.carteles; return l.join(' ') === 'true,2.7 true,6.4 false, false,' || l.join(' ');
  });
  // Hasta que estén los carteles de engrudo (carteles.js) no hay dibujo ante el que pararse.
  if (await p.evaluate(() => !!game.S.papeles)) await check('Ante un cartel de verdad se para el primero y los suyos lo esperan; luego siguen todos', async () => {
    const g = game, V = __calle, { PS } = __pr, CC = await import('/src/carteles.js'); __pr.sola(10); g.tp(-1, -3, 0); CC.cuelga('puerta', 'barra', [], {}); const G = PS.echa('pareja', { pueblo: 'puerto', de: 'oeste', x: -12.6, z: 4.4, seed: 7062 }), l = [...G.l];
    await V.anda(2.8, { sirve: false }); const a = [!!G.lee, l[1].pasmado === G.foco, l.every(q => q.ch.speed < .3)]; for (let i = 0; i < 12 && G.lee; i++) await V.anda(1, { sirve: false }); await V.anda(3, { sirve: false });
    const b = [!!G.lee, !l[1].pasmado || G.fase !== 'pasa', l.every(q => q.ch.x > -9.5)]; g.S.carteles = []; CC.abreDia(); return a.join() + ' ' + b.join() === 'true,true,true false,true,true' || a.join() + ' ' + b.join();
  });
  await check('La campanilla: con un tirón flojo se vuelven los de la puerta; con uno bueno, hasta los del fondo, y a quien duda lo decide', async () => {
    const g = game, V = __calle, { PS, CA } = __pr, R = g.R, toca = async (f) => { __pr.sola(10); g.tp(2.4, 2.6, -1.5); const l = [[3.4, 'este'], [-7, 'oeste'], [19, 'este']].map(([x, de], i) => PS.echa('solo', { pueblo: 'eras', de, x, z: 4.4, seed: 7500 + i * 17 }).l[0]); await V.anda(.1, { sirve: false }); for (const fn of CA.alSonar) fn({ fuerza: f, alcance: 7 + 27 * f, n: 1, x: 1.9, z: 2 }); let quieto = 0; await V.anda(1.2, { sirve: false, hasta: () => { if (l[0].ch.speed < .1) quieto = 1; } }); return [l.map(q => +q.g.mot.has('campana')).join(''), quieto]; };
    const a = await toca(.05), b = await toca(.9); if (a[0] !== '100' || b[0] !== '111' || !b[1]) return `flojo ${a}, fuerte ${b}`;
    __pr.sola(10); g.tp(2.4, 2.6, -1.5); const G = PS.echa('solo', { pueblo: 'eras', de: 'este', x: .6, z: 4.4, seed: 7511 }), q = G.l[0]; PS.motivo(q, 'fila', .02); const t = await V.anda(9, { sirve: false, hasta: () => G.fase === 'duda' && q.ch.speed < .1 }); if (t === false) return 'no llega a dudar'; for (const fn of CA.alSonar) fn({ fuerza: .6, alcance: 23, n: 1, x: 1.9, z: 2 }); const e = await V.anda(6, { sirve: false, hasta: () => R.cust.some(c => c.ch === q.ch) }); return e !== false && __pr.limpio() || 'no se decide';
  });
  await check('Quien sale contento lleva la bolsa por delante, se la deja oler a quien pasa o a quien no se decide, y le dice dónde es', async () => {
    const g = game, V = __calle, { PS } = __pr, R = g.R, l = []; for (const k of [0, 1]) {
      __pr.sola(10); g.tp(-1, -3, 0); R.spawns.push({ t: R.time, seed: 67, want: 'barra' }); let c; const s = await V.anda(60, { hasta: () => (c = R.cust[0])?.st === 'leave' && c.ch.z > 1.6 }); if (s === false) return 'no sale'; g.tp(-1, 5.8, 0); const G = PS.echa('solo', { pueblo: 'eras', de: 'este', x: c.ch.x + 4.4, z: 4.4, seed: 7611 }); if (k) PS.motivo(G.l[0], 'fila', .02); V.olvida();
      let alto = 0, duda = 0; const t = await V.anda(16, { hasta: () => { if (c.ch.alzada?.parent) alto = 1; if (G.fase === 'duda' && !G.mot.has('senas')) duda = 1; return G.mot.has('senas'); } }), e = t === false || k && await V.anda(12, { hasta: () => ['duda', 'entra', 'espera'].includes(G.fase) || !G.l.length }) === false; l.push([t !== false, alto, duda, !e, __pr.limpio()].join());
    } return l[0].startsWith('true,1,') && l[1] === 'true,1,1,true,true' && l[0].endsWith('true') || l.join(' · ');
  });
  await p.setViewportSize({ width: 390, height: 844 }); await prepara(o);
  await check('En el móvil pasan de tres en tres como mucho', async () => { const g = game, V = __calle, R = g.R; g.S.tut = 9; for (const id of g.S.recipes) g.stock(id, 6); let max = 0, n = new Set(); for (const h of [9, 12, 16]) { g.tp(0, 5.4, 0); g.time(h); V.olvida(); await V.anda(40, { hasta: () => { max = Math.max(max, R.pasan.length); for (const q of R.pasan) n.add(q.seed); } }); } return max <= 3 && n.size >= 3 && __pr.limpio() || `${max} a la vez, ${n.size} en total, ${V.casos[0] || ''}`; });
  await p.setViewportSize({ width: 1280, height: 720 });
}

export async function curruscosChecks(o) {
  const { p, step, press, check } = o; await prepara(o);
  await p.evaluate(() => { __pr.sola(10); const R = game.R; for (const id in R.shelf) R.shelf[id] = []; game.tp(-1, .35, -1.9); game.step(.3); });
  await check('Sin pan en las cestas no hay nada que partir', () => game.vida.accion()?.activity !== 'curruscos');
  await p.evaluate(() => { game.stock('barra', 3); game.stock('centeno', 2); game.R.shelf.barra[1].old = 1; game.step(.2); });
  await check('Con pan, en la punta de la encimera se puede partir uno', () => { const a = game.vida.accion(); return a?.activity === 'curruscos' && /Partir/.test(a.text) || String(a?.text); });
  await press('e'); const espera = async (fn, n = 80) => { for (let i = 0; i < n; i++) { if (await p.evaluate(fn)) return true; await step(.05); } return false; };
  assert.ok(await espera(() => game.faena.a?.nombre === 'partir' && game.faena.a.estado().fase === 'elige'), 'Se eligen los panes');
  await check('Sale un pan de cada masa, y de la barra, la de ayer', () => game.faena.a.estado().n === 2);
  await press('e'); assert.ok(await espera(() => game.faena.a?.estado().fase === 'listo'), 'Se coge el pan'); await press('e');
  assert.ok(await espera(() => game.faena.a?.estado().fase === 'bocados'), 'La corteza cede'); for (let i = 0; i < 4; i++) await press('e'); await step(.3);
  await check('Con cuatro pellizcos seguidos, sin esperar, salen los seis bocados', () => (game.faena.a?.estado().nT ?? 4) === 4 || 'solo ' + game.faena.a.estado().nT);
  assert.ok(await espera(() => !game.faena.a), 'Y acaba sola'); await step(.2);
  await check('Pan se queda con la cesta al brazo, y falta solo el pan de ayer', () => { const c = game.R.curruscos, L = game.R.shelf.barra; return c?.en === 'brazo' && c.n === 6 && c.id === 'barra' && L.length === 2 && !L.some(b => b.old) && __pr.C.miraCesta().donde === 'brazo' || JSON.stringify([c, L]); });
  // ---------- darlo a probar ----------
  await check('A quien es de su masa se le va la mano, lo huele, lo muerde y va a la fila por él; su pueblo lo sabrá', async () => {
    const g = game, V = __calle, R = g.R, { PS, C, CM } = __pr; __pr.sola(10); __pr.cesta('barra'); g.tp(-1, 4.6, -1.57); V.olvida(); const h0 = CM.calor('puerto'), q = PS.echa('solo', { pueblo: 'puerto', de: 'oeste', x: -4.4, z: 4.5, seed: 7123 }).l[0]; let dado = null, t = 0;
    const s = await V.anda(8, { sirve: false, hasta: () => { t += 1 / 30; if (dado == null && C.miraCesta().tiende?.dado) dado = t; return R.cust.some(c => c.ch === q.ch); } }), c = R.cust.find(c => c.ch === q.ch); return s !== false && s < 6 && CM.MASA_DE[c.want] === 'blanca' && R.curruscos.n === 5 && CM.calor('puerto') > h0 && __pr.limpio() || `tarda ${s}, pide ${c?.want}, quedan ${R.curruscos.n}, calor ${h0}→${CM.calor('puerto')}, ${V.casos[0] || ''}`;
  });
  await check('A quien no le va se lo acaba, da las gracias y sigue su camino', async () => {
    const g = game, V = __calle, R = g.R, { PS } = __pr; __pr.sola(10); __pr.cesta('brioche'); g.tp(-1, 4.6, -1.57); V.olvida(); const G = PS.echa('solo', { pueblo: 'villaseca', de: 'oeste', x: -4.4, z: 4.5, seed: __pr.semilla(false) }), q = G.l[0]; let probo = 0; const s = await V.anda(9, { sirve: false, hasta: () => { if (q.saborea) probo = 1; return probo && !q.saborea && !q.plan; } }); return s !== false && G.fase === 'sigue' && !R.cust.length && R.curruscos.n === 5 && __pr.limpio() || `${s} ${G.fase} ${R.cust.length} ${V.casos[0] || ''}`;
  });
  await check('El resto, para el perro', async () => { const g = game, V = __calle, { PS } = __pr; __pr.sola(10); __pr.cesta('brioche'); g.tp(-1, 4.6, -1.57); V.olvida(); const q = PS.echa('perro', { pueblo: 'villaseca', de: 'oeste', x: -4.4, z: 4.5, seed: __pr.semilla(false) }).l[0]; let come = 0; const pe = q.ch.perro, f = pe.come; pe.come = (...a) => { come++; return f(...a); }; await V.anda(8, { sirve: false, hasta: () => come }); return come === 1 && __pr.limpio() || 'come ' + come; });
  await check('Se da andando, uno tras otro, sin pararse; y con tres aciertos seguidos a Pan se le nota al andar', async () => {
    const g = game, V = __calle, R = g.R, { PS, C } = __pr; __pr.sola(10); __pr.cesta('barra'); g.tp(4, 4.6, -1.57); V.olvida(); [[.6, 3.9], [-2.6, 4.9], [-5.6, 4.1]].forEach(([x, z], i) => PS.echa('solo', { pueblo: 'puerto', de: 'oeste', x, z, seed: 7200 + i * 13 })); const v0 = C.brioCesta(); dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true })); let minv = 9, t = 0, n6 = 0; const s = await V.anda(4, { sirve: false, hasta: () => { t += 1 / 30; if (t > .4) minv = Math.min(minv, g.pan.speed); if (!n6 && R.curruscos.n === 3 && C.miraCesta().tiende?.dado) n6 = t; return g.pan.x < -7.5; } }); dispatchEvent(new KeyboardEvent('keyup', { key: 'a', bubbles: true })); await V.anda(2.4, { sirve: false }); const m = C.miraCesta();
    return R.curruscos.n === 3 && minv > 1.5 && n6 && n6 < 3.4 && m.racha === 3 && C.brioCesta() > v0 && __pr.limpio() || `quedan ${R.curruscos.n}, lo más lento ${minv.toFixed(1)}, tercero a los ${n6 && n6.toFixed(1)}, racha ${m.racha}, ${V.casos[0] || ''}`;
  });
  await check('Al ver que se da a probar, los que andan cerca se acercan solos', async () => { const g = game, V = __calle, R = g.R, { PS } = __pr; __pr.sola(10); __pr.cesta('barra'); g.tp(-1, 4.6, -1.57); V.olvida(); PS.echa('solo', { pueblo: 'puerto', de: 'oeste', x: -3.6, z: 4.5, seed: 7123 }); const q = PS.echa('solo', { pueblo: 'eras', de: 'este', x: 9.5, z: 4.2, seed: 7321 }).l[0]; let viene = 0; await V.anda(9, { sirve: false, hasta: () => { if (q.viene) viene = 1; return R.probado.includes(q.seed); } }); return viene && R.probado.includes(q.seed) && __pr.limpio() || `viene ${viene} ${V.casos[0] || ''}`; });
  await check('A los vecinos también, y lo agradecen; dos veces en un día, no', async () => { const g = game, V = __calle, R = g.R; __pr.sola(10); __pr.cesta('barra'); g.S.met.brinco = true; g.tp(-1, 4.6, -1.57); V.olvida(); const p0 = g.S.pts?.brinco ?? 0, s = g.vida.pasea('brinco', -2.6, 4.6); await V.anda(6, { sirve: false, hasta: () => R.probado.includes('brinco') && !s.saborea }); const uno = R.curruscos.n; await V.anda(4, { sirve: false }); return R.probado.filter(x => x === 'brinco').length === 1 && uno === 5 && R.curruscos.n === 5 || JSON.stringify([R.probado, uno, R.curruscos.n, p0]); });
  await check('A quien ya hace fila, solo si Pan se para a su lado: no pierde el sitio y se le olvida lo que lleva esperando', async () => {
    const g = game, V = __calle, R = g.R; __pr.sola(11); R.slots.fill({}); for (const seed of [11, 23, 37]) R.spawns.push({ t: R.time, seed, want: 'barra' }); g.tp(3, 3.7, -1.57); await V.anda(20, { sirve: false, hasta: () => R.waits.length === 3 && R.waits.every(c => c.llego) }); __pr.cesta('barra');
    const K = (k) => dispatchEvent(new KeyboardEvent('key' + k, { key: 'a', bubbles: true })); K('down'); await V.anda(5, { sirve: false, hasta: () => g.pan.x < -6.4 }); K('up'); const alPaso = R.curruscos.n; for (const c of R.waits) c.deEspera = 30; const b = R.waits[1], x0 = b.ch.x, z0 = b.ch.z; g.tp(x0 + .3, 3.6, 3.1);
    await V.anda(7, { sirve: false, hasta: () => R.probado.length > 1 && !R.waits.some(c => c.saborea) }); const r = [alPaso, R.curruscos.n, R.waits.length, R.waits.indexOf(b), +b.deEspera.toFixed(1), +Math.hypot(b.ch.x - x0, b.ch.z - z0).toFixed(2)]; R.slots.fill(null); return alPaso === 6 && R.curruscos.n <= 4 && r[2] === 3 && r[3] === 1 && r[4] < 12 && r[5] < .7 || JSON.stringify(r);
  });
  await check('A los patos, uno al día: van a donde cae, se lo pelean y no queda ni la miga', async () => {
    const g = game, R = g.R, V = __calle, { C } = __pr; __pr.sola(10); __pr.cesta('barra'); const [px, pz] = g.W.pondPos; g.tp(px - 2.2, pz + 2.6, 2.4); await V.anda(.4, { sirve: false }); const a = C.accionPatos(); a?.fn(); let cerca = 9; await V.anda(5, { sirve: false, hasta: () => { cerca = Math.min(cerca, ...g.W.ducks.map(d => Math.hypot(px + d.x - g.pan.x, pz + d.z - g.pan.z))); return false; } });
    /* El pan cae a 2,15 m de Pan y el pico llega a medio. */ return a && R.curruscos.n === 5 && cerca < 2.65 && !C.accionPatos() || JSON.stringify([!!a, R.curruscos.n, +cerca.toFixed(2), !!C.accionPatos()]);
  });
  await check('La última miga es para el pequeño, y al acabar cada pato vuelve a su cuello', async () => {
    const g = game, V = __calle, W = g.W, { C } = __pr, antes = W.ducklings.map(d => d.g.visible); W.ducklings.forEach((d, i) => { d.g.visible = d.ring.visible = i < 3; }); __pr.sola(10); __pr.cesta('barra'); const [px, pz] = W.pondPos; g.tp(px - 2.2, pz + 2.6, 2.4); await V.anda(.4, { sirve: false }); W.lagoon.banquete = null; let abre = 0, tarde = 0; C.accionPatos()?.fn(); const come = () => [...W.ducks, ...W.ducklings].some(d => d.co?.f);
    await V.anda(2, { sirve: false }); const s = await V.anda(22, { sirve: false, hasta: () => { abre ||= W.ducks.some(d => d.co?.jaw.visible); tarde ||= W.ducklings[2].co?.f === 'gracias'; return !come() && !(W.duckFeedT > 0); } }), b = W.lagoon.banquete, quietos = W.ducks.every(d => !d.co.jaw.visible && !d.co.tubo.visible && Math.abs(d.neck.position.y - .295) < .001); W.ducklings.forEach((d, i) => { d.g.visible = d.ring.visible = antes[i]; });
    return s !== false && b?.comidas >= 8 && b.ultima >= 1 && tarde && abre && quietos || JSON.stringify([s, b, tarde, abre, quietos]);
  });
  await check('Al coger otra cosa la cesta vuelve a la encimera con lo que quedaba', async () => { const g = game, R = g.R, { C } = __pr; __pr.sola(10); __pr.cesta('hogaza', 4); g.carry('barra', 'proofed', 3); g.step(.2); const a = R.curruscos.en === 'mostrador' && C.miraCesta().donde === 'mostrador' && R.curruscos.n === 4; R.carry = null; g.step(.1); g.tp(-1, .35, -1.9); g.step(.4); const b = g.vida.accion(); return a && b?.activity === 'curruscos' && /Coger/.test(b.text) || JSON.stringify([a, R.curruscos, b?.text]); });
  await check('Las migas de media calle: con una cesta entera se venden del orden de tres panes más', async () => {
    const g = game, V = __calle, R = g.R, { PS, C } = __pr, dias = []; const nada = [];
    for (const con of [1, 0]) for (const d of [8, 9, 10, 11]) {
      __pr.sola(10.2); const dia = g.S.day; g.S.day = d; PS.amanecePaseantes(); g.S.day = dia; __pr.cesta(['centeno', 'brioche', 'barra', 'hogaza'][d % 4], con ? 6 : 0); if (!con) R.curruscos = null; g.tp(2, 4.6, -1.57); V.olvida(); const mios = new Set(); let tec = new Set(), t = 0; const K = (k, x) => dispatchEvent(new KeyboardEvent('key' + k, { key: x, bubbles: true }));
      await V.anda(48, { hasta: () => { t += 1 / 30; for (const c of R.cust) if (c.pasaba) mios.add(c.seed); if (!con || Math.round(t * 30) % 4) return; const P = g.pan, q = R.curruscos?.n && R.pasan.filter(q => !q.saborea && !R.probado.includes(q.seed) && Math.abs(q.ch.x) < 12 && !q.g.nacen).sort((a, b) => Math.hypot(a.ch.x - P.x, a.ch.z - P.z) - Math.hypot(b.ch.x - P.x, b.ch.z - P.z))[0], dx = (q ? q.ch.x : 0) - P.x, dz = (q ? q.ch.z : 4.6) - P.z, a = new Set(); if (Math.hypot(dx, dz) > 1.3) { if (dx > .4) a.add('d'); if (dx < -.4) a.add('a'); if (dz > .4) a.add('s'); if (dz < -.4) a.add('w'); } for (const k of tec) if (!a.has(k)) K('up', k); for (const k of a) if (!tec.has(k)) K('down', k); tec = a; } }); for (const k of tec) K('up', k); (con ? dias : nada).push(mios.size);
    }
    const m = (l) => l.reduce((a, b) => a + b, 0) / l.length, x = m(dias) - m(nada); return x >= 1.5 && x <= 6 || `con cesta ${dias}, sin ella ${nada}`;
  });
  await check('Si no pasa nadie, unas migas al suelo y bajan los gorriones a los pies de Pan, sin gastar bocados; y la cesta vacía se sacude para ellos', async () => {
    const g = game, V = __calle, { scene } = await import('./src/gfx.js'), prueba = async (n) => { __pr.sola(11); g.tp(-1, 4.5, 0); __pr.cesta('barra', n); let m = 0, seg = 0; await V.anda(n ? 34 : 9, { sirve: false, hasta: () => { const k = scene.children.filter(o => o.name === 'gorrion' && o.visible && o.position.y < .1 && Math.hypot(o.position.x - g.pan.x, o.position.z - g.pan.z) < 1.9).length; m = Math.max(m, k); if (k) seg += 1 / 30; return seg > 4.5; } }); return [m, +seg.toFixed(1), g.R.curruscos.n]; };
    const a = await prueba(6), b = await prueba(0); return a[0] >= 2 && a[1] > 3 && a[2] === 6 && b[0] >= 3 && b[1] > 4 || JSON.stringify([a, b]);
  });
  // ---------- guardar a mitad ----------
  const abre = async () => { await p.evaluate(() => sessionStorage.setItem('pantastic-go', '0')); await o.load(''); await p.waitForFunction(() => game.mode === 'play' && !!game.R, null, { timeout: 15000 }); };
  await p.evaluate(() => { const S = JSON.parse(JSON.stringify(game.S)); delete S.mid; localStorage.setItem('pantastic-s0', JSON.stringify({ v: 1, S, hist: [] })); localStorage.setItem('pantastic-cur', '0'); }); await abre();
  await p.evaluate(async () => { const PS = await import('./src/paseantes.js'), R = game.R; await (await import('./src/forasteros.js')).abreComarca(); game.stock('barra', 4); R.time = 620; game.step(.1); R.curruscos = { id: 'barra', n: 4, old: 1, q: 2, tone: .2, en: 'brazo' }; R.probado = [7123, 'brinco']; const q = PS.echa('solo', { pueblo: 'puerto', de: 'oeste', x: -3, z: 4.4, seed: 7123 }).l[0]; PS.entra(q, { want: 'barra' }); game.step(.1); game.saveMid(); });
  await abre(); await step(1.5);
  await check('Si se cierra a media mañana, la cesta sigue con sus bocados y quien iba a la fila sigue en ella', () => { const { R } = game, c = R.curruscos; return c?.n === 4 && c.id === 'barra' && c.old === 1 && R.probado.length === 2 && [...R.cust, ...R.spawns].some(c => c.seed === 7123 && c.pueblo === 'puerto') || JSON.stringify([c, R.probado, R.cust.map(c => c.seed)]); });
  await p.evaluate(() => localStorage.clear());
}

export async function cocheChecks(o) {
  const { check } = o; await prepara(o, '?test=1&rich&up&day=13&pasan');
  await check('Sábado y domingo viene dos veces; entre semana, solo si en algún pueblo ya os conocen', () => { const R = game.R, S = game.S, { CO, CM } = __pr, cuenta = (d) => { const wd = R.wd; R.wd = d; CO.amaneceCoche(); const n = R.coche.length; R.wd = wd; return n; }; const a = [cuenta(5), cuenta(6), cuenta(0)].join(); const P = S.pueblos; for (let i = 0; i < 8; i++) CM.suma('eras', 30, 'venta'); const b = cuenta(0), p = R.coche[0]?.p; return a === '2,2,0' && b === 1 && p === 'eras' || `${a} y luego ${b} de ${p}`; });
  await check('Entra por el este, para delante de la tienda, bajan tres o cuatro de un salto y se va por el oeste', async () => {
    const g = game, V = __calle, R = g.R, { CO } = __pr; __pr.sola(10.2); g.tp(-.6, 2.6, 1.2); V.olvida(); const C = CO.viene({ pueblo: 'puerto' }), fases = new Set(); let para = null, m = 0, x0 = C.x; const sp = new Set(); const t = await V.anda(24, { sirve: false, hasta: () => { const c = CO.hayCoche(); if (c) { fases.add(c.fase); if (c.fase === 'para') para = c.x; for (const q of c.baja) sp.add(q.ch.L.sp); m = Math.max(m, c.baja.filter(q => q.ch.root.visible).length); } return !c; } });
    return t !== false && x0 > 12 && [...fases].join() === 'viene,para,sale' && Math.abs(para + 2.2) < .2 && m >= 3 && m <= 4 && sp.size === m && __pr.limpio() || `${t} ${[...fases]} para en ${para}, bajan ${m}, ${V.casos.slice(0, 3)}`;
  });
  await check('Quien viene de un pueblo que os conoce trae la bolsa vacía, va derecho a la fila y se la lleva llena', async () => {
    const g = game, V = __calle, R = g.R, { CO, CM } = __pr; __pr.sola(10.2); for (const id of g.S.recipes) g.stock(id, 3); g.tp(-1, -3, 0); V.olvida(); for (let i = 0; i < 4; i++) CM.suma('eras', 30, 'venta'); CO.viene({ pueblo: 'eras', n: 3, x: 16 }); let vacias = 0; const t = await V.anda(45, { hasta: () => { vacias = Math.max(vacias, R.cust.filter(c => c.pueblo === 'eras' && c.trastos?.some(t => t.userData?.vacia)).length); return R.cust.filter(c => c.pueblo === 'eras' && c.bought).length >= 2; } }); await V.anda(.2); const q = R.cust.filter(c => c.bought); return t !== false && vacias === 3 && q.every(c => !c.trastos.some(t => t.userData?.vacia)) && __pr.limpio() || `${t}, con bolsa ${vacias}, ${V.casos.slice(0, 2)}`;
  });
  await check('Con la cesta al brazo prueban ya apartados del estribo, sin encimarse, y quien traía la bolsa vacía compra le guste o no', async () => {
    const g = game, V = __calle, R = g.R, { CO, CM } = __pr; __pr.sola(10.2); for (const id of g.S.recipes) g.stock(id, 4); g.tp(.4, 3.4, 1.2); __pr.cesta('barra', 6); for (let i = 0; i < 4; i++) CM.suma('eras', 30, 'venta'); V.olvida(); const baja = CO.viene({ pueblo: 'eras', n: 3, x: 16 }).baja; let encima = 0, pronto = 0, prueban = 0;
    const t = await V.anda(50, { hasta: () => { const l = baja.filter(q => q.ch.root.visible && R.pasan.includes(q)); if (l.some((a, i) => l.some((b, j) => j > i && Math.hypot(a.ch.x - b.ch.x, a.ch.z - b.ch.z) < .40))) encima += 1 / 30; for (const q of l) if (q.saborea) { prueban = Math.max(prueban, R.probado.length); if (q.apea === 1) pronto++; } return R.cust.filter(c => c.pueblo === 'eras' && c.bought).length >= 2; } });
    return t !== false && encima < .5 && !pronto && prueban >= 1 || `${t}, encimados ${encima.toFixed(1)} s, en el estribo ${pronto}, prueban ${prueban}, compran ${R.cust.filter(c => c.pueblo === 'eras' && c.bought).length}`;
  });
  await check('La calle se aparta, y a Pan, si no se quita, le pita y la espera', async () => {
    const g = game, V = __calle, R = g.R, { CO, PS } = __pr; __pr.sola(10.2); g.tp(7, 4.9, 1.57); V.olvida(); const l = [[10.5, 4.8], [-1.5, 4.7]].map(([x, z], i) => PS.echa('solo', { pueblo: 'molla', de: i ? 'oeste' : 'este', x, z, seed: 7800 + i * 9 }).l[0]); CO.viene({ pueblo: 'puerto', n: 3, x: 19 }); let toca = 0, aparta = 0, pita = 0; const dentro = (ch, c) => Math.abs(ch.x - c.x) < 1.6 && Math.abs(ch.z - c.z) < .62 && ch.root.visible;
    await V.anda(9, { sirve: false, hasta: () => { const c = CO.hayCoche(); if (!c) return; if (c.v < .1 && c.fase === 'viene') pita += 1 / 30; for (const q of l) { if (dentro(q.ch, c)) toca += 1 / 30; if (q.apartado) aparta = 1; } if (dentro(g.pan, c)) toca += 1 / 30; } }); const x = CO.hayCoche()?.x; g.tp(7, 7.2, 0); await V.anda(9, { sirve: false, hasta: () => CO.hayCoche()?.fase === 'para' }); return toca < .2 && aparta && pita > 1.5 && x > 8 && CO.hayCoche()?.fase === 'para' && __pr.limpio() || `se tocan ${toca.toFixed(1)} s, se aparta ${aparta}, espera ${pita.toFixed(1)} en ${x}, ${CO.hayCoche()?.fase}, ${V.casos.slice(0, 2)}`;
  });
  await check('Un vecino que se la cruza de cara se aparta, y nadie la saluda como si fuera alguien', async () => {
    const g = game, V = __calle, R = g.R, { CO } = __pr; __pr.sola(10.2); g.tp(-1, -3, 0); R.routine = []; const l = ['brinco', 'tejo'].map((nb, i) => g.vida.pasea(nb, 4 - 3 * i, 4.9)); CO.viene({ pueblo: 'puerto', n: 3, x: 14 }); let cerca = 9, m = 0; const t = await V.anda(14, { sirve: false, hasta: () => { const c = CO.hayCoche(); if (c) for (const q of R.stroll) if (q.ch.root.visible) { const d = Math.hypot(Math.max(0, Math.abs(q.ch.x - c.x) - 1.4), Math.max(0, Math.abs(q.ch.z - c.z) - .6)); cerca = Math.min(cerca, d); m = 1; } return c?.fase === 'para'; } }); return t !== false && m && cerca > .05 || `${t}, llega a ${cerca.toFixed(2)}`;
  });
  await check('Con la calle llena espera a que haya sitio, y bajan los que caben', async () => {
    const g = game, V = __calle, R = g.R, { CO, PS } = __pr; __pr.sola(10.2); g.tp(-1, -3, 0); for (let i = 0; i < 5; i++) PS.echa('solo', { pueblo: 'molla', de: i % 2 ? 'oeste' : 'este', x: 4 + 3 * i, z: 4.4, seed: 8100 + i * 9 }); R.coche = [{ t: R.time, p: 'puerto' }]; R.pasos = [{ tipo: 'familia', pueblo: 'eras', seed: 8200, ganas: 0, n: 4, de: 'este', a: 'oeste', t: R.time + 30 }]; let m = 0, habia = null;
    const t = await V.anda(55, { sirve: false, hasta: () => { const c = CO.hayCoche(); if (c && habia == null) habia = R.pasan.length; m = Math.max(m, R.pasan.length); return c?.fase === 'sale'; } }); const n = CO.hayCoche()?.baja.length; return t !== false && habia <= 4 && n >= 2 && m <= 6 || `${t}, viene con ${habia} en la calle, bajan ${n}, a la vez ${m}`;
  });
  await check('Viene solo a su hora, y si Pan está fuera la espera', async () => { const g = game, V = __calle, R = g.R, { CO } = __pr; __pr.sola(10); g.tp(-1, -3, 0); R.coche = [{ t: R.time + 5, p: 'molla' }]; const t = await V.anda(20, { sirve: false, hasta: () => CO.hayCoche() }); await V.anda(.4, { sirve: false }); return t !== false && CO.hayCoche().p === 'molla' && !R.coche.length || 'no viene'; });
}
