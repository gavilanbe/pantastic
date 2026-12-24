// Muchas capturas con un solo navegador. Uso:
//   node tools/look.mjs carpeta escenas.json|.mjs [--par=4] [--w=1280 --h=720] [--only=a,b]
// Cada escena: { name, q, code, wait, notest, w, h, keys }
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { once } from 'node:events';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), '1'] : [a.slice(2, i), a.slice(i + 1)]; }));
const [dir, list] = args.filter(a => !a.startsWith('--'));
let scenes = list.endsWith('.json') ? JSON.parse(fs.readFileSync(list, 'utf8')) : (await import(pathToFileURL(path.resolve(list)))).default;
if (flags.only) { const o = flags.only.split(','); scenes = scenes.filter(s => o.includes(s.name)); }
fs.mkdirSync(dir, { recursive: true });
// En este Mac hay más servidores en marcha: si el puerto está cogido, se prueba otro.
let port, srv; for (let i = 0; ; i++) { port = 7100 + Math.floor(Math.random() * 700); srv = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(port)]); if (await Promise.race([once(srv.stdout, 'data').then(() => true), once(srv, 'exit').then(() => false)])) break; if (i > 8) throw new Error('no hay puerto libre'); }
const cache = process.env.HOME + '/Library/Caches/ms-playwright';
const exe = fs.readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().map(d => `${cache}/${d}/chrome-headless-shell-mac-arm64/chrome-headless-shell`).filter(f => fs.existsSync(f)).pop();
const browser = await chromium.launch({ executablePath: exe, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const queue = [...scenes]; let bad = 0;
async function worker() {
  for (let s; (s = queue.shift());) {
    const t0 = Date.now(), log = [];
    const ctx = await browser.newContext({ viewport: { width: Number(s.w || flags.w || 1280), height: Number(s.h || flags.h || 720) }, deviceScaleFactor: Number(s.dpr || flags.dpr || 1), hasTouch: !!s.touch, isMobile: !!s.touch });
    const page = await ctx.newPage();
    let cae; const roto = new Promise((_, no) => { cae = no; }); roto.catch(() => {});
    // Si el arranque se rompe, se corta ahí: no hay nada que esperar.
    page.on('console', m => { if (m.type() === 'error' || flags.log) log.push('[' + m.type() + '] ' + m.text()); if (m.type() === 'error' && m.text().startsWith('Pantastic!')) cae(new Error('no arranca')); });
    page.on('pageerror', e => { cae(e); bad++; log.push('[pageerror] ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join(' ')); });
    try {
      await page.goto(`http://127.0.0.1:${port}/${s.page || ''}?${s.notest ? '' : 'test=1&'}${s.q || ''}`);
      await Promise.race([page.waitForFunction('window.game && window.game.ready', null, { timeout: 15000 }), roto]);
      if (s.code) { const r = await page.evaluate(`(async()=>{ ${s.code} })()`); if (r !== undefined) log.push('→ ' + JSON.stringify(r)); }
      if (s.run) await s.run(page);
      await page.waitForTimeout(Number(s.wait ?? 200));
      await page.screenshot({ path: path.join(dir, s.name + '.png') });
    } catch (e) { bad++; log.push('FALLO ' + e.message.split('\n')[0]); }
    console.log((Date.now() - t0) + 'ms', s.name, log.slice(0, flags.log ? 60 : 6).join('\n   '));
    await ctx.close();
  }
}
await Promise.all(Array.from({ length: Number(flags.par || 4) }, worker));
await browser.close(); srv.kill(); process.exit(bad ? 1 : 0);
