// Los siete recuerdos. Cuando alguien come su pan con su olor, el vapor levanta
// una escena en sombras: Hogaza con esa persona. Cada una tiene su gracia. Nadie
// dice nada; quien las ve seguidas, lo entiende.
import { THREE, G, scene, cam, clamp, lerp, Spring } from './gfx.js';
import { makeChar, releaseCharacter, HOGAZA_LOOK } from './chars.js';
import { NEIGH } from './data.js';
import { makeBread, releaseSprinkles } from './breads.js';
import { pieza } from './pueblo.js';
import { COSAS, escena, nace, muere, tinta, px, py, K } from './colgadero.js';
import { parrafo } from './bocadillos.js';
import { rueda } from './tomas.js';
import { RUIDO, conVaho, quitaVaho } from './vaho.js';
import { sfx, note, blip } from './audio.js';
import { TONOS } from './cinta.js';
import { OLOR_DE } from './olores.js';
import { reduced } from './feel.js';

const { sin, cos, PI, min, max, abs, random, hypot, exp } = Math, Y0 = 90, D90 = 1.32;
const e3 = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, bote = (t) => { t = clamp(t, 0, 1) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };

// ---------- los siete ----------
// luz, borde, tinta: el papel a contraluz. dice: lo que cuenta quien se acuerda.
export const RECUERDOS = {
  lana: {
    luz: '#fff0d2', borde: '#b48fd8', tinta: '#2b1638', sol: [-2.2, 1.92, .42], casi: 'Este olor… Con un mollete, hija. Con un mollete me da algo.',
    dice: ['Una tarde tu abuela me trajo molletes.', 'Al rato me trajo molletes.', 'Y antes de cenar, molletes.', 'Comimos molletes hasta Reyes. <b>Qué espléndida</b>, pensé.'],
    *acto(E) {
      const { H, V, T } = E; E.fondo('lana', 2.5, -2.0, .62, -.25); E.fondo('merengue', -3.4, -2.6, .8); E.pon(V, .78, -1); E.pon(H, -3.5, 1); H.tray = E.bandeja(H, 'mollete'); const pila = E.pila('mollete', .66, 0, .118); V.carga = pila; E.lleva(V, pila); V.carry = true; V.peso = .2;
      for (let v = 0; v < 3; v++) {
        E.dice(v); H.tray.visible = true; H.carry = true; yield* E.va(H, -.16, 2.3 + v * 1.0); H.act('give'); yield .16; H.tray.visible = false; H.carry = false; for (let i = 0; i < 4 + v; i++) { pila.mas(); note(v * 3 + i, .10); sfx('pop', { pitch: .8 + (v * 4 + i) * .07 }); yield .055; }
        /* Cada viaje pesa más: se le van la espalda atrás y las rodillas abajo. */ V.peso = .5 + .5 * v; V.pop(4); V.act(v === 1 ? 'doubt' : 'nod'); if (v === 2) V.act('susto'); yield v < 2 ? .42 : .3; if (v < 2) { yield* E.va(H, -3.4, 3.4 + v); yield .06; }
      }
      E.dice(3); E.sigue(function* () { yield* E.va(H, -2.4, 2.2); E.mira(H, 1); H.act('wave'); }()); pila.tiembla = 1; yield 1.1; pila.cae(); sfx('pop', { pitch: .6 }); yield 2.0;
    },
  },
  tejo: {
    luz: '#eefafc', borde: '#5e9cbc', tinta: '#152a3a', lluvia: 1, casi: 'Hmf. El olor, sí. El pan era otro. Más negro.',
    dice: ['Llovía a cántaros. Estaba plantada delante del molino.', '«¿Vienes a por harina?», le dije.', '«Eso digo yo», me dijo.', 'Hmf. Se llevó el saco. Y mi paraguas.'],
    *acto(E) {
      const { H, V } = E, mol = E.fondo('molino', 2.1, -2.8, .80, 0), as = [0, 1, 2, 3].map(i => { const a = pieza('aspa', { parent: E.g }); a.material = E.M.lejos; a.position.set(2.1, 3.02, -1.85); a.scale.setScalar(.72); a.r0 = i * PI / 2; return a; }); E.cada(() => as.forEach(a => { a.rotation.z = a.r0 - E.t * .8; }));
      E.pon(H, -.72, 1); E.pon(V, 4.4, -1); const par = E.paraguas(); let u = 0, s = 0; E.dice(0); E.cada(() => { const k = e3(u), x = (q) => q.x + sin(q.yaw) * .30; par.position.set(lerp(x(V), x(H), k), 1.10 + .14 * sin(PI * k) + .02 * sin(E.t * 9) * min(1, (u < .5 ? V : H).speed), .16); par.rotation.z = -.34 * sin(PI * k); }); yield 1.2; H.act('piensa'); yield .3;
      yield* E.va(V, .32, 2.0); E.dice(1); V.act('doubt'); yield 1.35; E.dice(2); H.act('niega'); yield .7; H.act('rie'); V.act('rie'); sfx('good'); yield 1.1;
      // El saco pasa de unos brazos a otros y pesa: a quien lo coge se le va el cuerpo. El paraguas va detrás, sin pedir permiso.
      const saco = E.cosa('harina', .60); saco.scale.setScalar(.001); E.cada(() => { const k = e3(s); saco.position.set(lerp(V.x + sin(V.yaw) * .36, H.x + sin(H.yaw) * .40, k), lerp(.62, .50, k) + .20 * sin(PI * k) + (s < 1 ? 0 : H.body.position.y), .16); saco.rotation.z = .3 * sin(PI * k); });
      V.act('give'); sfx('squish', { pitch: .7 }); E.tw(.18, k => saco.scale.setScalar(.60 * bote(k))); yield .20; H.act(null); H.carry = true; H.peso = .1; E.tw(.34, k => { s = k; }); yield .34; H.peso = 1.35; H.pop(-6); V.pop(3); sfx('thud', { v: .5, pitch: .8 }); yield .55;
      E.dice(3); E.mira(H, -1); yield .20; E.tw(.30, k => { u = k; }); sfx('whoosh', { v: .3, pitch: 1.3 }); yield .16; V.act('susto'); yield* E.va(H, -4.4, 1.6); V.act('look'); V.say('duda', 2); yield 1.3;
    },
  },
  brinco: {
    luz: '#fbffd8', borde: '#8fbf5a', tinta: '#1d3520', sol: [-2.9, 1.3, .40], casi: '¡Eso es! ¡Casi! ¡Le faltan semillas! ¡Muchas!',
    dice: ['¡Tu abuela daba la salida! ¡Preparados! ¡Listos!', '¡Y se fue a por agua!', '¡Cuarenta minutos agachado!', '¡Gané igual! <b>¡Solo quedaba yo!</b>'],
    *acto(E) {
      const { H, V } = E; for (const [p, x, z] of [['loma', -2.6, -5], ['loma2', 3.4, -5.4]]) { const m = E.fondo(p, x, z, .9); m.scale.y = .52; m.scale.z = .2; m.material = E.M.lomas; } E.fondo('merengue2', 3.6, -2.8, .85); E.fondo('hogazo', -3.9, -3, .72); E.meta(1.9); E.pon(V, .55, 1); E.pon(H, -.95, 1); const ban = E.bandera(); let alza = 1; V.agacha = 1; V.guion = (p, ch) => { const k = ch.agacha; if (!k) return; p.cr += .20 * k; p.lx += .95 * k; p.f0 += .9 * k; p.f1 += .5 * k; p.kx -= .75 * k; p.px += .012 * sin(E.t * 34) * k * (ch.temblor || 0); };
      E.cada(() => ban.position.set(H.x + .30, .78 + .55 * alza, .15)); E.cada(() => { ban.rotation.z = -.5 * (1 - alza) + .06 * sin(E.t * 5); });
      E.dice(0); yield 1.55; E.dice(1); H.act('piensa'); yield .75; E.tw(.3, k => { alza = 1 - k * .8; }); yield* E.va(H, -4.6, 1.9);
      E.dice(2); V.temblor = 1; E.tw(1.9, k => { E.sol(-2.9 + 5.9 * k, 1.3 + 1.35 * sin(PI * k)); E.oscuro(k > .8 ? (k - .8) * 2.4 : 0); }); const paj = E.pajaro(); E.cada(() => { const u = clamp((E.t - paj.t0) / .8, 0, 1); paj.position.set(lerp(2.8, V.x + .10, u), lerp(2.9, .66, u) + .25 * sin(PI * u), .1); paj.rotation.y = -.6; }); yield 2.05;
      E.dice(3); H.x = -4.2; E.sigue(E.va(H, -.75, 3)); yield .35; V.agacha = 0; paj.vuela(); V.act('gozo'); sfx('perfect'); yield 1.0; H.act('clap'); V.act('joy'); yield 1.3;
    },
  },
  charca: {
    luz: '#fff0c4', borde: '#e58a48', tinta: '#381a14', casi: 'Croac. Este olor pedía chapata.',
    dice: ['Me ayudaba con el potaje. Le echó sal.', 'Hablamos un rato. Le echó sal.', '«Le falta sal», dijo.', 'Nunca he vendido tanta agua. Croac.'],
    *acto(E) {
      const { H, V } = E; E.fondo('fonda', 2.4, -3.0, .72, -.15); E.fondo('hogazo2', -3.6, -3, .9); const olla = E.olla(.12), sal = E.salero(); E.pon(H, -.80, 1); E.pon(V, 1.16, -1); let k = 0; const M0 = new THREE.Vector3(), M1 = new THREE.Vector3(), pal = new THREE.Vector3(); H.manosA = [M0, M1];
      E.cada(() => { const a = k * .07 * sin(E.t * 26); M0.set(H.x + lerp(.30, .50, k), Y0 + lerp(.56, 1.04, min(1, k)) + a, .12); M1.set(H.x + .26, Y0 + .56, -.16); H.palmas[0].getWorldPosition(pal); sal.position.set(pal.x + .05, pal.y - Y0 + .04, pal.z + .06); sal.rotation.z = -.2 - 2.1 * min(1, k); if (k > .8 && random() < .8) E.grano(sal.position.x + .16, sal.position.y - .10); });
      const echa = function* (s) { E.tw(.2, q => { k = q; }); yield .22; for (let i = 0; i < s; i++) { sfx('tick', { v: .3, pitch: 1.6 }); yield .13; } E.tw(.2, q => { k = 1 - q; }); yield .24; };
      E.dice(0); yield .5; yield* echa(4); E.dice(1); H.say('talk', 1); V.act('rie'); yield .75; yield* echa(5); E.dice(2); V.act('nod'); yield .6; yield* echa(9); H.manosA = null; sal.visible = false; V.act('taste'); yield .75; V.act('susto'); V.pop(8); sfx('no'); E.dice(3); olla.borbota = 1; H.act('rie'); yield .7; V.act('gozo'); yield 1.7;
    },
  },
  pua: {
    luz: '#ffeccb', borde: '#cf7f45', tinta: '#34190f', ventana: 1, casi: 'Huele a cuando era pequeña. Pero aquello daba vueltas.',
    dice: ['Yo tenía tres años. Jugábamos al escondite.', 'Me metí en la artesa y conté hasta once muchas veces.', '«¿Y tú de dónde sales, fantasma?», me dijo.', '<b>Gané.</b>'],
    *acto(E) {
      const { H, V } = E; V.scale = .60; V.root.scale.setScalar(.60); const mesa = E.mesa(-1.42), art = E.artesa(1.15), masa = E.cosa('bocanada', .34); masa.position.set(-1.06, .80, .1); E.pon(H, -.45, 1); E.pon(V, .30, -1); let ojos = E.ojos(1.10, .64);
      E.dice(0); H.act('llora'); V.act('salta'); yield .45; E.mira(V, 1); yield* E.va(V, .86, 1.9); art.abre(1); sfx('knock', { v: .3 }); yield .12; E.tw(.34, k => { V.root.position.y = Y0 + .85 * sin(PI * k) * (1 - k * .3); V.x = lerp(.86, 1.15, k); }); yield .36; V.root.visible = false; art.abre(0); sfx('knock', { v: .4 });
      yield .25; E.dice(1); H.act(null); E.mira(H, -1); yield* E.va(H, -.56, 1.4); H.act('knead'); E.cada(() => { masa.scale.set(.34 + .05 * sin(E.t * 9), .22, .34); }); E.tw(2.1, k => { E.sol(-2.6 + 5.4 * k, 2.3 + .5 * sin(PI * k)); }); yield .8; art.abre(.32); ojos.visible = true; yield .75; ojos.visible = false; art.abre(0); yield .55;
      art.abre(1); V.root.visible = true; V.x = 1.15; sfx('poof'); sfx('fanfare', { v: .3 }); E.mira(V, -1); V.yaw = -D90; E.nube(1.15, .8, 34); E.tw(.3, k => { V.root.position.y = Y0 + .46 * bote(k); }); V.act('joy'); yield .08; H.act('susto'); E.mira(H, 1); E.dice(2); yield 1.5; H.act('rie'); yield 1.0; E.dice(3); V.act('dance'); H.act('clap'); yield 1.7;
    },
  },
  zarza: {
    luz: '#fff3dc', borde: '#7f93d6', tinta: '#161d42', sol: [-2.5, 1.95, .36], casi: 'Huele a carta recién cerrada. Y a nueces. No, nueces no lleva. Eso es lo que falta.',
    dice: ['Cada lunes me daba una carta.', 'Cada martes se la entregaba. Iba a su nombre.', '«¡Tengo carta!», decía, tan contenta.', 'Nunca le pregunté <b>qué se escribía</b>.'],
    *acto(E) {
      const { H, V } = E; E.fondo('bollo', -2.7, -2.3, .72, .2); E.fondo('merengue', 3.4, -3, .8); E.fondo('buzon', -1.75, -.5, 1); const c = E.cosa('carta', .27); let en = H; E.pon(H, -.75, 1); E.pon(V, .45, -1);
      E.cada(() => { if (en) c.position.set(en.x + sin(en.yaw) * .40, .66, .24); c.rotation.z = .08 * sin(E.t * 4); });
      for (let v = 0; v < 2; v++) {
        const pr = v ? 1.7 : 1; if (!v) E.dice(0); H.act('give'); yield .42 / pr; en = V; sfx('page'); V.act('nod'); yield .42 / pr; yield* E.va(V, 4.3, 3.0 * pr); E.tw(.62 / pr, k => { E.sol(-2.5 + 6.2 * k, 1.95 - 2.6 * k * k); E.oscuro(.55 * sin(PI * k)); }); yield .30 / pr; E.sol(-2.5, 1.95); if (!v) E.dice(1); yield* E.va(V, .45, 3.3 * pr);
        V.act('give'); yield .32 / pr; en = H; sfx('page', { pitch: 1.2 }); H.act('joy'); if (!v) { E.dice(2); yield 1.2; } else yield .7;
      }
      H.act('abraza'); E.dice(3); yield .7; E.mira(H, -1); yield* E.va(H, -2.0, .9); V.act('look'); yield 1.5;
    },
  },
  ulular: {
    luz: '#b9b4ff', borde: '#2f2b7c', tinta: '#0c0a26', estrellas: 1, sol: [-2.3, 2.0, .30, '#fff3c4'], casi: 'El aroma, sobresaliente. El pan, de otra asignatura. Era brioche.',
    dice: ['«¿Cómo se llama esa?» «La Polar, Hogaza.»', '«Qué bonita. ¿Y esa?» «La misma, Hogaza.»', 'Se la presenté cuarenta noches.', 'Nunca tuve <b>alumna más atenta</b>.'],
    *acto(E) {
      const { H, V } = E; E.fondo('ulular', 2.7, -2.6, .66, -.2); { const m = E.fondo('loma2', -3.2, -5, .9); m.scale.y = .5; m.scale.z = .2; } const tel = E.telescopio(-.05); E.pon(H, -.82, 1); E.pon(V, .95, -1); H.act('huele'); E.polar(.42, 2.08);
      E.dice(0); yield .9; H.act('senala'); E.brilla(); note(8, .12); yield .5; V.act('nod'); V.say('talk', .6); yield .85; E.dice(1); H.act('taste'); yield .55; H.act('senala'); E.brilla(); note(8, .12); yield .5; V.act('nod'); yield .75;
      E.dice(2); for (let i = 0; i < 4; i++) { E.tw(.42, k => E.sol(-3.6 + 7.4 * k, 1.2 + 1.0 * sin(PI * k))); yield .14; H.act('senala'); E.brilla(); note(8, .10); yield .30; }
      E.dice(3); tel.quita(); E.sigue(E.va(V, .02, .9)); yield .75; V.act('abraza'); E.mira(H, 1); E.brilla(); yield 1.9;
    },
  },
};

