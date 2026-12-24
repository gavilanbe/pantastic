import { paisaje } from './paisaje.js';

// Evita el relleno variable del MP3 sin depender del decodificador. El final
// del bucle acaba en la muestra anterior a loopStart, incluso en WebKit.
export function empalme(b) {
  const hz = b.sampleRate, margen = Math.ceil(hz * .06);
  const fin = b.length - margen, n = Math.round(hz * .085);
  if (fin < margen + n * 2) throw Error('Ambiente demasiado corto');
  for (let c = 0; c < b.numberOfChannels; c++) {
    const pcm = b.getChannelData(c);
    for (let i = 0; i < n; i++) {
      const t = i * Math.PI / (2 * (n - 1));
      pcm[fin - n + i] = pcm[fin - n + i] * Math.cos(t) + pcm[margen + i] * Math.sin(t);
    }
  }
  return [(margen + n) / hz, fin / hz];
}

const techo = o => o.place === 'home' || o.place === 'fonda' || !o.place && o.inside;
// El reloj de la partida decide las campanadas. Los demás detalles se
// espacian en tiempo de escucha, sin tocar el azar del juego.
export function detalles() {
  let zona, hora, proximo = 0, indice = 0, hasta = 0, id, lado;
  return function (o, t, pon) {
    if (!o || o.free || o.fair || o.summary) { zona = null; return; }
    const sitio = o.place || 'pueblo', h = Math.floor(o.hora ?? o.hour);
    if (sitio !== zona) {
      zona = sitio; hora = h; hasta = 0; proximo = t + 6 + (indice * 7 % 9);
    }
    const reloj = h === hora + 1 && [9, 12, 15, 18].includes(h);
    hora = h;
    if (o.ocupado || o.manos || o.tarea) { hasta = 0; proximo = Math.max(proximo, t + 4); return; }
    if (reloj || t >= proximo) {
      const opciones = [];
      if (reloj) opciones.push('campana');
      else if (o.rain) opciones.push('trueno', 'charcos', 'charcos');
      else {
        if (o.mojado && !techo(o)) opciones.push('charcos');
        if (h < 18 && sitio === 'pueblo') opciones.push('alas');
        if (h < 18 && o.estacion !== 'invierno') opciones.push('vencejos');
      }
      id = opciones.length ? opciones[indice % opciones.length] : null;
      lado = id === 'campana' ? -.42 : indice % 2 ? .54 : -.5;
      hasta = t + 10;
      proximo = t + 23 + (indice++ * 13 % 19);
    }
    if (id && t < hasta) {
      if ((id === 'trueno' && !o.rain) || (id === 'alas' || id === 'vencejos') && (o.rain || h >= 18)) {
        hasta = 0; return;
      }
      const v = id === 'campana' ? .35 : id === 'trueno' ? .59 : .34;
      pon(id, v * (techo(o) ? .32 : 1), lado, techo(o) ? 1600 : 12500, 1, true);
    }
  };
}

// Las fuentes pertenecen al lugar, no a la radio. Solo se piden las que
// realmente se oyen. Al viajar se descartan las descargas que llegan tarde.
export function creaAire(ac, bus, leer, nivel) {
  const voces = new Map(), acentos = detalles();
  // Incluye en el presupuesto las descargas pendientes y las colas de la sala.
  const limite = 12;
  let vuelta = 0, t = 0, entrada = .03, ocupadas = 0;
  function borra(v) {
    voces.delete(v.id);
    if (v.s || v.cancelar) ocupadas--;
    v.cancelar?.abort();
    if (v.s) {
      v.s.stop();
      v.s.disconnect(); v.g.disconnect(); v.f.disconnect(); v.p?.disconnect();
    }
  }
  async function carga(v) {
    ocupadas++;
    const ctrl = v.cancelar = new AbortController();
    try {
      const datos = await leer('amb_' + v.id, ctrl.signal);
      if (ctrl.signal.aborted) return;
      const b = await ac.decodeAudioData(datos);
      if (ctrl.signal.aborted) return;
      const s = v.s = ac.createBufferSource(), f = v.f = ac.createBiquadFilter(), g = v.g = ac.createGain();
      const p = v.p = ac.createStereoPanner?.();
      if (!v.unico) {
        const [de, a] = empalme(b);
        s.loop = true; s.loopStart = de; s.loopEnd = a;
      }
      s.buffer = b; s.playbackRate.value = v.rate;
      f.type = 'lowpass'; f.frequency.value = v.hz; f.Q.value = -.5;
      g.gain.value = 0;
      s.connect(f); f.connect(g);
      if (p) { p.pan.value = v.pan; g.connect(p); p.connect(bus); } else g.connect(bus);
      // Las capas largas no repiten siempre el mismo comienzo al volver a un sitio.
      const offset = v.unico ? 0 : s.loopStart + entrada * (s.loopEnd - s.loopStart);
      entrada = (entrada + .381966) % 1;
      s.start(0, offset);
      nivel(g.gain, v.vol, ac.currentTime, v.unico ? .06 : .26);
    } catch {
      if (!ctrl.signal.aborted) {
        if (!v.s) ocupadas--;
        v.reintento = ac.currentTime + 12;
      }
    } finally { v.cancelar = null; }
  }
  function pon(id, vol, pan = 0, hz = 16500, rate = 1, unico = false) {
    let v = voces.get(id);
    if (vol < (v ? .013 : .025)) return;
    if (!v) {
      v = { id, unico, reintento: 0 };
      voces.set(id, v);
    }
    v.turno = vuelta; v.fin = 0;
    v.vol = Math.round(vol * 250) / 250;
    v.pan = Math.round(pan * 100) / 100;
    v.hz = Math.round(hz / 80) * 80;
    v.rate = Math.round(rate * 100) / 100;
    if (!v.s) {
      if (ocupadas < limite && !v.cancelar && v.reintento <= t) carga(v);
      return;
    }
    nivel(v.g.gain, v.vol, t, .19);
    if (v.p) nivel(v.p.pan, v.pan, t, .11);
    nivel(v.f.frequency, v.hz, t, .17);
    nivel(v.s.playbackRate, v.rate, t, .14);
  }
  return function mezcla(o) {
    t = ac.currentTime; vuelta++;
    if (o) paisaje(o, pon);
    acentos(o, t, pon);
    for (const v of voces.values()) {
      if (v.turno === vuelta) continue;
      if (!v.s || v.fin && t >= v.fin) { borra(v); continue; }
      const tc = !o ? .035 : voces.size > limite ? .055 : v.unico ? .09 : .23;
      if (!v.fin) {
        nivel(v.g.gain, 0, t, tc); v.fin = t + tc * 7;
      } else if (v.fin > t + tc * 7) {
        // Si hay otro viaje antes de acabar el fundido, abreviar la cola.
        v.g.gain.setTargetAtTime(0, t, tc); v.fin = t + tc * 7;
      }
    }
  };
}
