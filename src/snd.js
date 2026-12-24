// Catálogo de snd/*.mp3. El tercer valor activa la rotación de tomas en el juego.
// La sala de escucha permite elegir entre las demás versiones.
export const SFX_LIST = {
  step_wood: ['Paso en madera', 3, 1], step_stone: ['Paso en adoquín', 3, 1], step_grass: ['Paso en hierba', 3, 1], squish: ['Amasar', 3, 1],
  tensa: ['Tensión de la masa', 1], split: ['Se rompe la masa', 2, 1],
  lata: ['La bandeja entra en el horno', 2], vapor: ['Golpe de vapor', 2, 1],
  cruje: ['Corteza recién hecha', 3, 1], nudillo: ['Comprobar el pan', 2, 1], bolsa: ['Bolsa de papel', 2, 1],
  espiga: ['La hoz entre el trigo', 3, 1], stone: ['Giro de la muela', 2, 1], thud: ['Saco de harina', 2, 1],
  dial: ['Interruptor de la radio', 2],
  place: ['Dejar la bandeja', 2], pick: ['Coger la bandeja', 2], coin: ['Monedas en la caja', 2], buy: ['Caja registradora', 2], ding: ['Aviso del horno', 2], tick: ['Toque de madera', 2],
  bell: ['Campanilla de la puerta', 2], page: ['Página de la libreta', 2], stamp: ['Sello', 2], poof: ['Puñado de harina', 2], whoosh: ['Movimiento rápido', 2], fire: ['Leña al fuego', 2], quack: ['Pato', 2],
  no: ['«No se puede»', 2], pop: ['Aparece algo', 2], perfect: ['Perfecto', 2], good: ['Bien', 2], meh: ['Regular', 2], heart: ['Cariño', 2], fanfare: ['Logro', 2], day: ['Buenos días', 2],
  sweep: ['Barrer', 2], cut: ['Greñar', 2], knock: ['Llamar a la puerta', 2], splash: ['Caña al agua', 2],
};
export const AMB_LIST = { amb_day: 'Pueblo de mañana', amb_eve: 'Atardecer con grillos', amb_rain: 'Lluvia', amb_wind: 'Viento', amb_fire: 'Fuego del horno', amb_fountain: 'Fuente', amb_river: 'Río',
  amb_mesa: 'En la mesa de harina', amb_aspas: 'Las velas del molino', amb_faroles: 'Papel de verbena',
};
export const MUS_LIST = {
  mus_title: 'La huella de Pan · Portada',
  mus_day: 'Harina en las mangas · Radio Migas',
  mus_day2: 'Mientras leva · Radio Migas',
  mus_cola: 'La cola da la vuelta · Hora punta',
  mus_plaza: 'Dos pasos por Migas · Plaza',
  mus_huerta: 'Lo que brota · Huerta',
  mus_rio: 'Que pique · Río',
  mus_molino: 'Las aspas de Tejo · Onda Molino',
  mus_fonda: 'La olla de Charca · Fonda FM',
  mus_swing: 'Pipa se suelta · Swing del Colmado',
  mus_lluvia: 'El cielo en el cristal · Lluvia',
  mus_eve: 'A media luz · Atardecer',
  mus_fiesta: 'La calle de los faroles · Verbena',
  mus_charanga: 'Pasodoble de la Hornada · La Charanga',
  mus_nocturno: 'Una ventana encendida · Nocturno',
  mus_cierre: 'La última brasa · Cierre',
  mus_firma: 'La firma · Primer pan',
  mus_vuelta: 'La respuesta de Hogaza · Reencuentro',
};
export const soundURL = id => 'snd/' + id + '.mp3' + (id.startsWith('mus_') ? '?v=huella1' : '');
/** Toma elegida de cada efecto (a o b). */
export const PICK = { place: 'b', coin: 'b', bell: 'b', quack: 'b', no: 'b' };
/** Volumen relativo de cada efecto, para que los pasos no tapen la campanilla. */
export const GAIN = { step_wood: 0.3, step_stone: 0.26, step_grass: 0.24, squish: .52,
  split: .48, lata: .32, vapor: .36, cruje: .41, nudillo: .57, bolsa: .34, dial: .42,
  espiga: .47, stone: .40, thud: .51, tensa: .29,
  place: 0.56, pick: 0.5, coin: 0.6, buy: 0.6, ding: 0.55, tick: 0.35, bell: 0.6, page: 0.55, stamp: 0.75, poof: 0.5, whoosh: 0.35, fire: 0.7, quack: 0.6, no: 0.45, pop: 0.45, perfect: 0.6, good: 0.5, meh: 0.45, heart: 0.55, fanfare: 0.7, day: 0.7, sweep: 0.6, cut: 0.6, knock: 0.7, splash: 0.6 };
