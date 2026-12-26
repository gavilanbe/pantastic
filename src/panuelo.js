// El pañuelo de Hogaza. Un teatrillo en la altura de los recuerdos, fuera de
// la tienda. La pared, el papel y el paño ocupan planos distintos. Solo se
// anima mientras la cámara lo mira y no necesita un segundo render de sombras.
import { THREE, scene, renderer, lerp } from './gfx.js';
import { makeChar, updateChar, releaseCharacter, HOGAZA_LOOK } from './chars.js';
import { reduced } from './feel.js';
import { suave } from './oficio.js';

export const PARED = 90;
const { sin, cos, PI } = Math;

function textura(w, h, pinta) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h; pinta(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function cal(c) {
  c.scale(2 / 3, 2 / 3); c.translate(0, 192);
  const luz = c.createRadialGradient(650, 400, 40, 582, 394, 559);
  luz.addColorStop(0, '#ffebaa'); luz.addColorStop(.47, '#efac63');
  luz.addColorStop(.8, '#b06144'); luz.addColorStop(1, '#5a3032');
  c.fillStyle = luz; c.fillRect(0, -192, 1152, 1152);
  // Listones del postigo y la sombra que dejan sobre la cal.
  c.save(); c.transform(1, -.21, -.37, 1, 0, 150);
  c.fillStyle = '#65234430';
  for (const x of [234, 386, 921, 1073]) c.fillRect(x, -200, 21, 1360);
  for (const y of [59, 190, 654]) c.fillRect(0, y, 1700, 17);
  c.restore();
  // La cal no usa el azar de los encargos del día.
  let semilla = 521;
  const r = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 3200; i++) {
    c.fillStyle = i % 2 ? '#6d281414' : '#fff6db26';
    c.fillRect(r() * 1152, r() * 768, 1 + r() ** 4 * 5, 1 + r() * 2);
  }
  // Una cenefa de azulejos y los cobres colgados sobre el dintel. Se pintan
  // en la cal una sola vez, sin sumar objetos ni luces al render.
  c.fillStyle = '#492227'; c.fillRect(0, -224, 1152, 310);
  c.fillStyle = '#955333'; c.fillRect(0, 76, 1152, 21);
  c.fillStyle = '#e69850'; c.fillRect(0, 94, 1152, 5);
  c.fillStyle = '#812e242e'; c.fillRect(0, 99, 1152, 12);
  for (let x = 70; x < 1152; x += 125) {
    c.save(); c.translate(x, 101); c.rotate(.15 * cos(x));
    const r = 28 + 9 * sin(x);
    c.fillStyle = '#61332944'; c.beginPath(); c.arc(6, 59, r + 2, 0, 2 * PI); c.fill();
    c.fillStyle = '#663323'; c.fillRect(-5, 0, 10, 52);
    c.fillStyle = '#eda147'; c.fillRect(-3, 0, 2, 43);
    const metal = c.createLinearGradient(-r, 40, r, 59);
    metal.addColorStop(0, '#81422b'); metal.addColorStop(.24, '#fbae61');
    metal.addColorStop(.47, '#b85a32'); metal.addColorStop(.87, '#753625');
    metal.addColorStop(1, '#e58d43');
    c.fillStyle = metal; c.beginPath(); c.arc(0, 53, r, 0, 2 * PI); c.fill();
    c.strokeStyle = '#783020'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = '#ffc673'; c.beginPath(); c.arc(0, 53, r - 6, 1.8, 4.65); c.stroke();
    c.restore();
  }
  c.fillStyle = '#783735'; c.fillRect(0, 564, 1152, 396);
  for (let x = 0; x < 1152; x += 64) {
    c.fillStyle = '#4d605b'; c.fillRect(x + 1, 575, 62, 62);
    c.fillStyle = '#d59153';
    for (let j = 0; j < 4; j++) {
      c.save(); c.translate(x + 32, 606); c.rotate(j * PI / 2);
      c.beginPath(); c.ellipse(0, 13, 6, 11, 0, 0, 2 * PI); c.fill(); c.restore();
    }
  }
}

