// En SFX_LIST el tercer valor activa la rotación de tomas. Las demás se
// pueden elegir en la sala de escucha y conservan la preferencia del jugador.
export { SFX_LIST, GAIN, FAMILIAS, CORTES } from './bancosSfx.js';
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
export const soundURL = id => 'snd/' + id + '.mp3' + (id.startsWith('mus_') ? '?v=huella1' : id.startsWith('fx_') ? '?v=manos1' : '');
/** Toma elegida de cada efecto (a o b). */
export const PICK = { place: 'b', coin: 'b', bell: 'b', quack: 'b', no: 'b' };
