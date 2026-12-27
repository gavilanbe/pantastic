// El genio del horno: el primer pan del día, lo que se le nota, las cosquillas, los cuatro bollos de la frente y lo
// que hace con cada uno. Y que quien no le haga caso, o venga de una partida de antes, no pierda nada.
import assert from 'node:assert/strict';

const LIMPIA = `window.__h = {
  async quita() { for (let i = 0; i < 40 && (game.ui.modalOpen || game.ui.dialogOpen || game.rodando); i++) { game.rodando?.salta(); if (game.ui.dialogOpen) game.key('e'); if (game.ui.modalOpen) game.ui.closeModal(); game.step(.2); } },
  /** Una mañana sin nadie, con el fuego vivo y Pan delante del horno. */
  async dia(genio) { if (genio) game.S.genio = genio; game.S.tut = 7; game.vida.next(); await this.quita(); const R = game.R; R.orders.length = R.spawns.length = 0; R.fire = .85; R.air.keep = false; R.air.rule = ''; game.tp(4.4, -3.1); game.step(.3); return R; },
  hornada(n = 4, t = 17, id = 'hogaza') { const R = game.R; R.oven[0] = { id, n, stage: 'baking', t, knead: 1, score: .6, look: -1 }; game.step(.1); },
  async saca(n, t, id) { this.hornada(n, t, id); game.key('e'); game.step(1.2); return game.R.carry; },
  dice: () => document.querySelector('#prompt')?.textContent || '' }`;

