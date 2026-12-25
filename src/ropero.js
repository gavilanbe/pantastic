// Viste a cada figura: qué cuerpo usa, qué capas lleva y de qué color va.
import { THREE, mat, mesh, G } from './gfx.js';
import { figura } from './figura.js';

const claro = (c, k = .25) => '#' + new THREE.Color(c).lerp(new THREE.Color('#fff6e4'), k).getHexString();
const oscuro = (c, k = .3) => '#' + new THREE.Color(c).lerp(new THREE.Color('#4a2230'), k).getHexString();

const TOCADO = { gorro: '#fffaf0', panuelo: '#d9402f', gorra: '#d8c4a0', boina: '#3d3550', paja: '#ecd08a', flor: '#ff9ac1', lazo: '#ff7b9c' };
function capas(L) {
  const isart = L.who === 'isart', g = [];
  if (isart) { if (L.beard !== 'nada') g.push('barba:' + (L.beard || 'corta')); }
  else g.push('pelo:' + (L.hair || 'melena'));
  if (L.acc) g.push('head:' + L.acc);
  if (L.glasses && L.glasses !== 'nada') g.push('gafas:' + L.glasses);
  return g;
}
/** Le cambia la ropa a quien ya está en escena: ni la postura ni lo que hacía se enteran. */
export function reviste(F, L) { const g = capas(L); for (const k of [...F.mallas.keys()]) if (/^(pelo|barba|head|gafas):/.test(k) && !g.includes(k)) F.quita(k); for (const k of g) F.pon(k); tinta(F, L); F.L = L; }
function humano(L) { return tinta(figura(L.who === 'isart' ? 'isart' : 'pan', capas(L)), L); }
function tinta(F, L) {
  const isart = L.who === 'isart', u = F.u, pelo = L.hairC || '#33211c', peto = L.peto || '#5f8fc4', tee = L.tee || '#fbf3e3';
  F.pinta('piel', L.skin || '#f4cfae', null, { rug: .72 });
  F.pinta('pelo', pelo, claro(pelo, .2), { rug: .5, tejido: 'pelo' });
  F.pinta('extra', L.beardC || '#7a5238', oscuro(L.beardC || '#7a5238', .16), { rug: .8, tejido: 'pelo' });
  F.pinta('camiseta', tee, L.stripes ? '#e2664f' : claro(tee, .6), { rug: .92, tejido: L.stripes ? 'raya' : 'liso', paso: 15 });
  F.pinta('peto', peto, claro(peto, .42), { rug: .9, tejido: 'vaquero' });
  F.pinta('delantal', '#fff5e0', '#d5362f', { rug: .95, tejido: 'liso' });
  F.pinta('acento', '#d5362f', null, { rug: .8 });
  F.pinta('zapato', L.shoe || '#fdf8ee', L.shoe && L.shoe !== '#fdf8ee' ? claro(L.shoe, .75) : '#efe0c4', { rug: .7 });
  F.pinta('suela', '#fffaf0', null, { rug: .8 });
  F.pinta('metal', '#f0b53c', null, { rug: .28, met: .75 });
  F.pinta('pan', '#cf7f31', '#f0b862', { rug: .7, suave: true });
  const t = L.capC && L.acc === 'gorra' ? L.capC : TOCADO[L.acc];
  F.pinta('extra2', L.glasses === 'rojas' && !L.acc ? '#c9455a' : t || '#c9455a', L.acc === 'panuelo' ? '#fff1dc' : null, { rug: .85, tejido: L.acc === 'paja' ? 'paja' : 'liso' });
  u.uOjo.value.set(.40, .02, .112, .185); u.uOjo2.value.set(0, isart ? 0 : 1, .55, -.07);
  u.uColOjo.value.set('#24130f'); u.uColIris.value.set('#94552c'); u.uColCeja.value.set(L.browC || pelo);
  u.uCeja2.value.set(isart ? .13 : .115, isart ? .036 : .026, .375, .55);
  u.uBoca2.value.set(-.315, isart ? .13 : .135, 0, 0); u.uMej.value.set(isart ? .45 : .62, .64, -.16, .19);
  u.uColMej.value.set('#ec8263'); u.uColLab.value.set(isart ? '#7a3a2c' : '#a6433a');
  return F;
}

