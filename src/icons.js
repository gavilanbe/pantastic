// Iconos tridimensionales de mejoras y retratos e ilustraciones del colmado.
import { THREE, bend } from './gfx.js';
import { makeChar, releaseCharacter, updateChar, PAN_LOOK, ISART_LOOK, MIGA_LOOK, HOGAZA_LOOK } from './chars.js';
import { COSAS } from './colgadero.js';
import { masa } from './masa.js';
import { figura, deQue } from './muestrario.js';
import { ING, NEIGH, PIPA_LOOK, STAFF, ESPINO, TRASTO_LOOK, UPG_ORDER } from './data.js';

export function renderExtras(size = 200, objs = {}, items = {}) {
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setSize(size, size); r.setPixelRatio(1);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 20);
  sc.add(new THREE.HemisphereLight(0xffffff, 0xd8b890, 1.5));
  const d = new THREE.DirectionalLight(0xfff2dc, 2.2); d.position.set(-1.2, 2.2, 2); sc.add(d);
  const k = bend.k.value; bend.k.value = 0;
  const box = new THREE.Box3(), c = new THREE.Vector3(), s = new THREE.Vector3();
  const shot = (obj, o = {}) => {
    sc.add(obj); obj.updateMatrixWorld(true); box.setFromObject(obj); box.getCenter(c); box.getSize(s);
    const m = Math.max(s.x, s.y * 1.05, s.z * 0.7) * (o.fit || 1);
    cam.position.set(c.x + m * (o.side ?? 0.5), c.y + m * (o.up ?? 1.15), c.z + m * 2.5); cam.lookAt(c.x, c.y, c.z);
    r.render(sc, cam); const url = r.domElement.toDataURL('image/webp',.96); sc.remove(obj); return url;
  };
  const out = { ing: {}, up: {}, face: {}, cosa: {} }, m0 = masa(true);
  for (const id in ING) out.ing[id] = shot(new THREE.Mesh(COSAS.geometria(id), m0), { fit: .98, up: .62, side: .30 });
  for (const id of ['moneda', 'sol', 'luna', 'nube', 'gota', 'campana', 'corazon', 'nota', 'carta', 'libreta', 'medalla', 'farol', 'plano', 'rodillo', 'miga']) out.cosa[id] = shot(new THREE.Mesh(COSAS.geometria(id), m0), { fit: .94, up: .22, side: -.18 });
  // Las obras y las mejoras son las mismas figuras de la libreta, ya puestas de frente.
  for (const id of [...UPG_ORDER, 't_lena', 't_mostrador', 't_fama', 't_amasadora']) out.up[id] = shot(new THREE.Mesh(figura(id === 't_amasadora' ? 't.taller' : deQue(id)), m0), { fit: 1.02, up: 0, side: 0 });
  out.sitio = {}; for (const id of ['pizarra', 'tocon', 'percha', 'pato', 'home', 'molino', 'rio', 'fonda', 'huerta']) out.sitio[id] = shot(new THREE.Mesh(figura('s.' + id), m0), { fit: 1.02, up: 0, side: 0 });
  // retratos: busto mirando un poco de lado
  const rim=new THREE.DirectionalLight(0xffdfab,1.55);
  rim.position.set(1.7,1.2,-2.1);sc.add(rim);
  const bust = (look, ex) => {
    const ch = makeChar({ ...look, scale: 1 }); ch.blinkT = 9; if (ex !== 'idle') ch.say(ex, 9); ch.yaw = ch.yawTo = -.14; ch.semilla=3; ch.t=.2; ch.phase=0; ch.cerca=true; ch.sinManias=true; for(let i=0;i<24;i++)updateChar(ch,.03);
    sc.add(ch.root); ch.root.updateMatrixWorld(true);
    // La cara ocupa siempre lo mismo; orejas y gorros marcan hasta dónde sube el encuadre.
    const cy = ch.F.f.cara.c[1], D0 = 3 / 2 / Math.tan(cam.fov * Math.PI / 360);
    cam.position.set(0, 1.4, D0); cam.lookAt(0, 1.4, 0); r.render(sc, cam);
    const gl = r.getContext(), px = new Uint8Array(size * size * 4); gl.readPixels(0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let fila = size - 1; while (fila > 0 && !px.subarray(fila * size * 4, (fila + 1) * size * 4).some((v, i) => i % 4 === 3 && v > 40)) fila--;
    const alto = Math.max(cy + .4, 1.4 - 1.5 + 3 * (fila + 1) / size);
    const top = alto + .04, bot = cy - .43, H = Math.max(1.02, top - bot), D = H / 2 / Math.tan(cam.fov * Math.PI / 360), my = (top + bot) / 2;
    cam.position.set(D * .08, my + D * .11, D); cam.lookAt(0, my, 0);
    r.render(sc, cam); const url = r.domElement.toDataURL('image/webp',.9); releaseCharacter(ch); return url;
  };
  const looks = { pan: PAN_LOOK, isart: ISART_LOOK, hogaza: HOGAZA_LOOK, miga: MIGA_LOOK, pipa: PIPA_LOOK, espino: ESPINO.look, trasto: TRASTO_LOOK }; for (const id in STAFF) if (STAFF[id].look) looks[id] = STAFF[id].look; for (const id in NEIGH) looks[id] = NEIGH[id].look;
  for (const id in looks) out.face[id] = Object.fromEntries(['idle', 'happy', 'talk', 'sad', 'wow'].map(ex => [ex, bust(looks[id], ex)]));
  sc.remove(rim);
  out.up.miga = out.face.miga.happy;
  out.mue = {}; for (const id in objs) out.mue[id] = shot(objs[id], { fit: 1.05, up: id === 'alfombra' ? 2.2 : 0.8 });
  out.item = {}; for (const id in items) out.item[id] = shot(items[id], { fit: id === 'anguila' ? 0.9 : 1.08, up: 0.8, side: 0.35 });
  bend.k.value = k; r.dispose(); r.forceContextLoss?.();
  return out;
}
