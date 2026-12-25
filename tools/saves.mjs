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
/** Los tres tarros hasta arriba: ocho carteles con todos sus trazos, tres mañanas, los recortes, el álbum entero y la foto de la tapa. */
async function cabe() {
  const ctx = await browser.newContext(), p = await ctx.newPage(), url = `http://127.0.0.1:${port}/`; await p.route('**/vacia', r => r.fulfill({ contentType: 'text/html', body: '' })); await p.goto(url + 'vacia');
  const v = await p.evaluate(async (base) => {
    const { saves } = await import('/src/saves.js'), { BREAD_ORDER } = await import('/src/data.js'), copia = (o) => JSON.parse(JSON.stringify(o));
    const foto = (w, h, tipo, q, n) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); for (let i = 0; i < 500; i++) { g.fillStyle = `hsl(${(i * 37 + n * 11) % 60 + 10} 55% ${20 + (i * 13) % 60}%)`; g.beginPath(); g.arc((i * 71 + n * 5) % w, (i * 43) % h, 4 + i % 17, 0, 7); g.fill(); } return c.toDataURL(tipo, q); };
    const llena = (S, d) => { S = copia(S); delete S.mid; S.day = d; S.foto = foto(384, 240, 'image/jpeg', .74, d); S.carteles = ['puerta', 'este', 'tablon', 'rio', 'ayto', 'quiosco', 'sur', 'terraza'].map((s, i) => ({ s, x: -17.25 + i, id: BREAD_ORDER[i], hasta: d + 4, l: [0, 1, 2, 3].map(k => ({ c: 'r', w: 24, p: Array.from({ length: 30 }, (_, j) => [100 + (j * 9 + i * 31) % 290, 120 + (j * 13 + k * 57) % 360]) })) }));
      S.papeles = Object.fromEntries(S.carteles.map(c => [c.s, { d, a: 1, g: .034, r: 1, m: .5125, b: 4, u: 1, w: 1 }])); S.tablones = S.carteles.map(c => c.s); S.hoja = { by: Object.fromEntries(BREAD_ORDER.map(b => [b, 12])), n: 9, vio: Array.from({ length: 14 }, (_, i) => ({ k: 'k' + i, t: 'Un titular de los que ocupan dos líneas', x: 'Lo que pasó, contado con sus dos frases y media.', d })), recortes: Array.from({ length: 8 }, (_, n) => ({ d, n, pan: BREAD_ORDER[n], foto: 1, tit: 'Un titular de los que ocupan dos líneas', pie: 'La foto es de antes de merendar.' })) }; return S; };
    const kb = () => { let n = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += k.length + localStorage.getItem(k).length; } return n / 1024; };
    localStorage.clear(); let bien = true, carteles = 0; for (let i = 0; i < 3; i++) { saves.fotos(i, Object.fromEntries([...BREAD_ORDER, ...Array.from({ length: 8 }, (_, j) => 'mia' + j)].map((id, j) => [id, foto(400, 260, 'image/webp', .74, j)]))); saves.shot(i, foto(320, 200, 'image/jpeg', .74, i)); for (const d of [20, 21, 22]) { const S = llena(base, d); saves.morning(i, S); bien &&= saves.write(i, S); carteles = JSON.stringify([S.carteles, S.papeles, S.tablones, S.hoja]).length / 1024; } }
    const r = { bien, tapas: [0, 1, 2].filter(i => saves.getShot(i)).length, mananas: [0, 1, 2].map(i => saves.mornings(i).length), trazos: saves.read(2).hist.every(h => h.S.carteles.length === 8 && h.S.carteles.every(c => c.l.reduce((n, q) => n + q.p.length, 0) === 120)), kb: Math.round(kb()), carteles: +carteles.toFixed(1) }; localStorage.clear(); return r;
  }, JSON.parse(fs.readFileSync(path.join(root, 'tools/partidas/dia40.json'), 'utf8')));
  const ok = v.bien && v.tapas === 3 && v.mananas.join() === '3,3,3' && v.trazos; if (!ok) mal++; console.log(`· los tres tarros llenos\n${ok ? '  ok  ' : ' FALLO '}ocho carteles, tres mañanas y las fotos caben: ${v.kb} KB de unos 5120 (los carteles y la Hoja, ${v.carteles} KB por copia)${ok ? '' : ' ' + JSON.stringify(v)}`); await ctx.close();
}
if (!pide.length) await cabe().catch(e => { mal++; console.log(' FALLO caben: ' + e.message.split('\n')[0]); });
await Promise.all(nombres.map(n => prueba(n).catch(e => { mal++; console.log(' FALLO ' + n + ': ' + e.message.split('\n')[0]); })));
await browser.close(); srv.kill(); console.log(mal ? `\n${mal} fallos` : '\nTodas las partidas viejas se abren'); process.exit(mal ? 1 : 0);
