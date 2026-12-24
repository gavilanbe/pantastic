// Sonido. Dos maneras de sonar: grabado (efectos, ambientes y música de snd/, con posición y una radio en el obrador)
// y sintetizado (lo de siempre: osciladores y «Masa madre», el tema del obrador en 6/8), que además hace de reserva mientras carga lo grabado.
import { createScore, isUnderscore } from './score.js';
import { separaTomas } from './efectos.js';
import { SFX_LIST, PICK, GAIN, CORTES, soundURL } from './snd.js';
let ac, master, musicBus, sfxBus, ambBus, radioF, radioG, delay, started = false, muted = false, volM = 0.5, volS = 0.8, real = true, station = 'migas', stFiles = { day: ['mus_day', 'mus_day2'], eve: ['mus_eve'] }, staticG = null; const tune = { sig: 1, noise: 0 };
let memoriaBus, recuerdo = null, estirando = null;
export function setVolume(m, s) {
  volM = m; volS = s;
  if (!ac) return;
  if (!s) { tirante(0); amasadora(false); }
  mezclaMusica();
  level(sfxBus.gain, s, ac.currentTime, .02);
  level(ambBus.gain, s, ac.currentTime, .04);
}
const M = (m) => 440 * Math.pow(2, (m - 69) / 12);
const N = { C: 0, 'C#': 1, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const n = (s) => { const m = s.match(/^([A-G][b#]?)(\d)$/); return 12 * (Number(m[2]) + 1) + N[m[1]]; };

export function initAudio() {
  if (started) return;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  try { ac = new Context(); } catch { return; }
  started = true;
  master = ac.createGain(); master.gain.value = muted ? 0 : 0.9;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3;
  master.connect(comp); comp.connect(ac.destination);
  musicBus = ac.createGain(); musicBus.gain.value = volM; sfxBus = ac.createGain(); sfxBus.gain.value = volS;
  memoriaBus = ac.createGain(); memoriaBus.gain.value = volM; memoriaBus.connect(master);
  delay = ac.createDelay(1); delay.delayTime.value = 0.34; const fb = ac.createGain(); fb.gain.value = 0.28; const lp = ac.createBiquadFilter(); lp.frequency.value = 2200;
  delay.connect(lp); lp.connect(fb); fb.connect(delay); const wet = ac.createGain(); wet.gain.value = 0.07; lp.connect(wet); wet.connect(master);
  // la música pasa por «la radio»: un filtro y un volumen que dependen de dónde esté Pan
  radioF = ac.createBiquadFilter(); radioF.type = 'lowpass'; radioF.frequency.value = 18000; radioF.Q.value = 0.4; radioG = ac.createGain();
  musicBus.connect(radioF); radioF.connect(radioG); radioG.connect(master); radioG.connect(delay); sfxBus.connect(master);
  ambBus = ac.createGain(); ambBus.gain.value = volS; ambBus.connect(master);
  // el ruido entre emisoras: sale por la misma radio que la música
  { const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = l * 0.6 + w * 0.4; d[i] = l * (0.7 + 0.3 * Math.sin(i / 900)) + (Math.random() < 0.0006 ? (Math.random() - 0.5) * 3 : 0); }
    const src = ac.createBufferSource(); src.buffer = b; src.loop = true; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 0.35; staticG = ac.createGain(); staticG.gain.value = 0; src.connect(bp); bp.connect(staticG); staticG.connect(musicBus); src.start(); }
  if (mood) { playing = true; nextT = ac.currentTime + .12; }
  setInterval(tick, 50);
  if (real) preload();
  addEventListener('storage', e => {
    if (e.key !== 'pantastic-snd-pick') return;
    try { picks = JSON.parse(e.newValue) || {}; } catch { picks = {}; }
    if (real) preload();
  });
  addEventListener('blur', () => { tirante(0); amasadora(false); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { tirante(0); amasadora(false); } });
}
export function toggleMute() { muted = !muted; if (muted) { tirante(0); amasadora(false); } if (master) master.gain.setTargetAtTime(muted ? 0 : 0.9, ac.currentTime, 0.05); return muted; }
export function resumeAudio() { if (ac && ac.state === 'suspended') ac.resume(); }

// Lo que se pide al sonar (más bajo, más agudo) también vale para lo sintetizado.
let fV = 1, fT = 1;
function tone(o) {
  if (!ac) return; if (fT !== 1) { o.f *= fT; if (o.to) o.to *= fT; } if (fV !== 1) o.g = (o.g ?? .2) * fV; const t = o.t ?? ac.currentTime, os = ac.createOscillator(), g = ac.createGain();
  os.type = o.type || 'sine'; os.frequency.setValueAtTime(o.f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + (o.slide ?? o.d));
  if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.2; lg.gain.value = o.f * 0.006; l.connect(lg); lg.connect(os.frequency); l.start(t + 0.12); l.stop(t + o.d + 0.1); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g ?? 0.2, t + (o.a ?? 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
  let out = g; if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(o.lp, t); if (o.lpTo) f.frequency.exponentialRampToValueAtTime(o.lpTo, t + o.d); g.connect(f); out = f; }
  os.connect(g); out.connect(o.bus || sfxBus); os.start(t); os.stop(t + o.d + 0.05);
}
let noiseBuf;
function noise(o) {
  if (!ac) return; if (fT !== 1) { o.f = (o.f || 2000) * fT; if (o.fTo) o.fTo *= fT; } if (fV !== 1) o.g = (o.g ?? .2) * fV; const t = o.t ?? ac.currentTime;
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = ac.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 2000, t); if (o.fTo) f.frequency.exponentialRampToValueAtTime(o.fTo, t + o.d); f.Q.value = o.q ?? 1;
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g ?? 0.2, t + (o.a ?? 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
  s.connect(f); f.connect(g); g.connect(o.bus || sfxBus); s.start(t, Math.random()); s.stop(t + o.d + 0.05);
}

// ---------- efectos ----------
const FX = {
  step: () => noise({ f: 500 + Math.random() * 300, q: 1.2, d: 0.07, g: 0.05 }),
  pop: () => tone({ f: 420, to: 880, d: 0.12, g: 0.22, type: 'triangle' }),
  place: () => { tone({ f: 220, to: 150, d: 0.1, g: 0.25, type: 'triangle' }); noise({ f: 900, d: 0.06, g: 0.08 }); },
  pick: () => tone({ f: 330, to: 620, d: 0.1, g: 0.18, type: 'triangle' }),
  squish: () => { tone({ f: 170 + Math.random() * 40, to: 90, d: 0.16, g: 0.3 }); noise({ f: 400, fTo: 180, d: 0.14, g: 0.12, type: 'lowpass' }); },
  perfect: () => [0, 4, 7, 12].forEach((s, i) => tone({ f: M(81 + s), t: ac.currentTime + i * 0.045, d: 0.3, g: 0.13, type: 'triangle' })),
  good: () => [0, 4].forEach((s, i) => tone({ f: M(76 + s), t: ac.currentTime + i * 0.05, d: 0.2, g: 0.12, type: 'triangle' })),
  meh: () => tone({ f: 300, to: 230, d: 0.18, g: 0.12, type: 'triangle' }),
  coin: () => { tone({ f: M(88), d: 0.09, g: 0.13, type: 'square', lp: 5000 }); tone({ f: M(93), t: ac.currentTime + 0.07, d: 0.4, g: 0.14, type: 'square', lp: 5000 }); },
  ding: () => { for (const [f, g] of [[M(84), 0.25], [M(84) * 2.76, 0.1], [M(84) * 5.4, 0.05]]) tone({ f, d: 1.6, g }); },
  tiza: () => { noise({ f: 2500 + Math.random() * 1500, fTo: 1900, q: 1.6, d: 0.06 + Math.random() * 0.04, g: 0.05 }); noise({ f: 700, d: 0.03, g: 0.035 }); },
  tick: () => tone({ f: M(96), d: 0.05, g: 0.1, type: 'square', lp: 4000 }),
  bell: () => { tone({ f: M(86), d: 0.9, g: 0.12 }); tone({ f: M(91), t: ac.currentTime + 0.14, d: 1.1, g: 0.12 }); },
  page: () => noise({ f: 2500, fTo: 900, d: 0.16, g: 0.1, q: 0.7 }),
  buy: () => { tone({ f: M(72), d: 0.08, g: 0.14, type: 'triangle' }); tone({ f: M(79), t: ac.currentTime + 0.07, d: 0.16, g: 0.14, type: 'triangle' }); },
  no: () => { tone({ f: 210, d: 0.1, g: 0.14, type: 'triangle' }); tone({ f: 170, t: ac.currentTime + 0.11, d: 0.16, g: 0.14, type: 'triangle' }); },
  stamp: () => { tone({ f: 130, to: 60, d: 0.14, g: 0.4 }); noise({ f: 700, fTo: 200, d: 0.09, g: 0.2, type: 'lowpass' }); },
  thud: () => { tone({ f: 96, to: 46, d: 0.17, g: 0.38 }); noise({ f: 320, fTo: 120, d: 0.1, g: 0.14, type: 'lowpass' }); },
  glass: () => { for (const [f, g, d] of [[2090, 0.11, 0.42], [3470, 0.06, 0.3], [5240, 0.03, 0.2]]) tone({ f: f * (0.97 + Math.random() * 0.06), d, g }); },
  creak: () => { for (let i = 0; i < 8; i++) tone({ f: 82 + i * 7 + Math.random() * 10, d: 0.035, t: ac.currentTime + i * 0.043 * (1 - i * 0.03), g: 0.07, type: 'sawtooth', lp: 1100 }); },
  poof: () => noise({ f: 1400, fTo: 400, d: 0.22, g: 0.12, q: 0.5 }),
  whoosh: () => noise({ f: 300, fTo: 1600, d: 0.25, g: 0.1, q: 0.8 }),
  heart: () => [0, 7, 12].forEach((s, i) => tone({ f: M(79 + s), t: ac.currentTime + i * 0.08, d: 0.35, g: 0.12 })),
  fire: () => noise({ f: 300, fTo: 900, d: 0.4, g: 0.12, type: 'lowpass' }),
  purr: () => {
    for(let i=0;i<9;i++){
      const t=ac.currentTime+i*.047;
      tone({t,f:87+i*1.6,to:63,d:.106,g:.074,type:'triangle',lp:320});
      noise({t,f:205,fTo:354,q:1.75,d:.115,g:.076});
    }
  },
  // El aire entra a tirones, rascando, y sale en un silbido.
  ronca: () => {
    for (let i = 0; i < 12; i++) { const t = ac.currentTime + i * .052, k = Math.sin(Math.PI * (i + .5) / 12); noise({ t, f: 230 + i * 24, q: 2.1, d: .08, g: .060 * k }); tone({ t, f: 72 + i * 1.6, to: 60, d: .075, g: .060 * k, type: 'triangle', lp: 420 }); }
    noise({ t: ac.currentTime + .84, f: 1450, fTo: 600, q: 5, d: .80, a: .24, g: .024 });
  },
  split: () => {
    tone({f:172,to:51,d:.28,g:.25,type:'triangle'});
    noise({f:1320,fTo:310,d:.17,g:.45});
    for(let i=0;i<4;i++)noise({t:ac.currentTime+.036*i,f:1850+395*i,fTo:880,d:.08,g:.19});
  },
  stone: () => noise({f:385,fTo:780,q:.56,g:.16,d:.24,a:.035}),
  water: () => {
    for(let i=0;i<3;i++)tone({t:ac.currentTime+.046*i,f:460+i*90,to:960+i*224,d:.113,g:.082});
  },
  quack: () => { tone({ f: 520, to: 380, d: 0.12, g: 0.12, type: 'sawtooth', lp: 1800 }); tone({ f: 480, to: 340, t: ac.currentTime + 0.16, d: 0.14, g: 0.12, type: 'sawtooth', lp: 1800 }); },
  fanfare: () => [[72, 0], [76, 0.12], [79, 0.24], [84, 0.36], [81, 0.56], [84, 0.68], [88, 0.8]].forEach(([m, d]) => { tone({ f: M(m), t: ac.currentTime + d, d: 0.5, g: 0.14, type: 'triangle' }); tone({ f: M(m - 12), t: ac.currentTime + d, d: 0.5, g: 0.08 }); }),
  day: () => [[69, 0], [72, 0.16], [77, 0.32], [81, 0.56]].forEach(([m, d]) => tone({ f: M(m), t: ac.currentTime + d, d: 0.9, g: 0.12 })),
};
const ALT = {
  agarra: 'squish', golpe: 'squish', base: 'place', pliega: 'whoosh', punto: 'tick', forma: 'squish',
  rasqueta: 'tick', junta: 'squish', pieza: 'pop', seda: 'perfect', leva: 'ding', brasa: 'tick',
  quemado: 'meh', brasas: 'no', carro: 'place', tray: 'pick', tronco: 'pick', astilla: 'split',
  sale_horno: 'pick', fermenta: 'place', cesta: 'place', trazo: 'squish', bocado: 'split', nudo: 'place',
  hoja: 'whoosh', siembra: 'tick', riego: 'water', tierra: 'thud', anzuelo: 'whoosh', carrete: 'tick',
  corcho: 'water', aleta: 'water', mezcla: 'water', plato: 'glass', untar: 'squish', miel: 'squish',
  tapa: 'tick', foto: 'tick', revela: 'page', tira: 'creak', tela: 'whoosh', sobre: 'page',
  pegatina: 'page', monedero: 'coin', ruleta: 'tick', bola: 'pop', cohete: 'poof', corazon: 'heart',
  step_wood: 'step', step_stone: 'step', step_grass: 'step', sweep: 'whoosh', cut: 'squish', knock: 'tick', splash: 'pop', lata: 'place', vapor: 'whoosh', cruje: 'split', nudillo: 'tick', bolsa: 'page', espiga: 'whoosh', dial: 'tick' };
let surface = 'wood'; export function setSurface(s) { surface = s; }
// Una ráfaga de migas o una hoz atravesando muchas espigas en un mismo fotograma
// solo necesitan un ataque. Las tomas rotan sin consumir el azar de la partida.
const ultimo = Object.create(null), turno = Object.create(null);
const pausa = { blip: .053, pieza: .035, trazo: .043, carrete: .078, riego: .12, tiza: .044,
  water: .063, hoja: .06, aire_masa: .057, cohete: .09, fire: .13, whoosh: .048, bell: .15,
  espiga: .075, stone: .086, bolsa: .053, tick: .027, cut: .032, squish: .032, pop: .024, cruje: .055 };
const letras = 'abcdef';
function toma(id) {
  const letra = picks[id];
  return letra?.length === 1 && letras.slice(0, SFX_LIST[id][1]).includes(letra) ? letra : (PICK[id] || 'a');
}
const familia = {};
for (const [file, cortes] of Object.entries(CORTES)) {
  for (const id of Object.keys(cortes)) familia[id.slice(0, -2)] = file;
}
export function sfx(name, o = {}) {
  if (!ac || muted || !volS) return;
  if (name === 'step') name = 'step_' + surface;
  const t = ac.currentTime;
  if (t - ultimo[name] < (pausa[name] || .012)) return;
  ultimo[name] = t;
  const pitch = o.pitch || o.rate || 1, volumen = o.v ?? o.g ?? 1;
  const L = real && SFX_LIST[name];
  let b;
  if (L) {
    const i = turno[name] || 0;
    const v = L[2] ? letras[i % L[1]] : toma(name);
    turno[name] = i + 1;
    b = bufs[name + '_' + v] || bufs[name + '_a'];
    if (!b) load(familia[name]);
  }
  if (!b) {
    fV = volumen; fT = pitch;
    try { (FX[name] || FX[ALT[name]])?.(); } finally { fV = fT = 1; }
    return;
  }
  const s = ac.createBufferSource(), g = ac.createGain();
  s.buffer = b;
  s.playbackRate.value = pitch * (L[2] ? 1 + .012 * (turno[name] % 5 - 2) : 1);
  // Las burbujas de texto y los botones no tapan el aviso de soltar.
  const secundario = estirando && (name === 'blip' || name === 'tick' || name === 'pop');
  g.gain.value = (GAIN[name] ?? .6) * volumen * (secundario ? .32 : 1);
  s.connect(g);
  if (o.pan && ac.createStereoPanner) {
    const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan));
    g.connect(p); p.connect(sfxBus);
    s.onended = () => { s.disconnect(); g.disconnect(); p.disconnect(); };
  } else {
    g.connect(sfxBus);
    s.onended = () => { s.disconnect(); g.disconnect(); };
  }
  s.start();
}

// Las dos texturas del tirón se controlan por separado. La primera sigue
// el movimiento real de la mano. La segunda avisa de la proximidad del límite.
let goma = null, motor = null, vuelta = 0;
function continuo(b, inicio = 0) {
  const src = ac.createBufferSource(), g = ac.createGain();
  src.buffer = b; src.loop = true; g.gain.value = 0;
  src.connect(g); g.connect(sfxBus);
  src.onended = () => { src.disconnect(); g.disconnect(); };
  src.start(0, inicio * b.duration);
  return { src, g };
}
function cortar(capa, t) {
  capa.g.gain.setTargetAtTime(0, t, .009);
  capa.src.stop(t + .05);
}
function amasadora(on) {
  if (on && real && !muted && volS && !document.hidden && bufs.motor_a) {
    if (!motor) {
      motor = continuo(bufs.motor_a);
      level(motor.g.gain, GAIN.motor, ac.currentTime, .075);
    }
  } else if (motor) { cortar(motor, ac.currentTime); motor = null; }
}
function paraTiron(t) {
  if (!goma) return;
  if (goma.src) {
    cortar(goma, t); cortar(goma.fibra, t);
  } else {
    goma.g.gain.setTargetAtTime(0, t, .011);
    for (const s of [goma.o1, goma.o2, goma.lf]) s.stop(t + .06);
  }
  goma = null; estirando = false; mezclaMusica();
}
export function tirante(k = 0, corre = 1, vel = 1, punto = .83, textura = 1) {
  if (!ac) return;
  const t = ac.currentTime;
  if (muted || !volS || k <= 0 || document.hidden) return paraTiron(t);
  if (!goma) {
    estirando = true; mezclaMusica();
    if (real && bufs.tensa_a && bufs.fibra_a) {
      vuelta = (vuelta + .317) % 1;
      goma = continuo(bufs.tensa_a, vuelta);
      goma.fibra = continuo(bufs.fibra_a, 1 - vuelta);
    }
  }
  if (goma?.src) {
    const avance = cl(Math.abs(vel) / corre);
    const alLimite = cl((k - punto + .2) / .32);
    const pulso = .56 + .48 * k + .24 * avance;
    level(goma.src.playbackRate, pulso * corre ** .38, t, .021);
    level(goma.g.gain, GAIN.tensa * (.18 + .48 * avance + .34 * k) * textura, t, .018);
    level(goma.fibra.src.playbackRate, .72 + .6 * alLimite, t, .025);
    level(goma.fibra.g.gain, GAIN.fibra * alLimite ** 2 * (.57 + .43 * avance), t, .016);
    return;
  }
  if (!goma) { if (k <= 0) return; const o1 = ac.createOscillator(), o2 = ac.createOscillator(), lf = ac.createOscillator(), lg = ac.createGain(), f = ac.createBiquadFilter(), g = ac.createGain(), tr = ac.createGain(); o1.type = 'triangle'; o2.type = 'sine'; lf.type = 'square'; f.type = 'lowpass'; f.Q.value = 3; g.gain.value = 0; tr.gain.value = 1; o1.connect(f); o2.connect(f); f.connect(tr); tr.connect(g); g.connect(sfxBus); lf.connect(lg); lg.connect(tr.gain); lg.gain.value = 0; o1.start(); o2.start(); lf.start(); goma = { o1, o2, lf, lg, f, g, off: 0 }; }
  const f0 = 92 * corre ** .4 * (1 + k * 1.15); goma.o1.frequency.setTargetAtTime(f0, t, .03); goma.o2.frequency.setTargetAtTime(f0 * 1.503, t, .03); goma.f.frequency.setTargetAtTime(240 + 900 * k * k, t, .04); goma.g.gain.setTargetAtTime(k > 0 ? .035 + .075 * k : 0, t, k > 0 ? .03 : .015);
  goma.lf.frequency.setTargetAtTime(9 + 26 * k, t, .05); goma.lg.gain.setTargetAtTime(Math.max(0, k - .62) * .9, t, .05);
}
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
export function note(i, g = 0.16) { if (!ac || muted) return; const f = M(72 + PENTA[Math.max(0, Math.min(PENTA.length - 1, Math.round(i)))]); tone({ f, d: 0.35, g, type: 'triangle' }); tone({ f: f * 2, d: 0.18, g: g * 0.35 }); }
let ducked = false;
function mezclaMusica() {
  if (!ac) return;
  const sig = real && synthOn() ? tune.sig ** 1.5 : 1;
  const prioridad = recuerdo ? .11 : ducked ? .4 : estirando ? .63 : 1;
  level(musicBus.gain, volM * sig * prioridad, ac.currentTime, recuerdo || estirando ? .06 : .15);
  level(memoriaBus.gain, volM * (ducked ? .67 : 1), ac.currentTime, .08);
}
export function duck(on) { ducked = on; mezclaMusica(); }

/** Dos fragmentos de «La huella de Pan», la música de la portada. La radio se retira debajo de la
 * firma y de la respuesta de Hogaza. Obedecen al volumen de música. */
export function recuerdoSonoro(vuelta = false) {
  if (!real) return false;
  if (!ac || muted || volM === 0 || recuerdo) return true;
  const file = vuelta ? 'mus_vuelta' : 'mus_firma';
  const buffer = bufs[file];
  if (!buffer) { load(file); return false; }
  const s = ac.createBufferSource(); s.buffer = buffer;
  recuerdo = s; mezclaMusica();
  s.connect(memoriaBus);
  s.onended = () => { s.disconnect(); if (recuerdo === s) { recuerdo = null; mezclaMusica(); } };
  s.start(ac.currentTime + .08);
  return true;
}
export function ambient(kind) { if (!ac || muted || real) return; if (kind === 'chirp') { const f = 2600 + Math.random() * 1400, n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) tone({ f, to: f * (1.15 + Math.random() * 0.2), t: ac.currentTime + i * 0.11, d: 0.07, g: 0.035 }); } else if (kind === 'crackle') noise({ f: 1800 + Math.random() * 2500, q: 3, d: 0.03 + Math.random() * 0.04, g: 0.05 }); else if (kind === 'water') noise({ f: 900 + Math.random() * 600, q: 0.8, d: 0.5, g: 0.012, a: 0.2 }); }
export function blip(pitch = 1) {
  if (!ac || muted) return;
  if (real && bufs.blip_a) return sfx('blip', { pitch, v: .48 });
  tone({ f: (380 + Math.random() * 90) * pitch, to: (430 + Math.random() * 60) * pitch, d: 0.055, g: 0.09, type: 'triangle', lp: 2600 }); }

// ---------- música ----------
// compás de 6 corcheas. Melodía y contracanto: [compás, corchea, nota, duración en corcheas]
const mel = `0 0 A4 2|0 2 C5 1|0 3 E5 3|1 0 D5 2|1 2 C5 1|1 3 A4 2|1 5 F4 1|2 0 G4 1|2 1 A4 1|2 2 Bb4 1|2 3 D5 3|3 0 C5 3|3 3 Bb4 1|3 4 G4 1|3 5 E4 1|
4 0 A4 2|4 2 C5 1|4 3 E5 2|4 5 G5 1|5 0 F#5 2|5 2 Eb5 1|5 3 D5 2|5 5 C5 1|6 0 Bb4 2|6 2 A4 1|6 3 Bb4 1|6 4 D5 1|6 5 F5 1|7 0 E5 2|7 2 D5 1|7 3 A4 3|
8 0 F5 2|8 2 D5 1|8 3 Bb4 2|8 5 A4 1|9 0 G4 1|9 1 Bb4 1|9 2 Db5 1|9 3 F5 3|10 0 E5 2|10 2 C5 1|10 3 A4 2|10 5 G4 1|11 0 F4 1|11 1 Ab4 1|11 2 B4 1|11 3 D5 3|
12 0 D5 1|12 1 C5 1|12 2 Bb4 1|12 3 A4 1|12 4 G4 1|12 5 Bb4 1|13 0 C5 2|13 2 E5 1|13 3 G5 2|13 5 Bb5 1|14 0 A5 3|14 3 G5 1|14 4 F5 1|14 5 Db5 1|15 0 C5 2|15 2 A4 1|15 3 F4 3`;
const ctr = `0 1 C4 2|0 4 E4 2|1 1 F4 2|1 4 E4 2|2 0 D4 3|2 3 F4 3|3 1 F4 2|3 4 E4 2|4 1 E4 2|4 4 G4 2|5 1 A4 2|5 4 F#4 2|6 1 G4 2|6 4 F4 2|7 1 Bb4 2|7 4 G4 2|
8 1 D4 2|8 4 F4 2|9 1 Db4 2|9 4 G4 2|10 1 C4 2|10 4 E4 2|11 1 B3 2|11 4 D4 2|12 1 Bb3 2|12 4 D4 2|13 1 Bb3 2|13 4 E4 2|14 1 C4 2|14 4 Db4 2|15 1 C4 2|15 4 A3 2`;
const parse = (s) => s.replace(/\n/g, '').split('|').map(x => { const p = x.trim().split(' '); return [Number(p[0]) * 6 + Number(p[1]), n(p[2]), Number(p[3])]; });
const MEL = parse(mel), CTR = parse(ctr);
// armonía: [corchea de inicio, bajo, voces]
const HARM = [
  [0, 'F2', 'A3 C4 E4'], [6, 'D2', 'F3 C4 E4'], [12, 'Bb1', 'A3 D4 F4'], [18, 'C2', 'Bb3 D4 F4'], [21, 'C2', 'Bb3 E4'], [24, 'A1', 'G3 C4 E4'], [30, 'D2', 'F#3 C4 Eb4'], [36, 'G1', 'F3 Bb3 D4 A4'], [42, 'C2', 'Bb3 E4 A4'], [45, 'Db2', 'Bb3 Db4 E4 G4'],
  [48, 'Bb1', 'A3 D4 F4'], [54, 'Bb1', 'G3 Bb3 Db4 F4'], [60, 'A1', 'G3 C4 E4'], [66, 'Ab1', 'Ab3 B3 D4 F4'], [72, 'G1', 'F3 Bb3 D4'], [78, 'C2', 'E3 Bb3 D4'], [84, 'F2', 'A3 C4 E4'], [87, 'Eb2', 'G3 Db4 F4 A4'], [90, 'F2', 'A3 C4 E4 G4'],
].map(h => [h[0], n(h[1]), h[2].split(' ').map(n)]);
const LEN = 96;
const MOODS = {
  day: { bpm: 208, tr: 0, lead: 'epiano', shaker: 1, ctr: 1, comp: 1 },
  eve: { bpm: 150, tr: -3, lead: 'box', shaker: 0, ctr: 1, comp: 1 },
  fiesta: { bpm: 262, tr: 2, lead: 'flute', shaker: 2, ctr: 1, comp: 2 },
  title: { bpm: 184, tr: 0, lead: 'box', shaker: 0, ctr: 0, comp: 1 },
};
let mood = null, pos = 0, nextT = 0, playing = false;
export function music(name) { if (mood === name) return; mood = name; if (!ac) return; if (!name) { playing = false; return; } if (!playing) { playing = true; pos = 0; nextT = ac.currentTime + 0.15; } }
/** El tema sintetizado suena en el modo de siempre, o cuando en la radio están puestos los discos de la abuela. */
const synthOn = () => !real || (station === 'abuela' && (mood === 'day' || mood === 'eve'));
/** Qué emisora suena (id, 'abuela', 'off' o 'none' si el dial está entre dos) y con qué pistas de día y de tarde. */
export function setStation(id, files) { station = id; stFiles = files || null; }
/** Señal de la emisora (0..1) y cuánto ruido se cuela. */
export function setTune(sig, noise) { tune.sig = sig; tune.noise = noise; }
function lead(kind, m, t, d) {
  const f = M(m);
  if (kind === 'epiano') { tone({ f, t, d: Math.max(0.5, d * 1.5), g: 0.2, bus: musicBus, a: 0.004 }); tone({ f: f * 2, t, d: 0.25, g: 0.05, bus: musicBus }); tone({ f: f * 1.003, t, d: d * 1.2, g: 0.07, type: 'triangle', bus: musicBus, lp: 1800 }); }
  else if (kind === 'box') { tone({ f: f * 2, t, d: 1.2, g: 0.13, bus: musicBus }); tone({ f: f * 6.01, t, d: 0.2, g: 0.025, bus: musicBus }); tone({ f, t, d: 0.7, g: 0.06, bus: musicBus }); }
  else { tone({ f: f * 2, t, d: d + 0.08, g: 0.13, a: 0.03, type: 'triangle', vib: true, bus: musicBus, lp: 3200 }); tone({ f, t, d: 0.3, g: 0.1, bus: musicBus, type: 'triangle', lp: 1500 }); }
}
function tick() {
  if (!ac) return; pumpLoops();
  if (nextT < ac.currentTime - .5) nextT = ac.currentTime + .04;
  if (!playing || !mood) return; if (!synthOn()) { nextT = ac.currentTime + 0.1; return; }
  const md = MOODS[mood], e = 60 / md.bpm;             // duración de la corchea
  while (nextT < ac.currentTime + 0.25) {
    const p = pos % LEN, t = nextT, sw = (p % 6 === 2 || p % 6 === 5) ? e * 0.06 : 0;
    for (const m of MEL) if (m[0] === p) lead(md.lead, m[1] + md.tr, t + sw, m[2] * e);
    if (md.ctr) for (const m of CTR) if (m[0] === p) { tone({ f: M(m[1] + md.tr), t: t + sw, d: m[2] * e * 1.1, g: 0.075, a: 0.03, type: 'triangle', bus: musicBus, lp: 1100 }); }
    let h = HARM[0]; for (const x of HARM) if (x[0] <= p) h = x;
    const beat = p % 6;
    if (h[0] === p || beat === 0) { tone({ f: M(h[1] + md.tr), t, d: e * 2.6, g: 0.2, bus: musicBus, type: 'triangle', lp: 420 }); tone({ f: M(h[1] + md.tr), t, d: e * 2.6, g: 0.13, bus: musicBus }); }
    else if (beat === 3) tone({ f: M(h[1] + md.tr + 7), t, d: e * 1.6, g: 0.12, bus: musicBus, type: 'triangle', lp: 420 });
    else if (beat === 5 && md.comp === 2) tone({ f: M(h[1] + md.tr + 12), t, d: e * 0.8, g: 0.1, bus: musicBus, type: 'triangle', lp: 500 });
    if (md.comp && (beat === 0 || beat === 3 || (md.comp === 2 && beat === 4))) h[2].forEach((m, i) => tone({ f: M(m + md.tr), t: t + i * 0.012 + (beat ? 0.01 : 0), d: beat === 0 ? e * 2.4 : e * 1.2, g: beat === 0 ? 0.05 : 0.035, a: 0.01, type: 'triangle', bus: musicBus, lp: 1400 }));
    if (md.shaker && (beat === 0 || beat === 2 || beat === 3 || beat === 5)) noise({ t: t + sw, f: 6500, q: 1.5, d: 0.05, g: beat % 3 === 0 ? 0.035 : 0.02, bus: musicBus });
    if (md.shaker === 2 && beat === 3) { noise({ t, f: 1700, q: 2, d: 0.07, g: 0.09, bus: musicBus }); noise({ t: t + 0.012, f: 1500, q: 2, d: 0.08, g: 0.07, bus: musicBus }); }
    nextT += e; pos++;
  }
}

// ---------- sonido grabado ----------
const bufs = {}, loading = {}; let picks = {}; try { picks = JSON.parse(localStorage.getItem('pantastic-snd-pick')) || {}; } catch { /* sin elección */ }
async function audioBytes(file){
  if(typeof __PANTASTIC_OFFLINE__ !== 'undefined' && __PANTASTIC_OFFLINE__){
    // La edición portátil puede estar pintando el menú mientras el navegador
    // termina de leer las pistas. Esperar solo aquí, nunca en el arranque.
    if(document.readyState==='loading')await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}));
    const data=document.getElementById('snd-'+file).textContent;
    if(Uint8Array.fromBase64)return Uint8Array.fromBase64(data).buffer;
    const raw=atob(data),bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    return bytes.buffer;
  }
  const response=await fetch(soundURL(file));
  if(!response.ok)throw new Error(file);
  return response.arrayBuffer();
}
// Al cambiar deprisa de emisora puede terminar una descarga ya descartada.
// Solo la petición todavía en uso puede volver a poblar la caché PCM.
const retry = Object.create(null);
function load(file) {
  if (loading[file]) return loading[file];
  if (retry[file] > ac.currentTime) return;
  const job = audioBytes(file)
    .then(data => loading[file] === job ? ac.decodeAudioData(data) : null)
    .then(b => {
      if (!b || loading[file] !== job) return;
      if (CORTES[file]) separaTomas(ac, file, b, bufs);
      else bufs[file] = b;
    })
    .catch(() => {
      if (loading[file] === job) { delete loading[file]; retry[file] = ac.currentTime + 10; }
    });
  return loading[file] = job;
}
function preload() {
  for (const file in CORTES) load(file);
  load('mus_firma'); load('mus_vuelta');
}

