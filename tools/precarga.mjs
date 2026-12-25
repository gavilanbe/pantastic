// Le dice al navegador, desde la propia página, todo lo que va a hacer falta para arrancar, para que lo pida de una vez
// y no un módulo detrás de otro. Reescribe en index.html lo que hay entre las dos marcas.
//   node tools/precarga.mjs            lo pone al día
//   node tools/precarga.mjs --mira     solo comprueba que lo está (sale con error si no)
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const raiz=fileURLToPath(new URL('../',import.meta.url)),pag=path.join(raiz,'index.html'),A='<!-- precarga: node tools/precarga.mjs -->',Z='<!-- /precarga -->';
const mapa=JSON.parse(fs.readFileSync(pag,'utf8').match(/<script type="importmap">(.*?)<\/script>/)[1]).imports;
const resuelve=(de,q)=>{for(const [k,v] of Object.entries(mapa))if(q===k||k.endsWith('/')&&q.startsWith(k))return path.normalize(v+q.slice(k.length));return q.startsWith('.')?path.normalize(path.join(path.dirname(de),q)):null;};
const sin=t=>t.replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'');
// En orden de cercanía a la entrada; los de three van delante, que son los más grandes y los piden todos.
const vistos=new Set(['src/main.js']),fila=['src/main.js'],libros=new Set();
while(fila.length){const f=fila.shift(),t=sin(fs.readFileSync(path.join(raiz,f),'utf8'));
  for(const m of t.matchAll(/(?:^|[;\n}])\s*(?:import|export)\s*(?:[\w*{}\s,$]+from\s*)?['"]([^'"]+)['"]/g)){const d=resuelve(f,m[1]);if(d&&!vistos.has(d)){if(!fs.existsSync(path.join(raiz,d)))throw Error(`${f} pide ${d}, que no existe`);vistos.add(d);fila.push(d);}}
  // Los libros que se abren al cargar el módulo, no los que esperan a que se llegue a su zona.
  for(const m of t.matchAll(/^(?!.*=>.*(?:libro|traer)\().*await (?:libro|traer)\('([\w]+)'\)/gm))libros.add(m[1]);
  for(const m of t.matchAll(/^(?:const|let)[^\n]*?= *await Promise\.all\(\[([^\]]*)\]\.map\(libro\)/gm))for(const q of m[1].matchAll(/'(\w+)'/g))libros.add(q[1]);
  for(const m of t.matchAll(/pide\(donde\('(\w+)'\)\)/g))libros.add(m[1]);
}
libros.add('lejos');
const js=[...vistos].filter(f=>f!=='src/main.js'),orden=[...js.filter(f=>f.includes('three/build')),'src/main.js',...js.filter(f=>!f.includes('three/build'))];
for(const l of libros)if(!fs.existsSync(path.join(raiz,'src',l+'.bin')))throw Error('No está el libro '+l);
// Los libros se piden con fetch y los recoge `adelanto()` (src/prensa.js): con <link rel=preload as=fetch> Safari no los reconoce y los baja dos veces.
const lineas=[A,`<script>__ADELANTO__=Object.fromEntries(${JSON.stringify([...[...libros].map(l=>`src/${l}.bin`),'src/previews.json'])}.map(u=>[u.match(/(\\w+)\\.(bin|json)/)[1],fetch(u,{priority:'low'}).catch(()=>null)]))</script>`,...orden.map(f=>`<link rel="modulepreload" href="${f}">`),Z];
const era=fs.readFileSync(pag,'utf8'),i=era.indexOf(A),j=era.indexOf(Z),sale=i<0?era.replace('</head>',lineas.join('\n')+'\n</head>'):era.slice(0,i)+lineas.join('\n')+era.slice(j+Z.length);
if(process.argv.includes('--mira')){if(sale!==era){console.error('La precarga de index.html no está al día: node tools/precarga.mjs');process.exit(1);}console.log('Precarga al día');}
else{fs.writeFileSync(pag,sale);console.log(`${orden.length} módulos y ${libros.size} libros: ${[...libros].join(' ')}`);}