// ---------- el teatrillo ----------
/** Espera justo un fotograma. */
const cuadro = () => { let n = 0; return () => n++ > 0; };
const VS = 'varying vec2 vP;varying vec3 vN,vV;void main(){\n#ifdef USE_INSTANCING\nvec4 m=modelMatrix*instanceMatrix*vec4(position,1.);\n#else\nvec4 m=modelMatrix*vec4(position,1.);\n#endif\nvP=vec2(m.x,m.y-90.);vec4 v=viewMatrix*m;vN=normalize(normalMatrix*normal);vV=-v.xyz;gl_Position=projectionMatrix*v;}';
function monta(id, T) {
  const D = RECUERDOS[id], g = new THREE.Group(), tira = [], pasos = new Set(), tws = new Set(), hilos = new Set(); g.position.y = Y0; scene.add(g);
  const luz = new THREE.Color(D.luz), borde = new THREE.Color(D.borde), tintaC = new THREE.Color(D.tinta), S = D.sol || [0, 0, 0], U = { uLuz: { value: luz }, uBorde: { value: borde }, uTinta: { value: tintaC }, uT: { value: random() * 50 }, uSol: { value: new THREE.Vector4(S[0], S[1], S[2] || .4, D.sol ? 1 : 0) }, uSolC: { value: new THREE.Color(S[3] || '#fffdf2') }, uEst: { value: D.estrellas || 0 }, uPolar: { value: new THREE.Vector4(0, 0, 0, 0) }, uLluvia: { value: D.lluvia || 0 }, uOsc: { value: 0 }, uVent: { value: D.ventana || 0 } };
  const sm = (k, o = {}) => { const m = new THREE.ShaderMaterial({ uniforms: { ...U, uK: { value: k } }, vertexShader: VS, fragmentShader: 'uniform vec3 uLuz,uBorde,uTinta;uniform float uK,uOsc;varying vec3 vN,vV;void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),3.6);vec3 c=uK<=1.?mix(uTinta*.72,uBorde,uK):mix(uBorde,uLuz,uK-1.);c+=uLuz*f*.46*max(0.,1.-uK*1.7);c*=1.-uOsc*.5;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}', side: THREE.DoubleSide, ...o }); tira.push(m); return m; };
  const M = { cerca: sm(0), lejos: sm(.56), lomas: sm(1.30), monte: sm(.10), suelo: sm(1, { fragmentShader: 'uniform vec3 uTinta;uniform float uOsc;void main(){gl_FragColor=vec4(uTinta*(.62-.2*uOsc),1.);\n#include <colorspace_fragment>\n}' }) }, caja = (geo, m = M.cerca, p, en = g) => { const q = new THREE.Mesh(geo, m); if (p) q.position.set(...p); q.castShadow = q.receiveShadow = false; en.add(q); return q; };
  // El papel, con el vapor subiendo por detrás.
  const pared = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: `uniform vec3 uLuz,uBorde,uTinta,uSolC;uniform vec4 uSol,uPolar;uniform float uT,uEst,uOsc,uVent;varying vec2 vP;${RUIDO}
    void main(){ vec2 p=vP*.605; p.y+=.474; vec2 q=p*vec2(.52,.60)+vec2(0.,-uT*.10); float a=nube(q+vec2(nube(q*1.6+uT*.03),nube(q*1.3-uT*.04))*.9), b=nube(p*1.25+vec2(uT*.05,-uT*.26));
      float d=length((p-vec2(0.,1.25))*vec2(.34,.50)), l=smoothstep(1.30,.06,d+(a-.5)*.85); vec3 c=mix(uBorde,uLuz,l); c=mix(c,mix(uBorde,uTinta,.45),smoothstep(1.0,2.1,d)); c*=.90+.20*b;
      if(uEst>0.){ for(int i=0;i<2;i++){ vec2 g=p*(2.2+float(i)*1.7)+float(i)*4.3, f=floor(g), r=fract(g)-.5; float h=hz(f); vec2 o=(vec2(hz(f+3.1),hz(f+7.7))-.5)*.62; float e=length(r-o); c=mix(c,vec3(1.,.96,.84),smoothstep(.055+.05*h,.012,e)*step(.5,h)*(.62+.38*sin(uT*(1.+h*3.)+h*40.))*uEst*smoothstep(.5,1.3,p.y)); }
        vec2 v=p-uPolar.xy; float e=length(v), k=uPolar.w; float ra=max(0.,1.-abs(v.x)*26.)*exp(-abs(v.y)*(5.-2.6*k))+max(0.,1.-abs(v.y)*26.)*exp(-abs(v.x)*(5.-2.6*k)); c+=vec3(1.,.95,.80)*(smoothstep(.075+.05*k,.02,e)+ra*(.35+.9*k)+exp(-e*5.)*.5*k)*uPolar.z; }
      if(uVent>0.){ vec2 w=abs(p-vec2(-.15,1.95))-vec2(1.05,.78); float m=max(w.x,w.y); vec2 z=abs(p-vec2(-.15,1.95)); float cr=min(z.x,z.y); vec3 mu=mix(uBorde,uTinta,.42)*(.92+.16*b); c=mix(c*1.06,mu,smoothstep(-.02,.02,m)); c=mix(c,mix(uTinta,uBorde,.15),smoothstep(.13,.10,abs(m-.03))); c=mix(c,mix(uTinta,uBorde,.15),smoothstep(.05,.03,cr)*step(m,0.)); c+=uLuz*.20*exp(-max(m,0.)*2.2)*step(0.,m); if(uSol.w>0.&&m<0.){ float s=length(p-uSol.xy)-uSol.z; c=mix(c,uSolC,smoothstep(.03,-.03,s)*step(.05,cr)); } }
      else { float s=length(p-uSol.xy)-uSol.z; c=mix(c,uSolC,smoothstep(.03,-.03,s)*uSol.w); c+=uSolC*exp(-max(s,0.)*3.2)*.20*uSol.w; }
      c=min(c,vec3(1.05))*.90; c=mix(c,uTinta,uOsc*.62); gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` });
  tira.push(pared); const plano = new THREE.PlaneGeometry(40, 26); tira.push(plano); caja(plano, pared, [0, 3, -6]);
  // El vapor de delante, la lluvia y el suelo donde se escribe.
  const del = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, transparent: true, depthWrite: false, fragmentShader: `uniform vec3 uLuz;uniform float uT,uLluvia,uOsc;varying vec2 vP;${RUIDO}
    void main(){ vec2 p=vP; float n=nube(p*vec2(.55,.7)+vec2(uT*.06,-uT*.17)+nube(p*.9-uT*.05)); float a=smoothstep(.56,.92,n)*.24*smoothstep(-.1,1.2,p.y); vec3 c=uLuz;
      for(int i=0;i<3;i++){ float fi=float(i); vec2 r=vec2((p.x+p.y*.16)*(7.+fi*3.),p.y*(.95-fi*.12)); float k=floor(r.x), h=hz(vec2(k,fi)); r.y+=uT*(3.6+h*1.6)+h*17.; float f=fract(r.y); a=max(a,uLluvia*step(.5,hz(vec2(k,floor(r.y)+fi*9.)))*smoothstep(0.,.05,f)*smoothstep(.34,.05,f)*smoothstep(.5,.25,abs(fract(r.x)-.5)*(2.6+fi))*(.62-.13*fi)*smoothstep(-.30,.25,p.y)); }
      if(a<.004)discard; gl_FragColor=vec4(c,a*(1.-uOsc*.7));\n#include <colorspace_fragment>\n}` });
  tira.push(del); const velo = caja(plano, del, [0, 3, 1.5]); velo.renderOrder = 20;
  const suelo = new THREE.PlaneGeometry(40, 6.4); suelo.rotateX(-PI / 2); tira.push(suelo); caja(suelo, M.suelo, [0, 0, -2.16]);
  const sh = new THREE.Shape(); sh.moveTo(-20, -9); sh.lineTo(-20, 0); for (let x = -20; x <= 20; x += .16) { sh.lineTo(x, .085 + .030 * sin(x * 1.7) + .018 * sin(x * 4.3)); if (!D.ventana && random() < .42) { const h = .07 + random() * .13, i = (random() - .5) * .10; sh.lineTo(x + .02 + i, .09 + h); sh.lineTo(x + .055, .08); } } sh.lineTo(20, -9); const sg = new THREE.ShapeGeometry(sh); tira.push(sg); caja(sg, M.suelo, [0, 0, 1.12]);
  if (!D.ventana) { const s2 = new THREE.Shape(); s2.moveTo(-20, -1); for (let x = -20; x <= 20; x += .11) { const y = .16 + .10 * sin(x * .7 + 1) + .05 * sin(x * 1.9); s2.lineTo(x, y); if (random() < .30) { const i = (random() - .5) * .12; s2.lineTo(x + .02 + i, y + .10 + random() * .20); s2.lineTo(x + .05, y); } } s2.lineTo(20, -1); const g2 = new THREE.ShapeGeometry(s2); tira.push(g2); caja(g2, M.monte, [0, 0, -3.6]); }
  // Quien sale.
  const H = makeChar({ ...HOGAZA_LOOK }), V = makeChar(NEIGH[id].look); for (const c of [H, V]) { c.root.position.y = Y0; c.sombra.material = M.suelo; c.sombra.visible = false; c.sinManias = true; c.u.uSombra.value = 1; c.u.uSombraC.value.copy(tintaC); c.u.uSombraL.value.copy(luz); scene.add(c.root); T.vivos.add(c); }
  let linea = null; const E = {
    g, M, H, V, T, t: 0,
    cada(f) { pasos.add(f); return f; }, tw(s, f) { const w = { t: 0, s, f }; tws.add(w); return w; }, sigue(gen) { hilos.add({ gen, w: 0 }); },
    pon(c, x, mira) { c.x = x; c.z = .02; c.yaw = c.yawTo = mira * D90; }, mira(c, s) { c.yawTo = s * D90; },
    *va(c, x, vel) { const s = Math.sign(x - c.x) || 1; E.mira(c, s); c.action = null; while (abs(x - c.x) > .03) { yield cuadro(); c.speed = vel; c.x += s * min(abs(x - c.x), vel * E.dt); } c.speed = 0; },
    fondo(p, x, z, s, r = 0) { const m = pieza(p, { parent: g, p: [x, 0, z], r, s, sombra: false, recibe: false }); m.material = M.lejos; return m; },
    cosa(k, s) { const m = caja(COSAS.geometria(k)); m.scale.setScalar(s); return m; },
    pan(k, s = 1) { const b = makeBread(k); b.traverse(o => { if (o.isMesh || o.isInstancedMesh) { if (o.isInstancedMesh) o.visible = false; o.material = M.cerca; o.castShadow = o.receiveShadow = false; } }); b.scale.setScalar(s); tira.push({ dispose() { releaseSprinkles(b); } }); return b; },
    bandeja(c, k) { const q = new THREE.Group(), t = new THREE.BoxGeometry(.62, .035, .46); tira.push(t); q.add(new THREE.Mesh(t, M.cerca)); for (let i = 0; i < 4; i++) { const b = E.pan(k, .62); b.position.set((i % 2 - .5) * .30, .03, ((i >> 1) - .5) * .22); q.add(b); } c.carryAnchor.add(q); q.position.set(0, .02, .06); return q; },
    /** Una torre que crece, cimbrea y al final se viene abajo. */
    pila(k, s, x, h) { const q = new THREE.Group(), l = []; g.add(q); let cae = 0; { const t = new THREE.BoxGeometry(.52, .035, .42); tira.push(t); caja(t, M.cerca, [0, -.03, 0], q); } const p = { g: q, tiembla: 0, mas() { const b = E.pan(k, s), i = l.length; b.position.y = 0; q.add(b); l.push({ b, s: new Spring(0, 260, 11), i, dx: (random() - .5) * .07, vx: 0, vy: 0, y: 0, x: 0, sue: 0 }); }, cae() { cae = E.t; l.slice(-5).forEach((u, i) => { u.sue = .10 * (4 - i); u.vx = -1.5 - i * .5 - random(); u.vy = 1.4 + i * .28; }); } }; E.cada((dt) => { const n = l.length; for (const u of l) { u.s.t = 1; u.s.step(dt); if (cae && u.sue && E.t - cae > u.sue) { u.vy -= 7.5 * dt; u.x += u.vx * dt; u.y += u.vy * dt; const Y = q.position.y + u.i * h + u.y; if (Y < .10 && u.vy < 0) { u.vy *= -.46; u.vx *= .8; u.y = .10 - q.position.y - u.i * h; if (abs(u.vy) > .5) sfx('squish', { v: .2, pitch: 1.5 }); } u.b.rotation.z -= u.vx * dt * 2.4; } const c = (u.i / 12) ** 1.6, w = sin(E.t * 2.6 + u.i * .12) * c * (.10 + .16 * p.tiembla) * (n > 6 ? 1 : .3); u.b.position.set(u.x + u.dx + (u.sue && cae ? 0 : w), u.i * h * (.8 + .2 * u.s.v) + u.y + (1 - u.s.v) * .3, 0); u.b.scale.setScalar(max(.001, s * u.s.v)); } }); return p; },
    lleva(c, p) { const A = new THREE.Vector3(), B = new THREE.Vector3(); c.manosA = [A, B]; E.cada(() => { const f = sin(c.yaw), X = c.x + f * .46; p.g.position.set(X, .56 + (c.body.position.y || 0), .05); A.set(X, Y0 + .53, .20); B.set(X, Y0 + .53, -.10); }); },
    paraguas() { const q = new THREE.Group(), a = new THREE.SphereGeometry(.86, 24, 10, 0, PI * 2, 0, PI * .40), b = new THREE.CylinderGeometry(.018, .018, 1.15, 6); tira.push(a, b); const c = caja(a, M.cerca, [0, .20, 0], q); c.scale.y = .78; caja(b, M.cerca, [0, .30, 0], q); caja(b, M.cerca, [0, .95, 0], q).scale.y = .16; g.add(q); return q; },
    bandera() { const q = new THREE.Group(), a = new THREE.CylinderGeometry(.016, .016, .95, 6), s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(.46, -.15); s.lineTo(0, -.32); const b = new THREE.ShapeGeometry(s); tira.push(a, b); caja(a, M.cerca, [0, .2, 0], q); caja(b, M.cerca, [.01, .66, 0], q); g.add(q); return q; },
    meta(x) { const a = new THREE.CylinderGeometry(.035, .045, 2.0, 8), l = []; tira.push(a); caja(a, M.lejos, [x, 1.0, -.7]); caja(a, M.lejos, [x + 2.4, 1.0, -.7]); const s = new THREE.Shape(); s.moveTo(-.11, 0); s.lineTo(.11, 0); s.lineTo(0, -.24); const b = new THREE.ShapeGeometry(s); tira.push(b); for (let i = 0; i < 9; i++) { const u = (i + .5) / 9; l.push(caja(b, M.lejos, [x + 2.4 * u, 1.92 - .22 * sin(PI * u), -.7])); } E.cada(() => l.forEach((m, i) => { m.rotation.z = .16 * sin(E.t * 2.2 + i); })); },
    pajaro() { const q = new THREE.Group(), a = new THREE.SphereGeometry(.085, 12, 8), b = new THREE.ConeGeometry(.03, .09, 6); tira.push(a, b); caja(a, M.cerca, [0, 0, 0], q).scale.set(1.25, 1, 1); caja(a, M.cerca, [.09, .075, 0], q).scale.setScalar(.7); caja(b, M.cerca, [.175, .075, 0], q).rotation.z = -PI / 2; caja(b, M.cerca, [-.14, .02, 0], q).rotation.z = 1.9; g.add(q); q.t0 = E.t; q.vuela = () => { const t0 = E.t, x = q.position.x, y = q.position.y; pasos.forEach(f => { if (f.paj) pasos.delete(f); }); E.cada(() => { const u = E.t - t0; q.position.set(x + u * 3, y + u * 2.2, .1); }); }; return q; },
    olla(x) { const p = [[0, 0], [.40, 0], [.50, .10], [.54, .30], [.50, .50], [.52, .55], [.47, .55]].map(v => new THREE.Vector2(...v)), a = new THREE.LatheGeometry(p, 28), b = new THREE.CylinderGeometry(.03, .03, .30, 6), h = new THREE.TorusGeometry(.10, .025, 6, 14), q = new THREE.Group(); tira.push(a, b, h); const c = caja(a, M.cerca, [0, .10, 0], q); for (const i of [-1, 0, 1]) caja(b, M.cerca, [i * .30, .02, .1], q); caja(h, M.cerca, [.60, .50, 0], q); caja(h, M.cerca, [-.60, .50, 0], q); q.position.set(x, 0, 0); g.add(q); const o = { g: q, borbota: 0 }; E.cada(() => { c.scale.set(1 + .012 * sin(E.t * 9) * (1 + 3 * o.borbota), 1 + .014 * sin(E.t * 11), 1); q.rotation.z = .02 * o.borbota * sin(E.t * 31); }); return o; },
    salero() { const a = new THREE.CylinderGeometry(.085, .11, .24, 12), b = new THREE.SphereGeometry(.085, 12, 8), q = new THREE.Group(); tira.push(a, b); caja(a, M.cerca, null, q); caja(b, M.cerca, [0, .12, 0], q); g.add(q); return q; },
    grano(x, y) { gr.push({ x: x + (random() - .5) * .12, y, vx: (random() - .5) * .5, vy: -.4, t: 0, s: .014 + random() * .012, g: 5 }); },
    nube(x, y, n) { for (let i = 0; i < n; i++) { const a = random() * PI * 2, v = .5 + random() * 1.7; gr.push({ x: x + (random() - .5) * .7, y: y + (random() - .5) * .25, vx: cos(a) * v, vy: abs(sin(a)) * v + .4, t: 0, s: .05 + random() * .09, g: 1.6, luz: 1 }); } },
    mesa(x) { const a = new THREE.BoxGeometry(1.25, .09, .8), b = new THREE.CylinderGeometry(.05, .04, .66, 8); tira.push(a, b); caja(a, M.cerca, [x, .70, 0]); caja(b, M.cerca, [x - .5, .34, .2]); caja(b, M.cerca, [x + .5, .34, .2]); },
    artesa(x) { const a = new THREE.BoxGeometry(.92, .56, .6), b = new THREE.BoxGeometry(.98, .07, .66); b.translate(.49, 0, 0); tira.push(a, b); caja(a, M.cerca, [x, .28, 0]); const t = caja(b, M.cerca, [x - .49, .60, 0]), s = new Spring(0, 160, 10); t.rotation.z = 0; E.cada((dt) => { s.step(dt); t.rotation.z = max(0, s.v) * 1.45; }); return { abre(v) { s.t = v; } }; },
    ojos(x, y) { const a = new THREE.SphereGeometry(.032, 10, 8), m = new THREE.MeshBasicMaterial({ color: luz }), q = new THREE.Group(); tira.push(a, m); for (const i of [-1, 1]) caja(a, m, [x + i * .075, y, .32], q); q.visible = false; g.add(q); return q; },
    telescopio(x) { const q = new THREE.Group(), a = new THREE.CylinderGeometry(.075, .055, .62, 14), b = new THREE.CylinderGeometry(.10, .09, .30, 14), c = new THREE.CylinderGeometry(.02, .022, .92, 6); tira.push(a, b, c); const t = new THREE.Group(); t.position.set(0, .98, 0); t.rotation.z = -.92; caja(a, M.cerca, [0, 0, 0], t); caja(b, M.cerca, [0, .42, 0], t); q.add(t); for (const i of [-1, 0, 1]) { const p = caja(c, M.cerca, [i * .17, .46, i ? .1 : -.1], q); p.rotation.z = i * .36; } q.position.set(x, 0, 0); g.add(q); return { quita() { E.tw(.5, k => { q.position.x = lerp(x, -3.9, e3(k)); q.position.y = .12 * abs(sin(k * 16)); }); } }; },
    sol(x, y) { U.uSol.value.x = x; U.uSol.value.y = y; }, oscuro(k) { U.uOsc.value = clamp(k, 0, 1); }, polar(x, y) { U.uPolar.value.set(x, y, 1, 0); }, brilla() { const p = U.uPolar.value; E.tw(.9, k => { p.w = sin(PI * min(1, k * 1.4)) ** 1.5; }); },
    dice(i) { const h = !!linea; linea?.fuera(); linea = subtitulo(D.dice[i], NEIGH[id].pitch, h ? .15 : 0); },
    paso(dt) {
      E.dt = dt; E.t += dt; U.uT.value += dt; for (const w of [...tws]) { w.t += dt; w.f(min(1, w.t / w.s)); if (w.t >= w.s) tws.delete(w); } for (const f of [...pasos]) f(dt);
      for (const h of [...hilos]) for (let i = 0; i < 9; i++) { if (typeof h.w === 'function') { if (!h.w(dt)) break; h.w = 0; } else { h.w -= i ? 0 : dt; if (h.w > 1e-6) break; } const r = h.gen.next(); if (r.done) { hilos.delete(h); break; } h.w = r.value ?? 0; }
      let n = 0, n2 = 0; for (let i = gr.length - 1; i >= 0; i--) { const p = gr[i]; p.t += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > (p.luz ? 1.1 : .5) || p.y < .02) { gr.splice(i, 1); continue; } const es = p.luz ? p.s * min(1, p.t * 9) * (1 - (p.t / 1.1) ** 2) : p.s; m4.makeScale(es, es, es).setPosition(p.x, p.y, .22); if (p.luz ? n2 < 90 : n < 90) p.luz ? im2.setMatrixAt(n2++, m4) : im.setMatrixAt(n++, m4); } im.count = n; im2.count = n2; im.instanceMatrix.needsUpdate = im2.instanceMatrix.needsUpdate = true;
    },
    desmonta() { linea?.fuera(true); for (const c of [H, V]) { T.vivos.delete(c); releaseCharacter(c); } for (const x of tira) x.dispose?.(); im.dispose(); im2.dispose(); g.removeFromParent(); },
  };
  const gr = [], ig = new THREE.SphereGeometry(1, 6, 5), im = new THREE.InstancedMesh(ig, M.cerca, 90), m4 = new THREE.Matrix4(); tira.push(ig); im.frustumCulled = false; im.count = 0; const mc = new THREE.MeshBasicMaterial({ color: luz }), im2 = new THREE.InstancedMesh(ig, mc, 90); im2.frustumCulled = false; im2.count = 0; tira.push(mc); g.add(im, im2);
  return E;
}
/** Lo que cuenta quien se acuerda, escrito en claro sobre el suelo del teatrillo. */
function subtitulo(html, pitch = 1, tarda = 0) {
  const movil = innerWidth < 700, p = parrafo(html, min(innerWidth - 48, movil ? 340 : 860), movil ? 25 : 27, { c: '#fff1d8', cb: '#ffd48a', parejo: 1, inter: 1.3 }), W = p.w + 20, H = p.h + 14, n = html.replace(/<[^>]*>/g, '').length; let k = 0, a = -tarda, sale = 0, visto = -1, bl = 0;
  const t = tinta(W, H, (c) => p.pinta(c, 10, 7, 'center', () => t.pinta(), k)), m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })); t.premultiplyAlpha = false; m.renderOrder = 60; m.userData.suelta = 1; m.userData.sinSombra = true; const g = new THREE.Group(); g.add(m);
  const s = nace({ g, fijo: () => true, paso(dt) { a += dt; k = a < 0 ? 0 : reduced() ? 1e9 : a * 46; if (Math.floor(k) !== visto && visto < n + 3) { visto = Math.floor(k); t.pinta(); if (k < n && a - bl > .085) { bl = a; blip(pitch * (.94 + random() * .12)); } } if (sale) { sale += dt; if (sale > .14) { muere(s); return; } } g.position.set(px(innerWidth / 2), py(innerHeight * (movil && innerHeight > innerWidth ? .80 : .888)) - (sale ? sale * 40 : 0), 70); g.scale.setScalar(K > 1 || movil ? 1 : K); m.material.opacity = sale ? max(0, 1 - sale * 7.5) : clamp(a * 8, 0, 1); } });
  return { fuera(ya) { if (ya) muere(s); else if (!sale) sale = .001; } };
}

