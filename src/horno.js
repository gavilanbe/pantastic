// El horno del obrador tiene cara: la boca es la boca y los tiros de latón, los
// ojos. Se duerme si le falta leña, traga lo que le das y te mira cuando pasas.
// Aquí solo está el cuerpo y lo que sabe hacer con él; lo que siente, en genio.js.
import { THREE, clamp, patch, burst, Spring, canvasTex } from './gfx.js';
import { libro } from './libro.js';
import { abreLibro, pieza } from './pueblo.js';
import { reduced } from './feel.js';

abreLibro(await libro('genio'));

const { sin, cos, min, max, exp, PI, random, atan2, hypot, abs } = Math;
export const fuegoU = { t: { value: 0 } };

// ---------- llamas ----------
let _llama, _mats = new Map();
/** Material de llama: gotas que lamen hacia arriba, claras por dentro y rojas por el borde. */
function lumbre(f) {
  const m = patch(new THREE.MeshBasicMaterial({ color: 0xffffff }), { rim: 0 }), antes = m.onBeforeCompile;
  m.onBeforeCompile = function (sh) {
    antes.call(this, sh); sh.uniforms.uT = fuegoU.t; sh.uniforms.uF = f;
    sh.vertexShader = 'attribute float aFase; uniform float uT; uniform float uF; varying float vAlt; varying vec3 vNo; varying vec3 vOjo; varying float vFa;\n' + sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = vec3(position); float fa=aFase, al=position.y; vAlt=al; vFa=fa;
      float ho=uF*(.78+.22*sin(uT*7.3+fa*5.)+.14*sin(uT*17.+fa*9.)); transformed.y*=max(.06,ho);
      float pe=1.-.22*al*sin(uT*9.+fa*3.+al*6.); transformed.xz*=pe*(.62+.38*min(1.,uF));
      transformed.x+=(sin(uT*5.7+fa*4.-al*2.6)*.12+sin(uT*11.+fa*7.-al*4.6)*.045)*al*al; transformed.z+=cos(uT*6.4+fa*6.-al*2.8)*.08*al*al;`)
      .replace('gl_Position = projectionMatrix * mvPosition;', 'gl_Position = projectionMatrix * mvPosition; vec3 no=normal; vNo=normalize(normalMatrix*mat3(instanceMatrix)*no); vOjo=normalize(-mvPosition.xyz);');
    sh.fragmentShader = 'varying float vAlt; varying vec3 vNo; varying vec3 vOjo; varying float vFa; uniform float uT;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `float cen=pow(clamp(abs(dot(normalize(vNo),normalize(vOjo))),0.,1.),1.7), su=cen*(1.16-.50*vAlt)-.30*vAlt+.09*sin(uT*8.+vFa*6.+vAlt*9.);
      outgoingLight=mix(vec3(.93,.17,.03),vec3(1.,.44,.05),smoothstep(.16,.42,su)); outgoingLight=mix(outgoingLight,vec3(1.02,.70,.14),smoothstep(.44,.62,su)); outgoingLight=mix(outgoingLight,vec3(1.12,.98,.56),smoothstep(.72,.92,su));
      #include <opaque_fragment>`);
  };
  const k = m.customProgramCacheKey; m.customProgramCacheKey = function () { return 'llama' + k.call(this); }; return m;
}
/** n llamas en esos sitios [x,y,z,ancho,alto]. Devuelve { m, f } con f.value = brío. */
export function llamas(sitios, parent) {
  if (!_llama) { _llama = new THREE.LatheGeometry(new THREE.SplineCurve([[0, 0], [.10, .015], [.155, .09], [.168, .19], [.146, .33], [.104, .49], [.063, .67], [.030, .83], [0, 1]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(26).map(p => (p.x = max(0, p.x), p)), 16); _llama.computeVertexNormals(); }
  const f = { value: .7 }, g = _llama.clone(), m = new THREE.InstancedMesh(g, lumbre(f), sitios.length), mt = new THREE.Matrix4(); g.setAttribute('aFase', new THREE.InstancedBufferAttribute(Float32Array.from(sitios, (_, i) => (i * 2.399) % 6.28), 1));
  sitios.forEach(([x, y, z, a = 1, h = 1], i) => m.setMatrixAt(i, mt.makeScale(a, h, a).setPosition(x, y, z))); m.castShadow = m.receiveShadow = false; m.frustumCulled = false; parent.add(m); return { m, f, quita() { m.removeFromParent(); g.dispose(); m.material.dispose(); m.dispose(); } };
}

// ---------- la cara ----------
/** Monta el horno en H (solera a y=1.11). Devuelve su cuerpo y lo que sabe hacer. */
export function hazHorno(H) {
  const g = new THREE.Group(); H.add(g); const cuerpo = pieza('horno', { parent: g, rol: 'horno' }), nariz = pieza('narizhorno', { parent: g, p: [0, 2.09, 1.36], rol: 'horno' }), ojos = [-1, 1].map(s => {
    const e = new THREE.Group(); e.position.set(s * .43, 2.13, .46); e.rotation.set(-.62, s * .24, 0, 'YXZ'); g.add(e); pieza('tirohorno', { parent: e, rol: 'horno' }); const b = new THREE.Group(); e.add(b); pieza('ojohorno', { parent: b, rol: 'horno', sombra: false }); const p = pieza('parpado', { parent: e, rol: 'horno', sombra: false }), p2 = pieza('parpado', { parent: e, rol: 'horno', sombra: false }); 
    // La ceja, encima del tiro; y el moflete, que se enciende por debajo del ladrillo.
    const c = pieza('cejahorno', { parent: g, rol: 'horno' }); c.rotation.order = 'YXZ'; const m = new THREE.Mesh(_moflete ||= new THREE.CircleGeometry(.27, 28), new THREE.MeshBasicMaterial({ map: rubor(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -8 })); m.position.set(s * .985, 1.60, .66); m.rotation.set(-.24, s * .82, 0, 'YXZ'); m.castShadow = m.receiveShadow = false; g.add(m);
    return { e, b, p, p2, s, c, m };
  });
  const sq = new Spring(1, 210, 9), ab = new Spring(0, 120, 13), rie = new Spring(0, 110, 13), Q = { g, cuerpo, ojos, sq, fuego: [], mira: null, animo: '', at: 0, pest: 2, siesta: 0, duerme: false, guina: 0, bizco: 0,
    // Lo que le pone genio.js, de 0 a 1: hambre (cejas arriba, ojos como platos), gusto (mofletes), mimo (se le cierran de gusto) e hincha (aguanta el aire).
    hambre: 0, gusto: 0, mimo: 0, hincha: 0 };
  Q.traga = () => { sq.kick(-3.2); Q.animo = 'traga'; Q.at = .42; }; Q.contento = (s = 1.6) => { sq.kick(2.4); Q.animo = 'contento'; Q.at = s; }; Q.susto = (s = 1.2) => { sq.kick(2); Q.animo = 'susto'; Q.at = s; }; Q.despierta = () => { Q.animo = 'despierta'; Q.at = 1.6; sq.kick(3); };
  // Mastica a dos carrillos, eructa mirando al techo, guiña el ojo del lado que se le diga y se avergüenza de lo que se le ha quemado.
  Q.mastica = (s = 1.1) => { sq.kick(-3.4); Q.animo = 'mastica'; Q.at = Q.dura = s; }; Q.eructa = () => { sq.kick(4.2); Q.animo = 'eructa'; Q.at = .9; }; Q.guino = (s = 1) => { if (Q.animo && Q.animo !== 'contento') return; Q.animo = 'guino'; Q.lado = s; Q.at = .62; sq.kick(1.4); }; Q.verguenza = (s = 2.4) => { Q.animo = 'pena'; Q.at = s; sq.kick(-1.6); };
  // Bosteza: se estira hasta la chimenea con los ojos apretados, suelta el humo y parpadea.
  Q.bosteza = () => { if (Q.animo) return false; Q.animo = 'bosteza'; Q.at = 2; return true; };
  // Duerme: se le cierran los ojos y respira hondo. `guina` (-1 o 1) es el ojo que abre sin despertarse. `bizco`: se mira la nariz.
  let gx = 0, gy = 0, t = 0, gu = 0, bz = 0, ha = 0, mi = 0, hi = 0, ru = 0, cy = 0, cz = 0; /** Cuánto aire tiene dentro mientras duerme, de -1 a 1. */ Q.aire = () => sin(t * 1.9);
  Q.paso = (dt, o) => {
    t += dt; fuegoU.t.value += dt * (reduced() ? .35 : 1); const d3 = min(dt, .03); sq.step(d3); ab.step(d3); rie.step(d3); if (Q.at > 0 && (Q.at -= dt) <= 0) Q.animo = ''; Q.pest -= dt; if (Q.pest < -.13) Q.pest = 1.8 + random() * 4.2;
    const f = o.fire ?? .6, dor = o.crudo || f < .10, sueno = clamp((.34 - f) / .24, 0, 1); let a = dor ? 0 : 1 - .62 * sueno; if (Q.animo === 'traga') a = 0; if (Q.animo === 'susto' || Q.animo === 'despierta') a = 1.15; sq.t = 1; const mm = Q.animo === 'mastica'; ha += (Q.hambre - ha) * (1 - exp(-dt * 6)); mi += (Q.mimo - mi) * (1 - exp(-dt * 7)); hi += (Q.hincha - hi) * (1 - exp(-dt * 9)); ru += (max(Q.gusto * .62, mi, hi, mm ? .8 : 0, Q.animo === 'pena' ? 1 : 0) - ru) * (1 - exp(-dt * 3.2)); a += (1.12 - a) * max(ha * .9, hi) * (dor ? 0 : 1); a *= 1 - .98 * mi; if (mm) { sq.t = 1 + .11 * sin((Q.dura - Q.at) * 27); a = .30; } if (Q.animo === 'eructa') { sq.t = 1.13; a = .16; } if (Q.animo === 'pena') a = .52; sq.t += (hi > .05 ? .012 * sin(t * 43) * hi : 0) + (mi > .05 ? .010 * sin(t * 31) * mi : 0); if (Q.animo === 'bosteza') { const u = 1 - Q.at / 2; if (u < .62) { sq.t = 1 + .30 * Math.sin(min(1, u / .5) * PI / 2); a = u < .08 ? .7 : 0; } else { if (Q.alSoltar) { Q.alSoltar(); Q.alSoltar = null; sq.kick(-3); } a = u < .74 ? .35 : 1.1; } } rie.t = Q.animo === 'contento' || Q.animo === 'guino' || mm || Q.animo === 'eructa' ? 1 : mi * .95; ab.t = a; const cierra = Q.pest < 0 && Q.animo !== 'susto' && hi < .4 ? 0 : 1, pena = Q.animo === 'pena';
    // Arriba el párpado baja; al sonreír sube el de abajo.
    const m = pena ? null : Q.mira || o.mira; let yx = .25 * sin(t * .37), yy = .12 * sin(t * .53); if (m) { const w = H.localToWorld(_a.set(0, 2.1, .5)); yx = clamp(atan2(m[0] - w.x, m[2] - w.z), -.62, .62); yy = clamp(atan2(m[1] - w.y, hypot(m[0] - w.x, m[2] - w.z)) + .62, -.45, .40); } if (pena) { yx = -.62; yy = -.34; } if (Q.animo === 'eructa') { yx = 0; yy = .40; } const k = 1 - exp(-dt * 7); gx += (yx - gx) * k; gy += (yy - gy) * k;
    Q.siesta += ((Q.duerme ? 1 : 0) - Q.siesta) * (1 - exp(-dt * (Q.duerme ? 1.6 : 8))); gu += ((Q.guina ? 1 : 0) - gu) * (1 - exp(-dt * 11)); if (Q.guina) Q.ojo = Q.guina; bz += (Q.bizco - bz) * (1 - exp(-dt * 10));
    for (const e of ojos) { const A = clamp(ab.v, 0, 1.2) * cierra * (Q.animo === 'guino' && e.s === Q.lado ? .04 : 1) * (1 - Q.siesta) + Q.siesta * (e.s === Q.ojo ? .78 * gu : 0); e.b.rotation.set(-gy + .30 * bz, gx - e.s * .24 - e.s * .62 * bz, 0, 'YXZ'); e.p.rotation.x = -PI / 2 - .18 - 1.18 * A + (1 - A) * .55 - .10; e.p.visible = true; e.p2.rotation.x = PI / 2 + 1.02 - .52 * rie.v; e.p2.visible = rie.v > .04; e.b.scale.setScalar(1 + .10 * max(ha, hi)); e.m.material.opacity = ru * (.62 + .10 * sin(t * 2.3)); e.m.visible = ru > .01; const hm = 1 + .22 * hi; e.m.scale.setScalar(hm); }
    // Las cejas: arriba de hambre o de susto, juntas y caídas de pena, y hundidas mientras duerme.
    { const an = Q.animo, y = an === 'susto' || an === 'despierta' ? .10 : an === 'contento' || an === 'eructa' ? .05 : an === 'mastica' ? .02 + .035 * sin((Q.dura - Q.at) * 27) : an === 'guino' ? .01 : pena ? .015 : .075 * ha + .085 * hi + .035 * mi - .035 * max(sueno, dor ? 1 : 0, Q.siesta), z = pena ? .46 : an === 'susto' ? .16 : .24 * ha + .20 * mi - .16 * hi, kk = 1 - exp(-dt * 13); cy += (y - cy) * kk; cz += (z - cz) * kk;
      for (const e of ojos) { const d = an === 'guino' ? e.s === Q.lado ? -.045 : .055 : 0; e.d = (e.d || 0) + (d - (e.d || 0)) * kk; e.c.position.set(e.s * .455, 2.315 + (cy + e.d) * .86, .415 - (cy + e.d) * .5); e.c.rotation.set(-.62, e.s * .30, e.s * (-.10 - cz) + (e.s < 0 ? 0 : 0)); e.c.scale.set(e.s < 0 ? 1 : -1, 1, 1); } }
    { const k = 1 + (1 - sq.v) * .5 + (Q.animo === 'contento' ? .05 * sin(t * 16) : 0); nariz.scale.set(k, 2 - k, k); }
    const s = 1 + (sq.v - 1) * .55, res = (dor ? .006 * sin(t * 1.5) : .0035 * sin(t * 2.6)) + .022 * Q.siesta * sin(t * 1.9); const an = (1 + .075 * hi) / Math.sqrt(s); g.scale.set(an, s + res, an);
  };
  return Q;
}
const _a = new THREE.Vector3(); let _moflete, _rubor;
/** El color de los mofletes: brasa que se transparenta. */
function rubor() { return _rubor ||= canvasTex(96, 96, g => { const d = g.createRadialGradient(48, 48, 2, 48, 48, 47); d.addColorStop(0, '#ff5a3a'); d.addColorStop(.42, '#d23a22'); d.addColorStop(.75, '#5a140c'); d.addColorStop(1, '#000'); g.fillStyle = d; g.fillRect(0, 0, 96, 96); }); }
