// Datos de Pantastic!: ingredientes, panes, vecinos, mejoras y textos.

export const ING = {
  harina: { n: 'Harina de trigo', p: 2, c: '#f6ecd6', pack: 6, d: 'La blanca de toda la vida. Sin ella no hay obrador que valga.' },
  integral: { n: 'Harina integral', p: 3, c: '#c9a36e', pack: 4, d: 'Con su salvado y todo. Sabe a campo.' },
  centeno: { n: 'Harina de centeno', p: 3, c: '#9c7b5a', pack: 4, d: 'Oscura y seria, como Tejo en lunes.' },
  levadura: { n: 'Levadura', p: 1, c: '#e8d9a8', pack: 6, d: 'Fresquísima. Mírala, si casi respira.' },
  mantequilla: { n: 'Mantequilla', p: 5, c: '#ffe07a', pack: 3, d: 'De vaca feliz. No preguntes cómo lo sé.' },
  azucar: { n: 'Azúcar', p: 3, c: '#ffffff', pack: 3, d: 'Para los días de lluvia y los cumpleaños.' },
  semillas: { n: 'Semillas', p: 4, c: '#7a6a45', pack: 3, d: 'Pipas, lino y sésamo. Brinco se las come a puñados.' },
  aceitunas: { n: 'Aceitunas', p: 5, c: '#5f6b3a', pack: 3, d: 'Del tarro de Charca. Con hueso no, tranquila.' },
  nueces: { n: 'Nueces', p: 6, c: '#a8774a', pack: 3, d: 'Recogidas del camino viejo. Crujen que da gusto.' },
  chocolate: { n: 'Chocolate', p: 7, c: '#5a3524', pack: 3, d: 'Negro del bueno. Escóndelo de Púa.' },
};

// precio: por pieza. lote: 4 piezas (6 con bandeja grande).
export const BREADS = {
  barra: { n: 'Barra', art: 'una', pl: 'barras', price: 4, ing: { harina: 2, levadura: 1 }, sweet: 0, d: 'La de toda la vida. Corteza que cruje y miga que perdona.' },
  hogaza: { n: 'Hogaza', art: 'una', pl: 'hogazas', price: 7, ing: { harina: 3, levadura: 1 }, sweet: 0, d: 'Redonda y paciente. Aguanta tres días y un disgusto.' },
  mollete: { n: 'Mollete', art: 'un', pl: 'molletes', price: 8, ing: { harina: 2, levadura: 1, mantequilla: 1 }, sweet: 0, d: 'Blandito y enharinado, como una nube que se deja abrir.' },
  centeno: { n: 'Pan de centeno', art: 'un', pl: 'panes de centeno', price: 10, ing: { centeno: 3, levadura: 1 }, sweet: 0, d: 'Oscuro, denso y honrado. Sabe a molino y a invierno.' },
  semillas: { n: 'Integral de semillas', art: 'un', pl: 'integrales', price: 11, ing: { integral: 3, levadura: 1, semillas: 1 }, sweet: 0, d: 'Para llegar lejos: pipas, lino y sésamo en cada bocado.' },
  chapata: { n: 'Chapata de aceitunas', art: 'una', pl: 'chapatas', price: 12, ing: { harina: 3, levadura: 1, aceitunas: 1 }, sweet: 0, d: 'Plana, alveolada y con tropezones verdes de la charca.' },
  nueces: { n: 'Pan de nueces', art: 'un', pl: 'panes de nueces', price: 15, ing: { integral: 2, harina: 1, levadura: 1, nueces: 2 }, sweet: 0, d: 'Un pan para llevar en el zurrón por caminos largos.' },
  brioche: { n: 'Brioche', art: 'un', pl: 'brioches', price: 14, ing: { harina: 2, levadura: 1, mantequilla: 2, azucar: 1 }, sweet: 1, d: 'Con su moñete arriba. Brilla como un libro recién forrado.' },
  caracola: { n: 'Caracola de chocolate', art: 'una', pl: 'caracolas', price: 17, ing: { harina: 2, levadura: 1, mantequilla: 2, azucar: 1, chocolate: 2 }, sweet: 1, d: 'Se desenrolla despacito. El centro es lo mejor y se guarda.' },
  coca: { n: 'Coca de verano', art: 'una', pl: 'cocas', price: 13, ing: { harina: 2, levadura: 1, azucar: 2, nueces: 1 }, sweet: 1, d: 'Fina, con su azúcar tostado y piñones. Se come de pie y a la sombra.' },
  calabaza: { n: 'Pan de calabaza', art: 'un', pl: 'panes de calabaza', price: 14, ing: { integral: 2, harina: 1, levadura: 1, semillas: 1, azucar: 1 }, sweet: 0, d: 'Naranja por dentro, de gajos por fuera. Sabe a primer frío.' },
  lazo: { n: 'Lazo de sal', art: 'un', pl: 'lazos de sal', stamps: 2, price: 8, ing: { harina: 2, levadura: 1, mantequilla: 1 }, sweet: 0, d: 'Un pellizco de sal en cada vuelta. En Migas se cuelgan de una cuerda para merendar.' },
  margarita: { n: 'Margarita de pipas', art: 'una', pl: 'margaritas', stamps: 5, price: 12, ing: { harina: 2, integral: 1, levadura: 1, semillas: 1 }, sweet: 0, d: 'Seis pétalos de miga tierna y un corazón de semillas. Se deshoja en la mesa.' },
  trenza: { n: 'Trenza de cacao', art: 'una', pl: 'trenzas', stamps: 9, price: 16, ing: { harina: 3, levadura: 1, chocolate: 1, mantequilla: 2 }, sweet: 1, d: 'Una hebra de chocolate y dos de mantequilla. La abuela se reservaba las puntas.' },
  estrella: { n: 'Estrella de Migas', art: 'una', pl: 'estrellas', price: 19, ing: { harina: 2, levadura: 1, mantequilla: 1, chocolate: 1, azucar: 1 }, sweet: 1, d: 'Cinco puntas de mantequilla, cinco pepitas de chocolate. Dicen que la primera cayó en la plaza una noche de verbena.' },
  rosca: { n: 'Rosca de la Hornada', art: 'una', pl: 'roscas', price: 22, ing: { harina: 3, levadura: 1, mantequilla: 2, azucar: 2, nueces: 1 }, sweet: 1, d: 'El pan de la fiesta. Se parte entre todos o no se parte.' },
};
export const BREAD_ORDER = ['barra', 'hogaza', 'mollete', 'centeno', 'semillas', 'chapata', 'nueces', 'brioche', 'caracola', 'coca', 'calabaza', 'lazo', 'margarita', 'trenza', 'estrella', 'rosca'];

export const PRICE_LV = [
  { n: 'Popular', k: 0.8, d: 'Más barato: el pueblo te coge cariño antes.' },
  { n: 'Justo', k: 1, d: 'El precio de siempre.' },
  { n: 'De capricho', k: 1.35, d: 'Más riesgo. Que salga redondo ayuda. Un servicio perfecto lo evita dentro del presupuesto.' },
];

export const REP = [
  { at: 0, n: 'Horno recién encendido' },
  { at: 30, n: 'Huele a pan en la calle' },
  { at: 110, n: 'La panadería del barrio' },
  { at: 260, n: 'Cola en la puerta' },
  { at: 480, n: 'El orgullo de Migas' },
  { at: 780, n: 'Maestra panadera' },
  { at: 1150, n: 'Como la abuela Hogaza' },
];

