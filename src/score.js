// Cada lista identifica también el punto de escucha que hay que conservar.
// El reloj es el de Web Audio. La pausa y el modo de prueba pueden parar el del juego.
const portada = ['mus_title'], verbena = ['mus_fiesta'], hornada = ['mus_charanga'];
const plaza = ['mus_plaza'], tarde = ['mus_eve'], huerta = ['mus_huerta'], rio = ['mus_rio'];
const lluvia = ['mus_lluvia', 'mus_day2'], cola = ['mus_cola'], cierre = ['mus_cierre'];

export function createScore() {
  let calle = false, puertaDesde = null, esperaDesde = null, prisaHasta = 0;
  return function score(mood, station, programa, o, t) {
    const jornada = mood === 'day' || mood === 'eve';
    const pueblo = jornada && !o.place && !o.summary && !o.fair;
    if (!pueblo || station !== 'migas') {
      calle = false; puertaDesde = null;
    } else {
      // Cruzar el umbral para atender a alguien no corta la frase del obrador.
      const lejos = !o.inside && o.doorD > (calle ? 2 : 3.8);
      if (lejos === calle) puertaDesde = null;
      else if (puertaDesde === null) puertaDesde = t;
      else if (t - puertaDesde >= (lejos ? 1.5 : .85)) {
        calle = lejos; puertaDesde = null;
      }
    }

    // Los pedidos seguidos forman una escena, no un cambio de disco por cliente.
    if (!pueblo || mood !== 'day' || station !== 'migas') prisaHasta = 0;
    if (pueblo && station === 'migas' && mood === 'day' && o.waiting >= 2) {
      esperaDesde ??= t;
      if (t - esperaDesde >= 3) prisaHasta = t + 32;
    } else esperaDesde = null;

    if (mood === 'title') return portada;
    if (mood === 'fiesta') return o.fair ? verbena : hornada;
    if (!jornada || !programa) return null;
    if (o.summary) return cierre;
    if (o.place === 'huerta') return huerta;
    if (o.place === 'rio') return rio;
    // En casa sigue haciendo falta la gramola. Respetar el dial y las emisoras locales.
    if (o.zone) return null;
    if (o.place || station !== 'migas') return programa;
    if (calle) return o.rain ? lluvia : mood === 'eve' ? tarde : plaza;
    if (mood === 'eve') return programa;
    if (t < prisaHasta || (o.hour >= 12 && o.hour < 14)) return cola;
    return o.rain ? lluvia : programa;
  };
}

// La música de calle y la de cierre no salen del pequeño altavoz del obrador.
export function isUnderscore(files) {
  return files === plaza || files === tarde || files === lluvia || files === huerta || files === rio || files === cierre;
}
