// Reglas compartidas por la partida y la mesa de escucha. Distancias en las
// coordenadas del mundo. El eje derecho de la cámara sigue el giro de la vista.
const una = x => Math.max(0, Math.min(1, x));
function paso(a, b, x) {
  const t = una((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export function paisaje(o, pon) {
  if (!o || o.free && !o.fair && !o.hornada) return;
  const { x, z, place, tarea, mapa } = o;
  const h = o.hora ?? o.hour, noche = o.fair ? 1 : paso(17.8, 19.7, h);
  const sol = paso(8.7, 12, h) * (1 - paso(15.6, 18.5, h));
  const tarde = paso(16.1, 18.8, h), nieve = o.estacion === 'invierno';
  const lluvia = o.rain, viento = o.wind, nubes = o.nubes;
  const distancia = (a, b) => Math.hypot(a - x, b - z);
  const lado = (a, b) => Math.tanh(((a - x) * (o.dx ?? 1) + (b - z) * (o.dz ?? 0)) / 3.8) * .78;
  // El mínimo conserva el fondo de un lugar grande incluso en el extremo opuesto.
  function foco(id, a, b, radio, v, fondo = 0, velocidad = 1) {
    const k = 1 - paso(.35, radio, distancia(a, b));
    pon(id, v * (fondo + k * (1 - fondo)), lado(a, b), 2600 + k * 12500, velocidad);
  }

  if (o.fair || o.hornada) {
    // La verbena tiene su propio reloj. La Hornada se celebra en la plaza.
    const fiesta = o.fair, juega = fiesta && tarea && tarea !== 'verbena';
    pon('eve', .23);
    pon('faroles', juega ? .22 : .39, -.22);
    pon('feria', fiesta ? juega ? .19 : .39 : .27, .16, juega ? 1800 : 5100);
    if (fiesta) foco('river', 86.9, 92, 5, tarea === 'patos' ? .26 : .4);
    if (!fiesta && lluvia) pon('rain', .35);
    return;
  }

  // La radio de la fonda, la gramola de casa y la emisora del molino no
  // determinan si Pan oye el cielo abierto o tiene un techo sobre la cabeza.
  const pueblo = !place, casa = place === 'home', fonda = place === 'fonda';
  const pared = pueblo ? Math.min(6.6 - Math.abs(x), .8 - z) : 0;
  const techo = casa || fonda ? 1 : pueblo ? paso(-.65, 1.15, pared) : 0;
  const ventana = casa ? .085 : fonda ? .13 : .21 + .21 * (1 - paso(0, 4, o.doorD));
  const aire = 1 - techo * (1 - ventana);
  const corte = 15900 - 13800 * techo;
  const seco = lluvia ? .1 : viento ? .6 : nubes ? .66 : 1;
  const aves = (1 - tarde) * (1 - .74 * sol) * seco * (nieve ? .41 : 1);
  const fuera = (id, v, pan = 0) => pon(id, aire * v, pan, corte);

  if (nieve) fuera('invierno', .52);
  if (o.estacion === 'otoño' && !lluvia) fuera('hojas', viento ? .36 : .16, .23);
  if (lluvia) {
    fuera('rain', .64);
    pon('tejado', .6 * techo);
  } else if (viento) fuera('wind', .55);
  else if (nubes) fuera('nubes', .44);
  fuera('day', .48 * aves, -.2);
  if (!nieve) {
    if (!lluvia) fuera('sol', (o.estacion === 'verano' ? .57 : .27) * sol * seco, .22);
    fuera('eve', .63 * tarde * (1 - .58 * noche) * (lluvia ? .21 : 1), .19);
  }
  fuera('noche', noche * (lluvia ? .19 : .61), -.4);

  if (casa) {
    foco('hogar', 58.2, -5.3, 8, tarea === 'ratito' ? .4 : .58, .54);
    pon('casa', viento ? .62 : .28 + noche * .16, .39);
    if (o.lampara) pon('lumbre', .24, -.1);
  } else if (fonda) {
    const comida = paso(11.4, 13, h) * (1 - paso(14.5, 16, h));
    const pot = mapa?.fondaPot;
    foco('olla', pot?.[0] ?? 89, pot?.[2] ?? -4.68, 8, tarea === 'olla' ? .6 : .47, .24);
    pon('fonda', .39 + comida * .24 + tarde * .1, .34);
    pon('plaza', .09 + .14 * comida, .1, 1350);
  } else if (place === 'rio') {
    const d = 1 - paso(89.5, 97, z);
    pon('corriente', (.28 + .24 * d + (lluvia ? .11 : 0)) * (tarea === 'pesca' ? .6 : 1));
    foco('river', 1.3, 87.6, 10, tarea === 'pesca' ? .35 : .49, .15);
    foco('juncos', x < 0 ? -6 : 6, 91, 8, viento ? .49 : .24, .12);
    if (!nieve) foco('ranas', -4.5, 89.2, 13, Math.max(.51 * tarde, lluvia ? .28 : 0), .28);
  } else if (place === 'huerta') {
    const agua = mapa?.huerta?.cae, colmena = mapa?.zones.huerta.st.colmena;
    foco('riego', agua?.[0] ?? -93.52, agua?.[2] ?? 55.5, 10, tarea === 'regar' ? .34 : .47, o.acequia ? .58 : .16);
    if (o.abejas && !lluvia && !o.oscuro) {
      foco('abejas', colmena?.[0] ?? -86.65, (colmena?.[1] ?? 61.95) - 1, 7, .49, o.flor ? .23 : .035);
    }
    pon('juncos', viento ? .26 : .12, -.18);
  } else if (place === 'molino') {
    const vel = una((o.aspas ?? (viento ? 1.9 : .5)) / 2);
    foco('aspas', -92, -7.6, 14, .43 + .26 * vel, .33, .77 + .58 * vel);
    const borde = paso(1.7, 6, distancia(-92, -1.7));
    pon('trigo', (.18 + .29 * borde + (viento ? .11 : 0)) * (lluvia ? .52 : 1), .23);
    if (o.giro > .05) foco('piedra', -95, -2.97, 8, .47 * una(o.giro / 3), .16, .68 + .11 * o.giro);
  } else if (pueblo) {
    const fuente = mapa?.fountainPos, puente = mapa?.travel.rio;
    if (o.fuente) foco('fountain', fuente?.[0] ?? -10.2, fuente?.[1] ?? 7, 8, .54);
    foco('corriente', puente?.[0] ?? 2, puente?.[1] ?? 13.3, 8, lluvia ? .47 : .36);
    const calle = Math.min(1, (o.paseantes || 0) * .19 + (o.festivo ? .36 : 0) + (o.abierto && !o.ausente ? .26 : 0));
    if (calle) foco('plaza', -1, 5.2, 20, calle * (.32 + .15 * sol) * aire * (lluvia ? .41 : 1) * (1 - noche), .18);
    if (o.waiting) foco('cola', -3, -2.7, 10, .25 + .075 * Math.min(o.waiting, 5));
    const fuego = una(o.fire || 0);
    foco('fire', 5.1, -4.3, 8, .62 * Math.sqrt(fuego));
    foco('lumbre', 5.1, -4.3, 7.5, (.45 + (o.horneando ? .14 : 0)) * fuego);
    if (o.corteza) foco('pan', 5.1, -4.3, 6, .69 * o.corteza);
    if (o.leva) foco('levadura', 3, -5.35, 5.5, .42 + .08 * o.leva);
    if (!o.summary) foco('mesa', .8, -3.95, 8, techo * (o.manos ? .15 : o.abierto ? .41 : .3), .21);
  }
}
