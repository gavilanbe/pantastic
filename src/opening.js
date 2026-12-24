// La carga pasa ya dentro del horno: una foto suya, con el encuadre de la portada,
// que se va encendiendo. Se pinta antes de descargar el motor, sin WebGL.
(() => {
  const panel = document.getElementById('boot'); let hay = false;
  try {
    if (JSON.parse(localStorage.getItem('pantastic-cfg') || '{}').gentle) panel.classList.add('still');
    hay = ['pantastic-s0', 'pantastic-s1', 'pantastic-s2', 'pantastic-v1'].some(k => localStorage.getItem(k));
  } catch { /* El almacenamiento puede estar desactivado. */ }
  // Sin ninguna partida el horno está frío y lo que alumbra es una vela.
  panel.dataset.horno = hay ? 'fuego' : 'vela';
  // Este aviso existe antes que el módulo del juego, incluso si falla su descarga.
  const label = document.getElementById('kiln-label'), retry = panel.querySelector('button'); retry.onclick = () => location.reload();
  const stopped = (event) => {
    if (panel.classList.contains('out') || panel.dataset.state === 'failed') return;
    if (event.target !== panel && event.target !== window && event.target?.type !== 'module') return;
    panel.dataset.state = 'failed'; label.textContent = 'El horno no enciende'; const reason = panel.querySelector('p'); reason.hidden = retry.hidden = false;
    reason.textContent = panel.dataset.problem === 'graphics' ? 'Este navegador no ha podido iniciar los gráficos 3D. Prueba con uno que tenga WebGL 2.' :
      location.protocol === 'file:' && location.pathname.endsWith('/index.html') ? 'Para jugar sin servidor, abre el archivo Pantastic.html.' : 'Prueba a cargar el juego de nuevo.';
  };
  panel.addEventListener('opening-failed', stopped, { once: true }); window.addEventListener('error', stopped, true);
  panel.addEventListener('opened', () => window.removeEventListener('error', stopped, true), { once: true });
})();
