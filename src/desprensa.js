// Motor de descompresión de la web. El hilo principal conserva el paquete
// pequeño por si falla el worker. El libro grande se entrega sin copiarlo.
import { hincha, desdeBase64 } from './prensa.js';

self.onmessage = async ({ data }) => {
  try {
    const libro = await hincha(typeof data === 'string' ? desdeBase64(data) : data);
    self.postMessage(libro, [libro]);
  } catch {
    self.postMessage(null);
  }
};
