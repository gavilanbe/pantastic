// Cada familia viaja en un solo MP3 mono. Tras decodificar solo guardamos
// las tomas sueltas, sin sus márgenes. La sala y el juego usan el mismo corte.
import { CORTES } from './bancosSfx.js';

// Primera muestra por encima de .04 en cada banco a 48 kHz, sin el margen.
// Chromium recorta el retardo del MP3. WebKit puede conservar 576 muestras.
// Medimos el ataque para no suponer que todo relleno va al principio.
const ataques = { fx_manos: 171, fx_horno: 1260, fx_pueblo: 343, fx_casa: 464, fx_fiesta: 858 };
function retardo(file, tabla, canal, factor) {
  const entradas = Object.values(tabla), margen = entradas[0][0];
  const [ult, n] = entradas.at(-1);
  const extra = canal.length / factor - (ult + n + margen);
  if (extra < 500) return 0;
  const primero = margen + ataques[file];
  // Si todo el relleno va al principio, el ataque cae justo en el límite.
  // Incluimos esa muestra y los redondeos al cambiar de frecuencia.
  const hasta = Math.min(canal.length, Math.ceil((primero + extra) * factor) + 4);
  for (let i = Math.floor(margen * factor); i < hasta; i++) {
    if (Math.abs(canal[i]) < .04) continue;
    const d = i / factor - primero;
    return d < 288 ? 0 : d < 840 ? 576 : 1105;
  }
  return 0;
}
export function separaTomas(ac, file, buffer, dest) {
  const tabla = CORTES[file], canal = buffer.getChannelData(0);
  const factor = buffer.sampleRate / 48000;
  const inicio = retardo(file, tabla, canal, factor);
  for (const [id, [a, len]] of Object.entries(tabla)) {
    const de = Math.round((inicio + a) * factor), m = Math.round(len * factor);
    const toma = ac.createBuffer(1, m, buffer.sampleRate);
    toma.copyToChannel(canal.subarray(de, de + m), 0);
    dest[id] = toma;
  }
}
