// Quien empieza y quien repite: la bandeja que dice qué toca, las migas del suelo, el bolsillo que se llena poco a
// poco, y la clientela que se gana (quien prueba, vuelve, y a la tercera cuelga su talega).
import assert from 'node:assert/strict';

/** Cierra cartas y conversaciones, y deja la mañana lista para trabajar. */
const LIMPIA = `window.__cl = { async quita() { for (let i = 0; i < 40 && (game.ui.modalOpen || game.ui.dialogOpen || game.rodando); i++) { game.rodando?.salta(); if (game.ui.dialogOpen) game.key('e'); if (game.ui.modalOpen) game.ui.closeModal(); game.step(.2); } },
  /** Hace llegar a quien cumpla y espera a que esté en el mostrador. */
  async llega(vale) { const R = game.R; for (const s of R.spawns) if (vale(s)) s.t = R.time + .5; R.spawns.sort((a, b) => a.t - b.t); for (let i = 0; i < 120; i++) { game.step(.25); await this.quita(); const c = R.cust.find(c => vale(c)); if (c && ['wait', 'served', 'leave'].includes(c.st)) return c; } return null; },
  pan(...l) { for (const id of l) game.R.shelf[id] = Array.from({ length: 6 }, () => ({ q: 3 })); game.step(.05); },
  vende(c, id) { game.serve(c, false, null, false, { id, extra: 2, perfect: true }); },
  manana() { game.vida.next(); game.step(.5); } }`;

export async function aprendizChecks({ p, load, step, check }) {
  for (const [talla, tactil] of [[{ width: 1280, height: 720 }, 0], [{ width: 390, height: 844 }, 1]]) {
    await p.setViewportSize(talla); await load('?test=1&aprende'); await p.evaluate(LIMPIA); await step(3);
    await check('La bandeja dice qué toca y sus migas llevan hasta allí ' + talla.width, async () => { const m = await import('./src/aprendiz.js'), e = m.APR.estado; game.tp(1.6, -.6); game.step(1.2); return e.txt === 'Amasa en la mesa' && e.ve && m.migasDelSuelo() > 1 || JSON.stringify([m.APR.estado, m.migasDelSuelo()]); });
    await check('El bolsillo empieza vacío ' + talla.width, () => ['#btn-fair', '#btn-map', '#btn-club', '#btn-lib'].every(s => document.querySelector(s).hidden) || 'algo asoma');
    await check('La bandeja no tapa el calendario ni el reloj ' + talla.width, () => { const q = document.querySelector('#btn-tabla').getBoundingClientRect(); return q.width > 80 && q.left >= 0 && q.right <= innerWidth && q.bottom < innerHeight * .5 || JSON.stringify(q); });
  }
  await p.setViewportSize({ width: 1280, height: 720 }); await load('?test=1&aprende'); await p.evaluate(LIMPIA); await step(3);
  await check('Con la masa hecha, el primer bollo se cuece y la etiqueta cambia', async () => { const m = await import('./src/aprendiz.js'); game.sim.dough('barra'); game.S.tut = 1; game.step(2.6); return m.APR.estado.hechos === 1 && m.APR.estado.txt === 'Llévala a la fermentadora' || JSON.stringify(m.APR.estado); });
  await check('Andar borra las migas que ya se han pisado', async () => { const m = await import('./src/aprendiz.js'); game.tp(1.0, -1.0); game.step(.8); const a = m.migasDelSuelo(); game.tp(2.4, -4.0); game.step(.8); return a > 0 && m.migasDelSuelo() < a || `${a} → ${m.migasDelSuelo()}`; });
  await check('Al completar la primera, llega la segunda y con ella los Retos', async () => { const m = await import('./src/aprendiz.js'); game.S.apr.l = ['amasa', 'sube', 'hornea', 'pon', 'vende']; game.S.tut = 7; game.step(11); await __cl.quita(); return game.S.apr.b === 1 && !document.querySelector('#btn-club').hidden || JSON.stringify([game.S.apr, m.APR.estado]); });
  // Una partida de antes, ya avanzada, no vuelve a la escuela; y su bolsillo está entero.
  await load('?test=1&aprende&rich&day=12'); await step(1.5);
  await check('Una partida avanzada conserva el bolsillo entero y no repite la primera bandeja', () => game.S.apr.b > 0 && ['#btn-fair', '#btn-map', '#btn-club', '#btn-lib'].every(s => !document.querySelector(s).hidden) || JSON.stringify(game.S.apr));
  await load('?test=1'); await step(1);
}

