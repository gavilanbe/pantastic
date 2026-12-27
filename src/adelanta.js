// Se ejecuta en la cabecera de la web mientras llega juego.js. Aprovecha
// las peticiones de precarga, sin pedir otra vez los mismos archivos.
function adelanta(peticiones, url) {
  if (!globalThis.Worker || !globalThis.DecompressionStream) return;
  const libres = [], cola = [], preparados = {};
  const limite = Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 2) - 1));
  const nombres = Object.keys(peticiones).filter(n => n !== 'lejos' && n !== 'previews');
  let quedan = nombres.length, vivos = 0;
  if (!quedan) return;
  function inactivo(w) {
    // También puede fallar la descarga del propio worker antes del primer modelo.
    w.onerror = e => {
      e.preventDefault();
      libres.splice(libres.indexOf(w), 1);
      w.terminate(); vivos--; reparte();
    };
    libres.push(w);
  }
  function reparte() {
    while (cola.length && (libres.length || !vivos)) {
      const { paquete, resuelve } = cola.shift();
      if (!vivos) { resuelve(typeof paquete === 'string' ? null : paquete); continue; }
      const w = libres.pop();
      const plazo = setTimeout(fallo, 6000);
      function termina(libro) {
        clearTimeout(plazo);
        w.onmessage = w.onerror = w.onmessageerror = null;
        if (libro) inactivo(w);
        else { w.terminate(); vivos--; }
        resuelve(libro || (typeof paquete === 'string' ? null : paquete));
        reparte();
      }
      function fallo(e) { e?.preventDefault(); termina(null); }
      w.onmessage = e => termina(e.data);
      w.onmessageerror = w.onerror = fallo;
      try { w.postMessage(paquete); } catch { fallo(); }
    }
  }
  async function prepara(peticion) {
    try {
      const r = await peticion;
      // En la edición descargable el worker recibe directamente el texto
      // base64. Si falla, traer() todavía tiene el original en la página.
      if (typeof r !== 'string' && !r?.ok) return null;
      const paquete = typeof r === 'string' ? r : await r.arrayBuffer();
      return await new Promise(resuelve => { cola.push({ paquete, resuelve }); reparte(); });
    } catch { return null; }
    finally {
      if (!--quedan) for (const w of libres) w.terminate();
    }
  }
  try {
    for (; vivos < limite; vivos++) inactivo(new Worker(url, { type: 'module' }));
  } catch {
    for (const w of libres) w.terminate();
    return;
  }
  for (const nombre of nombres) {
    preparados[nombre] = prepara(peticiones[nombre]);
    delete peticiones[nombre];
  }
  globalThis.__PREPARADOS__ = preparados;
}

adelanta(globalThis.__ADELANTO__, __PANTASTIC_WORKER__);
