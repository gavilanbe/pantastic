import { sfx } from './audio.js';

// El aspecto sonoro sigue las mismas familias que la elasticidad del juego.
// El peso se oye en la tabla. El roce queda por encima, junto a las manos.
export const TACTO = {
  trigo:   { peso: 1,    roce: .92, tono: 1 },
  corta:   { peso: 1.14, roce: 1.1, tono: .86 },
  grano:   { peso: 1.07, roce: .94, tono: .92, detalle: 'grano' },
  agua:    { peso: .78,  roce: 1,   tono: 1.17, detalle: 'aire_masa' },
  manteca: { peso: .87,  roce: .63, tono: .96 },
};

export function pliegaMasa(tactoMasa, r, lado = 0) {
  sfx('pliega', { pitch: tactoMasa.tono * (.86 + r * .19), v: .52 + .46 * r, pan: lado * .17 });
}

export function caeMasa(tactoMasa, f, suave, ultimo, combo) {
  const final = ultimo ? 1.13 : 1;
  const fuerzaGolpe = f * final;
  sfx('golpe', { v: fuerzaGolpe * .93, pitch: tactoMasa.tono * (1.04 - suave * .09) });
  sfx('base', { v: fuerzaGolpe * tactoMasa.peso, pitch: 1 / final });
  if (tactoMasa.detalle) sfx(tactoMasa.detalle, { v: fuerzaGolpe * .88 });
  if (combo) sfx('good', { v: .46 + .08 * combo });
}
