// La web que se publica: el mismo juego, con los módulos en un archivo y los estilos dentro de la página.
//   node tools/web.mjs [carpeta=_site]
// En casa cada módulo va suelto, que es como se trabaja. En un servidor cada archivo es un viaje, y con casi cuatrocientos
// se tarda y alguno se pierde. Lo demás (libros, sonidos, letras y la página de escucha con sus módulos) va tal cual.
// Lo que cambia de una edición a otra lleva su huella en la dirección: quien vuelve no mezcla código nuevo con libros viejos.
import { build, transform } from 'esbuild';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url)), dest = resolve(process.argv[2] || '_site'), lee = (f, enc = 'utf8') => readFileSync(join(root, f), enc);
if (existsSync(dest) && !existsSync(join(dest, '.nojekyll')) && readdirSync(dest).length) throw new Error(dest + ' no está vacía y no es una web de Pantastic!');
const huella = (b) => createHash('sha256').update(b).digest('hex').slice(0, 10), una = (html, a, b) => { if (html.split(a).length !== 2) throw new Error('index.html ha cambiado: no encuentro ' + a); return html.replace(a, () => b); };
rmSync(dest, { recursive: true, force: true }); mkdirSync(dest, { recursive: true }); writeFileSync(join(dest, '.nojekyll'), '');
for (const f of ['src', 'fonts', 'snd', 'escucha.html']) cpSync(join(root, f), join(dest, f), { recursive: true });

const libros = Object.fromEntries(readdirSync(join(root, 'src')).filter(f => f.endsWith('.bin')).map(f => [f.slice(0, -4), huella(lee('src/' + f, null))]));
const { outputFiles: [js] } = await build({ absWorkingDir: root, entryPoints: ['src/main.js'], write: false, bundle: true, minify: true, format: 'esm', target: 'es2022', logLevel: 'error', define: { __PANTASTIC_HUELLAS__: JSON.stringify(libros) } });
// Dejar el descompresor independiente del juego permite empezar según llega
// cada modelo. Solo la versión web lanza estos procesos.
const opciones = { absWorkingDir: root, write: false, bundle: true, minify: true, target: 'es2022' };
const { outputFiles: [worker] } = await build({ ...opciones, entryPoints: ['src/desprensa.js'], format: 'esm' });
const motor = 'src/desprensa.js?v=' + huella(worker.contents);
writeFileSync(join(dest, 'src/desprensa.js'), worker.contents);
const { outputFiles: [adelanto] } = await build({ ...opciones, entryPoints: ['src/adelanta.js'],
  format: 'iife', define: { __PANTASTIC_WORKER__: JSON.stringify(motor) } });
let html = lee('index.html'); const hojas = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)">\n/g)];
// Los estilos van dentro de la página: el horno se ve en cuanto llega, sin esperar a nada más.
const { code: css } = await transform(hojas.map(([, f]) => lee(f)).join('\n'), { loader: 'css', minifyWhitespace: true, logLevel: 'error' }), dentro = css.replace(/url\((?:"data:[^"]*"|'data:[^']*')\)|url\((['"]?)([^'")]+)\1\)/g, (todo, _, u) => { if (!u || u.startsWith('data:')) return todo; const f = u.startsWith('../') ? u.slice(3) : 'src/' + u; if (!existsSync(join(root, f))) throw new Error('Un estilo pide ' + u); return `url(${f})`; });
const nJS = 'src/juego.js?v=' + huella(js.contents), arte = 'src/previews.json?v=' + huella(lee('src/previews.json', null)); writeFileSync(join(dest, 'src/juego.js'), js.contents);

hojas.forEach(([l], i) => { html = una(html, l, i ? '' : `<style>${dentro}</style>\n`); });
html = html.replace(/<script type="importmap">.*?<\/script>\n/, '').replace(/<!-- precarga[^\n]*\n([\s\S]*?)<!-- \/precarga -->/, (_, b) => `<link rel="modulepreload" href="${nJS}">\n` + b.split('\n').find(l => l.includes('__ADELANTO__')).replace(/src\/(\w+)\.bin/g, (d, n) => d + '?v=' + libros[n]).replace('src/previews.json', arte) +
  '\n<script>' + adelanto.text + '</script>');
// Las fotos de la carga llevan su huella: si cambian, no se mezcla una vieja con las medidas nuevas.
let fotos = 0; html = html.replace(/src\/arranque\/[\w.-]+\.webp/g, f => (fotos++, f + '?v=' + huella(lee(f, null)))); if (fotos !== 8) throw new Error('index.html no pide las ocho fotos de la carga');
html = una(html, '<script src="src/opening.js"></script>', '<script>' + (await transform(lee('src/opening.js'), { minify: true, target: 'es2022', charset: 'utf8' })).code.trim() + '</script>'); html = una(html, '<script type="module" src="src/main.js"></script>', `<script type="module" src="${nJS}"></script>`);
if (/importmap|<link rel="stylesheet|modulepreload" href="src\/(?!juego)/.test(html) || !html.includes(arte) || !html.includes('figuras.bin?v=')) throw new Error('index.html ha cambiado: la portada de la web no ha quedado bien');
writeFileSync(join(dest, 'index.html'), html);
console.log(`${dest} · juego ${(js.contents.length / 1e6).toFixed(1)} MB · página ${(html.length / 1e3).toFixed(0)} kB · ${Object.keys(libros).length} libros`);