function madera(c) {
  const luz = c.createRadialGradient(320, 32, 2, 390, 52, 420);
  luz.addColorStop(0, '#ae582e'); luz.addColorStop(1, '#562323');
  c.fillStyle = luz; c.fillRect(0, 0, 768, 384);
  for (let x = 0; x < 768; x += 96) {
    c.fillStyle = '#431623'; c.fillRect(x, 0, 3, 384);
    c.fillStyle = '#ffd07d47'; c.fillRect(x + 3, 0, 3, 384);
    for (let i = 0; i < 13; i++) {
      const u = x + 7 + i * 6.7;
      c.beginPath(); c.moveTo(u, 0);
      c.bezierCurveTo(u + 13 * cos(x + i), 110, u - 4, 125, u, 384);
      c.strokeStyle = i % 3 ? '#ffb9711c' : '#46171726'; c.lineWidth = i % 4 + .8; c.stroke();
    }
    c.fillStyle = '#4d2020'; c.beginPath(); c.arc(x + 48, 21, 4, 0, 2 * PI); c.fill();
  }
  c.save(); c.translate(347, 109); c.strokeStyle = '#ffc361'; c.lineWidth = 5;
  for (let i = -1; i <= 1; i++) {
    c.save(); c.rotate(.60 * i); c.beginPath(); c.moveTo(0, 19); c.lineTo(0, -33); c.stroke();
    for (let n = 0; n < 3; n++) for (const s of [-1, 1]) {
      c.beginPath(); c.ellipse(6 * s, -8 - n * 12, 4, 8, .77 * s, 0, PI * 2); c.fillStyle = '#ffc361'; c.fill();
    }
    c.restore();
  }
  c.restore();
}

function papel(c) {
  const luz = c.createLinearGradient(0, 0, 0, 294);
  luz.addColorStop(0, '#ffe2a1'); luz.addColorStop(.28, '#fff3ce');
  luz.addColorStop(.92, '#ffefbc'); luz.addColorStop(1, '#eab675');
  c.fillStyle = luz; c.fillRect(0, 0, 420, 294);
  c.strokeStyle = '#bd713548'; c.lineWidth = 2;
  for (let y = 55; y < 288; y += 52) { c.beginPath(); c.moveTo(12, y); c.lineTo(408, y); c.stroke(); }
  c.fillStyle = '#542627'; c.textAlign = 'center'; c.font = '44px "Patrick Hand", cursive';
  c.fillText('Te dejo el obrador', 210, 103, 383);
  c.fillText('unos días.', 207, 155);
  c.fillStyle = '#a53128'; c.font = '55px "Patrick Hand", cursive'; c.fillText('Hogaza', 265, 224);
  c.strokeStyle = c.fillStyle; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(186, 239); c.quadraticCurveTo(263, 232, 353, 241); c.stroke();
  c.beginPath(); c.moveTo(52, 226); c.bezierCurveTo(39, 170, 140, 171, 146, 218); c.quadraticCurveTo(111, 240, 52, 226); c.stroke();
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(66 + i * 22, 193 - i * 4); c.lineTo(78 + i * 22, 206 - i * 4); c.stroke(); }
}

function tela(c) {
  c.fillStyle = '#bf2023'; c.fillRect(0, 0, 512, 96);
  c.fillStyle = '#ffeacc8a';
  for (let x = 0; x < 512; x += 32) c.fillRect(x, 0, 16, 96);
  for (let y = 0; y < 96; y += 32) c.fillRect(0, y, 512, 16);
  c.fillStyle = '#fff2b5';
  for (let x = 0; x < 512; x += 9) for (const y of [4, 90]) c.fillRect(x, y, 6, 2);
}