// En la sala se oye exactamente el recorte que usa el juego. La última
// pulsación manda aunque se reciban dos bancos en orden inverso.
let audicion = null, solicitud = 0;
export function callaMuestra() {
  solicitud++;
  if (audicion) { cortar(audicion, ac.currentTime); audicion = null; }
}
export async function preparaMuestras() {
  initAudio(); resumeAudio();
  if (!ac) return false;
  await Promise.all([load('fx_manos'), load('fx_fiesta')]);
  return !!(bufs.tensa_a && bufs.fibra_a);
}
export async function escuchaToma(id, letra) {
  callaMuestra();
  const turno = solicitud;
  initAudio(); resumeAudio();
  if (!ac || !familia[id]) return false;
  await load(familia[id]);
  if (turno !== solicitud) return;
  const b = bufs[id + '_' + letra];
  if (!b) return false;
  const src = ac.createBufferSource(), g = ac.createGain();
  src.buffer = b; g.gain.value = Math.min(.82, GAIN[id] * 1.45);
  src.connect(g); g.connect(sfxBus);
  audicion = { src, g };
  src.onended = () => {
    src.disconnect(); g.disconnect();
    if (audicion?.src === src) audicion = null;
  };
  src.start(); return true;
}

// El silencio final y el ataque pertenecen a cada interpretación. Al repetir
// se solapa solo su cola. Los ambientes llevan fundidos más largos.
const colas = {
  mus_title: .65, mus_day: .85, mus_day2: .85, mus_cola: .54, mus_plaza: .5, mus_huerta: .7,
  mus_rio: 1.15, mus_molino: .45, mus_fonda: .46, mus_swing: .18, mus_lluvia: .34,
  mus_eve: .76, mus_fiesta: .93, mus_charanga: .72, mus_nocturno: 1.45, mus_cierre: 1.2,
};
const loops = {};
function loop(key, files, bus) {
  if (loops[key]) return loops[key];
  const disco = key.startsWith('m_');
  const recordar = disco && !['mus_title', 'mus_cierre', 'mus_charanga', 'mus_fiesta'].includes(files[0]);
  const L = { files, i: 0, want: 0, next: 0, g: ac.createGain(), until: 0, inicio: 0, offset: 0 };
  L.g.gain.value = 0; L.g.connect(bus);
  const sources = new Map();
  L.set = (v, tc = .5) => {
    const activo = v > .004, antes = L.want > .004;
    if (Math.abs(v - L.want) < .004 && activo === antes) return;
    L.want = v;
    // Si aún se está descargando, el fundido comienza al tener muestras.
    if (!activo || L.next) L.g.gain.setTargetAtTime(v, ac.currentTime, tc);
    if (activo) {
      L.until = 0;
      if (!antes) L.inicio = ac.currentTime + (disco && tune.sig < .95 ? .16 : 0);
    } else if (antes) {
      if (L.next) L.until = ac.currentTime + (disco ? Math.max(1.25, tc * 6) : 5);
      else for (const file of files) soltar(file);
    }
  };
  function soltar(file) {
    for (const k in loops) {
      const other = loops[k];
      if (other !== L && (other.want > .004 || other.until) && other.files.includes(file)) return;
    }
    delete bufs[file]; delete loading[file];
  }
  L.pump = () => {
    const ahora = ac.currentTime;
    if (L.want <= .004) {
      if (L.until && ahora > L.until) {
        L.until = L.next = 0;
        // Guardamos dos números, nunca el PCM de un lugar que Pan ya ha dejado.
        for (const [s, cue] of sources) {
          if (recordar && cue.t <= ahora) {
            L.i = cue.i;
            L.offset = cue.offset + ahora - cue.t;
            if (cue.end - ahora < 3) { L.i++; L.offset = 0; }
          }
          s.stop();
        }
        for (const file of files) soltar(file);
      }
      return;
    }
    if (ahora < L.inicio || L.next > ahora + 5) return;
    const file = files[L.i % files.length];
    if (!bufs[file]) { load(file); return; }
    if (L.next > ahora + .45) return;
    // El resumen puede durar solo unos segundos. Entrar con el violonchelo
    // y dejar el preludio completo para la vuelta del disco.
    const b = bufs[file], t = Math.max(ahora + .015, L.next);
    const offset = file === 'mus_cierre' && !L.next ? 13.95 : L.offset;
    const s = ac.createBufferSource(), e = ac.createGain();
    const end = t + b.duration - offset, x = Math.min(disco ? colas[file] || .5 : 1.6, (end - t) / 4);
    s.buffer = b;
    if (!L.next) L.g.gain.setTargetAtTime(L.want, t, disco ? (actual ? .28 : .045) : .45);
    const ataque = disco ? .022 : x;
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(1, t + ataque);
    e.gain.setValueAtTime(1, end - x); e.gain.linearRampToValueAtTime(0, end);
    s.connect(e); e.connect(L.g);
    sources.set(s, { i: L.i, t, offset, end });
    s.onended = () => {
      sources.delete(s); s.disconnect(); e.disconnect();
      if (files.length > 1 && L.next > ac.currentTime + 5 && files[(L.i - 1) % files.length] !== file) soltar(file);
    };
    s.start(t, offset); L.next = end - x; L.i++; L.offset = 0;
  };
  return loops[key] = L;
}