/** Rueda el recuerdo de alguien. `o`: { x, y } de donde sale el vapor, `antes` (guion), `vista` y `luego` (guion al despejarse), `fin`. */
export function recuerda(id, o = {}) {
  const D = RECUERDOS[id], ol = TONOS[OLOR_DE[id]], ancho = innerWidth > innerHeight; let E = null, antes = null, L2 = null;
  const L = { x: 0, y: Y0 + 1.20, z: 9.2, mx: 0, my: Y0 + (ancho ? .96 : 1.10), mz: 0, ancho: ancho ? 2.9 : 1.76, alto: 1.66, curva: 0, cerrado: true, sube: 0 }, v = { claro: D.luz, sombra: ol ? ol[0] : D.borde };
  return rueda(function* (T) {
    try {
      if (o.antes) yield* o.antes(T);
      antes = cam.libre; yield* conVaho(() => { T.activa = true; cam.libre = L; E = monta(id, T); T.paso = (dt) => { E.paso(dt); L.x = .22 * sin(E.t * .23); L.z = 9.2 - min(.7, E.t * .06); }; }, { ...v, x: o.x, y: o.y });
      yield .45; yield* D.acto(E); yield .35;
      let otra = null; yield* conVaho(() => { E.desmonta(); E = null; T.paso = null; T.suelta(); cam.libre = otra = o.luego ? { ...o.vista(), mezcla: 1 } : antes; if (o.luego) L2 = otra; }, { ...v, vel: 1.15 });
      if (o.luego) { yield* o.luego(T); let k = 1; T.paso = (dt) => { k = max(0, k - dt / .55); otra.mezcla = k * k * (3 - 2 * k); }; yield () => k <= 0; cam.libre = null; T.paso = null; } else yield .5;
    } finally { quitaVaho(); E?.desmonta(); if (cam.libre === L || L2 && cam.libre === L2) cam.libre = null; }
  }, { nombre: 'recuerdo', fin: o.fin });
}