// Vecinos. look: ver chars.js
export const NEIGH = {
  lana: {
    n: 'Doña Lana', lvl: 0, gives: 'mollete', favs: ['mollete', 'hogaza', 'brioche'], pitch: 1.25,
    look: { persona: 'lana', lash: true, sp: 'oveja', fur: '#fbf3e4', skin: '#f0d5c0', shirt: '#c96f7c', pat: 'punto', acc: 'gafas' },
    hola: ['¡Ay, hija, que el horno echa humo otra vez!', 'Soy Lana, la de las bufandas. Llevo años comprando pan de gasolinera. No se lo cuentes a nadie.'],
    gracias: ['Esto sí que es pan, criatura.', 'Me llevo el calorcito en el bolso.', 'Te tejo unas manoplas para el horno, ya verás.', 'Qué manos tienes, Pan.'],
    charla: ['Estoy tejiendo una bufanda para el espantapájaros. No me mires así, pasa frío.', 'De joven bailé en la Hornada con un pastor de Villaseca. Bailaba fatal. Me casé con él.', 'Si te duelen las manos de amasar, agua tibia y sal. Receta de tu abuela, no mía.', 'Tu abuela me colgaba un ramito morado en la ventana. Desde entonces no duermo sin él.', 'En mis jardineras, por la mañana, hay que pararse un minuto. Luego el sol se lo lleva.'],
    receta: ['¿Sabes qué echo de menos? Los molletes de tu abuela.', 'Blancos, blanditos, con su harina por encima. Yo decía que eran como mi lana recién lavada.', 'Me dejó apuntado cómo los hacía por si alguien volvía a encender el horno. Toma. Creo que ese alguien eres tú.'],
  },
  tejo: {
    n: 'Tejo', lvl: 0, gives: 'centeno', favs: ['centeno', 'hogaza', 'nueces'], pitch: 0.7,
    look: { persona: 'tejo', capC: '#47674e', brow: 'serio', sp: 'tejon', fur: '#8d8f96', skin: '#f4f1ea', shirt: '#5d7a55', pat: 'cuadros', acc: 'gorra' },
    hola: ['Hmf. Así que tú eres la nieta.', 'Tejo. Llevo el molino. Bueno, lo llevaba cuando había a quién molerle.'],
    gracias: ['Hmf. No está mal.', 'Corteza seria. Bien.', 'El molino vuelve a tener trabajo, chiquilla.', 'Tu abuela lo habría dejado un minuto más. Pero vale.'],
    charla: ['El molino cruje. Buena señal. Lo que no cruje está muerto o es nuevo.', 'Tu abuela me debía una partida de dominó. Te la apunto a ti.', 'Hmf. El pueblo huele distinto desde que encendiste el horno. Mejor. No se lo digas a nadie.', 'Hmf. El centeno de tu abuela sabía a tormenta. No sé cómo lo hacía.', 'Cuando escampa salgo al trigal y no hago nada. Es lo mejor que hago en toda la semana.'],
    receta: ['Tu abuela y yo discutíamos cada otoño por el centeno.', 'Ella decía que era un grano triste. Yo le decía que triste es el pan que no pesa.', 'Al final hacía un pan negro que callaba a cualquiera. Lo tengo apuntado detrás de una factura. Cuídalo.'],
  },
  brinco: {
    n: 'Brinco', lvl: 0, gives: 'semillas', favs: ['semillas', 'barra', 'chapata'], pitch: 1.6,
    look: { persona: 'brinco', sp: 'liebre', fur: '#d9b58c', skin: '#fff3df', shirt: '#4fb3a8', pat: 'raya', acc: 'cinta' },
    hola: ['¡Buenas! ¡Paso corriendo! ¡Literal!', 'Soy Brinco. Doy tres vueltas al pueblo cada mañana y ahora la meta huele a pan. ¡Peligro!'],
    gracias: ['¡Gasolina de la buena!', '¡Me lo como en la segunda vuelta!', '¡Hoy bato mi marca, te lo dedico!', '¡Crujiente! ¡Como mis rodillas!'],
    charla: ['¡Voy por la vuelta dos! ¡No, la tres! ¡He perdido la cuenta!', '¿Sabes que los patos del estanque me ganan en los cien metros? Humillante.', '¡Estiramientos, Pan! ¡Amasar también es deporte!', '¡A mediodía el camino huele que alimenta! ¡Romero, jara, resina! ¡Respiro por la nariz y no me canso!'],
    receta: ['Te cuento un secreto de corredor.', 'Tu abuela me hacía un integral con tantas semillas que sonaba al morderlo. Con ese pan gané la carrera de la Hornada tres años seguidos.', 'Aquí está la mezcla. Me la sé de memoria pero la llevo siempre en la riñonera.'],
  },
  charca: {
    n: 'Charca', lvl: 1, gives: 'chapata', favs: ['chapata', 'barra', 'centeno'], pitch: 0.9,
    look: { persona: 'charca', sp: 'rana', fur: '#8fca6b', skin: '#e9f5c9', shirt: '#f2efe6', pat: 'liso', acc: 'gorro' },
    hola: ['Croac. Perdón. Buenos días.', 'Soy Charca, la cocinera de la fonda. Un guiso sin pan para mojar es media receta.'],
    gracias: ['Esto pide salsa.', 'Hoy en la fonda se rebaña el plato.', 'Croac de aprobación.', 'Mis clientes van a dejar los platos limpios.'],
    charla: ['Hoy en la fonda hay potaje. Guárdame dos barras o habrá motín.', 'Croac. Perdón. Es que me emociono cuando huele a pan.', 'Un día te enseño a hacer alioli. Tú pones el pan, yo el mortero.', 'El domingo tu abuela dejaba la ventana abierta a la hora de mi potaje. Decía que el pan también tiene que comer.'],
    receta: ['En la fonda guardo una cosa de tu abuela.', 'Un verano cambió una hornada por un tarro de mis aceitunas. Al día siguiente apareció con una chapata llena de tropezones verdes.', 'Me dejó la receta escrita en una servilleta. Está un poco manchada de aceite, como debe ser.'],
  },
  pua: {
    n: 'Púa', lvl: 2, gives: 'caracola', favs: ['caracola', 'brioche', 'mollete'], pitch: 1.9,
    look: { persona: 'pua', scale: .9, lash: true, sp: 'erizo', fur: '#8a6a55', skin: '#f6dcc0', shirt: '#ffd166', pat: 'punto', acc: 'lazo' },
    hola: ['Hola. Tengo seis años y medio y dos monedas.', 'Me llamo Púa. No pincho si no me asustan.'],
    gracias: ['¡Hala!', 'Me lo voy a comer por el borde primero.', 'Hoy no comparto. Bueno, un poquito.', 'Eres la mayor que mejor me cae.'],
    charla: ['He contado las baldosas de tu porche. Son muchas. Me he perdido en la treinta.', 'Mi abuelo dice que tu abuela regañaba con cariño. ¿Tú también sabes?', 'Si te doy un dibujo, ¿me das el centro de una caracola?', 'Por las tardes en mi casa huele a canela hasta en los calcetines. Me gusta oler los calcetines.'],
    receta: ['Mi abuelo dice que antes había caracolas de chocolate.', 'Que tu abuela las hacía los sábados y que él se guardaba el centro para el final, igual que yo.', 'Me ha dado este papel para ti. Dice que es la receta. Yo he dibujado una caracola al lado para que se entienda mejor.'],
  },
  zarza: {
    n: 'Zarza', lvl: 2, gives: 'nueces', favs: ['nueces', 'semillas', 'barra'], pitch: 1.1,
    look: { persona: 'zarza', lash: true, iris: '#7a5a2a', sp: 'zorro', fur: '#e58b4a', skin: '#fff6ea', shirt: '#5873b8', pat: 'liso', acc: 'cartera' },
    hola: ['Carta para… ah, no, hoy vengo a comprar.', 'Zarza, cartera de Migas y de cuatro pueblos más. Conozco todos los caminos y casi todos los perros.'],
    gracias: ['Esto viaja conmigo hasta el último buzón.', 'Certificado y con acuse de recibo.', 'Hoy reparto de buen humor.', 'Te traigo saludos de tres pueblos. Y pedidos.'],
    charla: ['Traigo cartas de cuatro pueblos y en las cuatro preguntan por tu pan.', 'El buzón de tu puerta tiene nido de gorriones. Lo abro con cuidado.', 'Ruta larga hoy. Menos mal que sé dónde desayunar.', 'Las cartas huelen, ¿sabes? Recién escritas. Tu abuela metía un pan en la saca y se le pegaba.'],
    receta: ['En el fondo de la saca llevo una carta sin entregar desde hace años.', 'Es de tu abuela para «quien encienda el horno». Dentro iba la receta del pan de nueces que me daba para la ruta larga.', 'Hoy por fin tiene destinataria. Firma aquí. Es broma. Pero toma.'],
  },
  ulular: {
    n: 'Don Ulular', lvl: 3, gives: 'brioche', favs: ['brioche', 'centeno', 'caracola'], pitch: 0.8,
    look: { persona: 'ulular', brow: 'sabio', iris: '#c98a2a', sp: 'buho', fur: '#a98467', skin: '#f3e3c8', shirt: '#7b5ea7', pat: 'rombos', acc: 'pajarita' },
    hola: ['Buenas tardes. O días. A mi edad uno ya ulula a cualquier hora.', 'Fui el maestro de este pueblo. A tu abuela le puse un diez en fracciones: partía el pan en partes exactamente iguales.'],
    gracias: ['Sobresaliente.', 'Un pan con muy buena caligrafía.', 'Notable alto. El alto es por la corteza.', 'Esto merece matrícula.'],
    charla: ['De noche oigo el horno enfriarse. Hace tic, tic. Es un sonido muy bien educado.', 'Pon atención a la corteza, Pan. La corteza es la letra; la miga, lo que quiere decir.', 'He corregido el cartel de la plaza. Tenía una falta. La puse yo hace cuarenta años.', 'Tu abuela horneaba de noche con la ventana abierta. Yo corregía exámenes y el pan olía a… no, si se lo digo no es examen.'],
    receta: ['El último día de curso tu abuela traía brioche para toda la clase.', 'Decía que la mantequilla se enseña igual que las letras: con paciencia y sin prisa por pasar página.', 'Copié la receta en la pizarra y luego en este cuaderno. Considéralo tu boletín de notas, Pan.'],
  },
};
export const NEIGH_ORDER = ['lana', 'tejo', 'brinco', 'charca', 'pua', 'zarza', 'ulular'];
export const HEART_AT = [0, 3, 9, 18, 30, 45];   // puntos para cada corazón; la receta llega con el segundo