const score = createScore(), discos = new WeakMap();
function disco(files) {
  if (!discos.has(files)) discos.set(files, loop('m_' + files.join('+'), files, musicBus));
  return discos.get(files);
}
function ambiente(id) {
  return loops[id] || loop(id, [id], ambBus);
}
let actual = null, destino = null, limite = 0;
function cambiar(files, gain, dial) {
  const proxima = files && gain > .004 ? disco(files) : null;
  if (destino !== proxima) {
    if (destino && destino !== actual) destino.set(0, .1);
    destino = proxima;
    limite = ac.currentTime + (dial ? 0 : 1.8);
    if (actual && (!destino || dial)) { actual.set(0, dial ? .09 : .25); actual = null; }
  }
  destino?.set(gain, dial ? .09 : .28);
}
function pumpLoops() {
  for (const k in loops) loops[k].pump();
  // El reloj de audio sigue avanzando incluso si está abierto el resumen del día.
  if (actual !== destino && (destino?.next || ac.currentTime >= limite)) {
    actual?.set(0, .31);
    actual = destino;
  }
}
const cl = (v) => Math.max(0, Math.min(1, v));
/**
 * place indica el lugar real. zone queda a null si hay radio o gramola local.
 * free se reserva para los menús y las secuencias sin ambiente de juego.
 */