export async function talegasChecks({ p, load, step, check }) {
  await load('?test=1&rich&day=9'); await p.evaluate(LIMPIA); await step(.6); await p.evaluate(() => { game.S.tut = 7; game.S.talegas = { l: [], c: [] }; __cl.manana(); }); await p.evaluate(() => __cl.quita());
  await check('Quien viene por un cartel y se lleva un buen pan, promete volver; sin motivo, no', async () => {
    const R = game.R, S = game.S; R.orders.length = 0; __cl.pan('hogaza', 'barra'); R.spawns = [{ t: 0, seed: 777, want: 'hogaza', cartel: 'plaza' }]; const c = await __cl.llega(s => s.seed === 777); if (!c) return 'no llega'; __cl.vende(c, 'hogaza');
    R.spawns = [{ t: 0, seed: 778, want: 'barra' }]; const d = await __cl.llega(s => s.seed === 778); if (!d) return 'no llega el otro'; __cl.vende(d, 'barra'); const l = S.talegas.c; return l.length === 1 && l[0].s === 777 && l[0].v === 'cartel' && l[0].n === 1 || JSON.stringify(S.talegas);
  });
  await check('Un pan malo no gana a nadie', async () => { const R = game.R; R.shelf.barra = [{ q: 1 }]; R.spawns = [{ t: 0, seed: 779, want: 'barra', radio: 'migas' }]; const c = await __cl.llega(s => s.seed === 779); __cl.vende(c, 'barra'); return game.S.talegas.c.length === 1 || JSON.stringify(game.S.talegas.c); });
  await check('Vuelve al día siguiente, a por el mismo pan y con la misma cara', async () => { __cl.manana(); await __cl.quita(); const s = game.R.spawns.filter(s => s.vuelta); if (s.length !== 1 || s[0].seed !== 777 || s[0].want !== 'hogaza') return JSON.stringify(s); game.R.orders.length = 0; __cl.pan('hogaza'); game.R.spawns = s; const c = await __cl.llega(s => s.seed === 777); __cl.vende(c, 'hogaza'); return game.S.talegas.c[0].n === 2 || JSON.stringify(game.S.talegas); });
  await check('A la tercera cuelga su talega en el aparador', async () => { __cl.manana(); await __cl.quita(); game.R.orders.length = 0; __cl.pan('hogaza'); game.R.spawns = game.R.spawns.filter(s => s.vuelta); const c = await __cl.llega(s => s.seed === 777); __cl.vende(c, 'hogaza'); for (let i = 0; i < 12; i++) { game.step(.4); await __cl.quita(); } const t = game.S.talegas; let n = 0; game.W.aparador.traverse(o => { if (o.visible && o.parent?.visible && o.isMesh && o.userData.talega) n++; }); return t.l.length === 1 && !t.c.length && t.l[0].s === 777 && n === 1 || JSON.stringify([t, n]); });
  await check('Al día siguiente viene seguro; su talega se llena antes, se cobra una sola vez y se la lleva sin cola', async () => {
    __cl.manana(); await __cl.quita(); const R = game.R, S = game.S; R.orders.length = 0; const s = R.spawns.filter(s => s.casa); if (s.length !== 1) return 'no viene'; __cl.pan('hogaza'); R.spawns = s; const caja = R.today.income, n = R.today.sold; game.tp(-3.7, -4.7); game.step(.4); await __cl.quita();
    if (!/Llenar la talega/.test(document.querySelector('#prompt')?.textContent)) return 'dice ' + document.querySelector('#prompt')?.textContent; game.key('e'); for (let i = 0; i < 8; i++) { game.step(.25); await __cl.quita(); } if (R.today.sold !== n + 1 || R.shelf.hogaza.length !== 5 || !(R.today.income > caja)) return `vende ${R.today.sold - n}, quedan ${R.shelf.hogaza.length}`;
    const c = await __cl.llega(c => c.seed === 777); if (!c) return 'no llega'; for (let i = 0; i < 24 && !c.ch.bag; i++) game.step(.25); return c.bought && !!c.ch.bag && R.today.sold === n + 1 && R.today.lost === 0 && S.talegas.hoy.vino.includes(777) || JSON.stringify([c.st, c.bought, R.today.sold - n, S.talegas.hoy]);
  });
  await check('Despachado en el mostrador, se va con su talega y no con la bolsa de papel', async () => {
    __cl.manana(); await __cl.quita(); const R = game.R; R.orders.length = 0; __cl.pan('hogaza'); R.spawns = [{ t: 0, seed: 777, want: 'hogaza', casa: 1 }]; game.tp(-1, -1.5); const c = await __cl.llega(s => s.seed === 777); if (!c) return 'no llega'; __cl.vende(c, 'hogaza');
    let papel = 0; for (let i = 0; i < 66; i++) { game.step(1 / 30); if (c.ch.bag?.userData.B) papel++; } let n = 0, B = 0; c.ch.root.traverse(o => { if (o.userData.bag) n++; if (o.userData.B) B++; }); return papel > 0 && n === 1 && !B && c.loaf === c.ch.bag && !c.ch.bag.userData.B || JSON.stringify({ papel, bolsas: n, dePapel: B, fuera: !c.loaf });
  });
  await check('No se llena con lo que ya está encargado', async () => { __cl.manana(); await __cl.quita(); const R = game.R; if (!R.spawns.some(s => s.casa)) { R.spawns.push({ t: 1000, seed: 777, want: 'hogaza', casa: 1 }); game.S.talegas.hoy.va = [777]; } R.shelf.hogaza = [{ q: 3 }, { q: 3 }]; R.orders = [{ who: 'lana', bread: 'hogaza', n: 2, by: 1080 }]; game.tp(-3.7, -4.7); game.step(.4); await __cl.quita(); return /Mirar las talegas/.test(document.querySelector('#prompt')?.textContent) || document.querySelector('#prompt')?.textContent; });
  await check('De cerca se cuenta quién es cada uno, y al salir Pan vuelve a verse', async () => { game.key('e'); game.step(1.6); const a = game.faena.a?.nombre, v = game.pan.root.visible; game.faena.a?.deja(); game.step(1); return a === 'talegas' && !v && game.pan.root.visible || JSON.stringify([a, v, game.pan.root.visible]); });
  await check('Lo ganado no se enfría: un mes sin venir, y la talega sigue en su gancho', () => { game.S.day += 28; __cl.manana(); return game.S.talegas.l.length === 1 || 'se ha perdido'; });
  await check('Con todos los de la casa, media clientela es gente que ya venía', () => { const S = game.S; S.talegas = { l: Array.from({ length: 8 }, (_, i) => ({ s: 4000 + i * 7, p: null, id: 'barra', n: 3, v: 'cartel', d: S.day - 1, u: S.day - 1, nom: 'N' + i })), c: [] }; for (const q of S.talegas.l) q.d = S.day; __cl.manana(); const R = game.R, casa = R.spawns.filter(s => s.casa).length; return casa === 8 || 'vienen ' + casa; });
  await check('Si ayer se fue gente sin pan, hoy los de la casa vienen en lugar de otros, no además', () => { const S = game.S, cuenta = (a) => { S.talegas.apuro = a; for (const q of S.talegas.l) q.d = S.day; S.day--; for (const q of S.talegas.l) q.d = S.day; __cl.manana(); const n = game.R.spawns.length, c = game.R.spawns.filter(s => s.casa).length; return [n, c]; }; const a = cuenta(0), b = cuenta(1); return a[1] === 8 && b[1] === 8 && a[0] - b[0] === 4 || JSON.stringify([a, b]); });
  // Cerrar a media mañana y volver: las llenas siguen llenas, y quien faltaba por venir viene.
  await load('?test=1&rich&day=9'); await p.evaluate(() => { const S = JSON.parse(JSON.stringify(game.S)); delete S.mid; S.night = null; S.tut = 7; S.talegas = { l: [{ s: 4000, p: 'eras', id: 'barra', n: 3, v: 'cartel', d: S.day - 1, u: S.day - 1, nom: 'Nube' }, { s: 4007, p: null, id: 'hogaza', n: 3, v: 'radio', d: S.day - 1, u: S.day - 1, nom: 'Olmo' }], c: [] }; localStorage.setItem('pantastic-s0', JSON.stringify({ v: 1, S, hist: [] })); localStorage.setItem('pantastic-cur', '0'); });
  const abre = async () => { await p.evaluate(() => sessionStorage.setItem('pantastic-go', '0')); await load(''); await p.waitForFunction(() => game.mode === 'play' && !!game.R, null, { timeout: 15000 }); await p.evaluate(LIMPIA); await p.evaluate(() => __cl.quita()); };
  await abre(); await check('Una partida guardada abre con sus talegas y quien viene hoy, dos', () => game.R.spawns.filter(s => s.casa).length === 2 || JSON.stringify([game.S.day, game.S.talegas]));
  await p.evaluate(() => { game.S.talegas.hoy.llena[4000] = 'barra'; game.step(.3); game.saveMid(); }); assert.equal(await p.evaluate(() => typeof game.S.mid), 'object'); await abre();
  await check('Cerrar a media mañana no vacía las llenas ni repite a nadie', () => { const S = game.S, l = [...game.R.spawns, ...game.R.cust].filter(s => s.casa); return S.talegas.hoy.llena[4000] === 'barra' && l.length === 2 || JSON.stringify([S.talegas.hoy, l.length]); });
  await p.evaluate(() => { sessionStorage.clear(); localStorage.clear(); }); await load('?test=1'); await step(1);
}