export const UPG = {
  bandeja: { n: 'Bandeja grande', p: 120, cap: 0, d: 'Cada hornada da 6 piezas en vez de 4.', at: [1.6, 1.4, -2.6] },
  jardin: { n: 'Jardineras en la puerta', p: 90, cap: 0, d: 'Flores en la entrada. Entra más gente, espera más a gusto y deja más propina.', at: [0, 0.6, 3.2] },
  fermenta: { n: 'Fermentadora templada', p: 180, cap: 0, d: 'La masa sube el doble de rápido.', at: [3, 1.6, -4.9] },
  huerto: { n: 'El huerto de la abuela', p: 120, cap: 0, lvl: 1, d: 'Lo desbrozan y te dejan ocho bancales. Siembra lo de cada estación, riega y cosecha: va al zurrón, a la masa o de regalo.', at: [-15, 0.8, 1.2] },
  horno2: { n: 'Segunda boca de horno', p: 320, cap: 1, lvl: 1, d: 'Abren la leñera y hornean dos hornadas a la vez.', at: [5.1, 1, -4.2] },
  reforma: { n: 'Reforma del obrador', p: 420, cap: 1, lvl: 2, d: 'Baldosa nueva, azulejo azul y banderines. Viene más gente y las propinas suben.', at: [0, 1.5, -3] },
  molino: { n: 'Arreglar el molino de Tejo', p: 380, cap: 1, lvl: 2, d: 'Aspas nuevas y muela afilada. Las tres harinas te salen un tercio más baratas.', at: [-9.8, 1.5, -3] },
  miga: { n: 'Miga, la aprendiz', p: 450, cap: 1, lvl: 2, d: 'La sobrina de Pipa. Una ratona muy seria que despacha en el mostrador mientras tú amasas.', at: [-1, 1, -3.85] },
  terraza: { n: 'Terraza en la plaza', p: 260, cap: 2, lvl: 2, d: 'Mesas y sombrillas. La gente se queda a merendar y vuelve.', at: [11, 1, 1] },
  puesto: { n: 'Puesto en la plaza', p: 480, cap: 2, lvl: 3, d: 'Un tenderete con toldo. Paga al por mayor por el pan sano según su calidad, al margen de la pizarra.', at: [-4.2, 1, 9.3] },
  farolillos: { n: 'Farolillos de verbena', p: 380, cap: 2, lvl: 3, d: 'Luces de lado a lado de la plaza. Las tardes se llenan.', at: [0, 3, 4.5] },
  fuente: { n: 'Arreglar la fuente', p: 520, cap: 2, lvl: 4, d: 'Vuelve a manar. Dicen que da suerte echarle una miga.', at: [-10.2, 1.4, 7] },
};
export const UPG_ORDER = ['bandeja', 'jardin', 'fermenta', 'huerto', 'horno2', 'reforma', 'molino', 'miga', 'terraza', 'puesto', 'farolillos', 'fuente'];
export const CAPS = ['Primeros arreglos', 'El obrador crece', 'La plaza revive'];
export const PIPA_LOOK = { persona: 'pipa', lash: true, sp: 'raton', fur: '#d9b08a', skin: '#fff3e2', shirt: '#6fbfae', pat: 'punto', acc: 'lazo' };
export const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
export const TIEMPO = {
  sol: { n: 'Soleado', ic: '☀️', k: 1 },
  nubes: { n: 'Nubes', ic: '⛅', k: 0.95 },
  lluvia: { n: 'Lluvia', ic: '🌧️', k: 0.8 },
  viento: { n: 'Viento', ic: '🍃', k: 1 },
};

// Las cartas de la abuela. `dib` es el dibujo que hizo al margen.
export const CARTA = [
  'Querida Pan:',
  { t: 'La llave está debajo de la maceta. Si ya has entrado, no hagas caso de esto.', dib: 'maceta' },
  { t: 'Me voy unos días con mi hermana. He dejado el tarro en la mesa. Come a las siete, a las doce y a las siete. Si se queja, es que está bien.', dib: 'tarro' },
  { t: 'Las recetas las tienen los vecinos. Se las di yo, una a cada uno, para no perderlas. Pídeselas tú.', dib: 'vecinos' },
  { t: 'El horno se enciende soplando. Despacito.', dib: 'soplo' },
  { t: 'Un abrazo. Y cierra la puerta al salir, que se escapa el calor.', dib: 'puerta' },
  { t: 'Tu abuela Hogaza.', firma: 1, dib: 'pan' },
  { t: 'P. D.: La llave está debajo de la maceta.', apreta: 1 },
];
export const CARTA_ROSCA = [
  'Querida Pan:',
  'Si has encontrado esto es que has barrido detrás del horno. Buena chica.',
  { t: 'Te habrán devuelto las recetas. Falta esta. No se la di a nadie porque es de todos.', dib: 'rosca' },
  { t: 'Son ocho, para la mesa de la plaza. Se hacen por la mañana y se parten por la tarde. Ocho, que luego falta.', dib: 'ocho' },
  { t: 'La última vez se me olvidó encender el horno. Estaban todos con el plato puesto y nadie me dijo nada.', dib: 'soplo' },
  'Que no te pase a ti.',
  { t: 'Tu abuela Hogaza.', firma: 1, dib: 'pan' },
];
/** Las que se mandaba a sí misma. Zarza las va dejando en el buzón, de una en una. */
export const PROPIAS = [
  ['Querida Hogaza:', { t: 'El azúcar está en el tarro de la sal. La sal, en el del azúcar. No lo cambies, que ya nos hemos acostumbrado.', dib: 'sal' }, 'Un abrazo.', { t: 'Hogaza', firma: 1 }],
  ['Querida Hogaza:', 'Hoy es martes. Si lees esto y no es martes, no pasa nada.', { t: 'Has puesto agua a calentar.', dib: 'tetera' }, { t: 'Hogaza', firma: 1 }],
  ['Querida Hogaza:', { t: 'La niña del lazo que viene los veranos es tu nieta. Se llama Pan, como el pan. Le gustan los picos.', dib: 'nieta' }, 'No le preguntes otra vez cuántos años tiene, que se ríe.', { t: 'Hogaza', firma: 1 }],
  ['Querida Hogaza:', { t: 'Le has cobrado los huevos a Charca dos veces. Te los ha vuelto a pagar y no ha dicho nada.', dib: 'huevos' }, 'Devuélveselo en pan. No le digas por qué.', { t: 'Hogaza', firma: 1 }],
  ['Querida Hogaza:', { t: 'Si el tarro se queja es que ya ha comido. Si no se queja, también.', dib: 'tarro' }, { t: 'Hogaza', firma: 1 }],
  ['Querida Hogaza:', 'Se te ha olvidado una cosa y no sabes cuál. No la busques.', { t: 'Haz pan, que viene sola.', dib: 'pan' }, { t: 'Hogaza', firma: 1 }],
];
/** Lo que contesta desde el pueblo de su hermana cuando le llega un pan los domingos. */
export const RESPUESTAS = [
  ['Al obrador de Migas:', { t: 'El pan, muy rico. Díganle a quien lo haya hecho que le falta sal.', dib: 'sal' }, { t: 'Hogaza', firma: 1 }],
  ['Al obrador de Migas:', { t: 'Ha llegado un pan con una raya muy bonita. No trae nombre. Si saben de quién es, denle las gracias.', dib: 'raya' }, { t: 'Hogaza', firma: 1 }],
  ['Querida Pan:', { t: 'Mi hermana dice que el pan es tuyo. Le he dicho que no puede ser, que tú tienes cuatro años.', dib: 'nieta' }, { t: 'Hogaza', firma: 1 }],
  ['Al obrador:', { t: 'Hoy he dormido la siesta con el pan en la falda. Calentaba.', dib: 'pan' }, { t: 'Hogaza', firma: 1 }],
  ['Querida Pan:', { t: 'Soy la hermana. Esta semana no ha querido escribir. Ha cogido el pan, ha pasado el dedo por la raya y se ha reído.', dib: 'raya' }, 'Le digo que va a haber Hornada. Dice que habrá que ir encendiendo.', { t: 'Tía Molla', firma: 1 }],
];
/** Al día siguiente de volver, los domingos en la plaza. Unos días sí y otros no. */
export const DOMINGOS = [
  ['¿Tú eres de aquí? Pues qué bien huele aquí.', '¿Este pan de quién es? Dale las gracias.'],
  ['Pan. Ven, que tienes harina en la nariz.', 'Siempre la tienes en el mismo sitio.'],
  ['Mi nieta también hace pan. Es pequeña, pero le pone mucho empeño.', 'Se parece a ti. En las manos.'],
  ['Hoy no me digas nada. Siéntate, que se está bien.'],
  ['¿Has cerrado la puerta? Se escapa el calor.', 'Buena chica.'],
  ['A mí me llaman Hogaza. ¿Y a ti?', 'Pan. Qué cosa. Pues no se me va a olvidar.'],
];