// ---------- animales ----------
const PAT = { raya: ['raya', 13], punto: ['punto', 24], cuadros: ['cuadros', 12], rombos: ['rombos', 13], liso: ['liso', 14] };
/** Rasgos de cara por especie: dónde van los ojos, de qué tamaño y qué boca tienen. */
const CARA = {
  oveja: { ojo: [.375, .02, .100, .150], iris: .35, boca: [-.47, .115], mej: [.6, .60, -.22, .17], ceja: [.085, .022, .30] },
  tejon: { ojo: [.375, .06, .088, .130], iris: .3, blanco: 1, boca: [-.43, .16], mej: [.35, .66, -.20, .18], ceja: [.135, .040, .335] },
  liebre: { ojo: [.42, .03, .100, .185], iris: .4, boca: [-.40, .10], dientes: 2, mej: [.55, .62, -.20, .17], ceja: [.095, .024, .385] },
  rana: { ojo: [.54, .425, .118, .165], iris: .2, blanco: 1, boca: [-.115, .56], mej: [.55, .82, -.02, .17], ceja: [0, 0, 0], sonrisa: .32 },
  erizo: { ojo: [.40, .03, .112, .185], iris: .45, boca: [-.34, .10], mej: [.75, .64, -.17, .18], ceja: [.08, .020, .345] },
  zorro: { ojo: [.40, .06, .100, .165], iris: .55, inc: .16, boca: [-.38, .13], mej: [.4, .64, -.15, .16], ceja: [.095, .024, .36] },
  buho: { ojo: [.43, .03, .175, .205], iris: 1, blanco: 0, boca: [0, 0], mej: [.0, .7, -.3, .1], ceja: [0, 0, 0] },
  raton: { ojo: [.40, .035, .100, .160], iris: .35, boca: [-.345, .10], dientes: 2, mej: [.65, .64, -.17, .17], ceja: [.08, .020, .325] },
};
const PERSONA = { lana: ['lana'], tejo: ['tejo'], lenador: ['tejo'], brinco: ['brinco'], chispa: ['gorra'], charca: ['charca'], pua: ['pua'], espino: ['espino'], zarza: ['zarza'], trasto: ['trasto'], brasa: ['brasa'], ulular: ['ulular'], leva: ['leva'], pipa: ['pipa'], miga: ['miga', 'miga'] };
function animal(L) {
  const sp = L.sp, id = L.persona, F = figura(sp, [...new Set(PERSONA[id] || (L.acc === 'lazo' && sp === 'raton' ? ['pipa'] : L.acc === 'lazo' && sp === 'erizo' ? ['pua'] : L.acc === 'gorra' && sp === 'liebre' ? ['gorra'] : L.acc === 'cinta' && sp === 'liebre' ? ['brinco'] : []))]);
  const C = CARA[sp], u = F.u, [tej, paso] = PAT[L.pat] || PAT.liso, fur = L.fur, skin = L.skin, shirt = L.shirt;
  const vaquero = '#5f7fa8';
  // Piel y pelaje: qué color manda en cada especie.
  if (sp === 'oveja') { F.pinta('piel', skin, null, { rug: .8 }); F.pinta('pelo', fur, null, { rug: 1, tejido: 'lana' }); F.pinta('oscuro', '#5b3b38', null, { rug: .6 }); F.pinta('oreja', '#f0a295', null, { rug: .85 }); }
  else if (sp === 'tejon') { F.pinta('piel', skin, oscuro(fur, .30), { rug: .86 }); F.pinta('oscuro', '#2f2230', null, { rug: .35 }); F.pinta('oreja', '#e9b9a8', null, { rug: .9 }); F.pinta('peto', id === 'lenador' ? '#4c6079' : '#6b5a4a', null, { rug: .95 }); }
  else if (sp === 'liebre') { F.pinta('piel', fur, skin, { rug: .85, suave: true }); F.pinta('oreja', '#f3a99b', null, { rug: .8 }); F.pinta('blanco', '#fffaf0', null, { rug: 1, tejido: 'lana' }); F.pinta('peto', id === 'chispa' ? vaquero : '#fff4df', id === 'chispa' ? null : shirt, { rug: .9 }); }
  else if (sp === 'rana') { F.pinta('piel', fur, skin, { rug: .52 }); F.pinta('peto', vaquero, claro(vaquero, .3), { rug: .9 }); F.pinta('blanco', '#fffaf0', null, { rug: .9 }); }
  else if (sp === 'erizo') { F.pinta('piel', skin, null, { rug: .8 }); F.pinta('pelo', oscuro(fur, .12), claro(fur, .62), { rug: .8, suave: true }); F.pinta('oscuro', '#3a2527', null, { rug: .35 }); F.pinta('oreja', '#f0a295', null, { rug: .85 }); F.pinta('zapato', '#d8412f', '#fff0d8', { rug: .32 }); F.pinta('blanco', '#fffaf0', null, { rug: .95 }); }
  else if (sp === 'zorro') { F.pinta('piel', fur, skin, { rug: .84 }); F.pinta('pelo', fur, skin, { rug: .92, tejido: 'liso' }); F.pinta('oscuro', '#43282c', null, { rug: .6 }); F.pinta('oreja', '#5d3432', null, { rug: .9 }); F.pinta('blanco', '#fff8ea', null, { rug: .95 }); }
  else if (sp === 'buho') { F.pinta('piel', fur, claro(skin, .2), { rug: .9, tejido: 'pluma' }); F.pinta('blanco', skin, null, { rug: .95 }); F.pinta('extra', '#eea63a', null, { rug: .5 }); }
  else if (sp === 'raton') { F.pinta('piel', fur, skin, { rug: .86, suave: true }); F.pinta('oreja', '#f2a79c', null, { rug: .78 }); }
  F.pinta('camiseta', shirt, L.shirtB || (tej === 'liso' ? claro(shirt, .55) : claro(shirt, .62)), { rug: .93, tejido: tej, paso });
  F.pinta('metal', '#e9b949', null, { rug: .3, met: .75 });
  F.pinta('delantal', '#fff6e4', sp === 'rana' ? '#7fb35a' : shirt, { rug: .95 });
  F.pinta('acento', shirt, claro(shirt, .7), { rug: .88 });
  F.pinta('extra2', L.capC || shirt, claro(L.capC || shirt, .7), { rug: .88 });
  F.pinta('cuero', '#9a5a33', '#b97a48', { rug: .7 });
  if (id === 'lana') { F.pinta('acento', '#c43f56', '#ffd9c9', { rug: 1, tejido: 'lana' }); F.pinta('extra', '#d8334f', null, { rug: .3 }); F.pinta('camiseta', '#f0c9b4', null, { rug: 1, tejido: 'lana' }); }
  if (id === 'tejo') { F.pinta('camiseta', '#7fa06a', '#dfe7c4', { rug: .95, tejido: 'cuadros', paso: 12 }); F.pinta('extra2', '#41664a'); F.pinta('cuero', '#8a5230', '#a96d40', { rug: .72 }); }
  if (id === 'lenador') F.pinta('cuero', '#5a4336', '#765a48', { rug: .8 });
  if (id === 'brinco') F.pinta('acento', '#ff6b3d', '#fff2d8', { rug: .9 });
  if (id === 'charca') { F.pinta('camiseta', '#fffaf0', '#e4ddcc', { rug: .95 }); F.pinta('delantal', '#fff6e4', '#6fae4f', { rug: .95 }); F.pinta('acento', '#e2563f'); F.pinta('peto', '#4b6b7d'); }
  if (id === 'pua') { F.pinta('acento', '#f0653f'); F.pinta('camiseta', '#ffce54', '#fff3cf', { rug: .95, tejido: 'punto', paso: 24 }); }
  if (id === 'espino') { F.pinta('pelo', '#8d8686', '#f3eee6', { rug: .85, suave: true }); F.pinta('camiseta', '#6d7d8f', '#cfd8de', { rug: .95, tejido: 'cuadros', paso: 13 }); }
  if (id === 'zarza') { F.pinta('camiseta', '#3f66ad', '#ffd98a', { rug: .93 }); F.pinta('acento', '#f2b23c', '#fff1cf'); F.pinta('extra2', '#3f66ad', '#ffd98a'); F.pinta('cuero', '#a5653a', '#c98550', { rug: .62 }); }
  if (id === 'trasto') { F.pinta('acento', '#e0a03a'); F.pinta('extra2', '#583f71', '#e0a03a'); }
  if (id === 'ulular') { F.pinta('acento', '#d6493c'); F.pinta('camiseta', '#7b5ea7', '#e9b7a0', { rug: .95, tejido: 'rombos', paso: 11 }); }
  if (id === 'leva') F.pinta('camiseta', shirt, claro(shirt, .6), { rug: .95 });
  if (id === 'pipa') F.pinta('acento', '#f0653f');
  if (id === 'miga') { F.pinta('acento', '#d5362f', '#fff1dc'); F.pinta('delantal', '#fff5e0', '#d5362f', { rug: .95 }); }
  u.uOjo.value.set(...C.ojo); u.uOjo2.value.set(C.blanco || 0, L.lash ? 1 : 0, C.iris, C.inc || -.05);
  u.uColOjo.value.set('#24130f'); u.uColIris.value.set(L.iris || (sp === 'buho' ? '#e8a52c' : sp === 'zorro' ? '#9a6420' : '#8a4c2a'));
  u.uColCeja.value.set(sp === 'tejon' ? '#2a2028' : id === 'espino' ? '#fff8ea' : oscuro(sp === 'oveja' ? skin : fur, .55));
  const serio = L.brow === 'serio';
  u.uCeja2.value.set(C.ceja[0], C.ceja[1] * (serio ? 1.25 : 1), C.ceja[2], .5);
  u.uBoca2.value.set(C.boca[0], C.boca[1], C.dientes || 0, 0); u.uMej.value.set(...C.mej);
  u.uColMej.value.set(sp === 'rana' ? '#e8a24a' : '#ec8263'); u.uColLab.value.set(sp === 'rana' ? '#4c6a34' : sp === 'tejon' ? '#4a3038' : oscuro(skin, .62));
  F.C = C; return F;
}
/** Lo que la cabeza o la cadera tapaban y, suelto, se vería vacío. */
const RELLENO = {
  tejo: (g) => mesh(G.sph(1, 24, 14), mat('#2c4934', { rough: .95 }), { parent: g, p: [0, -.035, -.02], s: [.30, .075, .33] }),
  charca: (g) => { mesh(G.cyl(.158, .150, .115, 28), mat('#fff6e4', { rough: .95 }), { parent: g, p: [0, -.115, -.01] }); mesh(G.cyl(.161, .160, .024, 28), mat('#6fae4f', { rough: .9 }), { parent: g, p: [0, -.145, -.01] }); mesh(G.sph(.17, 20, 12), mat('#fffaf0', { rough: .95 }), { parent: g, p: [0, .02, 0] }); },
  zarza: (g) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -.02, -.10], [.01, .16, -.095], [0, .34, -.03], [0, .36, .01], [-.01, .18, .09], [0, -.02, .10]].map(p => new THREE.Vector3(...p))), 30, .011, 7), mat('#8a5230', { rough: .75 }), { parent: g }),
};
/** Lo que un vecino puede dejarse olvidado, suelto y con su centro en el origen. */
export function prenda(L) {
  const F = animal(L), g = new THREE.Group(), d = new THREE.Group(), c = new THREE.Box3(), v = new THREE.Vector3(); for (const k of [...F.mallas.keys()]) F.quita(k); F.pon(PERSONA[L.persona][0] + '*');
  const m = [...F.mallas.values()][0], p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) c.expandByPoint(v.fromBufferAttribute(p, i).multiplyScalar(F.f.escala)); d.position.copy(c.getCenter(v)).negate(); d.add(F.root); g.add(d); RELLENO[L.persona]?.(g);
  const pesos = new Map(), { skinIndex: a, skinWeight: b } = m.geometry.attributes; for (let i = 0; i < a.count; i++) for (const e of ['X', 'Y', 'Z', 'W']) { const k = a['get' + e](i); pesos.set(k, (pesos.get(k) || 0) + b['get' + e](i)); }
  g.userData = { F, centro: c.getCenter(new THREE.Vector3()), hueso: [...pesos].sort((x, y) => y[1] - x[1])[0][0], talla: c.getSize(new THREE.Vector3()), suelta() { g.removeFromParent(); F.suelta(); } }; return g;
}
const _m = new THREE.Matrix4(), _p = new THREE.Vector3();
/** Dónde y cómo la lleva puesta alguien ahora mismo, con la postura que tenga. */
export function dondeVa(F, U, p, q, s) { const sk = [...F.mallas.values()][0].skeleton, h = U.userData.hueso; sk.bones[h].updateWorldMatrix(true, false); _m.multiplyMatrices(sk.bones[h].matrixWorld, sk.boneInverses[h]).decompose(_p, q, s); return p.copy(U.userData.centro).applyMatrix4(_m); }
/** Le quita esa prenda a quien la ha perdido, o se la devuelve. */
export function sinPrenda(F, L, si) { const g = PERSONA[L.persona][0]; F.quita(si ? g : g + '-').pon(si ? g + '-' : g); }
function abuela(L) {
  const F = figura('hogaza'), u = F.u;
  F.pinta('piel', '#eec3a0', null, { rug: .74 }); F.pinta('pelo', '#d9d3cf', null, { rug: .58, tejido: 'pelo' });
  F.pinta('camiseta', '#5c6f8e', '#f3e2c2', { rug: .95 }); F.pinta('acento', '#a8484a', '#f0c9a6', { rug: 1, tejido: 'lana' });
  F.pinta('delantal', '#f6e8cd', '#c4544a', { rug: .97 }); F.pinta('extra2', '#d5362f', '#fff1dc', { rug: .85 }); F.pinta('pan', '#c98443', '#e8bb78', { rug: .75, suave: true });
  F.pinta('zapato', '#9a5a5c', null, { rug: .95, tejido: 'lana' }); F.pinta('blanco', '#fff6e6', null, { rug: 1, tejido: 'lana' }); F.pinta('metal', '#e9b949', null, { rug: .3, met: .75 });
  u.uOjo.value.set(.385, .015, .098, .150); u.uOjo2.value.set(0, .55, .55, -.05); u.uColOjo.value.set('#2a1712'); u.uColIris.value.set('#94552c'); u.uColCeja.value.set('#c9beb8');
  u.uCeja2.value.set(.115, .028, .345, .55); u.uBoca2.value.set(-.335, .135, 0, 0); u.uMej.value.set(.62, .62, -.20, .20); u.uColMej.value.set('#e87f62'); u.uColLab.value.set('#9c4238'); u.uExt.value.z = 1;
  // Tía Molla: la misma cara de familia, con lunares y el mandil de los domingos.
  if (L.molla) { F.pinta('pelo', '#b9a9a4', null, { rug: .58, tejido: 'pelo' }); F.pinta('camiseta', '#8a5470', '#f6e3da', { rug: .95, tejido: 'punto', paso: 26 }); F.pinta('acento', '#d9a03a', '#f8e3ae', { rug: 1, tejido: 'lana' }); F.pinta('delantal', '#efe2ef', '#8a5470', { rug: .97 }); F.pinta('zapato', '#6d4a5c', null, { rug: .95 }); u.uColCeja.value.set('#8f7f7a'); u.uCeja2.value.set(.120, .034, .350, .62); }
  F.C = { sonrisa: L.molla ? .42 : .6 }; return F;
}
export function vestir(L) { const F = L.sp === 'hogaza' ? abuela(L) : L.sp === 'pan' ? humano(L) : animal(L); F.L = L; F.C ||= { sonrisa: .6 }; F.u.uBoca.value.set(0, 1, F.C.sonrisa ?? .55, 0); return F; }
