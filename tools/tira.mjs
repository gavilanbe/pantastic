// Tira de fotogramas: para juzgar el movimiento sin verlo en directo.
//   node tools/tira.mjs salida.png escenas.mjs nombre [--n=12 --dt=.12 --cols=4 --w=960 --h=540 --q=.5]
// La escena es como las de look.mjs; tras su `code` se avanza dt y se captura, n veces.
import { chromium } from 'playwright';
import { spawn, spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { once } from 'node:events';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), '1'] : [a.slice(2, i), a.slice(i + 1)]; }));
const [salida, lista, ...nombres] = args.filter(a => !a.startsWith('--'));
const escenas = (await import(pathToFileURL(path.resolve(lista)))).default.filter(s => !nombres.length || nombres.includes(s.name));
const port = 7800 + Math.floor(Math.random() * 700), srv = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(port)]); await once(srv.stdout, 'data');
const cache = process.env.HOME + '/Library/Caches/ms-playwright', exe = fs.readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().map(d => `${cache}/${d}/chrome-headless-shell-mac-arm64/chrome-headless-shell`).filter(f => fs.existsSync(f)).pop();
const b = await chromium.launch({ executablePath: exe, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }); let mal = 0;
await Promise.all(escenas.map(async s => {
  const n = Number(s.n || flags.n || 12), dt = Number(s.dt || flags.dt || .12), t0 = Date.now(), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tira-')), log = [];
  const p = await (await b.newContext({ viewport: { width: Number(s.w || flags.w || 960), height: Number(s.h || flags.h || 540) }, deviceScaleFactor: Number(s.dpr || 1), hasTouch: !!s.touch, isMobile: !!s.touch })).newPage();
  p.on('console', m => { if (m.type() === 'error' || flags.log) log.push('[' + m.type() + '] ' + m.text()); }); p.on('pageerror', e => { mal++; log.push('[pageerror] ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join(' ')); });
  try {
    await p.goto(`http://127.0.0.1:${port}/${s.page || ''}?${s.notest ? '' : 'test=1&'}${s.q || ''}`); await p.waitForFunction('window.game && window.game.ready', null, { timeout: 15000 });
    if (s.code) { const r = await p.evaluate(`(async()=>{ ${s.code} })()`); if (r !== undefined) log.push('→ ' + JSON.stringify(r)); }
    const fs2 = []; for (let i = 0; i < n; i++) { await p.evaluate(`(async()=>{ game.step(${dt}); ${s.cada || ''} })()`); const f = path.join(tmp, String(i).padStart(3, '0') + '.jpg'); await p.screenshot({ path: f, type: 'jpeg', quality: 82 }); fs2.push(f); }
    const out = escenas.length > 1 ? salida.replace(/\.png$/, '-' + s.name + '.png') : salida; spawnSync('magick', ['montage', ...fs2, '-tile', (s.cols || flags.cols || 4) + 'x', '-geometry', `${Math.round(Number(s.w || flags.w || 960) * Number(flags.q || .5))}x+3+3`, out]); console.log((Date.now() - t0) + 'ms', out, log.slice(0, 6).join('\n   '));
  } catch (e) { mal++; console.log('FALLO', s.name, e.message.split('\n')[0], log.slice(0, 6).join('\n   ')); }
  fs.rmSync(tmp, { recursive: true, force: true });
}));
await b.close(); srv.kill(); process.exit(mal ? 1 : 0);