export const VISIT_LINES = ['¡Gracias!', 'Qué bien huele aquí.', 'Me habían hablado de este sitio.', 'Mañana vuelvo.', 'Calentito, calentito.', 'Esto no llega entero a casa.', '¡Hasta luego, Pan!', 'Así da gusto madrugar.'];
export const NO_STOCK = ['Vaya, hoy no queda…', 'Otro día será.', 'Volveré mañana, no te apures.'];
export const CARO = ['Uy, se me va de precio hoy.', 'Hmm, mejor otro día.'];

// Lo que deja cada vecino en el buzón, en el papel que tenía a mano.
export const CORREO = {
  lana: ['He hecho dos manoplas y me ha sobrado media. Te la mando por si se te enfría un dedo.', 'Dormí la siesta con tu pan al lado, como con la bolsa de agua. No se lo digas a Tejo, que se ríe.', 'La vecina de enfrente me ha preguntado qué huele así. Le he dicho que yo. Perdóname.'],
  tejo: ['Hmf. El molino hacía un ruido y era yo cantando. Culpa de tu pan.', 'Te mando esto porque me sobra. No es un regalo. Es que me sobra.', 'Factura 0413. Un pan muy bueno: cero monedas. Me he equivocado a tu favor. No lo repito.'],
  brinco: ['¡Te escribo corriendo! ¡De verdad! ¡Mira la letra!', '¡He llegado al buzón en cuarenta segundos! ¡La carta iba conmigo!', '¡Me he comido una tostada en plena cuesta y he adelantado a una bici! ¡Estaba parada, pero cuenta!'],
  charca: ['Ayer sobró potaje y faltó pan. Eso en mi casa es un escándalo. Hoy manda el doble. Croac.', 'Un cliente ha rebañado tanto que se ha llevado el dibujo del plato. Te lo debo.', 'He probado a hacer pan yo. No preguntes. Los patos tampoco lo han querido.'],
  pua: ['Hola. Esto es una carta. Es la primera que escribo. Ya está.', 'Mi abuelo dice que las cartas llevan sello. No tengo. He dibujado uno. Es un pato.', 'Te mando mi moneda de la suerte. Solo te la presto. Bueno, quédatela, tengo otra.'],
  zarza: ['Me la llevo yo misma, así que no te cobro el envío.', 'En el pueblo de al lado me han parado tres veces por el camino. Olía la saca. Venía un pan tuyo.', 'Llevo veinte años dejando cartas aquí y esta es la primera mía. Se hace raro.'],
  ulular: ['Le adjunto su examen de corteza. No hay nada en rojo. Ya sé que no era un examen.', 'Anoche conté estrellas hasta que se apagó tu horno. Ciento doce. La próxima vez espera un poco.', 'He buscado una falta en tu pan y no la he encontrado. Seguiré buscando con mucho gusto.'],
};
export const HALLAZGO = ['Una moneda entre los adoquines.', 'Alguien perdió esto. Ahora es tuyo.', 'Mira qué había aquí.', 'El pueblo da cosas a quien pasea.'];

export const SUP = {
  tejo: { n: 'El molino de Tejo', face: 'tejo', ings: ['harina', 'integral', 'centeno'], d: 'Harinas' },
  pipa: { n: 'El colmado de Pipa', face: 'pipa', ings: ['levadura', 'mantequilla', 'azucar', 'chocolate'], d: 'Despensa' },
  charca: { n: 'La huerta de Charca', face: 'charca', ings: ['semillas', 'aceitunas', 'nueces'], d: 'Del campo' },
};
export const SUP_ORDER = ['tejo', 'pipa', 'charca'];
export const MUEBLES = {
  alfombra: { n: 'Alfombra de trapillo', p: 60, d: 'Redonda y de colores. Los pies lo agradecen.' },
  planta: { n: 'Costilla de Adán', p: 45, d: 'Una planta grande que no pide nada y lo da todo.' },
  lampara: { n: 'Lámpara de pie', p: 90, d: 'Luz cálida para leer recetas viejas.' },
  cuadro: { n: 'Retrato de la abuela', p: 120, d: 'Hogaza con las manos en jarras. Te vigila con cariño.' },
  sillon: { n: 'Sillón orejero', p: 150, d: 'Para la cabezada de después de cerrar.' },
  gramola: { n: 'Gramola', p: 260, d: 'Suena bajito toda la noche. Te levantas tarareando.' },
};
MUEBLES.tetera = { n: 'Mesita del té', p: 70, d: 'Una tetera azul y una taza. Para las cartas de la abuela.' };
MUEBLES.baul = { n: 'Baúl de la abuela', p: 110, d: 'Huele a lavanda y a harina. No se sabe qué orden es.' };
MUEBLES.libros = { n: 'Librería', p: 180, d: 'Novelas, atlas y un recetario que no es tuyo. Aún.' };
export const MUE_ORDER = ['planta', 'alfombra', 'tetera', 'lampara', 'baul', 'cuadro', 'sillon', 'libros', 'gramola'];

