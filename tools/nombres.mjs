// Nombres usados sin declarar e importaciones que no existen: lo que `node --check` no ve y solo
// revienta al jugar. También las piezas esculpidas que se llaman igual en dos libros y las que se piden y no están.
// Con --sobra, además, lo que se exporta y no usa nadie.
//   node --expose-internals tools/nombres.mjs [carpeta] [--sobra]      (usa el analizador que trae Node)
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { gunzipSync } from 'node:zlib';
const require = createRequire(import.meta.url), acorn = require('internal/deps/acorn/acorn/dist/acorn');
const args = process.argv.slice(2), ROOT = args.find(a => !a.startsWith('--')) || path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), DIR = path.join(ROOT, 'src'), GLOB = new Set(`undefined NaN Infinity globalThis window document navigator location history localStorage sessionStorage console performance fetch URL URLSearchParams Blob File FileReader Image Audio AudioContext webkitAudioContext OfflineAudioContext requestAnimationFrame cancelAnimationFrame requestIdleCallback setTimeout clearTimeout setInterval clearInterval queueMicrotask structuredClone matchMedia getComputedStyle innerWidth innerHeight devicePixelRatio addEventListener removeEventListener dispatchEvent Event CustomEvent KeyboardEvent PointerEvent MouseEvent MutationObserver ResizeObserver IntersectionObserver DOMParser Node HTMLElement HTMLCanvasElement OffscreenCanvas ImageData Path2D CanvasRenderingContext2D createImageBitmap FontFace Math JSON Object Array String Number Boolean Date RegExp Error TypeError RangeError Promise Map Set WeakMap WeakSet WeakRef Symbol Proxy Reflect Intl BigInt parseInt parseFloat isNaN isFinite encodeURIComponent decodeURIComponent escape unescape atob btoa crypto TextEncoder TextDecoder Uint8Array Uint8ClampedArray Uint16Array Uint32Array Int8Array Int16Array Int32Array Float32Array Float64Array ArrayBuffer DataView AbortController screen alert confirm prompt scrollTo open close focus visualViewport caches indexedDB Worker DecompressionStream CompressionStream DOMMatrix DOMMatrixReadOnly Option Response Request Headers FormData process __PANTASTIC_OFFLINE__ __PANTASTIC_HUELLAS__ PANTASTIC_ART game arguments`.split(/\s+/));
const exporta = new Map(), fuera = [], archivos = fs.readdirSync(DIR).filter(f => f.endsWith('.js'));
const patron = (p, s) => { if (!p) return; switch (p.type) { case 'Identifier': s.add(p.name); break; case 'ObjectPattern': p.properties.forEach(q => patron(q.type === 'RestElement' ? q.argument : q.value, s)); break; case 'ArrayPattern': p.elements.forEach(q => patron(q, s)); break; case 'AssignmentPattern': patron(p.left, s); break; case 'RestElement': patron(p.argument, s); break; } };
const parse = (f) => acorn.parse(fs.readFileSync(path.join(DIR, f), 'utf8'), { ecmaVersion: 'latest', sourceType: 'module', locations: true });
const ast = new Map(); for (const f of archivos) { try { ast.set(f, parse(f)); } catch (e) { fuera.push(`${f}: no se puede leer · ${e.message}`); } }
for (const [f, t] of ast) { const s = new Set(); for (const n of t.body) { if (n.type === 'ExportNamedDeclaration') { if (n.declaration) { if (n.declaration.id) s.add(n.declaration.id.name); else n.declaration.declarations.forEach(d => patron(d.id, s)); } n.specifiers.forEach(q => s.add(q.exported.name)); } if (n.type === 'ExportDefaultDeclaration') s.add('default'); if (n.type === 'ExportAllDeclaration') s.add('*'); } exporta.set(f, s); }
const esFn = (n) => n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression';
function hoist(n, s, raiz) { // var y funciones suben hasta la función que las contiene
  if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(q => hoist(q, s)); return; } if (!n.type) return;
  if (n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach(d => patron(d.id, s)); if (!raiz && (esFn(n) || n.type === 'ClassBody')) return; for (const k in n) if (k !== 'type' && k !== 'loc') { const v = n[k]; if (v && typeof v === 'object') hoist(v, s); }
}
const bloque = (l, s) => l.forEach(n => { const d = n.type === 'ExportNamedDeclaration' || n.type === 'ExportDefaultDeclaration' ? n.declaration : n; if (!d) return; if (d.type === 'VariableDeclaration') d.declarations.forEach(q => patron(q.id, s)); else if ((d.type === 'FunctionDeclaration' || d.type === 'ClassDeclaration') && d.id) s.add(d.id.name); });
for (const [f, t] of ast) {
  const top = new Set(); bloque(t.body, top); hoist(t.body, top); for (const n of t.body) if (n.type === 'ImportDeclaration') { n.specifiers.forEach(q => top.add(q.local.name)); const m = n.source.value; if (m.startsWith('./')) { const g = m.slice(2); if (!exporta.has(g)) { if (!fs.existsSync(path.join(DIR, g))) fuera.push(`${f}:${n.loc.start.line} importa de ${m}, que no existe`); } else n.specifiers.forEach(q => { const x = q.type === 'ImportDefaultSpecifier' ? 'default' : q.type === 'ImportNamespaceSpecifier' ? null : q.imported.name; if (x && !exporta.get(g).has(x) && !exporta.get(g).has('*')) fuera.push(`${f}:${n.loc.start.line} importa «${x}» de ${m}, que no lo exporta`); }); } }
  const vistos = new Set(), usa = (n, S) => { if (GLOB.has(n.name) || S.some(s => s.has(n.name))) return; const k = f + n.name; if (vistos.has(k)) return; vistos.add(k); fuera.push(`${f}:${n.loc.start.line} usa «${n.name}» sin declararlo`); };
  const pats = (p, S) => { if (!p) return; if (p.type === 'AssignmentPattern') { pats(p.left, S); ve(p.right, S); } else if (p.type === 'ObjectPattern') p.properties.forEach(q => { if (q.type === 'RestElement') pats(q.argument, S); else { if (q.computed) ve(q.key, S); pats(q.value, S); } }); else if (p.type === 'ArrayPattern') p.elements.forEach(q => pats(q, S)); else if (p.type === 'RestElement') pats(p.argument, S); else if (p.type === 'MemberExpression') ve(p, S); };
  const ve = (n, S) => {
    if (!n) return; if (Array.isArray(n)) { n.forEach(q => ve(q, S)); return; }
    switch (n.type) {
      case 'Identifier': usa(n, S); return; case 'MemberExpression': ve(n.object, S); if (n.computed) ve(n.property, S); return;
      case 'Property': if (n.computed) ve(n.key, S); ve(n.value, S); return; case 'PropertyDefinition': case 'MethodDefinition': if (n.computed) ve(n.key, S); ve(n.value, S); return;
      case 'LabeledStatement': ve(n.body, S); return; case 'BreakStatement': case 'ContinueStatement': case 'ImportDeclaration': case 'ExportAllDeclaration': case 'MetaProperty': case 'Literal': case 'TemplateElement': case 'PrivateIdentifier': return;
      case 'ExportNamedDeclaration': if (n.declaration) ve(n.declaration, S); else if (!n.source) n.specifiers.forEach(q => usa(q.local, S)); return;
      case 'VariableDeclarator': pats(n.id, S); ve(n.init, S); return;
      case 'AssignmentExpression': if (/Pattern$/.test(n.left.type)) { const s = new Set(); patron(n.left, s); for (const x of s) usa({ name: x, loc: n.left.loc }, S); pats(n.left, S); } else ve(n.left, S); ve(n.right, S); return;
      case 'BlockStatement': case 'StaticBlock': { const s = new Set(); bloque(n.body, s); ve(n.body, [s, ...S]); return; }
      case 'SwitchStatement': { ve(n.discriminant, S); const s = new Set(); n.cases.forEach(c => bloque(c.consequent, s)); n.cases.forEach(c => { ve(c.test, [s, ...S]); ve(c.consequent, [s, ...S]); }); return; }
      case 'ForStatement': case 'ForInStatement': case 'ForOfStatement': { const s = new Set(), i = n.init || n.left; if (i?.type === 'VariableDeclaration') i.declarations.forEach(d => patron(d.id, s)); const Z = [s, ...S]; ve(n.init || n.left, Z); ve(n.test, Z); ve(n.update, Z); ve(n.right, Z); ve(n.body, Z); return; }
      case 'CatchClause': { const s = new Set(); patron(n.param, s); ve(n.body, [s, ...S]); return; }
      case 'ClassDeclaration': case 'ClassExpression': { const s = new Set(); if (n.id) s.add(n.id.name); ve(n.superClass, S); ve(n.body.body, [s, ...S]); return; }
      case 'FunctionDeclaration': case 'FunctionExpression': case 'ArrowFunctionExpression': { const s = new Set(); if (n.id) s.add(n.id.name); n.params.forEach(p => patron(p, s)); if (n.body.type === 'BlockStatement') { hoist(n.body.body, s); bloque(n.body.body, s); } const Z = [s, ...S]; n.params.forEach(p => pats(p, Z)); if (n.body.type === 'BlockStatement') ve(n.body.body, Z); else ve(n.body, Z); return; }
    }
    for (const k in n) if (k !== 'type' && k !== 'loc' && k !== 'start' && k !== 'end') { const v = n[k]; if (v && typeof v === 'object') ve(v, S); }
  };
  ve(t.body, [top]);
}
if (args.includes('--sobra')) {
  const usado = new Map(archivos.map(f => [f, new Set()])), dinamico = new Set();
  for (const [, t] of ast) { for (const n of t.body) if ((n.type === 'ImportDeclaration' || n.type === 'ExportNamedDeclaration') && n.source?.value.startsWith('./')) { const u = usado.get(n.source.value.slice(2)); if (u) n.specifiers.forEach(q => u.add(q.type === 'ImportNamespaceSpecifier' ? '*' : (q.imported || q.local)?.name || 'default')); } (function mira(n) { if (!n || typeof n !== 'object') return; if (n.type === 'ImportExpression' && typeof n.source.value === 'string') dinamico.add(n.source.value.replace(/^\.\//, '')); for (const k in n) if (k !== 'loc') { const v = n[k]; if (v && typeof v === 'object') mira(v); } })(t); }
  const l = archivos.filter(f => !dinamico.has(f) && !usado.get(f).has('*')).map(f => [f, [...exporta.get(f) || []].filter(x => !usado.get(f).has(x))]).filter(([f, x]) => x.length && f !== 'main.js'); console.log(l.map(([f, x]) => `${f}: ${x.join(' ')}`).join('\n') + `\n${l.reduce((a, [, x]) => a + x.length, 0)} exportaciones sin usar fuera de su archivo\n`);
}
// Las piezas de todos los libros van al mismo cajón: si dos se llaman igual, sale la del libro que cargue antes.
// (Lo de «cosas» se pide por su puerta, con cosa(), y el pueblo siempre va primero: ahí no hay duda.)
{
  const duena = new Map(), APARTE = ['lejos', 'figuras'];
  for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.bin') && !APARTE.includes(f.slice(0, -4)))) {
    // Solo hace falta la portada, que va sin prensar detrás del gzip: ver src/prensa.js.
    const b = gunzipSync(fs.readFileSync(path.join(DIR, f))), n = b.readUInt32LE(0), h = b.subarray(4 + n), L = JSON.parse(h.subarray(8, 8 + h.readUInt32LE(4)).toString('utf8'));
    for (const id of Object.keys(L)) if (id !== '$') { if (duena.has(id) && !(duena.get(id) === 'cosas.bin' && f === 'pueblo.bin')) fuera.push(`la pieza «${id}» está en ${duena.get(id)} y en ${f}`); else duena.set(id, f); }
  }
  // Y las que se piden por su nombre tienen que estar en alguno.
  if (duena.size) for (const f of archivos) for (const m of fs.readFileSync(path.join(DIR, f), 'utf8').matchAll(/\b(?:pieza|siembra)\('([a-z0-9_]+)'(?!\s*\+)/gi)) if (!duena.has(m[1])) fuera.push(`${f} pide la pieza «${m[1]}» y no está en ningún libro`);
}
console.log(fuera.length ? fuera.join('\n') + `\n${fuera.length} avisos` : `Todos los nombres existen (${archivos.length} archivos)`);