export async function genioChecks({ p, load, step, check }) {
  await load('?test=1&rich&day=6'); await p.evaluate(LIMPIA); await step(.6); await p.evaluate(() => __h.quita());
  await check('Una partida de antes abre con los cuatro bollos crudos y sin perder nada', () => { const s = game.genio.estado(); return s.n === 0 && s.q === 0 && !s.comido && !game.R.gusto && !game.R.guino || JSON.stringify(s); });
  await check('Sin hambre atrasada: con las manos vacías no pide nada', async () => { await __h.dia(); return !/primero|cosquillas/i.test(__h.dice()) || __h.dice(); });
  await check('Con la bandeja recién sacada no le quita ojo y se le ofrece el primero', async () => { const c = await __h.saca(4); game.step(.6); const H = game.W.horno; return c?.n === 4 && /Darle el primero/.test(__h.dice()) && H.hambre === 1 && !!H.mira || JSON.stringify([c?.n, __h.dice(), H.hambre, H.mira]); });
  await check('Se come uno, y solo uno; el resto sigue en las manos', async () => { game.key('e'); game.step(.7); const a = game.W.horno.animo; game.step(4); const S = game.S; return game.R.carry?.n === 3 && a === 'mastica' && S.genio.b === S.day && S.genio.id === 'hogaza' && S.genio.q === 4 && game.R.gusto === true || JSON.stringify([game.R.carry?.n, a, S.genio, game.R.gusto]); });
  await check('Hoy ya ha comido: ni pide ni se le puede dar otro', async () => { const q = game.S.genio.q; game.key('e'); game.step(1.5); return game.R.carry?.n === 3 && game.S.genio.q === q && !/primero/.test(__h.dice()) || JSON.stringify([game.R.carry?.n, game.S.genio, __h.dice()]); });
  await check('A gusto, el pan dorado tarda un tercio más en tostarse; lo demás va igual', async () => {
    const m = await import('./src/batches.js'), pasa = (t, calm) => { const b = { t, steam: 1 }; let s = 0; const fin = t < m.BAKE.gold0 ? m.BAKE.gold0 : m.BAKE.gold1; while (b.t < fin && s < 60) { m.bakeStep(b, .02, 1, 1, false, calm); s += .02; } return s; };
    const a = pasa(14, 1), b = pasa(14, m.calma({ gusto: true })), c = pasa(2, 1), d = pasa(2, .75), S = { tr: {} }, R = { fire: 1, air: {} }, e0 = m.bakeEta(S, R, { t: 14 }, 22), e1 = m.bakeEta(S, { ...R, gusto: true }, { t: 14 }, 22);
    return Math.abs(b / a - 4 / 3) < .02 && Math.abs(c - d) < .05 && Math.abs(e1 / e0 - 4 / 3) < .02 || JSON.stringify([a, b, c, d, e0, e1]);
  });
  await check('Si no se le da nada, al día siguiente todo sigue como estaba', async () => { const q = game.S.genio.q, n = game.S.genio.n; await __h.dia(); await __h.dia(); return game.S.genio.q === q && game.S.genio.n === n && !game.R.gusto || JSON.stringify(game.S.genio); });
  await check('De una bandeja quemada da cuenta él: se la come entera', async () => { const c = await __h.saca(4, 29), quemada = c?.burnt, t = __h.dice(); game.key('e'); game.step(6); return quemada && /Que se los coma él/.test(t) && !game.R.carry && game.S.genio.b === game.S.day || JSON.stringify([quemada, t, game.R.carry]); });
  await check('Con la bandeja de dos panes también se queda solo con uno', async () => { await __h.dia({ q: 0, n: 0, i: 1 }); const R = game.R; R.oven[0] = { id: 'hogaza', n: 1, otra: { id: 'barra', n: 2 }, stage: 'baking', t: 17, knead: 1, score: .6, look: -1 }; game.step(.1); game.key('e'); game.step(1.2); game.key('e'); game.step(4.5); const c = R.carry; return c?.id === 'barra' && c.n === 2 && !c.otra || JSON.stringify(c); });
  await check('El fuego muerto no come: primero, leña', async () => { await __h.dia({ q: 0, n: 0, i: 1 }); await __h.saca(4); game.R.spare = 0; game.R.air.active = []; game.R.fire = .05; game.step(.4); const t = __h.dice(); game.R.fire = .85; game.step(.3); return !/primero/.test(t) && /primero/.test(__h.dice()) || t; });

  await check('Si el bocado se corta a medias, el horno no se queda con la boca llena', async () => { await __h.dia({ q: 0, n: 0, i: 1 }); await __h.saca(4); game.key('e'); game.step(.1); (await import('./src/manos.js')).sinVuelos(); const a = game.genio.estado().masca; game.step(6); if (a !== 1 || game.genio.estado().masca) return JSON.stringify([a, game.genio.estado()]); game.R.carry = null; __h.hornada(3, 17); game.step(.3); game.key('e'); game.step(1.2); return game.R.carry?.n === 3 || 'no deja sacar la siguiente'; });

  // Las cosquillas.
  await check('Una vez al día se deja rascar, con un dedo, con el ratón o con una sola tecla', async () => {
    await __h.dia({ q: 4, n: 0, i: 1, b: 1, id: 'hogaza' }); if (!/cosquillas/.test(__h.dice())) return 'dice ' + __h.dice(); game.key('e'); game.step(.8); const F = game.faena.a; if (F?.nombre !== 'cosquillas') return 'no abre'; F.tecla('e', true); let i = 0, mimo = 0; for (; i < 90 && F.estado().fase !== 'fin'; i++) { game.step(.1); mimo = Math.max(mimo, game.W.horno.mimo); } F.tecla('e', false); game.step(3.5);
    return i < 80 && mimo > .5 && game.S.genio.q === 5 && game.S.genio.m === game.S.day && !game.faena.a && !/cosquillas/.test(__h.dice()) && !game.pan.manosA || JSON.stringify([i, mimo, game.S.genio, game.faena.a?.nombre, __h.dice()]);
  });
  await check('Irse a medias no cuenta ni estropea nada', async () => { await __h.dia(); game.key('e'); game.step(.8); const q = game.S.genio.q; game.faena.a?.tecla('escape', true); game.step(1); return !game.faena.a && game.S.genio.q === q && game.W.horno.mimo === 0 && /cosquillas/.test(__h.dice()) || JSON.stringify([game.faena.a?.nombre, game.S.genio, __h.dice()]); });

  // Los cuatro bollos.
  const PIDE = await p.evaluate(async () => (await import('./src/genio.js')).PIDE);
  for (let n = 0; n < 4; n++) {
    await p.evaluate(a => { window.__n = a; }, [n, PIDE[n] - 2]);
    await check(`Con cariño se cuece el bollo ${n + 1} y suelta lo que guardaba`, async () => {
      const [n, q] = window.__n; await __h.dia({ q, n, i: 1, b: 1, id: 'hogaza' }); await __h.saca(4); game.key('e'); game.step(4); const F = game.faena.a, e = F?.estado?.(); if (F?.nombre !== 'genio') return 'no sale ' + F?.nombre;
      game.step(4.2); const fuera = F.estado().fuera; if (n % 2) F.pulsa(); game.step(9); const S = game.S.genio, R = game.R; return fuera && e.n === n && S.n === n + 1 && !game.faena.a && game.pan.root.visible && R.guino === true && !!R.tiro === n >= 1 || JSON.stringify([fuera, e, S, game.faena.a?.nombre, R.guino, R.tiro]);
    });
  }
  await check('Con el primero, te guiña al llegar el vapor y el buen vapor dura más', async () => { const m = await import('./src/batches.js'); await __h.dia({ q: 9, n: 1, i: 1 }); const R = game.R, a = m.steamStart(R), b = m.steamStart({ air: {} }); __h.hornada(4, a - .3); let g = 0; for (let i = 0; i < 24; i++) { game.step(.05); if (game.W.horno.animo === 'guino') g = 1; } return a === 5.5 && b === 6 && g === 1 && m.perfect({ t: 8.4 }, R) && !m.perfect({ t: 8.4 }, { air: {} }) || JSON.stringify([a, b, g]); });
  await check('Con el tercero, si te despistas aguanta la respiración: una vez al día y no más', async () => {
    await __h.dia({ q: 50, n: 3, i: 1 }); const R = game.R; __h.hornada(4, 21.5); let t = 0, h = 0; for (; t < 40 && R.oven[0].t < 24; t += .25) { game.step(.25); if (game.genio.estado().aguanta) h += .25; } const una = h; R.oven[0] = null; game.step(.3); __h.hornada(4, 21.5); h = 0; for (let i = 0; i < 60 && R.oven[0].t < 24; i++) { game.step(.25); if (game.genio.estado().aguanta) h += .25; }
    return una > 7.5 && una < 10.5 && h === 0 && game.W.horno.hincha === 0 || JSON.stringify([una, h, game.W.horno.hincha]);
  });
  await check('Sacarlo mientras aguanta lo salva dorado', async () => { await __h.dia({ q: 50, n: 3, i: 1 }); __h.hornada(4, 21.5); game.step(4); const a = game.genio.estado().aguanta; game.key('e'); game.step(1.3); const c = game.R.carry; return a && c && !c.burnt && c.q === 3 && c.tone === 0 && !game.genio.estado().aguanta || JSON.stringify([a, c]); });
  await check('Con el cuarto, lo que comió ayer amanece hecho por tres, sin quemarse', async () => { await __h.dia({ q: 90, n: 4, i: 1 }); await __h.saca(4, 17, 'barra'); game.key('e'); game.step(4); const ayer = game.S.genio.id; game.vida.next(); await __h.quita(); const b = game.R.oven[0]; game.R.spawns.length = 0; game.step(30); return ayer === 'barra' && b?.id === 'barra' && b.n === 3 && game.R.oven[0].t < 17 || JSON.stringify([ayer, b]); });
  await check('Pero solo si ayer comió', async () => { await __h.dia({ q: 90, n: 4, i: 1, b: 1, id: 'barra' }); return !game.R.oven[0] || JSON.stringify(game.R.oven[0]); });
  await check('La noche avisa cuando está a punto de soltar algo', async () => { const m = await import('./src/genio.js'); await __h.dia({ q: 21, n: 1, i: 1, id: 'hogaza' }); const a = m.mananaGenio(); game.S.genio.q = 12; const b = m.mananaGenio(); game.S.genio = { q: 99, n: 4 }; return !!a && !b && !m.mananaGenio() || JSON.stringify([a, b]); });

  // Una partida guardada en la que ayer comió: la hornada está al abrir, y sigue ahí si se cierra a media mañana.
  await load('?test=1&rich&day=9'); await p.evaluate(() => { const S = JSON.parse(JSON.stringify(game.S)); delete S.mid; S.night = null; S.tut = 7; S.genio = { q: 90, n: 4, i: 1, b: S.day - 1, id: 'barra' }; localStorage.setItem('pantastic-s0', JSON.stringify({ v: 1, S, hist: [] })); localStorage.setItem('pantastic-cur', '0'); });
  const abre = async () => { await p.evaluate(() => sessionStorage.setItem('pantastic-go', '0')); await load(''); await p.waitForFunction(() => game.mode === 'play' && !!game.R, null, { timeout: 15000 }); await p.evaluate(LIMPIA); await p.evaluate(() => __h.quita()); };
  await abre(); await check('Una partida guardada amanece con lo que el horno ha hecho de noche', () => { const b = game.R.oven[0]; return b?.id === 'barra' && b.n === 3 && game.genio.estado().n === 4 || JSON.stringify([b, game.S.genio]); });
  await p.evaluate(() => { game.step(.3); game.saveMid(); }); assert.equal(await p.evaluate(() => typeof game.S.mid), 'object'); await abre();
  await check('Cerrar y volver no la repite ni la deja quemarse', () => { const b = game.R.oven[0]; game.R.spawns.length = 0; game.step(20); return b?.id === 'barra' && b.n === 3 && game.R.oven[0].t < 17 && !game.R.oven[1] || JSON.stringify(game.R.oven); });
  await p.evaluate(() => { game.R.oven[0] = null; game.step(.3); game.saveMid(); }); await abre();
  await check('Y si ya se ha sacado, al volver no aparece otra', () => !game.R.oven[0] || JSON.stringify(game.R.oven));
  await p.evaluate(() => { sessionStorage.clear(); localStorage.clear(); }); await load('?test=1'); await step(1);
}