// Un ratito al día con uno de ellos. da: lo que promete en el catálogo; haz: el aviso; hoy: lo que cambia; cuelga: lo que pone en la estampa.
export const RATOS = {
  planta: { da: 'Riégala y ese día recoges el doble.', haz: 'Regar la costilla', hoy: 'Hoy lo que recojas viene <b>por dos</b>.', cuelga: 'por dos' },
  alfombra: { da: 'Túmbate un rato y ese día andas más deprisa.', haz: 'Tumbarse un rato', hoy: 'Pies descansados. Hoy <b>andas más deprisa</b>.', cuelga: 'pies ligeros' },
  tetera: { da: 'Con un té, la gente viene sin prisa.', haz: 'Servirse un té', hoy: 'Hoy la gente viene <b>sin prisa</b>.', cuelga: 'sin prisa' },
  lampara: { da: 'Con sus notas, las tres primeras masas salen casi solas.', haz: 'Leer sus notas', hoy: 'Hoy las <b>tres primeras masas</b> te salen casi solas.', cuelga: 'buena mano' },
  baul: { da: 'Revuélvelo y siempre sale algo.', haz: 'Revolver el baúl', hoy: 'Eso estaba ahí <b>para hoy</b>.', cuelga: 'hallazgo' },
  cuadro: { da: 'Enderézalo y ese día te cogen el doble de cariño.', haz: 'Enderezar el retrato', hoy: 'Hoy cada vecino te coge <b>el doble de cariño</b>.', cuelga: 'cariño doble' },
  sillon: { da: 'Una cabezada y el día da más de sí.', haz: 'Echar una cabezada', hoy: 'Hoy el día <b>da más de sí</b>.', cuelga: 'día largo' },
  libros: { da: 'Un capítulo y sabes algo más de alguien.', haz: 'Leer un capítulo', hoy: 'Ahora sabes <b>algo más</b> de alguien.', cuelga: 'algo sabes' },
  gramola: { da: 'Pon un disco y caen más propinas.', haz: 'Poner un disco', hoy: 'Hoy vas tarareando y caen <b>más propinas</b>.', cuelga: 'tarareo' },
};

// Mejoras por niveles (coste = base · g^nivel) y equipo que automatiza (precio de alta + jornal diario).
// Los niveles suman poco a poco; lo que cambia la manera de trabajar llega cada tres (hitos.js).
export const TRACKS = {
  horno: { n: 'Horno', base: 50, g: 1.32, antes: 1.6, max: 10, d: 'Cada nivel: el pan llega al dorado un 8 % antes.' },
  bandejas: { n: 'Las bandejas', base: 80, g: 1.42, antes: 1.8, max: 8, d: 'Cada dos niveles: una pieza más por hornada.' },
  ferment: { n: 'La fermentadora', base: 40, g: 1.32, antes: 1.6, max: 10, d: 'Cada nivel: la masa sube un 7 % más rápido.' },
  mostrador: { n: 'El mostrador', base: 60, g: 1.36, antes: 1.65, max: 10, d: 'Cada nivel: la clientela espera un 8 % más y suelta algo más de propina. En los niveles 4 y 8, un hueco más para atender.' },
  fama: { n: 'Carteles por el pueblo', base: 45, g: 1.6, max: 12, d: 'Cada nivel: un cliente más al día.' },
  lena: { n: 'La leñera', base: 35, g: 1.35, antes: 1.55, max: 8, d: 'Cada nivel: el fuego aguanta un 12 % más.' },
  despensa: { n: 'La despensa', base: 70, g: 1.7, max: 3, d: 'Cada balda: doce más de cada cosa.' },
};
/** Lo que se vende. `fama` ya no está: los carteles se encargan y se pegan. Quien la compró sigue sumando. */
export const TRACK_ORDER = ['horno', 'bandejas', 'ferment', 'mostrador', 'despensa', 'lena'];
/** Los niveles con guinda, que traen algo nuevo; qué trae cada uno está en hitos.js. */
export const GUINDA = { horno: [3, 6, 9], bandejas: [3, 6], ferment: [3, 6], mostrador: [3, 4, 6, 8], lena: [3, 6] };
/** Los de arriba son un lujo: del séptimo en adelante, cada uno se encarece más que el anterior. */
const LUJO = (n) => 1 + 1.3 * Math.max(0, n - 5);
/** Lo que cuesta el siguiente nivel, teniendo `n`. La guinda se paga, y más cuanto más arriba: es para lo que se ahorra. Ninguno pasa de lo que costaba cuando crecían a `antes`. */
export const costeNivel = (id, n) => { const { base, g, antes = 9 } = TRACKS[id]; return Math.round(base * Math.min(g ** n * LUJO(n) * (GUINDA[id]?.includes(n + 1) ? 1 + .12 * (n + 1) : 1), antes ** n) / 5) * 5; };
export const STAFF = {
  lenador: { n: 'Roble, el leñador', p: 140, wage: 12, lvl: 1, d: 'Cada mañana deja cinco troncos en la leñera.', look: { persona: 'lenador', capC: '#8b3637', sp: 'tejon', fur: '#a98467', skin: '#f3e3c8', shirt: '#b8483a', pat: 'cuadros', acc: 'gorra', brow: 'serio' } },
  amasadora: { n: 'La amasadora', p: 300, wage: 0, lvl: 1, d: 'Los panes en los que ya tienes maestría se pueden amasar a máquina: sin minijuego y con masa correcta, no de campeonato.' },
  brasa: { n: 'Brasa, la hornera', p: 380, wage: 28, lvl: 2, d: 'Saca el pan en dorado, lo deja en la rejilla y echa leña cuando el fuego baja. El punto exacto sigue siendo cosa tuya.', look: { persona: 'brasa', sp: 'zorro', fur: '#c96a3a', skin: '#fff6ea', shirt: '#4a4654', pat: 'liso', acc: 'gorro', lash: true, scale: 0.88 } },
  chispa: { n: 'Chispa, el repartidor', p: 520, wage: 36, lvl: 3, d: 'A mediodía y a media tarde lleva hasta seis panes de lo que más haya. A la fonda, al 80 %; o al pueblo que le señales en el poste.', look: { persona: 'chispa', sp: 'liebre', fur: '#c9bfb4', skin: '#fff3df', shirt: '#f2b84b', pat: 'raya', acc: 'cinta' } },
};
STAFF.leva = { n: 'Leva, la oficiala', p: 900, wage: 55, lvl: 4, d: 'Cuando el mostrador se queda corto, amasa y hornea por su cuenta lo que más se pide, con lo que haya en la despensa. Pan bueno: el redondo sigue siendo cosa tuya. Tú llena la despensa y sal a vivir.', look: { persona: 'leva', sp: 'buho', fur: '#d9c2a0', skin: '#fff3e2', shirt: '#e2664f', pat: 'liso', acc: 'gorro', lash: true, iris: '#7a5a2a', scale: 0.9 } };
export const STAFF_ORDER = ['lenador', 'amasadora', 'brasa', 'chispa', 'leva'];

