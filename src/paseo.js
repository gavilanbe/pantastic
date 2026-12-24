import { escuchaEntorno } from './audio.js';
import { paisaje } from './paisaje.js';
import { AMB_LIST } from './snd.js';

// Puntos de escucha fijos. Cambia la misma información que mueve la mezcla en la partida.
const paradas = {
  horno: ['Obrador', 3.2, -3.4, 'Hornada en marcha'],
  tienda: ['Mostrador', -2, -2.6, 'Clientes en la cola'],
  plaza: ['Plaza', -1, 5, 'Paseo de los vecinos'],
  fuente: ['Fuente', -8.7, 7, 'Fuente abierta'],
  home: ['Casa', 60, -3, 'Ventana junto al sillón'],
  fonda: ['Fonda', 91, -3, 'Acercarse a la olla'],
  huerta: ['Huerta', -89, 60, 'Colmena y acequia'],
  molino: ['Molino', -94, -3, 'Moler el trigo'],
  rio: ['Río', 0, 89.2, 'Pescar en el muelle'],
  feria: ['Verbena', 92, 94, 'Jugar a los patos'],
};

export function montaPaseo(pararEfectos) {
  const porId = id => document.getElementById(id);
  const lugar = porId('lugar'), clima = porId('tiempo'), estacion = porId('estacion');
  const actividad = porId('actividad'), reloj = porId('reloj'), hora = porId('hora'), boton = porId('oir');
  for (const [k, [nombre]] of Object.entries(paradas)) lugar.add(new Option(nombre, k));
  let encendido = false;
  function silencio() {
    if (!encendido) return;
    encendido = false; escuchaEntorno(null);
    boton.textContent = 'Escuchar'; boton.setAttribute('aria-pressed', 'false');
  }
  function actualiza() {
    const k = lugar.value, [, x, z, accion] = paradas[k], fair = k === 'feria', en = actividad.checked;
    const h = fair ? 21.4 : hora.valueAsNumber / 60;
    const invierno = estacion.value === 'invierno';
    clima.querySelector('[value=lluvia]').disabled = invierno;
    if (invierno && clima.value === 'lluvia') clima.value = 'nubes';
    const rain = !fair && clima.value === 'lluvia', nubes = !fair && clima.value === 'nubes';
    const osc = Math.min(1, Math.max(0, (h - 17.8) / 2.2));
    const pueblo = ['horno','tienda','plaza','fuente'].includes(k);
    const o = {
      x, z, place: pueblo ? null : k, hora: h, fair, estacion: estacion.value, rain, nubes,
      wind: !fair && clima.value === 'viento', oscuro: osc > .5, inside: pueblo && z < .8,
      doorD: Math.hypot(x, z - .9), abierto: h >= 8 && h < 19.5, fire: .8,
      horneando: en && k === 'horno', leva: en && k === 'horno' ? 2 : 0, corteza: en && k === 'horno' ? 1 : 0,
      waiting: en && k === 'tienda' ? 4 : 0, paseantes: en && k === 'plaza' ? 4 : 0,
      fuente: en && k === 'fuente', abejas: en, acequia: en, flor: en, giro: en && k === 'molino' ? 3.1 : 0,
      tarea: en ? ({ feria:'patos', rio:'pesca', fonda:'olla', home:'ratito' })[k] : null,
    };
    if (en && k === 'home') { o.x = 62.4; o.z = -4; }
    if (en && k === 'fonda') { o.x = 89.4; o.z = -3.8; }
    if (en && fair) o.x = 86.9;
    porId('accion').textContent = accion;
    hora.disabled = clima.disabled = estacion.disabled = fair;
    const min = Math.round(h * 60);
    reloj.textContent = [Math.floor(min / 60), min % 60].map(n => String(n).padStart(2, '0')).join(':');
    hora.setAttribute('aria-valuetext', reloj.textContent);
    reloj.parentElement.style.setProperty('--cielo', h > 19 ? '#464668' : rain ? '#8499b4' : nubes ? '#bcc9c3' : h >= 17 ? '#ffaa77' : h < 9 ? '#f7d197' : '#9ad9e3');
    porId('sombra').setAttribute('opacity', osc * .36);
    porId('lloviendo').setAttribute('opacity', rain ? 1 : 0);
    const astro = porId('astro');
    astro.setAttribute('cx', h > 19 ? 432 : 245 + (h - 7) * 19);
    astro.setAttribute('cy', h > 19 ? 17 : 14 + (h - 13) ** 2 * .7);
    astro.setAttribute('fill', rain || nubes || h > 19 ? '#fff6dc' : '#fff09a');
    const nombres = [];
    paisaje(o, (id,v) => { if (v >= .025) nombres.push(AMB_LIST['amb_' + id]); });
    porId('capas').textContent = (fair ? 'En la verbena siempre es de noche. ' : '') + nombres.join(' · ');
    if (encendido && !escuchaEntorno(o)) { silencio(); porId('capas').textContent = 'No se ha podido abrir el audio.'; }
  }
  boton.onclick = () => {
    if (encendido) return silencio();
    for (const a of document.querySelectorAll('audio')) a.pause();
    pararEfectos(); encendido = true;
    boton.textContent = 'Parar'; boton.setAttribute('aria-pressed', 'true'); actualiza();
  };
  for (const control of [lugar, hora, clima, estacion, actividad]) control.addEventListener('input', actualiza);
  document.addEventListener('visibilitychange', () => { if (document.hidden) silencio(); });
  actualiza();
  return silencio;
}
