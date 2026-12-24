// Los fondos de la carga son fotos del propio horno, con el mismo encuadre que la portada:
//   node tools/look.mjs shots/fondos tools/fondos.mjs --par=2 && sh tools/fondos.sh
// La propia pantalla de carga se quita de en medio: si no, sale en la foto.
const quieto = `document.getElementById('boot')?.remove();const m=await import('./src/oficio.js');const g=game;const S0=JSON.parse(JSON.stringify(g.S));`;
const solo = `m.sinAsas();g.step(1.6);g.pan.root.visible=false;const P=g.PORTADA;P.F.paso=()=>{};`;
const lit = quieto + `localStorage.setItem('pantastic-s0',JSON.stringify({v:1,S:S0,hist:[]}));g.portada();g.step(3);${solo}P.T.g.parent.visible=false;g.step(2.2);`;
const frio = quieto + `g.portada();g.step(.14);g.pan.root.visible=false;g.step(.04);`;
const U = { q: 'rich&up&day=6&tomas', wait: 80 }, H = { w: 1600, h: 900 }, V = { w: 430, h: 932, dpr: 1.5, touch: true };
export default [{ name: 'horno-h', ...U, ...H, code: lit }, { name: 'horno-v', ...U, ...V, code: lit }, { name: 'vela-h', ...U, ...H, code: frio }, { name: 'vela-v', ...U, ...V, code: frio }];
