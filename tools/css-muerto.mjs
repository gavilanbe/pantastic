// Qué CSS no usa nadie, y quitarlo sin tocar lo demás.
//   node tools/css-muerto.mjs                 lista los selectores cuyas clases o ids no aparecen en src/*.js ni en index.html
//   node tools/css-muerto.mjs --quita         además los borra de los archivos
//   node tools/css-muerto.mjs --con='\.job'   lista las reglas cuyo selector casa con la expresión (y con --quita, las borra)
//   node tools/css-muerto.mjs --peso          solo el tamaño de cada archivo
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), src = path.join(raiz, 'src'), A = Object.fromEntries(process.argv.slice(2).map(a => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.join('=') || true]; }));
const hojas = fs.readdirSync(src).filter(f => f.endsWith('.css') && (!A.en || A.en.split(',').includes(f)));
if (A.peso) { let t = 0; for (const f of hojas) { const n = fs.statSync(path.join(src, f)).size; t += n; console.log(String(n).padStart(7), f); } console.log(String(t).padStart(7), 'en total'); process.exit(0); }
const js = fs.readdirSync(src).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(src, f), 'utf8')).join('\n') + fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const palabras = new Set(js.match(/[A-Za-z_][\w-]*/g)), trozos = new Set(); // Clases compuestas en marcha: `tela${n}`, 'chg-' + x…
for (const m of js.matchAll(/([A-Za-z][\w-]*)(?=\$\{|['"`]\s*\+)/g)) trozos.add(m[1]);
const vive = (n) => palabras.has(n) || [...trozos].some(t => t.length > 1 && n.startsWith(t) && n.length > t.length);
const nombres = (s) => [...s.replace(/\[[^\]]*\]/g, '').replace(/:(?:not|has)\((?:[^()]|\([^()]*\))*\)/g, '').matchAll(/([.#])(-?[A-Za-z_][\w-]*)/g)].map(m => m[2]);
/** Parte por comas que no estén dentro de un paréntesis. */
const lista = (s) => { const L = []; let n = 0, a = ''; for (const c of s) { if (c === '(' || c === '[') n++; if (c === ')' || c === ']') n--; if (c === ',' && !n) { L.push(a); a = ''; } else a += c; } L.push(a); return L; };
/** `:is(.a,.b)` se mira por dentro: si alguna rama vive, vive. */
const muerto = (sel) => { let s = sel; const con = [...s.matchAll(/:(?:is|where)\(((?:[^()]|\([^()]*\))*)\)/g)]; for (const m of con) { if (lista(m[1]).every(x => nombres(x).some(n => !vive(n)))) return true; s = s.replace(m[0], ''); } return nombres(s).some(n => !vive(n)); };
const re = A.con ? new RegExp(A.con) : null, toca = re ? (s) => re.test(s.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '')) : muerto; let total = 0, reglas = 0;
function limpia(t, ruta) {
  let out = '', i = 0; const n = t.length;
  while (i < n) {
    if (t.startsWith('/*', i)) { const j = t.indexOf('*/', i + 2) + 2; out += t.slice(i, j); i = j; continue; }
    if (/\s/.test(t[i])) { out += t[i++]; continue; }
    let j = i, par = 0; while (j < n && (par || t[j] !== '{' && t[j] !== ';')) { if (t[j] === '(') par++; if (t[j] === ')') par--; if (t.startsWith('/*', j)) { j = t.indexOf('*/', j) + 2; continue; } j++; }
    if (t[j] === ';' || j >= n) { out += t.slice(i, j + 1); i = j + 1; continue; }
    const cab = t.slice(i, j); let k = j + 1, h = 1; while (k < n && h) { if (t.startsWith('/*', k)) { k = t.indexOf('*/', k) + 2; continue; } if (t[k] === '{') h++; if (t[k] === '}') h--; k++; } const cuerpo = t.slice(j + 1, k - 1);
    if (/^@(media|supports|layer|container)/.test(cab.trim())) { const q = limpia(cuerpo, ruta); if (q.trim()) out += cab + '{' + q + '}'; else total += k - i; i = k; continue; }
    if (cab.trim().startsWith('@')) { const nom = cab.match(/@(?:-webkit-)?keyframes\s+([\w-]+)/)?.[1]; if (nom && !re && !usadas.has(nom)) { total += k - i; reglas++; console.log(ruta.padEnd(17), '@keyframes ' + nom); } else out += t.slice(i, k); i = k; continue; }
    const L = lista(cab), quedan = L.filter(s => !toca(s)); if (quedan.length === L.length) out += t.slice(i, k); else { reglas++; const fuera = L.filter(s => toca(s)).map(s => s.trim().replace(/\s+/g, ' ')); if (!A.callado) console.log(ruta.padEnd(17), fuera.join(' , ').slice(0, 150)); const nuevo = quedan.length ? quedan.join(',').trimStart() + '{' + cuerpo + '}' : ''; total += k - i - nuevo.length; out += nuevo; }
    i = k;
  }
  return out;
}
const usadas = new Set(); { const todo = hojas.map(f => fs.readFileSync(path.join(src, f), 'utf8')).join('\n') + js; for (const m of todo.matchAll(/animation(?:-name)?\s*:\s*([^;}"'`]+)/g)) for (const w of m[1].match(/[\w-]+/g) || []) usadas.add(w); for (const m of js.matchAll(/animationName\s*=\s*['"]([\w-]+)/g)) usadas.add(m[1]); }
for (const f of hojas) { const r = path.join(src, f), t = fs.readFileSync(r, 'utf8'), q = limpia(t, f).replace(/\n{3,}/g, '\n\n').replace(/[ \t]+\n/g, '\n'); if (A.quita && q !== t) fs.writeFileSync(r, q); }
console.log(`${reglas} reglas · ${total} bytes ${A.quita ? 'quitados' : 'por quitar'}`);