const lastTarget=new WeakMap();
function level(param,value,time,smooth){
  if(lastTarget.get(param)===value)return;
  lastTarget.set(param,value);param.setTargetAtTime(value,time,smooth);
}
export function audioScene(o) {
  if (!ac) return; const t = ac.currentTime;
  const programa = stFiles && (stFiles[mood] || stFiles.day);
  const files = score(mood, station, programa, o, t);
  const escena = real && !o.pegado && isUnderscore(files);
  const radio = !escena && !o.free && (mood === 'day' || mood === 'eve');
  const sig = radio ? tune.sig : 1;
  let rg = escena ? .82 : 1, rf = 18000;
  if (radio) {
    if (o.zone || station === 'off') { rg = 0; rf = 600; }
    else if (!o.inside) {
      rg = .5 * cl(1 - (o.doorD || 0) / 17) + .04;
      rf = 700 + 2200 * cl(1 - (o.doorD || 0) / 9);
    } else {
      rg = o.pegado ? 1.05 : .85; rf = o.pegado ? 16000 : 9000;
    }
    rf = Math.min(rf, 500 + sig * sig * 9000);
  }
  level(radioG.gain, rg, t, .25);
  level(radioF.frequency, rf, t, .12);
  level(staticG.gain, radio && station !== 'off' && real ? tune.noise * .2 : 0, t, .08);
  cambiar(!synthOn() && rg && volM ? files : null, .92 * sig ** 1.5, o.pegado);
  mezclaMusica();
  amasadora(o.mixer);
  if (!real || !volS) { for (const k in loops) if (k[0] === 'a') loops[k].set(0); return; }
  // ambiente: el pueblo se cuela en el obrador, que está abierto a la calle, pero no en casa
  const play = !o.free && !o.fair, out = !play ? 0 : o.home ? .06 : o.inside ? .18 : 1, n = o.night || 0, dry = o.rain ? 0.2 : 1;
  ambiente('amb_mesa').set(play && !o.place && o.inside && !o.summary ? .53 : 0);
  ambiente('amb_aspas').set(play && o.place === 'molino' ? (o.wind ? .48 : .34) : 0);
  ambiente('amb_faroles').set(o.fair ? .6 : 0);
  ambiente('amb_day').set(0.5 * out * (1 - n) * dry); ambiente('amb_eve').set(0.45 * out * n * dry);
  ambiente('amb_rain').set(o.rain && play ? (o.home ? 0.2 : o.inside ? 0.4 : 0.6) : 0); ambiente('amb_wind').set(o.wind && play ? 0.45 * out : 0);
  ambiente('amb_fire').set(play && o.ovenD != null ? Math.pow(cl(1 - o.ovenD / 7.5), 1.6) * (0.2 + (o.fire || 0) * 0.5) : 0, 0.25);
  ambiente('amb_fountain').set(play && o.fountainD != null ? Math.pow(cl(1 - o.fountainD / 7), 1.5) * 0.5 : 0, 0.25);
  ambiente('amb_river').set(play && o.riverD != null ? Math.pow(cl(1 - o.riverD / 9), 1.3) * 0.55 : 0, 0.3);
}
/** Cuánto pega ahora mismo lo que sale por la radio (graves, de 0 a 1). null si no hay nada que medir. */
let oido = null, oidoD = null, oidoT = -1, oidoV = 0;
export function nivelRadio() {
  if (!ac || muted || ac.state !== 'running') return null; if (station === 'off') return 0; if (!oido) { oido = ac.createAnalyser(); oido.fftSize = 512; oido.smoothingTimeConstant = .35; radioF.connect(oido); oidoD = new Uint8Array(oido.frequencyBinCount); }
  if (ac.currentTime !== oidoT) { oidoT = ac.currentTime; oido.getByteFrequencyData(oidoD); let s = 0; for (let i = 1; i < 9; i++) s += oidoD[i]; oidoV = s / 2040; } return oidoV;
}
export function setStyle(isReal) {
  if (real === isReal) return;
  tirante(0); amasadora(false); real = isReal;
  if (ac && real) preload();
  if (!real && recuerdo) recuerdo.stop();
}
