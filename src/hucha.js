// El libro de la caja. Todo lo que entra y todo lo que sale en un día, cada cosa por su nombre. Una sola lista:
// de aquí leen la caja a media mañana, la hoja de la noche y el simulador. Quien invente otra manera de ganar o
// de gastar la apunta con `entra` o con `sale`; lo que no pase por aquí aparece como «Lo demás», y la prueba
// `cuentas` no lo deja pasar.

/** Lo que entra, en `R.today[clave]`. El orden es el de contarlo. */
export const ENTRA = {
  income: 'Ventas', tips: 'Propinas', stall: 'El puesto', orders: 'Encargos', reparto: 'Chispa', fonda: 'La fonda', pipa: 'La cesta de Pipa', feria: 'El carro', hornos: 'Hornos de fuera', ayer: 'La cesta de ayer',
  zurron: 'Zurrón', post: 'Correo', club: 'Club', recados: 'Recados', sobres: 'En los sobres', suelo: 'Por el suelo', almanaque: 'El almanaque', ausente: 'Sin ti', prizes: 'Premios',
};
/** Lo que sale, en `R.today.en[clave]`; la suma de todo, en `R.today.spent`. */
export const SALE = {
  genero: 'Despensa', obras: 'Obras', taller: 'Taller', papel: 'Papel', equipo: 'Fichar', casa: 'La casa', ropa: 'Ropa', huerta: 'Semillas', carga: 'Cargar el carro', pueblos: 'Obras de fuera', verbena: 'La verbena', mesa: 'Comer', trueque: 'Trasto', almanaque: 'El almanaque',
};

export const entra = (R, k, n) => { if (n) R.today[k] = (R.today[k] || 0) + n; };
/** Devuelve una moneda (o las que sean) a su línea: lo que se anuló no llegó a salir. */
export const sale = (R, k, n) => { if (!n) return; const t = R.today; t.spent += n; (t.en ||= {})[k] = (t.en[k] || 0) + n; };

/**
 * Las cuentas de un día: `{ entra: [[nombre, n]…], sale: [[nombre, n]…], E, X, neto }`, con E − X = neto, al céntimo.
 * `cambio` es lo que de verdad se ha movido la hucha desde que se abrió. Lo que no tenga nombre va a «Lo demás».
 */
export function cuadra(t, { cambio, jornales = 0 } = {}) {
  const e = Object.entries(ENTRA).map(([k, n]) => [n, t[k] || 0]).filter(([, n]) => n), en = t.en || {}, x = Object.entries(SALE).map(([k, n]) => [n, en[k] || 0]).filter(([, n]) => n);
  const suma = (l) => l.reduce((a, [, n]) => a + n, 0), suelto = (t.spent || 0) - suma(x); if (suelto) x.push(['Compras', suelto]); if (jornales) x.push(['Jornales', jornales]);
  // La lata no es ganar ni gastar: es cambiar el dinero de sitio.
  const b = t.bank || 0; if (b > 0) e.push(['De la lata', b]); if (b < 0) x.push(['A la lata', -b]);
  const resto = cambio == null ? 0 : cambio - (suma(e) - suma(x)); if (resto > 0) e.push(['Lo demás', resto]); if (resto < 0) x.push(['Lo demás', -resto]);
  const E = suma(e), X = suma(x); return { entra: e, sale: x, E, X, neto: E - X, resto };
}
/** Lo que ha entrado en total, sin contar lo que solo cambia de sitio. */
export const ingresos = (t) => Object.keys(ENTRA).reduce((a, k) => a + (t[k] || 0), 0);
