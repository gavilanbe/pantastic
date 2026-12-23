// Personajes: Pan (humana) y los vecinos animales. Caras pintadas en lienzo, cuerpo de piezas rígidas.
import { THREE, mat, basic, mesh, group, G, canvasTex, rnd, Spring, angLerp, clamp, lerp, blob } from './gfx.js';

import { combineGeometry } from './scenery.js';
import { reduced } from './feel.js';
import { paintBaker, panHair, panSkull, isartDetails, workwear, animateHair, spectacles } from './pan.js';
import { makeManner, stepAnimal, poseAnimal } from './manners.js';
import { animalSkull, paintAnimal, animalHead } from './fauna.js';
import { costume, paws, animalTail } from './costume.js';

const HEAD_Y = 1.1, R = 0.4;
const faceCache = new Map();

// ---------- caras ----------
function ell(g, x, y, rx, ry, fill, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); }
function faceTex(L, ex, look = 0) {
  const key = L.key + ex + look;
  const size=L.who==='isart'?768:1024;
  if (!faceCache.has(key)) faceCache.set(key,L.sp==='pan'
    ? canvasTex(size,size/2,g=>paintBaker(g,L,ex,look))
    : canvasTex(512,256,g=>paintAnimal(g,L,ex,look)));
  return faceCache.get(key);
}

// ---------- ropa ----------
const shirtCache = new Map();
function shirtTex(L) {
  const k = L.shirt + L.pat; if (!shirtCache.has(k)) shirtCache.set(k, shirtTex0(L)); return shirtCache.get(k);
}
function shirtTex0(L) {
  return canvasTex(256, 128, (g, W, H) => {
    g.fillStyle = L.shirt; g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.28;
    if (L.pat === 'raya') { g.fillStyle = '#fff'; for (let y = 6; y < H; y += 22) g.fillRect(0, y, W, 9); }
    if (L.pat === 'punto') { g.fillStyle = '#fff'; for (let y = 0; y < 6; y++) for (let x = 0; x < 12; x++) { g.beginPath(); g.arc(x * 22 + (y % 2) * 11 + 5, y * 22 + 10, 4, 0, 7); g.fill(); } }
    if (L.pat === 'cuadros') { g.fillStyle = '#000'; for (let x = 0; x < W; x += 32) g.fillRect(x, 0, 12, H); for (let y = 0; y < H; y += 32) g.fillRect(0, y, W, 12); g.fillStyle = '#fff'; for (let x = 20; x < W; x += 32) g.fillRect(x, 0, 2, H); }
    if (L.pat === 'rombos') { g.fillStyle = '#fff'; for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) { const px = x * 30 + (y % 2) * 15, py = y * 28 + 6; g.beginPath(); g.moveTo(px, py - 11); g.lineTo(px + 9, py); g.lineTo(px, py + 11); g.lineTo(px - 9, py); g.fill(); } }
    g.globalAlpha = 1;
    const wash=g.createLinearGradient(0,0,0,H);
    wash.addColorStop(0,'#2d133449');wash.addColorStop(.24,'#42112100');
    wash.addColorStop(.72,'#fff4c921');wash.addColorStop(1,'#39162442');
    g.fillStyle=wash;g.fillRect(0,0,W,H);
    // El perfil está trazado de abajo arriba. El bajo queda cerca de v=0.
    g.fillStyle='#53252326';g.fillRect(0,H-43,W,3);
    g.fillStyle='#fff4c988';
    for(let i=0;i<W;i+=6)g.fillRect(i,H-45,3,1.5);
    // Bordados entre el cuello y el dobladillo.
    g.globalAlpha=.58;g.fillStyle='#ffefd5';
    for(let i=0;i<W;i+=6)g.fillRect(i,H-18,3,1.7);
    g.globalAlpha=1;
    // cuello y bajo
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, W, 9);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, H - 12, W, 12);
  });
}
const petoCache = new Map();
function petoTex(peto = '#5f8fc4', tee = '#fbf3e3', stripes = false) { const k = peto + tee + stripes; if (!petoCache.has(k)) petoCache.set(k, petoTex0(peto, tee, stripes)); return petoCache.get(k); }
function petoTex0(peto, tee, stripes) {
  return canvasTex(512, 256, (g, W, H) => {
    const r = rnd(4);
    g.fillStyle = tee; g.fillRect(0, 0, W, H); if (stripes) { g.fillStyle = '#e2664f'; for (let y = 4; y < 130; y += 22) g.fillRect(0, y, W, 9); }
    const denim = (x, y, w, h) => {
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      g.fillStyle = peto; g.fillRect(x, y, w, h);
      g.globalAlpha = 0.16; g.strokeStyle = '#fff'; g.lineWidth = 1;
      for (let i = -H; i < W + H; i += 4) { g.beginPath(); g.moveTo(i, y + h); g.lineTo(i + h, y); g.stroke(); }
      g.globalAlpha = 0.12; g.fillStyle = '#1e3e6e'; for (let i = 0; i < 400; i++) g.fillRect(x + r() * w, y + r() * h, 2, 2);
      g.restore(); g.globalAlpha = 1;
    };
    denim(0, 118, W, 138);                                                  // pantalón
    denim(196, 52, 120, 70);                                                // peto
    for (const u of [212, 300, 20, 492]) denim(u - 13, 0, 26, u > 100 && u < 400 ? 58 : 122);   // tirantes
    g.strokeStyle = '#f0b65e'; g.lineWidth = 2.2; g.setLineDash([6, 4]);
    g.strokeRect(202, 58, 108, 60); g.strokeRect(232, 78, 48, 30);
    g.beginPath(); g.moveTo(0, 126); g.lineTo(190, 126); g.moveTo(322, 126); g.lineTo(W, 126); g.stroke();
    g.setLineDash([]);
    for (const u of [212, 300]) { g.beginPath(); g.arc(u, 62, 6, 0, 7); g.fillStyle = '#e9b949'; g.fill(); g.beginPath(); g.arc(u - 1.5, 60.5, 2, 0, 7); g.fillStyle = '#fff4c4'; g.fill(); }
    g.globalAlpha = 0.7; ell(g, 330, 170, 16, 9, '#fffaf0', 0.5); g.globalAlpha = 1;   // harina
    g.fillStyle = 'rgba(20,40,80,.25)'; g.fillRect(0, 118, W, 5);
  });
}