export function creaPanuelo(P) {
  const g = new THREE.Group(), recursos = new Set();
  g.position.y = PARED; g.visible = false; scene.add(g);
  const propia = v => { recursos.add(v); return v; };
  function malla(geo, color, x, y, z, en = g) {
    const m = color.isMaterial ? color : propia(new THREE.MeshBasicMaterial(typeof color === 'object' ? color : { color }));
    const ob = new THREE.Mesh(propia(geo), m);
    en.add(ob); ob.position.set(x, y, z); return ob;
  }
  function plano(w, h, map, x, y, z) {
    return malla(new THREE.PlaneGeometry(w, h), { map: propia(map) }, x, y, z);
  }
  // Un paso de preparación por cuadro durante el plano del horno. Al
  // saltar, se retiran también los recursos que aún no llegaron a verse.
  const actores = [], montaje = monta();
  let anima;
  function prepara() {
    if (!anima) anima = montaje.next().value;
  }
  return {
    g, prepara,
    paso(dt, fase, t, luz) {
      while (!anima) prepara();
      anima(dt, fase, t, luz);
    },
    suelta() {
      montaje.return();
      g.removeFromParent();
      for (const c of actores) releaseCharacter(c);
      for (const r of recursos) r.dispose();
    },
  };

  function* monta() {
    const pared = plano(6, 6, textura(768, 768, cal), 0, 1.05, -.62);
    // Extender el último texel evita ver el cielo por encima de la pared
    // en formatos altos, sin estirar la textura central.
    pared.scale.set(4, 4, 1);
    pared.material.map.repeat.set(4, 4);
    pared.material.map.offset.set(-1.5, -1.5);
    yield; renderer.initTexture(pared.material.map); yield;
    const nota = plano(.99, .693, textura(420, 294, papel), 1.075, 1.16, -.52);
    nota.rotation.z = -.095; nota.material.color.setScalar(.59);
    const sombraPapel = malla(new THREE.PlaneGeometry(1, .7), { color: 0x7e452b, transparent: true, opacity: .46 }, 1.12, 1.12, -.575);
    sombraPapel.rotation.z = nota.rotation.z;
    const bola = propia(new THREE.SphereGeometry(1, 18, 12));
    function pin(x, y, z) {
      malla(bola, 0x7a3323, x, y - .018, z).scale.set(.045, .045, .04);
      malla(bola, 0xe7a142, x, y, z + .018).scale.setScalar(.038);
      malla(bola, 0xffedb5, x - .012, y + .018, z + .054).scale.setScalar(.009);
    }
    pin(1.10, 1.44, -.48);
    yield; renderer.initTexture(nota.material.map); yield;
    const telaRoja = propia(new THREE.MeshBasicMaterial({ map: propia(textura(512, 96, tela)), side: THREE.DoubleSide, vertexColors: true }));
    const lazo = new THREE.Group(); g.add(lazo); lazo.position.set(.03, 1.55, .49); lazo.scale.set(.91, .94, 1);
    function cinta(largo, forma) {
      const geo = new THREE.PlaneGeometry(1, 1, 36, 8), { position: pos, uv } = geo.attributes;
      const colores = [];
      for (let i = 0; i < pos.count; i++) {
        const t = uv.getX(i), v = uv.getY(i) - .5;
        const [x, y, z, luz] = forma(t, v);
        pos.setXYZ(i, x, y, z); uv.setX(i, t * largo);
        colores.push(luz, luz * .88, luz * .77);
      }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colores, 3));
      return malla(geo, telaRoja, 0, 0, 0, lazo);
    }
    // Dos pliegues de tela de algodón y un nudo sobre el clavo.
    cinta(1, (u, v) => {
      const a = (u - .5) * 3.64;
      const r = .445 + v * .132 + .006 * sin(u * 23);
      return [sin(a) * r, -.475 + cos(a) * r, .02 * cos(a) + .02 * sin(v * 7), .65 + .22 * cos(a) + .12 * sin(v * 8)];
    });
    for (const s of [-1, 1]) {
      const q = cinta(.36, (u, v) => {
        const a = sin(PI * u) ** .58 * .157 * v;
        return [s * (.28 * u - a * .44), .19 * sin(u * 2.1) + a - .04 * u, .075 + .03 * sin(4 * u), .74 + .21 * sin(6 * u + 2 * v)];
      });
      q.rotation.z = s * .075;
    }
    malla(bola, 0xa6231d, 0, 0, .108, lazo).scale.set(.09, .075, .05);
    pin(.03, 1.575, .625);
    // Una mesa para las manos de verdad y su perfil al fondo para las de
    // la sombra. Ambas reciben el mismo gesto con un fotograma de diferencia.
    yield; renderer.initTexture(telaRoja.map); yield;
    const delante = g.children.length;
    const cubo = propia(new THREE.BoxGeometry(1, 1, 1));
    function liston(color, x, y, z, w, h, fondo) {
      const m = malla(cubo, color, x, y, z); m.scale.set(w, h, fondo); return m;
    }
    liston(0x592f2b, 0, -.54, -.02, 12, 2, .14);
    liston(0x512528, 0, .45, .05, 12, .057, .32);
    liston(0x572424, 0, -1.60, 2.01, 12, 4, .94);
    const frente = plano(4, 2, textura(768, 384, madera), 0, -.62, 2.484);
    liston(0xcc7b39, 0, .435, 2.01, 12, .102, 1.02);
    liston(0xffbf66, 0, .466, 2.52, 12, .022, .025);
    liston(0x843923, 0, .362, 2.50, 12, .037, .025);
    // Polvo en la encimera. Una sola malla.
    const migas = new THREE.InstancedMesh(propia(new THREE.IcosahedronGeometry(1, 0)), propia(new THREE.MeshBasicMaterial({ color: 0xffe6af })), 86);
    const mt = new THREE.Matrix4();
    for (let i = 0; i < migas.count; i++) {
      const r = .006 + .008 * (i % 7) / 7, a = i * 2.4, d = .19 + .51 * (i % 11) / 11;
      migas.setMatrixAt(i, mt.makeScale(r, r * .34, r).setPosition(-.50 + cos(a) * d, .487, 1.89 + sin(a) * d * .50));
    }
    g.add(propia(migas));
    const bolaMasa = new THREE.MeshStandardMaterial({ color: 0xfbe0a4, roughness: .88 });
    malla(bola, propia(bolaMasa), -.48, .505, 1.73).scale.set(.191, .128, .15);
    malla(bola, 0x592f2b, .45, .48, .09).scale.set(.193, .13, .14);
    const palo = propia(new THREE.CylinderGeometry(1, 1, 1, 22));
    function rodillo(x, z, r, l, color) {
      const ob = malla(palo, propia(new THREE.MeshStandardMaterial({ color, roughness: .72 })), x, .56, z);
      ob.rotation.set(0, -.17, PI / 2); ob.scale.set(r, l, r);
    }
    rodillo(.59, 2.04, .076, .71, 0xe9a353); rodillo(.59, 2.04, .033, 1.05, 0x993927);

    yield; renderer.initTexture(frente.material.map); yield;
    const mostrador = g.children.slice(delante);
    // La misma figura que protagoniza las sombras de los recuerdos del pueblo.
    const reflejo = makeChar({ ...HOGAZA_LOOK });
    actores.push(reflejo); yield;
    const peque = makeChar({ ...P.L });
    actores.push(peque);
    for (const c of [reflejo, peque]) {
      c.sinManias = c.cerca = true; c.goma = .62; c.yaw = c.yawTo = .89; c.teleporta = true;
      c.manosA = [new THREE.Vector3(), new THREE.Vector3()];
      c.root.traverse(m => { m.castShadow = false; }); g.add(c.root);
    }
    reflejo.u.uSombra.value = 1;
    reflejo.u.uSombraC.value.set('#74352c'); reflejo.u.uSombraL.value.set('#6b3027');
    peque.x = -.90; peque.z = 1;
    let tiempo = 0;
    function actor(c, dt, altura, k, abre) {
      c.root.position.y = altura;
      const d = .38 + .29 * abre;
      for (let i = 0; i < 2; i++) {
        const l = (i ? 1 : -1) * (.095 + .118 * abre);
        c.manosA[i].set(c.x + sin(c.yaw) * d + cos(c.yaw) * l, PARED + altura + .72 + k, c.z + cos(c.yaw) * d - sin(c.yaw) * l);
      }
      updateChar(c, dt); c.sombra.visible = false;
    }
    return function anima(dt, fase, t, luz) {
      tiempo += dt;
      const quieto = reduced();
      const f = quieto ? 0 : .021 * sin(tiempo * 12) + .012 * sin(tiempo * 21);
      pared.material.color.setScalar(luz * .83 + f);
      lazo.rotation.z = quieto ? 0 : .022 * sin(tiempo * 2.7);
      peque.root.visible = reflejo.root.visible = fase !== 'nota';
      if (dt === 0) for (const m of mostrador) m.visible = peque.root.visible;
      if (!peque.root.visible) return;
      const fin = fase === 'manos';
      const k = fin ? 1 : suave((t - .19) / .64);
      const alza = fin ? suave(t / .54) : 0;
      const baja = fin ? suave((t - .8) / .49) : 0;
      const salta = quieto ? 0 : .13 * sin(PI * k);
      reflejo.x = lerp(-.63, -.018, k);
      reflejo.root.scale.setScalar(lerp(.73, 1, k) * reflejo.scale);
      actor(reflejo, dt, .024 - .19 * (1 - k) + salta, alza * .28 - baja * .34, alza);
      actor(peque, dt, -.38 + k * .36 + salta, alza * .28 - baja * .34, alza);
    };
  }
}