export const SEASONS = [
  { n: 'primavera', ground: [1, 1, 1], leaf: null, wheat: '#b9d36a', up: ['semillas', 'brioche'], cheap: 'semillas', fx: 'petal' },
  { n: 'verano', ground: [1.06, 1.0, 0.86], leaf: [1.0, 1.02, 0.86], wheat: null, up: ['coca', 'mollete', 'chapata'], cheap: 'aceitunas', fx: null },
  { n: 'otoño', ground: [1.26, 0.93, 0.56], leaf: [1.6, 0.84, 0.38], wheat: '#c9a05a', up: ['calabaza', 'nueces', 'centeno'], cheap: 'nueces', fx: 'leaf' },
  { n: 'invierno', ground: [0.74, 0.8, 0.9], leaf: [1.2, 1.38, 1.5], wheat: '#e9eef2', up: ['caracola', 'brioche', 'hogaza'], cheap: 'chocolate', fx: 'snow' },
];
// Lazos: lo que cambia al llegar a tres y a cinco corazones con cada vecino.
export const BONDS = {
  lana: { 3: 'Te ha cosido un peto color frambuesa. Está en tu armario.', 5: 'Corre la voz de que aquí se espera a gusto: la clientela aguanta un 15 % más.' },
  tejo: { 3: 'Te deja las tres harinas un 10 % más baratas. «No lo vayas contando.»', 5: 'Te ha afilado el hacha: cada tronco partido da uno más.' },
  brinco: { 3: 'Te regala su camiseta de rayas de la suerte. Está en tu armario.', 5: 'Te ha enseñado a respirar al correr: andas un 6 % más rápido.' },
  charca: { 3: 'La fonda te hace un encargo propio cada día.', 5: 'La fonda paga un 20 % más por lo que le lleve el reparto y los encargos.' },
  pua: { 3: 'Te ha pintado una camiseta rosa. Está en tu armario.', 5: 'Va dejando tesoros por el pueblo: un hallazgo más cada día.' },
  zarza: { 3: 'Ahora hay carta en el buzón todos los días.', 5: 'Habla de tu pan en cuatro pueblos: dos clientes más al día.' },
  ulular: { 3: 'Sus trucos de maestro: la maestría de cada pan llega con un 25 % menos de hornadas.', 5: 'Su lección de paciencia: tus masas salen siempre un punto mejor amasadas.' },
};
// Emisoras de la radio del obrador. f: punto del dial. need: logro con el que empieza a llegar a Migas.
export const RADIO = [
  { id: 'migas', f: 89.3, n: 'Radio Migas', tag: 'De la primera hornada al último encargo. Y si llueve, tocamos al piano.', tracks: { day: ['mus_day', 'mus_day2'], eve: ['mus_eve'] }, song: { day: 'Harina en las mangas', eve: 'A media luz' } },
  { id: 'abuela', f: 91.6, n: 'Los discos de la abuela', tag: 'Su gramola, sus discos y el tema que tarareaba mientras amasaba.', song: { day: 'Masa madre' } },
  { id: 'molino', f: 94.2, n: 'Onda Molino', tag: 'Guitarra y armónica desde el molino de Tejo. Emite cuando le da la gana.', tracks: { day: ['mus_molino'] }, song: { day: 'Las aspas de Tejo' }, need: 'v50' },
  { id: 'swing', f: 97.0, n: 'Swing del Colmado', tag: 'Pipa pincha swing entre sacos de harina y botes de levadura.', tracks: { day: ['mus_swing'] }, song: { day: 'Pipa se suelta' }, need: 'rec5' },
  { id: 'fonda', f: 99.8, n: 'Fonda FM', tag: 'Bossa de sobremesa desde la fonda de Charca. Croac.', tracks: { day: ['mus_fonda'] }, song: { day: 'La olla de Charca' }, need: 's10' },
  { id: 'nocturno', f: 103.1, n: 'Nocturno', tag: 'Piano con sueño para las últimas hornadas del día.', tracks: { day: ['mus_nocturno'] }, song: { day: 'Una ventana encendida' }, need: 'e3000' },
  { id: 'charanga', f: 106.4, n: 'La Charanga', tag: 'La banda del pueblo, grabada en la plaza la noche de la Hornada.', tracks: { day: ['mus_charanga'] }, song: { day: 'Pasodoble de la Hornada' }, need: 'hornada' },
];
export const LOGROS = [
  ['venta1', 'La primera venta', 'Vende tu primer pan', 10], ['v50', 'Medio centenar', 'Vende 50 panes', 25], ['v200', 'El pan nuestro', 'Vende 200 panes', 60], ['v1000', 'Mil hogazas después', 'Vende 1000 panes', 200],
  ['e500', 'La hucha suena', 'Gana 500 monedas', 25], ['e3000', 'Negocio redondo', 'Gana 3000 monedas', 80], ['e15000', 'Imperio de miga', 'Gana 15 000 monedas', 250],
  ['s10', 'Mano de oro', 'Vende 10 panes redondos', 30], ['s100', 'Redondo del todo', 'Vende 100 panes redondos', 120],
  ['rec5', 'Cinco aromas', 'Reúne 5 recetas', 30], ['rec10', 'Diez especialidades', 'Reúne 10 recetas', 120], ['rec16','La libreta entera','Reúne las 16 recetas',220], ['h2', 'Querida por todos', 'Dos corazones con los siete vecinos', 80], ['h5', 'Uña y carne', 'Cinco corazones con un vecino', 100],
  ['ob6', 'Manos a la obra', 'Termina 6 obras', 60], ['ob12', 'Migas reluce', 'Termina las 12 obras', 250], ['casa', 'Hogar, dulce horno', 'Ten todos los muebles', 100], ['ratos', 'Casa vivida', 'Pasa un ratito con cada uno de los nueve muebles', 90], ['lata', 'Hormiguita', 'Guarda 200 monedas en la lata', 40],
  ['racha', 'Da gusto venir', 'Diez clientes seguidos bien atendidos', 50], ['hacha', 'Leñadora fina', 'Cinco troncos limpios seguidos', 40], ['gato', 'Amiga del gato', 'Acaricia al gato 5 días', 30], ['brillo', 'Ojo de urraca', 'Recoge 20 hallazgos', 40],
  ['patos', 'La de los patos', 'Da 12 panes a los patos', 60], ['patitos', 'Familia numerosa', 'Que nazcan los seis patitos', 120],
  ['dial', 'El dial entero', 'Sintoniza todas las emisoras de la radio', 80],
  ['anio', 'Las cuatro estaciones', 'Hornea un año entero en Migas', 150], ['hornada', 'La Hornada', 'Celebra la Hornada', 150], ['hornada3', 'Tradición', 'Celebra tres Hornadas', 300], ['m3', 'Maestra de un pan', 'Llega a la maestría 3 en un pan', 80], ['equipo', 'Buena jefa', 'Ten a todo el equipo', 150],
];

// Con cuatro corazones, cada cual cuenta lo que vio en la última Hornada. Nadie lo vio entero.
export const STORY = {
  lana: ['La última Hornada estábamos todos en la plaza, con la masa en las manos, mirando tu chimenea.', 'No salía humo. Yo dije que qué buena tarde hacía. Eso fue lo que dije, hija.'],
  tejo: ['Hmf. El horno no tiraba. Lo vi yo antes que nadie, que para eso miro el viento.', 'Podía haber ido a encenderlo. Me senté. A la mañana siguiente paré el molino.'],
  brinco: ['¡La última carrera la gané yo! ¡Tu abuela me dio la enhorabuena!', 'Y luego otra vez. Y luego otra. Yo pensé: ¡qué contenta está!'],
  charca: ['Aquel día cocí potaje para sesenta. Sin pan.', 'Dejaron todos el plato a medias y nadie protestó. En mi casa eso no había pasado nunca. Croac.'],
  pua: ['Yo era muy pequeña y estaba en brazos de mi abuelo. Dice que dije «no hay pan».', 'Dice que fue lo único que se oyó en toda la plaza.'],
  zarza: ['Cuando tu abuela se fue me dejó un montón de cartas para echar. Eran todas para ella.', 'Eché la primera y volvió. Las demás las guardo. No sé si eso es correo o es otra cosa.'],
  ulular: ['Aquella semana le escribí los pasos en una pizarra: leña, cerilla, soplar. Se la colgué junto al horno.', 'Por la noche la había borrado y había puesto: «Ya lo sé». Tenía razón. Lo sabía.'],
};

export const ESPINO = {
  look: { persona: 'espino', capC: '#4a6276', sp: 'erizo', fur: '#b9b3b0', skin: '#f6e4d0', shirt: '#6d7d8f', pat: 'cuadros', acc: 'gorra', scale: 0.96 },
  hola: ['Buenas tardes, hija. Soy Espino, el abuelo de Púa. Vengo cada tarde a ver a los patos.', 'El pan que no vendas no lo tires: me lo traes en una bolsa y lo repartimos entre estos glotones. Los patos tienen buena memoria.'],
  charla: ['El macho se llama Almirante. La parda es Bizcocha. La blanca no tiene nombre porque no se deja.', 'Mi nieta dice que los patos traen suerte. Yo digo que traen patitos, que viene a ser lo mismo.', 'Tu abuela venía aquí con los mendrugos de la semana. Los patos de entonces eran los abuelos de estos.', 'El pan muy tostado les gusta más que el bueno. Son como yo.'],
  gracias: ['¡Mira cómo vienen! Gracias, hija.', 'Almirante te hace una reverencia. Bueno, casi.', 'Así da gusto pasar la tarde.'],
};

