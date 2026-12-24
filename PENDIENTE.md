# Lo que falta

Escrito el 24 de diciembre de 2026, al parar a medias de la zona del molino.
De arriba abajo, lo que más se notaría.

## 1. Acabar el molino

Hecho: la zona nueva, segar, las gavillas al carro, moler a mano, dar de comer al
molino los días de viento, la harina recién molida que trae gente y el plano de llegada.

- [ ] **El ratón del trigal.** Está esculpido (`raton`, `ratoncab`, `ratoncola` y su `nidotrigo`, en `campo.bin`) pero no sale en el juego. La idea: primero solo se ve moverse el trigo; si te quedas quieto, trepa a una espiga; con migas coge confianza y acaba enseñando el nido, en una mata que no se siega (`T.veto` ya sirve para eso).
- [ ] **La partida de dominó.** La mesa de Tejo ya está puesta, con las dos sillas y sin fichas. Falta la ficha que se perdió (la tiene el ratón en el nido) y acabar la partida que la abuela dejó a medias.
- [ ] Sin viento, Tejo tendría que decir que ese día se muele a mano.
- [ ] Que Tejo reconozca su harina cuando le vendes pan hecho con ella.
- [ ] Un recorrido propio en `tools/workshop.mjs`: segar, atar, moler con gavillas, el viento y volver a abrir la partida con el campo segado.
- [ ] Tocar el trigo y el carro con el dedo para ir hasta allí (`src/walk.js`).
- [ ] Contarlo en `DISENO.md` y cambiar el texto del paseo en `src/trails.js`.

## 2. Rehacer el río

Es la zona que peor queda al lado de las demás. Sigue con las piezas viejas de pocos
polígonos, y la orilla de enfrente no cambia con las estaciones ni se nieva.

- [ ] Esculpirla con el mismo libro que el molino: puente de pan, barca de media barra, muelle de barquillo, juncos, nenúfares y setos.
- [ ] Darle su plano de llegada en `src/llegada.js`.
- [ ] Mantener `W.boat`, `W.bobber`, `W.fishSh`, `W.river`, `Z.st.muelle` y `Z.bob`: los usan la pesca y las pruebas.

## 3. Luz de las escenas antiguas

- [ ] Unas 25 escenas no dicen a dónde apunta su luz de relleno y se va al centro del mundo. Falta probar `luzA` en cada una, con foto de antes y después.
- [ ] Los caminos de la huerta no se nievan: falta envolver su material en `crudo()`.

## 4. Objetos que aún son formas simples

- [ ] Caja registradora, tarro de propinas, bolsas y pinzas, carro de Pipa, leñera y cartel de casa.
- [ ] Los tulipanes de las macetas y las bombillas de las farolas, vistos muy de cerca.

## 5. Interfaz

- [ ] El Taller sigue con iconos planos.
- [ ] El armario: escena propia. En el móvil, además, un degradado lo oscurece.
- [ ] La racha y los avisos que quedan, como objetos.
- [ ] La agenda, el correo y el club son de papel y se leen bien, pero podrían tener más vida.
- [ ] Quitar el CSS de las ventanas de casa que ya no existen.

## 6. Escucharlo

- [x] Escuchadas las ocho piezas nuevas, las dos citas de Hogaza y las tomas de efectos nuevas. Comprobados los archivos, la sintonización y el silencio en el navegador.
- [ ] Probar la mezcla en los altavoces de un teléfono real.

## 7. Sin comprobar

- [ ] La batería entera (`tools/aparte.sh`) y la simulación de 20 días (`tools/sim.mjs 20`) desde que se rehicieron los interiores. Los recorridos sueltos sí se han ido pasando.
- [ ] Un móvil de verdad: solo se ha probado con el dedo simulado.
- [ ] El molino nuevo en vertical, con Isart, con movimiento reducido y con «mantener pulsado» cambiado.
- [ ] El amanecer, el umbral, las cartas y el anochecer no tienen recorrido propio.
- [ ] Un ordenador modesto: el molino mueve 1,25 millones de triángulos, como el paseo por el pueblo.