let _blob; function blobMat() { if (!_blob) { const t = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 4, 32, 32, 32); gr.addColorStop(0, 'rgba(60,35,25,.5)'); gr.addColorStop(1, 'rgba(60,35,25,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }); _blob = basic('#ffffff', { map: t, transparent: true, depthWrite: false }); _blob.polygonOffset = true; _blob.polygonOffsetFactor = -2; } return _blob; }
// ---------- construcción ----------
const torsoShape=G.lathe([[0.001, 0.2], [0.19, 0.2], [0.265, 0.3], [0.26, 0.46], [0.2, 0.64], [0.135, 0.76], [0.001, 0.8]], 26);
// Las texturas se comparten por especie, expresión y tejido. Solo el
// material que apunta a cada cara y camisa pertenece a este personaje.
export function releaseCharacter(ch){
  ch.root.removeFromParent();
  ch.faceMat.dispose();
  ch.torso.material.dispose();
}
let owlWing,kerchief;
export function makeChar(look) {
  const L = { ...look };
  // Las caras con el mismo pelaje comparten textura, aunque cambie la camisa.
  L.key ||= [L.sp,L.fur,L.skin,L.lash,L.iris,L.brow,L.persona].join('|');
  const sp = L.sp, isPan = sp === 'pan', isart = L.who === 'isart';
  const furM = mat(L.fur, { rough: 0.9, rim: 0.34 }), skinM = mat(L.skin, { rough: 0.85, rim: 0.3 });
  const root = group(), body = group({ parent: root });

  // torso
  const torsoMat = mat(0xffffff, { map: isPan ? petoTex(L.peto, L.tee, L.stripes) : shirtTex(L), rough: 0.88, rim: 0.3 });
  const torso = mesh(torsoShape, torsoMat, { parent: body });
  if (sp === 'buho') torso.scale.set(1.12, 1, 1.05); if (isart) torso.scale.set(1.1, 1, 1.07);

  // piernas
  const legs = [];
  for (const s of [-1, 1]) {
    const piv = group({ parent: body, p: [s * 0.115, 0.26, 0] });
    mesh(G.cap(0.082, 0.09), isPan ? mat(L.legs || L.peto || '#5f8fc4', { rough: 0.9 }) : furM, { parent: piv, p: [0, -0.1, 0] });
    legs.push(piv);
  }
  // brazos
  const arms = [];
  for (const s of [-1, 1]) {
    const piv = group({ parent: body, p: [s * 0.2, 0.67, 0] });
    piv.rotation.z = s * 0.28;
    if (sp === 'buho') {
      mesh(owlWing ||= blob((x, y, z, v) => v.set(x * 0.07, y * 0.24 - 0.2, z * 0.16), { ws: 14, hs: 10 }), furM, { parent: piv });
    } else {
      mesh(G.cap(.062,.2),isPan?skinM:furM,{parent:piv,p:[0,-.15,0]});
      if(isPan)mesh(G.sph(.082,14,10),skinM,{parent:piv,p:[0,-.3,0]});
    }
    if(!isPan)paws(L,legs[(s+1)/2],piv,s);
    arms.push(piv);
  }

  // cabeza
  const head = group({ parent: body, p: [0, HEAD_Y, 0] });
  const faceMat = mat(0xffffff, { map: faceTex(L, 'idle'), rough: 0.86, rim: 0.3 });
  const skull = mesh(isPan?panSkull():animalSkull(sp),faceMat,{parent:head});
  if (isart) {
    isartDetails(head,L);
  } else if (isPan) {
    panHair(head,L);
  } else {
    animalHead(head,L);
  }
  spectacles(head,L.glasses);
  // accesorios
  const A = isPan ? null : L.acc;
  if (A === 'boina') {
    const bm = mat('#3d3550', { rough: 0.95 }), b = group({ parent: head, p: [0.03, 0.31, -0.02], r: [0.1, 0, -0.22] });
    mesh(G.sph(0.36, 20, 12), bm, { parent: b, s: [1.16, 0.3, 1.1] }); mesh(G.cyl(0.33, 0.35, 0.06, 20), bm, { parent: b, p: [0, -0.06, 0] }); mesh(G.cyl(0.012, 0.018, 0.07, 6), bm, { parent: b, p: [0, 0.13, 0] });
  }
  if (A === 'paja') {
    const st = mat('#e9cf8f', { rough: 1 }), b = group({ parent: head, p: [0, 0.27, -0.03], r: [-0.14, 0, 0.05] });
    mesh(G.cyl(0.62, 0.64, 0.03, 28), st, { parent: b }); mesh(G.cyl(0.29, 0.33, 0.2, 22), st, { parent: b, p: [0, 0.1, 0] }); mesh(G.sph(0.29, 18, 10), st, { parent: b, p: [0, 0.19, 0], s: [1, 0.3, 1] }); mesh(G.cyl(0.335, 0.335, 0.06, 22), mat('#e2664f', { rough: 0.8 }), { parent: b, p: [0, 0.04, 0] });
  }
  if (A === 'gafas') {
    const fr = mat('#c9455a', { rough: 0.4 });
    for (const s of [-1, 1]) {
      mesh(G.tor(.119,.015,8,32),fr,{parent:head,p:[s*.202,.055,.377],r:[-.12,s*.45,0]});
      mesh(G.sph(.024,10,8),mat('#f3b243'),{parent:head,p:[s*.31,.06,.33]});
      mesh(G.cap(.011,.22),fr,{parent:head,p:[s*.365,.065,.222],r:[1.55,0,s*.42]});
    }
    mesh(G.cyl(.013,.013,.19,8),fr, { parent: head, p: [0, 0.055, 0.431], r: [0, 0, Math.PI / 2] });
  }
  if (A === 'gorro') {
    const w = mat('#fffdf7', { rough: 0.95 });
    mesh(G.cyl(0.2, 0.19, 0.16, 18), w, { parent: head, p: [0, 0.36, -0.05] });
    for (let i = 0; i < 5; i++) mesh(G.sph(0.14, 12, 10), w, { parent: head, p: [Math.cos(i * 1.257) * 0.12, 0.5, Math.sin(i * 1.257) * 0.12 - 0.05] });
    mesh(G.sph(0.15, 12, 10), w, { parent: head, p: [0, 0.54, -0.05] });
  }
  if (A === 'panuelo') {
    const pm = mat('#e2664f', { rough: 0.95 });
    mesh(kerchief ||= new THREE.SphereGeometry(R * 1.15, 22, 12, 0, Math.PI * 2, 0, 0.8), pm, { parent: head, p: [0, 0.07, -0.07], s: [1.1, 0.98, 1.08], r: [-0.5, 0, 0] });
    for (const sd of [-1, 1]) mesh(G.cone(0.07, 0.2, 6), pm, { parent: head, p: [sd * 0.08, 0.02, -0.5], r: [-1.9, 0, sd * 0.5], s: [1, 1, 0.5] });
    mesh(G.sph(0.05, 8, 6), pm, { parent: head, p: [0, 0.1, -0.47] });
  }
  if (A === 'flor') {
    const fg = group({ parent: head, p: [0.32, 0.26, 0.22], r: [0.4, 0.5, -0.5] });
    for (let i = 0; i < 6; i++) mesh(G.sph(0.045, 8, 6), mat('#ff9ac1', { rough: 0.8 }), { parent: fg, p: [Math.cos(i * 1.047) * 0.06, 0, Math.sin(i * 1.047) * 0.06], s: [1, 0.5, 1] });
    mesh(G.sph(0.04, 8, 6), mat('#ffcf4d'), { parent: fg, p: [0, 0.015, 0] });
  }
  const tail=isPan?null:animalTail(L,body);
  if(isPan)workwear(L,body,arms,legs);
  costume(L,head,body);
  // sombra de contacto
  mesh(G.plane(0.95, 0.95), blobMat(), { parent: root, p: [0, .018, 0], r: [-Math.PI / 2, 0, 0], cast: false, recv: false });
  const carryAnchor = group({ parent: body, p: [0, 0.5, 0.56] });
  const moving=new Set([head,carryAnchor,tail,...legs,...arms,...Object.values(head.userData)]);
  for(const pivot of Object.values(head.userData))if(pivot?.isGroup)packJoint(pivot,moving);
  for(const pivot of [head,body,...legs,...arms,tail])if(pivot?.isGroup)packJoint(pivot,moving);
  root.traverse(o => { if (o.isMesh) { o.castShadow = o.material!==_blob; o.receiveShadow = false; } });
  skull.receiveShadow = false;

  const ch = {
    L, root, body, head, arms, legs, tail, torso, carryAnchor, faceMat,
    x: 0, z: 0, yaw: 0, yawTo: 0, speed: 0, phase: Math.random() * 6, t: Math.random() * 10,
    carry: false, action: null, at: 0, talking: false, expr: 'idle', exprT: 0, blinkT: 1 + Math.random() * 3,
    sq: new Spring(1, 220, 13), scale: L.scale || 1, sit: false, lookAt: null, headYaw: 0, fidT: 4 + Math.random() * 6, fidYaw: 0, eyeX: 0,
    say(ex, time = 1.2) { this.expr = ex; this.exprT = time; },
    act(name) { this.action = name; this.at = 0; },
    pop(f = 3) { this.sq.kick(f); },
  };
  if(!isPan)ch.manner=makeManner(ch);
  root.scale.setScalar(ch.scale);
  return ch;
}

export function updateChar(ch, dt) {
  ch.t += dt; ch.at += dt;
  const quiet=reduced(),target=clamp(ch.speed/2.2,0,1.3);
  const mv=ch.manner?stepAnimal(ch,dt,target,quiet):target;
  if(!ch.manner)ch.phase+=dt*(5+ch.speed*3.2)*(mv>.05?1:0);
  ch.yaw = angLerp(ch.yaw, ch.yawTo, 1 - Math.exp(-dt * 11));
  ch.root.position.x = ch.x; ch.root.position.z = ch.z; ch.root.rotation.y = ch.yaw;
  const s = Math.sin(ch.phase), c = Math.cos(ch.phase);
  const sq = ch.sq.step(Math.min(dt, 0.03));
  const breathe = 1 + Math.sin(ch.t * 2.1) * 0.012;
  ch.body.scale.set(1 / Math.sqrt(sq), sq * breathe, 1 / Math.sqrt(sq));
  let spin = 0, by = Math.abs(s) * 0.05 * mv, lean = 0.1 * mv, aL = -s * 0.75 * mv, aR = s * 0.75 * mv, lL = s * 0.8 * mv, lR = -s * 0.8 * mv, azL = -0.28, azR = 0.28, headX = 0, headZ = Math.sin(ch.t * 1.1) * 0.03, roll = c * 0.05 * mv;
  if (ch.carry) { aL = aR = -1.28 + Math.abs(s) * 0.05 * mv; azL = -0.08; azR = 0.08; lean = 0.02; }
  const a = ch.action, at = ch.at;
  if (a === 'knead') { aL = -1.0 + Math.sin(at * 11) * 0.3; aR = -1.0 + Math.sin(at * 11 + 2.2) * 0.3; azL = 0.05; azR = -0.05; by -= 0.03 + Math.abs(Math.sin(at * 11)) * 0.03; lean = 0.22; headX = 0.18; }
  else if (a === 'postal') { aR = -.7; azR = 1.84 + Math.sin(at * 9) * .24; headZ = .12; headX = -.15; }
  else if (a === 'wave') { aR = 0; azR = 2.5 + Math.sin(at * 13) * 0.35; headZ = -0.1; if (at > 1.3) ch.action = null; }
  else if (a === 'joy') { const j = Math.abs(Math.sin(at * 7)); by += j * 0.26 * (at < 0.9 ? 1 : 0); azL = -2.4; azR = 2.4; aL = aR = 0; if (at > 0.95) ch.action = null; }
  else if (a === 'give') { const k = Math.sin(clamp(at / 0.5, 0, 1) * Math.PI); aR = -1.4 * k; azR = 0.1; lean = 0.12 * k; if (at > 0.5) ch.action = null; }
  else if (a === 'nod') { headX = Math.sin(at * 12) * 0.2 * (1 - at / 0.7); if (at > 0.7) ch.action = null; }
  else if (a === 'dance') { by += Math.abs(Math.sin(at * 6)) * 0.12; azL = -1.6 - Math.sin(at * 6) * 0.8; azR = 1.6 - Math.sin(at * 6) * 0.8; aL = aR = 0; roll = Math.sin(at * 6) * 0.12; headZ = Math.sin(at * 6) * 0.14; lL = Math.sin(at * 6) * 0.3; lR = -lL; }
  else if (a === 'chop') { const k = ch.chopK || 0; aL = aR = -2.75 + k * 2.35; azL = 0.3; azR = -0.3; lean = -0.12 + k * 0.5; by -= k * 0.07; headX = k * 0.25; }
  else if (a === 'hat') { const k = Math.sin(clamp(at / 1.1, 0, 1) * Math.PI); aR = -2.75 * Math.min(1, k * 1.6); azR = 0.55; headZ = 0.12 * k; headX = -0.08 * k; if (at > 1.1) ch.action = null; }
  else if (a === 'taste') { const k = Math.min(1, Math.sin(clamp(at / 1.3, 0, 1) * Math.PI) * 1.7); aR = -2.1 * k; azR = -0.55 * k; headX = 0.1 * k + Math.sin(at * 16) * 0.04 * k; if (at > 1.3) ch.action = null; }
  else if (a === 'spin') { const k = clamp(at / 0.75, 0, 1), e = 1 - Math.pow(1 - k, 3); spin = e * Math.PI * 2; by += Math.sin(k * Math.PI) * 0.2; azL = -1.2; azR = 1.2; if (at > 0.75) ch.action = null; }
  else if (a === 'toss') { const k = clamp(at / 1.15, 0, 1); aL = aR = k < 0.2 ? -1.2 - k * 8 : -2.8 + Math.max(0, k - 0.75) * 5; azL = 0.25; azR = -0.25; headX = -0.28 * Math.sin(k * Math.PI); by += k < 0.2 ? k * 0.3 : 0; if (at > 1.15) ch.action = null; }
  else if (a === 'clap') { const sn = Math.sin(at * 17); aL = aR = -1.35; azL = 0.32 + sn * 0.24; azR = -0.32 - sn * 0.24; by += Math.abs(Math.sin(at * 8.5)) * 0.05; headZ = Math.sin(at * 4) * 0.08; }
  else if (a === 'cross') { aL = aR = -0.95; azL = 0.8; azR = -0.8; lL = Math.max(0, Math.sin(at * 9)) * -0.16; headZ = 0.07; lean = -0.03; }
  else if (a === 'sad') { headX = 0.3; azL = -0.12; azR = 0.12; by -= 0.03; if (at < 0.05) ch.say('sad', 1.6); if (at > 1.5) ch.action = null; }
  const species=ch.L.sp;
  const pace=species==='liebre'?9:species==='erizo'?7.6:species==='tejon'?4:5.7;
  const chatting=ch.talking && !a && !ch.carry;
  ch.gesture=lerp(ch.gesture||0,chatting?1:0,1-Math.exp(-dt*12));
  if(!a&&!ch.carry){
    const t=ch.t*pace,g=ch.gesture,beat=Math.sin(t),sway=Math.sin(t*.51);
    // El gesto se funde con el reposo, sin devolver los brazos de golpe.
    headX+=Math.sin(t*1.35)*.047*g;
    headZ+=sway*.083*g;
    aR+=(-.79+beat*.31)*g;azR+=(.25+sway*.19)*g;aL+=beat*.13*g;
    switch(species){
      case 'oveja':
        headZ+=.08*g;azL-=.34*g;aL-=(1.03+.23*sway)*g;break;
      case 'tejon':
        headX+=g*(.06+.095*beat);azR-=.51*g;aR-=.43*g;break;
      case 'liebre':
        by+=.052*g*Math.max(beat,0);azL-=.96*g;azR+=.55*g;break;
      case 'rana':
        azL-=g*(.74+.28*beat);azR+=g*(.52+.22*beat);break;
      case 'erizo':
        aL-=1.46*g;aR-=.67*g;azL+=.62*g;azR-=.75*g;headZ-=.08*g;break;
      case 'zorro':
        azL-=.43*g;aL-=g*(.78+sway*.28);roll+=.057*g*sway;break;
      case 'buho':
        azL-=g*(.52+sway*.32);azR+=g*(.52+sway*.32);headZ+=.09*sway*g;break;
    }
  }
  if(species==='pan'){
    const moving=!reduced();
    if(!a && moving){
      // La cabeza compensa la inclinación del cuerpo al correr.
      headX-=.083*mv;
      headZ+=.026*s*mv;
      if(!ch.carry){
        const weight=Math.sin(ch.t*1.72)*(1-Math.min(1,mv));
        roll+=.025*weight;
        headZ-=.046*weight;
        azL-=.032*weight;
        azR+=.032*weight;
        aL-=.063*weight;
        aR+=.063*weight;
      }
    }
    const pose=a==='postal'?ch.posture||'wave':a;
    const wave=pose==='wave';
    const high=pose==='cheer'||a==='joy';
    // El saludo se abre hacia fuera para que la mano no cruce la melena.
    const lift=wave||high;
    ch.arms[1].position.set(lift?.242:.2,.67,lift?.085:0);
    ch.arms[0].position.set(high?-.242:-.2,.67,high?.085:0);
    if(wave){
      azR=2.03+(moving?Math.sin(at*10)*.19:0);
      aR=.64;headZ=.14;headX=-.055;roll=.046;
      azL=-.44;aL=-.25;
    }else if(high){
      azR=2.1;azL=-azR;aL=aR=.55;headZ=-.12;headX=-.05;
      if(pose==='cheer')lL=.72;
    }else if(pose==='surprise'){
      azR=-.08;azL=.08;aL=aR=-1.98;headZ=.135;headX=.02;roll=-.07;
    }
  }
  // La bandeja sigue las manos. El paso o la siguiente acción interrumpen la cata.
  let breatheIn=0;
  if(a==='aroma'){
    if(mv>.08||!ch.carry||at>1.47)ch.action=null;
    else {
      const t=at/1.47;
      breatheIn=reduced()?.35:Math.pow(Math.sin(Math.PI*t),1.6);
      const inspect=ch.L.sp!=='pan';
      lean+=.065*breatheIn;headX+=(inspect?.32:.235)*breatheIn;headZ+=(inspect?-.18:.091)*breatheIn;
      aL=aR=-1.28-.365*breatheIn;
      azR=.066+.05*breatheIn;azL=-azR;
      by+=.036*breatheIn;
      if(!reduced()){lL=.17*Math.sin(2*Math.PI*t);lR=-lL;}
    }
  }
  if(a==='expect'){
    const k=Math.sin(Math.PI*Math.min(1,at/1.05));
    aL=aR=-1.11*k;azR=.45*k;azL=-azR;
    headX=-.125*k;lean=.14*k;headZ=.092*k;
    if(at>=1.05||mv>.1)ch.action=null;
  }
  if(a==='doubt'){
    headZ=.21;headX=.16;azR=-.34;aR=-1.65;
    if(at>1.2)ch.action=null;
  }
  if(ch.sit){
    lL=lR=-1.42;
    // La sombra se queda en el suelo. La cadera se apoya en el asiento,
    // cualquiera que sea la talla del vecino.
    by=ch.seatHeight?ch.seatHeight/ch.scale-.184:-.14;
  }
  ch.body.position.y = by; ch.body.rotation.x = lean; ch.body.rotation.z = roll; if (spin) ch.root.rotation.y = ch.yaw + spin;
  ch.carryAnchor.rotation.z = ch.carry ? s * 0.05 * mv : 0; ch.carryAnchor.rotation.x = ch.carry ? -lean * 0.8 : 0; ch.carryAnchor.position.z=.56-.07*breatheIn;
  ch.carryAnchor.rotation.x-=.085*breatheIn;
  ch.carryAnchor.position.y = 0.5+.164*breatheIn + (ch.carry ? Math.abs(s) * 0.025 * mv : 0);
  ch.arms[0].rotation.x = aL; ch.arms[1].rotation.x = aR; ch.arms[0].rotation.z = azL; ch.arms[1].rotation.z = azR;
  ch.legs[0].rotation.x = lL; ch.legs[1].rotation.x = lR;
  // la cabeza y los ojos siguen a quien miran; si no, curiosean de vez en cuando
  let hy = 0; ch.eyeX = 0;
  if (ch.lookAt && (!a || a === 'cross' || a === 'clap' || a==='wave'||a==='expect')) { let rel = Math.atan2(ch.lookAt.x - ch.x, ch.lookAt.z - ch.z) - ch.yaw; rel = Math.atan2(Math.sin(rel), Math.cos(rel)); if (Math.abs(rel) < 2.3) { hy = clamp(rel, -0.7, 0.7); ch.eyeX = Math.abs(rel) > 0.35 ? Math.sign(rel) : 0; } }
  else if (!a && mv < 0.05) { ch.fidT -= dt; if (ch.fidT < 0) { ch.fidT = 4 + Math.random() * 7; ch.fidYaw = ch.fidYaw ? 0 : (Math.random() - 0.5) * 1.1; } hy = ch.fidYaw; ch.eyeX = Math.abs(hy) > 0.3 ? Math.sign(hy) : 0; }
  if(ch.sit&&ch.seatedGaze!=null){hy=ch.seatedGaze;ch.eyeX=0;}
  ch.headYaw += (hy - ch.headYaw) * (1 - Math.exp(-dt * 7));
  ch.head.rotation.y = ch.headYaw;
  ch.head.rotation.x = headX - 0.2 + Math.sin(ch.t * 0.9) * 0.02; ch.head.rotation.z = headZ - roll * 0.6;
  ch.head.position.y = HEAD_Y + Math.sin(ch.phase * 2) * 0.008 * mv;
  if(ch.head.userData.fall)animateHair(ch,dt,mv,s,c,quiet);
  if(ch.manner)poseAnimal(ch,dt,mv,s,c,quiet);
  // cara
  ch.blinkT -= dt; ch.exprT -= dt;
  let ex = ch.exprT > 0 ? ch.expr : 'idle';
  if (ch.talking) ex = Math.sin(ch.t * (pace+16)) > 0 ? 'talk' : (ch.exprT > 0 ? ch.expr : 'idle');
  else if (ex === 'idle' && ch.blinkT < 0.12) ex = 'blink';
  if (ch.blinkT < 0) ch.blinkT = 1.6 + Math.random() * 3.5;
  if(species==='pan'&&!ch.talking){
    if(a==='postal')ex=ch.posture==='cheer'?'happy':ch.posture==='surprise'?'wow':'wink';
    else if(ex==='idle'){
      if(a==='knead'||a==='chop')ex='focused';
      if(a==='joy'||a==='dance')ex='happy';
      if(a==='wave'&&at>.22&&at<.65)ex='wink';
    }
  }
  if(ch.manner?.expression&&!ch.talking&&(ex==='idle'||a==='joy'))ex=ch.manner.expression;
  const lk = ex === 'idle' ? ch.eyeX : 0;
  if (ex !== ch._ex || lk !== ch._lk) {
    ch._ex = ex; ch._lk = lk; ch.faceMat.map = faceTex(ch.L, ex, lk);
    if(ch.head.userData.beak)ch.head.userData.beak.rotation.x=ex==='talk'||ex==='wow'?2.39:1.9;
    if(species==='rana')for(const sgn of [-1,1]){
      const pupil=ch.head.userData['pup'+sgn];
      const closed=ex==='blink'||ex==='happy';
      pupil.scale.y=closed?.096:ex==='sad'?.77:1;
      pupil.rotation.z=ex==='sad'?-sgn*.19:0;
      const iris=ch.head.userData['iris'+sgn];
      iris.position.x=-sgn*.008+lk*.027;
      iris.scale.setScalar(ex==='wow'?.77:1);
    }
  }
}

export const PAN_LOOK = { sp: 'pan', fur: '#f4cfae', skin: '#f4cfae', key: 'pan', acc: 'diadema' };
/** Isart: calvo, barba corta, gafas redondas y siempre con algo en la cabeza (de fábrica, el gorro de panadero). */
export const ISART_LOOK = { sp: 'pan', who: 'isart', fur: '#f1c9a8', skin: '#f1c9a8', key: 'isart', peto: '#34466b', tee: '#f6eedc', legs: '#bfa987', acc: 'gorro', capC: '#d8c4a0', glasses: 'redondas', scale: 1.05 };
export const MIGA_LOOK = { persona: 'miga', lash: true, sp: 'raton', fur: '#b9b3c4', skin: '#f6eef0', shirt: '#f08a7b', pat: 'raya', acc: 'delantal', scale: 0.72 };

const V_SP = ['liebre', 'tejon', 'zorro', 'raton', 'oveja', 'rana', 'erizo', 'buho'];
const V_FUR = { liebre: ['#e9dccb', '#b89a86', '#f1c9a0'], tejon: ['#77737f', '#9a8f86'], zorro: ['#d9773c', '#c9a27a', '#e9a35e'], raton: ['#c9bfb4', '#a59ab0', '#e6d2bd'], oveja: ['#fbf3e4', '#e9e0ee', '#d9c9b8'], rana: ['#7fc47a', '#a9cf63', '#6bb8a4'], erizo: ['#9a7a62', '#7d6a5c'], buho: ['#b79a7c', '#8f8fa3', '#c9a98a'] };
const V_SKIN = { liebre: '#fff3df', tejon: '#f4f1ea', zorro: '#fff6ea', raton: '#f6eef0', oveja: '#f0d5c0', rana: '#eaf6cf', erizo: '#f6dcc0', buho: '#f3e3c8' };
const V_SHIRT = ['#e07a5f', '#81b29a', '#f2cc8f', '#6d9dc5', '#b388c9', '#ef8fa6', '#5aa9a3', '#e9a03b', '#8d99ae'];
const V_PAT = ['liso', 'raya', 'punto', 'cuadros', 'rombos'];
export function randomLook(seed) {
  const r = rnd(seed * 7919 + 13); const sp = V_SP[Math.floor(r() * V_SP.length)];
  const f = V_FUR[sp];
  const visitor={ sp, fur: f[Math.floor(r() * f.length)], skin: V_SKIN[sp], shirt: V_SHIRT[Math.floor(r() * V_SHIRT.length)], pat: V_PAT[Math.floor(r() * V_PAT.length)], acc: r() < 0.18 ? ['cinta', 'lazo', 'gorra'][Math.floor(r() * 3)] : null, scale: 0.92 + r() * 0.1 };
  if(visitor.acc&&(sp==='rana'||sp==='oveja'||sp==='erizo'))visitor.acc='lazo';
  if(visitor.acc==='cinta'&&sp==='buho')visitor.acc='gorra';
  return visitor;
}

// Se unen las piezas rígidas en el espacio de cada articulación. La piel
// animada, los ojos, las orejas y las anclas de objetos quedan independientes.
const joints=new Map();
function packJoint(parent,moving){
  const pieces=[], groups=[];
  function gather(o,matrix){
    if(moving.has(o))return;
    o.updateMatrix();
    if(matrix)o.matrixWorld.multiplyMatrices(matrix,o.matrix);
    else o.matrixWorld.copy(o.matrix);
    if(o.isGroup){
      for(const child of o.children)gather(child,o.matrixWorld);
      groups.push(o);
    }else if(o.isMesh){
      const m=o.material;
      if(!m.map&&!m.transparent&&!m.vertexColors&&!m.metalness&&m.side===THREE.FrontSide)pieces.push(o);
    }
  }
  for(const child of parent.children)gather(child,null);
  if(pieces.length<2)return;
  const signature=pieces.map(o=>o.geometry.id+':'+o.material.id+':'+o.matrixWorld.elements.join(',')).join('|');
  let geo=joints.get(signature);
  if(!geo){
    geo=combineGeometry(pieces);
    joints.set(signature,geo);
  }
  for(const part of pieces)part.removeFromParent();
  for(const g of groups)if(!g.children.length)g.removeFromParent();
  mesh(geo,mat('#fff',{vc:true,rim:.32,rough:.78}),{parent});
}