// ================= La vida en Migas: huerta, monte, río, regalos, calendario y almanaque =================
// Productos del zurrón. k: de dónde sale. sell: lo que paga la fonda. toque: lo que le hace a una hornada.
export const ITEMS = {
  naranja: { n: 'Naranja', k: 'monte', sell: 6, d: 'La piel perfuma toda la masa. Guarda un gajo para el camino.', toque: { n: 'de naranja', k: 1.14, sweet: 1, c: '#ff982b' } },
  fresa: { n: 'Fresas', k: 'huerta', sell: 8, d: 'Pequeñas y coloradas. La mitad no llega al cesto.', toque: { n: 'de fresa', k: 1.15, sweet: 1, c: '#e2475a' } },
  romero: { n: 'Romero', k: 'huerta', sell: 5, d: 'Huele a monte y a domingo.', toque: { n: 'al romero', k: 1.12, sweet: 0, c: '#5f9a5a' } },
  tomate: { n: 'Tomates', k: 'huerta', sell: 9, d: 'De los que saben a tomate.', toque: { n: 'con tomate', k: 1.13, sweet: 0, c: '#e2553a' } },
  girasol: { n: 'Girasol', k: 'huerta', sell: 7, d: 'Mira siempre hacia el horno. Da pipas para la despensa.' },
  calabaza: { n: 'Calabaza', k: 'huerta', sell: 34, d: 'Gorda y naranja. Tejo dice que pesa lo que un saco.' },
  uva: { n: 'Uvas', k: 'huerta', sell: 11, d: 'Un racimo prieto. Secas, son pasas.', toque: { n: 'con pasas', k: 1.12, sweet: null, c: '#6a4a8a' } },
  col: { n: 'Col de invierno', k: 'huerta', sell: 17, d: 'Aguanta la helada mejor que tú.' },
  ajo: { n: 'Ajos', k: 'huerta', sell: 8, d: 'Una ristra. Espanta resfriados y visitas.', toque: { n: 'de ajo', k: 1.1, sweet: 0, c: '#f3ead2' } },
  esparrago: { n: 'Espárragos trigueros', k: 'monte', sell: 10, d: 'Salen donde quieren, nunca donde miras.' },
  menta: { n: 'Menta de río', k: 'monte', sell: 6, d: 'Crece con los pies en el agua.' },
  mora: { n: 'Moras', k: 'monte', sell: 9, d: 'Manchan los dedos y merece la pena.', toque: { n: 'de moras', k: 1.15, sweet: 1, c: '#4a2a5a' } },
  seta: { n: 'Níscalos', k: 'monte', sell: 14, d: 'Naranjas, bajo los pinos, después de llover.', toque: { n: 'de setas', k: 1.18, sweet: 0, c: '#d98a4a' } },
  castana: { n: 'Castañas', k: 'monte', sell: 9, d: 'Cuidado con el erizo. El de fuera, no Púa.', toque: { n: 'de castañas', k: 1.14, sweet: null, c: '#8a5a34' } },
  pinon: { n: 'Piñones', k: 'monte', sell: 13, d: 'Cada uno cuesta una piña y media paciencia.', toque: { n: 'con piñones', k: 1.14, sweet: null, c: '#f0e2b8' } },
  trucha: { n: 'Trucha', k: 'rio', sell: 12, d: 'La de siempre. Plateada y con prisa.' },
  barbo: { n: 'Barbo', k: 'rio', sell: 16, d: 'Bigotudo y de fondo. Pelea más de lo que parece.' },
  cangrejo: { n: 'Cangrejo de río', k: 'rio', sell: 15, d: 'Anda de lado y pellizca de frente.' },
  anguila: { n: 'Anguila', k: 'rio', sell: 26, d: 'Solo sale al caer la tarde o cuando llueve.' },
  dorada: { n: 'Carpa dorada', k: 'rio', sell: 60, d: 'Dicen que es la misma desde hace cien años.' },
  miel: { n: 'Miel', k: 'otro', sell: 18, d: 'De las abejas del huerto. Espesa y sin prisa.', toque: { n: 'con miel', k: 1.18, sweet: null, c: '#f2b84b' } },
};
export const ITEM_ORDER = ['fresa', 'romero', 'ajo', 'tomate', 'girasol', 'uva', 'calabaza', 'col', 'esparrago', 'menta', 'mora', 'seta', 'castana', 'pinon', 'trucha', 'barbo', 'cangrejo', 'anguila', 'dorada', 'miel', 'naranja'];
// Cultivos. se: estaciones (0 primavera … 3 invierno). days: noches regadas hasta cosechar. re: noches para volver a dar (0 = se arranca).
export const CROPS = {
  fresa: { se: [0], days: 2, re: 2, y: 2, seed: 10 },
  romero: { se: [0, 1], days: 2, re: 0, y: 2, seed: 6 },
  ajo: { se: [3, 0], days: 2, re: 0, y: 2, seed: 8 },
  tomate: { se: [1], days: 3, re: 2, y: 2, seed: 12 },
  girasol: { se: [1, 2], days: 4, re: 0, y: 1, seed: 8, ing: ['semillas', 4] },
  uva: { se: [2], days: 4, re: 2, y: 2, seed: 16 },
  calabaza: { se: [2], days: 5, re: 0, y: 1, seed: 18 },
  col: { se: [3], days: 3, re: 0, y: 1, seed: 10 },
};
export const CROP_ORDER = ['fresa', 'romero', 'ajo', 'tomate', 'girasol', 'uva', 'calabaza', 'col'];
/** Una pareja por estación: codo con codo dan una pieza de más. */
export const AMIGAS = { fresa: 'ajo', romero: 'tomate', girasol: 'calabaza', col: 'ajo' };
export const seLlevan = (a, b) => !!a && !!b && (AMIGAS[a] === b || AMIGAS[b] === a);
/** Los colores de cada sobre de semillas: papel, orla y sol. */
export const SOBRES = { fresa: ['#ffe9de', '#d8402f', '#ffc9b8'], romero: ['#eef0dc', '#3f7a52', '#cfd3f2'], ajo: ['#f1ead9', '#7b6aa8', '#ddd2ee'], tomate: ['#fff0d2', '#c8452c', '#bfe0a8'], girasol: ['#fff3c9', '#d98a1f', '#a9d4ea'], uva: ['#efe6f2', '#6a4a9a', '#cfe3a4'], calabaza: ['#fdebcf', '#cf6a1c', '#a8d3cb'], col: ['#eef4dd', '#2f8f6a', '#f6d7c2'] };
export const FORAGE = {
  esparrago: { se: [0], at: ['pueblo', 'molino'] }, menta: { se: [0, 1], at: ['rio'] }, mora: { se: [1], at: ['pueblo', 'rio', 'molino'] },
  seta: { se: [2], at: ['rio', 'molino'] }, castana: { se: [2], at: ['pueblo', 'molino'] }, pinon: { se: [3], at: ['pueblo', 'rio', 'molino'] },
};
// Peces. w: lo fácil que es que piquen. dif: lo que tiran. late: solo de tarde o con lluvia.
export const FISH = {
  trucha: { se: [0, 1, 2, 3], w: 10, dif: 1, cm: [22, 46] },
  barbo: { se: [0, 1], w: 6, dif: 1.3, cm: [30, 62] },
  cangrejo: { se: [1, 2], w: 5, dif: 1.15, cm: [8, 15] },
  anguila: { se: [2, 3], w: 5, dif: 1.7, cm: [40, 95], late: true },
  dorada: { se: [0, 1, 2, 3], w: 0.7, dif: 2.2, cm: [50, 84] },
};
// Gustos de cada vecino: lo que le encanta, lo que le gusta y lo que no.
export const TASTE = {
  lana: { love: ['fresa', 'miel', 'castana'], like: ['uva', 'mora', 'col'], no: ['cangrejo', 'ajo'] },
  tejo: { love: ['seta', 'anguila', 'calabaza'], like: ['ajo', 'castana', 'trucha'], no: ['fresa', 'menta'] },
  brinco: { love: ['girasol', 'mora', 'tomate'], like: ['fresa', 'esparrago', 'menta'], no: ['anguila', 'seta'] },
  charca: { love: ['trucha', 'cangrejo', 'tomate'], like: ['barbo', 'ajo', 'romero', 'seta'], no: ['miel'] },
  pua: { love: ['fresa', 'mora', 'miel', 'naranja'], like: ['uva', 'castana', 'girasol'], no: ['col', 'ajo'] },
  zarza: { love: ['pinon', 'esparrago', 'barbo'], like: ['romero', 'menta', 'uva'], no: ['calabaza'] },
  ulular: { love: ['uva', 'seta', 'dorada'], like: ['col', 'pinon', 'miel'], no: ['cangrejo'] },
};
export const GIFT_SAY = {
  love: { lana: '¡Ay, criatura! Esto era justo lo que me pedía el cuerpo.', tejo: 'Hmf. … Hmf. Esto está muy bien. No lo repitas mucho o me acostumbro.', brinco: '¡¡Para mí!! ¡Hoy doy cuatro vueltas, te lo dedico entero!', charca: 'Croac. Croac. Perdón, es que me emociono. Esto va al guiso de hoy.', pua: '¡¡Hala!! ¡Es lo que más me gusta del mundo mundial!', zarza: 'Esto lo llevo en la saca hasta el último pueblo. Bueno, no llega al segundo.', ulular: 'Matrícula de honor. Con mención. Y con mi agradecimiento.' },
  like: { lana: 'Qué detalle, hija. Esto me viene muy bien.', tejo: 'Hmf. Vale. Gracias.', brinco: '¡Anda, gracias! ¡Energía para la ruta!', charca: 'Esto en la fonda tiene sitio. Gracias, Pan.', pua: '¡Gracias! Me lo guardo en el bolsillo bueno.', zarza: 'Certificado y entregado. Gracias, compañera.', ulular: 'Notable. Muy amable por tu parte.' },
  meh: { lana: 'Ah. Pues… gracias, mujer.', tejo: 'Hmf.', brinco: '¡Ah! Bueno. ¡Gracias igualmente!', charca: 'Croac. Ya le buscaré sitio.', pua: 'Ah. Vale. Gracias.', zarza: 'Lo archivo. Gracias.', ulular: 'Suficiente. Se agradece la intención.' },
  no: { lana: 'Uy, hija… esto a mí me sienta regular.', tejo: 'Hmf. Esto no. Pero no.', brinco: '¡Puaj! Perdón. ¡Puaj con cariño!', charca: 'Croac… esto no entra en mi cocina.', pua: 'Esto es de mayores. ¿Me lo cambias por un centro de caracola?', zarza: 'Devuelto al remitente. Sin acritud.', ulular: 'Insuficiente. Repetirás en septiembre.' },
};
// Cumpleaños: día del año (1 a 28, siete por estación).
export const BDAY = { lana: 4, brinco: 10, charca: 13, pua: 17, tejo: 20, zarza: 24, ulular: 27 };
export const WEEK_EV = { 2: { n: 'Mercadillo', d: 'Don Trasto, el buhonero, pone la manta en la plaza hasta las cinco: género fuera de temporada, abono, y compra lo que lleves en el zurrón.' }, 4: { n: 'Lonja', d: 'Viernes de pescado: la fonda lo paga vez y media. Y Pipa subasta tres lotes, a la baja, hasta las dos.' }, 6: { n: 'Feria', d: 'Medio pueblo en la plaza y concurso de cestas: enseña lo mejor de tu zurrón y de tu mostrador.' } };
export const TRASTO_LOOK = { persona: 'trasto', capC: '#583f71', sp: 'zorro', fur: '#8f8f9a', skin: '#f6efe2', shirt: '#7b5ea7', pat: 'rombos', acc: 'gorra', brow: 'sabio', scale: 1.04 };
// El almanaque de la abuela: lotes que se entregan y lo que devuelve cada página.
export const ALM = {
  primavera: { n: 'Primavera', need: ['fresa', 'esparrago', 'ajo', 'barbo'], rw: 'bancales', rn: 'Cuatro bancales más', rd: 'La cuadrilla abre la tercera fila del huerto.' },
  verano: { n: 'Verano', need: ['tomate', 'mora', 'girasol', 'cangrejo'], rw: 'aspersor', rn: 'La acequia', rd: 'El agua del botijo baja sola por los tres pisos. Tú solo siembras y cosechas.' },
  otono: { n: 'Otoño', need: ['calabaza', 'seta', 'castana', 'uva'], rw: 'colmena', rn: 'La colmena', rd: 'Un tarro de miel cada día, y sigue llenándose mientras no estás.' },
  invierno: { n: 'Invierno', need: ['col', 'pinon', 'anguila'], rw: 'invernadero', rn: 'Las campanas', rd: 'Cuatro campanas de cristal para el piso de arriba: allí crece cualquier cosa en cualquier estación.' },
  rio: { n: 'Río', need: ['trucha', 'barbo', 'cangrejo', 'anguila', 'dorada'], rw: 'cana', rn: 'La caña de la abuela', rd: 'Pican antes, la zona de recoger es más ancha y la carpa dorada se deja ver más.' },
  horno: { n: 'Horno', need: ['pan3', 'pan3', 'pan3'], rw: 'sello', rn: 'El sello de la abuela', rd: 'Todo tu pan vale una moneda más por pieza.' },
  despensa: { n: 'Alacena', need: ['miel', 'romero', 'menta', 'oro'], rw: 'toques', rn: 'El cuaderno de toques', rd: 'Los panes con toque valen un 15 % más y dan un punto más de cariño.' },
};
export const ALM_ORDER = ['primavera', 'verano', 'otono', 'invierno', 'rio', 'horno', 'despensa'];
export const ALM_ORO = 250;
export const CARTA_ALM = [
  'Pan:',
  'Este almanaque lo empecé el año que abrí el horno. Apuntaba lo que daba Migas cada estación para no olvidarme de mirar fuera del obrador.',
  'Si has llenado todas las páginas es que tú tampoco te has olvidado. El pan sale mejor cuando la panadera sabe a qué huele el río en otoño.',
  'El espantapájaros lleva mi bufanda desde entonces. Ahora es tuya. Que te abrigue las ferias.',
  'Tu abuela, que también pescaba fatal.',
];
// Oficios: experiencia fuera del horno. Cada nivel, una ventaja.
export const OFICIOS = {
  lena: { n: 'Leña', perks: ['', 'Más margen para acertar la veta', 'Haz doble en cada corte limpio y una pieza extra al llegar a tres', 'Cada corte limpio aviva el horno un 2 %', 'Una pieza extra en cada corte limpio'] },
  huerta: { n: 'Huerta', perks: ['', 'La regadera moja también los bancales de al lado', 'Riegas la fila entera. Una de cada tres cosechas da una pieza más', 'Las semillas cuestan un cuarto menos', 'El abono dura dos cosechas'] },
  monte: { n: 'Monte', perks: ['', 'Una mata más en cada sitio', 'Una de cada tres matas da el doble', 'Otra mata más en cada sitio', 'Todo lo del zurrón se vende un 20 % más caro'] },
  rio: { n: 'Río', perks: ['', 'La zona de recoger es más ancha', 'Pican antes', 'Los peces raros se dejan ver más', 'Uno de cada cuatro lances trae dos peces'] },
};
export const OFI_AT = [0, 15, 40, 80, 140];
export const RIBBON = [null, { n: 'Cinta de bronce', c: '#c98a5a', coins: 40, rep: 5, at: 5 }, { n: 'Cinta de plata', c: '#c9d1d9', coins: 90, rep: 10, at: 9 }, { n: 'Cinta de oro', c: '#f2c14e', coins: 180, rep: 20, at: 13 }];
LOGROS.push(['huerta1', 'La primera cosecha', 'Cosecha algo en el huerto', 20], ['zurron', 'De todo un poco', 'Ten diez productos distintos en el zurrón', 60], ['pesca5', 'Los cinco del río', 'Pesca las cinco especies', 100], ['regalo', 'Con mucho gusto', 'Acierta el regalo favorito de alguien', 30], ['gustos', 'Les conoces bien', 'Descubre 20 gustos de los vecinos', 100], ['cinta', 'Cinta en la solapa', 'Gana una cinta en la feria', 50], ['oro', 'La mejor cesta', 'Gana la cinta de oro', 150], ['alm3', 'Media memoria', 'Completa tres páginas del almanaque', 80], ['alm', 'El almanaque de la abuela', 'Completa el almanaque', 400], ['cumple', '¡Felicidades!', 'Haz un regalo de cumpleaños', 40], ['toque', 'Con un toque', 'Vende 20 panes con toque', 50],
  ['aupa', '¡Aúpa!', 'Coge doce sacos al vuelo en el molino', 50], ['espalda', 'Por la espalda', 'Da cinco regalos sin que los vean venir', 60], ['dedo', 'Las manos en la balanza', 'Caza el dedo de Don Trasto', 40], ['cestas', 'La cesta del pueblo', 'Gana tres domingos a la cesta de un vecino', 80], ['guiso1', 'Cucharón prestado', 'Da con un guiso que Charca no tenga escrito', 40], ['guisos', 'La olla entera', 'Da con los ocho guisos de Charca', 200], ['foto1', 'Que se te vea la cara', 'Haz una de las fotos que echa de menos Hogaza', 30], ['album', 'Esta la tengo', 'Devuélvele las doce', 200]);
