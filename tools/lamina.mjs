// Todas las ventanas del juego en una lámina, con un solo arranque por tamaño.
//   node tools/lamina.mjs [--solo=colmado,libro] [--tam=h|n|hn] [--salida=shots/j] [--esquema]
// h: 1280x720 · n: 390x844 con el dedo.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), A = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v = '1'] = a.replace(/^--/, '').split('='); return [k, v]; }));
/** Cómo se abre cada una: tecla, código y lo que se toca después. */
export const VENTANAS = {
  recetas: { c: `game.tp(.8,-2.95);game.step(.1);game.key('e');` }, colmado: { c: `game.openShop();` },
  libro: { k: 'l' }, vecinos: { k: 'l', d: `document.querySelector('[data-tab=vecinos]')?.click();` }, obras: { k: 'l', d: `document.querySelectorAll('.btab')[2]?.click();` }, taller: { k: 'l', d: `document.querySelectorAll('.btab')[3]?.click();` },
  zurron: { k: 'l', d: `game.vida.give('mora',3);game.vida.give('trucha',2);game.vida.give('tomate',4);document.querySelectorAll('.btab')[4]?.click();` }, almanaque: { k: 'l', d: `document.querySelectorAll('.btab')[5]?.click();` }, calendario: { k: 'l', d: `document.querySelectorAll('.btab')[6]?.click();` }, logros: { k: 'l', d: `document.querySelectorAll('.btab')[7]?.click();` },
  agenda: { k: 'i' }, mapa: { k: 'g' }, lista: { k: 'g', d: `document.querySelectorAll('.atlas-switch button')[1]?.click();` }, correo: { k: 'h' }, club: { k: 'j' }, feria: { k: 'p' }, reto: { k: 'p', d: `document.querySelector('#modal [data-game]')?.click();` },
  radio: { k: 'r' }, pausa: { k: 'Escape' }, cesta: { c: `game.stock('barra',3,3);game.stock('barra',2,2);game.stock('hogaza',4,3);game.openBasket('barra',null);` }, mesa: { k: 'u' },
  ropero: { c: `game.openWardrobe(false,true);` }, fonda: { c: `game.openFonda();` }, molino: { c: `game.openMolino();` }, lata: { c: `game.openLata();` }, vitrina: { c: `game.openVitrina();` }, catalogo: { c: `game.openCatalog();` },
  regalo: { c: `game.vida.give('mora',2);game.vida.give('trucha',1);game.vida.gift({nb:'lana',ch:game.pan});` }, vender: { c: `game.vida.give('mora',3);game.vida.give('trucha',2);game.vida.sell('La lonja','Lo del día',()=>1,'charca');` },
  carta: { c: `game.letter(['Querida Pan:','He dejado la masa madre en el tarro de siempre. Dale de comer aunque no tengas hambre.','Cuida del horno.'],'Una carta');` }, ficha: { c: `game.S.recipes=game.S.recipes.filter(r=>r!=='mollete');game.unlock('mollete','Doña Lana');` },
  caja: { c: `game.abre.caja();` }, oferta: { c: `game.stock('barra',3,3);game.abre.oferta();` }, sendero: { c: `game.abre.sendero();` }, cierra: { c: `game.abre.cierra();` }, oficio: { c: `game.abre.oficio();` }, semillas: { c: `game.abre.semillas();` }, trasto: { c: `game.abre.trasto();` }, cestas: { c: `game.vida.give('mora',2);game.abre.cestas();` }, foto: { c: `game.abre.foto();` },
  fiesta: { c: `game.S.recipes.push('rosca');game.stock('rosca',8,3);game.R.time=17.8*60;game.step(.1);game.abre.fiesta();` },
  mostrador: { c: `game.stock('barra',3,3);game.stock('hogaza',3,3);game.R.spawns=[{t:game.R.time+.01,want:'barra'}];for(let i=0;i<60;i++)game.step(.3);const c=game.R.cust.find(c=>c.st==='wait');game.serve(c);` },
  lena: { c: `game.tp(9.6,-1.45);game.step(.1);game.key('e');` }, corte: { c: `game.tp(4.35,-3.3);game.carry('trenza','proofed');game.step(.1);game.key('e');`, q: 'score' },
  cierre: { c: `game.endDay();` },
};
export const EXE = () => { const cache = process.env.HOME + '/Library/Caches/ms-playwright'; return fs.readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().map(d => `${cache}/${d}/chrome-headless-shell-mac-arm64/chrome-headless-shell`).filter(f => fs.existsSync(f)).pop(); };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = path.resolve(root, A.salida || 'shots/j'), ids = A.solo ? A.solo.split(',') : Object.keys(VENTANAS), port = 7100 + Math.floor(Math.random() * 700); fs.mkdirSync(dir, { recursive: true });
  const srv = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(port)]); await once(srv.stdout, 'data');
  const nav = await chromium.launch({ executablePath: EXE(), args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }); let mal = 0;
  // Cada tamaño se reparte en dos páginas a la vez.
  const tandas = [...(A.tam || 'hn')].flatMap(t => ids.length > 6 ? [[t, ids.filter((_, i) => i % 2 === 0)], [t, ids.filter((_, i) => i % 2)]] : [[t, ids]]);
  await Promise.all(tandas.map(async ([t, ids]) => {
    const movil = t === 'n', ctx = await nav.newContext({ viewport: movil ? { width: 390, height: 844 } : { width: 1280, height: 720 }, hasTouch: movil, isMobile: movil, deviceScaleFactor: Number(A.dpr || 1) }), p = await ctx.newPage(), t0 = Date.now(); let donde = 'arranque';
    p.on('pageerror', e => { mal++; console.log('✗', t, donde, e.message, (e.stack || '').split('\n').slice(1, 3).join(' ')); }); p.on('console', m => { if (m.type() === 'error') console.log('✗', t, donde, m.text().slice(0, 300)); });
    await p.goto(`http://127.0.0.1:${port}/?test=1&rich&up&day=5&${A.q || ''}`); await p.waitForFunction('window.game?.ready', null, { timeout: 20000 }); await p.evaluate(() => { game.R.spawns = []; game.step(1.2); });
    for (const id of ids) {
      donde = id; const v = VENTANAS[id]; try {
        if (v.c) await p.evaluate(`(async()=>{${v.c}})()`); if (v.k) await p.keyboard.press(v.k); await p.waitForTimeout(50); if (v.d) await p.evaluate(v.d);
        await p.evaluate(() => { game.step(1.5); }); await p.waitForTimeout(A.pausa ? Number(A.pausa) : 90); await p.evaluate(() => { game.step(.5); }); if (A.mira) console.log(id, JSON.stringify(await p.evaluate(A.mira)));
        await p.screenshot({ path: path.join(dir, `${t}_${id}.png`) });
      } catch (e) { mal++; console.log('✗', t, id, e.message.split('\n')[0]); }
      await p.evaluate(() => { for (let i = 0; i < 4 && game.ui.modalOpen; i++) game.ui.closeModal(); game.ui.dlgNext?.(); game.step(.7); }); await p.waitForTimeout(20);
    }
    console.log(t, ids.length, 'ventanas', ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  }));
  // La lámina la compone el propio navegador.
  for (const t of A.tam || 'hn') {
    const w = t === 'n' ? 234 : 640, h = t === 'n' ? 506 : 360, c = t === 'n' ? Math.min(10, ids.length) : Math.min(Number(A.cols || 4), ids.length), p = await nav.newPage({ viewport: { width: c * (w + 8), height: Math.ceil(ids.length / c) * (h + 8) } });
    await p.goto(`http://127.0.0.1:${port}/tools/mazapan/figuras.mjs`); await p.setContent(`<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${c},${w}px);gap:8px;padding:4px">${ids.map(i => `<img src="/${path.relative(root, dir)}/${t}_${i}.png" width=${w} height=${h}>`).join('')}`, { waitUntil: 'load' }); await p.screenshot({ path: path.join(dir, `_${t}.png`) }); await p.close();
  }
  await nav.close(); srv.kill();
  process.exit(mal ? 1 : 0);
}
