// Las partidas de la versión publicada tienen que abrirse, jugarse y volver a guardarse.
//   node tools/saves.mjs [nombre…]      (partidas en tools/partidas, sacadas de la edición del 21 de noviembre)
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let port, srv; for (let i = 0; ; i++) { port = 5190 + Math.floor(Math.random() * 300); srv = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(port)]); if (await Promise.race([once(srv.stdout, 'data').then(() => true), once(srv, 'exit').then(() => false)])) break; if (i > 8) throw new Error('No hay puerto libre'); }
const cache = process.env.HOME + '/Library/Caches/ms-playwright', exe = fs.existsSync(cache) ? fs.readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().map(d => `${cache}/${d}/chrome-headless-shell-mac-arm64/chrome-headless-shell`).filter(f => fs.existsSync(f)).pop() : undefined;
const browser = await chromium.launch({ executablePath: exe, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pide = process.argv.slice(2), nombres = fs.readdirSync(path.join(root, 'tools/partidas')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).filter(n => !pide.length || pide.includes(n));
let mal = 0;

async function prueba(n) {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 } }), p = await ctx.newPage(), dice = [], ok = (v, q) => { dice.push((v ? '  ok  ' : ' FALLO ') + q); if (!v) mal++; };
  p.on('pageerror', e => ok(false, 'error: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (m.type() === 'error') ok(false, 'consola: ' + m.text().slice(0, 240)); });
  const vieja = JSON.parse(fs.readFileSync(path.join(root, 'tools/partidas', n + '.json'), 'utf8')), url = `http://127.0.0.1:${port}/`;
  const espera = (f, a, ms = 15000) => p.waitForFunction(f, a, { timeout: ms, polling: 60 }).then(() => true, () => false);
  // Se siembra en una página que no arranca el juego, para que al abrirlo ya esté.
  await p.route('**/vacia', r => r.fulfill({ contentType: 'text/html', body: '' })); await p.goto(url + 'vacia');
  await p.evaluate(([S, suelta]) => { if (suelta) localStorage.setItem('pantastic-v1', JSON.stringify(S)); else localStorage.setItem('pantastic-s0', JSON.stringify({ v: 1, S, hist: [] })); localStorage.setItem('pantastic-cur', '0'); }, [vieja, n === 'dia3']);
  const entra = async () => {
    await p.goto(url); ok(await espera(() => window.game?.ready && document.body.classList.contains('en-portada')), 'llega a la portada');
    for (let i = 0; i < 24 && await p.evaluate(() => window.game.mode !== 'play'); i++) { await p.keyboard.press('e'); await p.waitForTimeout(350); }
    return espera(() => window.game.mode === 'play', null, 8000);
  };
  ok(await entra(), 'se entra a jugar');
  const a = await p.evaluate(() => { const { S, R } = game; return { dia: S.day, dinero: S.money, recetas: S.recipes.length, lleva: R.carry && [R.carry.id, R.carry.stage], barra: R.shelf.barra?.length || 0, hogaza: R.shelf.hogaza?.length || 0, hora: R.time }; });
  ok(a.dia === vieja.day && a.recetas >= vieja.recipes.length, `día ${a.dia}, ${a.recetas} recetas`); ok(a.dinero >= vieja.money * .5, `${a.dinero} monedas (tenía ${vieja.money})`);
  if (vieja.mid) { ok(a.lleva?.join() === [vieja.mid.carry.id, vieja.mid.carry.stage].join(), 'sigue con la masa en las manos: ' + a.lleva); ok(a.barra === (vieja.mid.shelf.barra?.length || 0) && a.hogaza === (vieja.mid.shelf.hogaza?.length || 0), `cestas como estaban: ${a.barra} y ${a.hogaza}`); ok(Math.abs(a.hora - vieja.mid.time) < 30, 'a la misma hora'); }
  // Una tarde a toda prisa, el cierre y la mañana siguiente.
  const b = await p.evaluate(async () => {
    const g = game, limpia = () => { for (let i = 0; i < 30 && (g.ui.modalOpen || g.ui.dialogOpen || g.rodando || g.faena.a); i++) { dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); g.ui.closeModal?.(); g.key('e'); g.step(.4); } };
    limpia(); for (let i = 0; i < 40; i++) { g.step(.5); if (i % 10 === 9) { limpia(); await new Promise(r => setTimeout(r)); } } limpia(); g.time(19.6); for (let i = 0; i < 200 && g.mode !== 'summary'; i++) { g.step(.5); if (i % 8 === 7) limpia(); await new Promise(r => setTimeout(r, 4)); } return g.mode;
  });
  ok(b === 'summary', 'llega al cierre del día (' + b + ')');
  ok(await espera(() => { game.step(.5); return !!document.querySelector('[data-sleep]'); }), 'sale la hoja de mañana');
  await p.evaluate(() => { game.step(1); document.querySelector('[data-sleep]')?.click(); });
  ok(await espera(() => { game.step(.3); return game.faena.a?.nombre === 'velada'; }), 'sale al banco con un pan'); await p.evaluate(() => game.step(.8)); await p.keyboard.press('e');
  ok(await espera(d => { game.step(.4); return game.S.day === d + 1 && game.mode === 'play'; }, a.dia, 20000), 'amanece el día siguiente');
  await p.evaluate(() => { dispatchEvent(new Event('pagehide')); }); const g = await p.evaluate(() => JSON.parse(localStorage.getItem('pantastic-s0') || 'null')?.S); ok(g?.day === a.dia + 1, 'queda guardado');
  ok(await entra(), 'y se vuelve a abrir'); ok(await p.evaluate(d => game.S.day === d, a.dia + 1), 'en el mismo día');
  console.log('· ' + n + '\n' + dice.join('\n')); await ctx.close();
}
await Promise.all(nombres.map(n => prueba(n).catch(e => { mal++; console.log(' FALLO ' + n + ': ' + e.message.split('\n')[0]); })));
await browser.close(); srv.kill(); console.log(mal ? `\n${mal} fallos` : '\nTodas las partidas viejas se abren'); process.exit(mal ? 1 : 0);
