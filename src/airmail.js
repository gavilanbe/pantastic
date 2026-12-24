// El calendario avanza con la libreta. Nada depende del reloj del dispositivo.
import { BREADS, NEIGH, NEIGH_ORDER } from './data.js';

export const routes=['El molino del aire','Las islas de sal','El bosque del eco','El faro de nieve'];
// Remitente, título, mensaje de ida y vuelta, regla local y objetivos simultáneos.
// Los domingos cierran un capítulo. Los envíos no dependen de recetas desbloqueables.
const letters=[
 ['lana','La primera cuerda','Encontré un globo en el desván de tu abuela. Si vuelves a vender pan, tejo la primera cuerda.','¡Vendiste pan! He tejido la cuerda con mi bufanda más larga. Mira en la plaza.','start',{sale:1}],
 ['zarza','Un paquete al viento','El molino se ha quedado aislado. ¿Mandamos dos barras por el aire? Yo pongo el sello.','¡Han aterrizado en el saco de harina! Tejo dice que por fin entiende las palomas.','light',{cargo:2}],
 ['tejo','Aspas dormidas','El molino lleva años parado. Quizá una bocanada de vapor consiga soltar el eje.','¡Ha girado! Había una nota doblada entre dos aspas. Ni una mancha de grasa.','steam',{steam:1}],
 ['brinco','Cartas a la fuga','¡Se abrió la saca! Vi caer tres sobres entre el río y la plaza. Vamos a por ellos.','Faltaba la dirección. Al juntar los tres sellos ha aparecido un mapa.','speed',{find:3}],
 ['pua','El club del recreo','He invitado a mi clase a ver el globo. ¿Puedo llamarles cuando haya pan?','Todos con bigote de harina. Hasta la maestra. Te hemos dibujado un puerto.','party',{party:2}],
 ['lana','La vela remendada','Necesito dos moldes distintos. Tejeré los parches con la forma de tus panes.','Uno redondo y otro largo. La vela ha quedado como una colcha de pícnic.','pair',{variety:2}],
 ['ulular','¡A volar!','Antes de cruzar el mar hacen falta provisiones y alguien que compre los billetes.','¡Despegue! Al otro lado de la colina se ven las islas de sal.','gold',{cargo:2,sale:3}],
 ['charca','Un puerto sin platos','En el embarcadero sirven la sopa dentro de una hogaza. Y hoy vienen marineros. Muchos.','Nadie ha devuelto el plato. Han mojado hasta el último remo.','loaf',{loaf:2}],
 ['zarza','La postal mojada','El agua borró las direcciones. Elígeles un pan a los viajeros y atiéndelos sin hacerles esperar.','Tres viajeros, tres sonrisas. Una llevaba un trozo de coral en el bolsillo.','patient',{quick:3}],
 ['pua','Los peces de papel','Hay escamas de papel por todo Migas. Si encontramos las tres, te enseño mi truco.','¿Ves? Dobladas por la mitad parecen tres barquitos. ¡Regata!','speed',{find:3,gold:1}],
 ['brinco','La regata','La tripulación ya está en la línea de salida. Llama a los remeros y vende pan entre carrera y carrera.','Llegué segundo. Me adelantó un pato con el viento a favor.','party',{party:3}],
 ['tejo','Galletas de cubierta','El pan del barco acaba húmedo. Busco una corteza que todavía cruja al amanecer.','Anoche oí un crac desde el molino. Prueba superada.','steam',{crisp:1}],
 ['lana','Merienda de fareros','Las familias del faro nunca coinciden para merendar. Hoy quiero enviarles dos clases de pan.','Vuelven dos cintas atadas al cesto. Dicen que las usemos para marcar el rumbo.','pair',{duo:2}],
 ['charca','La cena de la marea','Hay una mesa para todo el puerto. Guarda pan para el globo y saca brillo a la corteza.','Las luces de las barcas dibujan un sendero hasta el bosque.','tide',{cargo:3,gold:1}],
 ['zarza','Aroma de castañas','En el bosque el eco repite los pedidos de ayer. Vamos a darle dos palabras nuevas.','El eco ya sabe decir «otra ronda». El problema es que no para.','pair',{mix:2}],
 ['tejo','Las setas de cristal','Si la miga es suave, las setas del claro suenan como campanas. ¿Lo probamos?','Ha sonado el primer acorde. Tu abuela lo llamaba la canción del desayuno.','light',{soft:1,sale:2}],
 ['brinco','El tren de las hojas','Llega el tren de excursión. Los tres primeros pasajeros tienen un hambre de lobo.','A alguien se le ha caído una partitura debajo del asiento.','party',{party:2,quick:2}],
 ['pua','El concierto perdido','Busca las tres notas del bosque. Esta tarde ensayo con la banda de cucharas.','¡Tin, tan, ton! La última nota la tenía pegada en la suela.','speed',{find:3,sale:2}],
 ['ulular','El crítico del eco','Mi profesor viene de incógnito. Pregunta en el pueblo qué pan le gusta. O sorpréndelo con tres estrellas.','Era el del bigote postizo. Se lo ha comido sin querer con la primera rebanada.','gold',{best:1}],
 ['lana','Pan de ida y vuelta','Toca mandar pan a los músicos. Las barras para las flautas, las hogazas para los tambores.','Hay migas dentro de la tuba. Dice el director que ahora suena mejor.','light',{duo:2,sale:2}],
 ['pua','Baile de las linternas','Encenderé una luz por cada receta que hornees. ¿Hacemos bailar a todo el bosque?','¡El cielo entero baila! Al norte veo una luz que todavía está apagada.','tide',{variety:2,sale:4}],
 ['charca','Sopa bajo cero','La primera nevada ha tapado el camino. Necesitamos hogazas y sopa para entrar en calor.','El cristal empañado tiene un dibujo. Es el faro que buscábamos.','loaf',{cargoLoaf:2}],
 ['tejo','El hielo en la lente','Con un buen chorro de vapor se desprenderá el hielo. Yo me ocupo de la leña.','¡Lente limpia! Pero alguien se ha llevado la mecha.','steam',{steam:1,quick:2}],
 ['brinco','La patrulla del trineo','Los del trineo van a peinar la montaña. Llama al equipo cuando tengas pan caliente.','Hemos seguido las huellas. Son pequeñas y tienen forma de estrella.','party',{party:3,gold:1}],
 ['zarza','Las tres pistas','Tres sobres cayeron del trineo. Alguien ha escrito una adivinanza en el reverso.','«Doy luz sin ser el sol. Como leña sin tener boca». ¡Tu horno!','speed',{find:3,loaf:1}],
 ['lana','Un regalo de lana','La mecha estaba dentro de un calcetín junto al horno. Hoy todas las compras van con lazo.','Hecho el último nudo. Con los recortes he trenzado una mecha larguísima.','wrap',{tips:8}],
 ['ulular','La receta de la luz','La abuela escribió dos instrucciones. Dórala como el sol. Guárdala en dos panes distintos.','La luz se ve desde la plaza. Solo falta el desayuno para la guardia.','pair',{duo:2,gold:1}],
 ['zarza','El faro de la abuela','Último vuelo. Envía la cesta, enciende el faro y abre las puertas para recibir al pueblo.','La luz vuelve a casa. La abuela dejó una silla junto a la ventana. Desde hoy es tuya.','gold',{cargo:3,best:1,sale:3}],
];
export const rules={
 start:'Tu primera venta pone en marcha el correo del cielo.',
 light:'Las masas tardan la mitad en subir.',
 steam:'El punto perfecto de vapor dura el doble.',
 speed:'Corres un 30 % más y tus clientes esperan el doble.',
 party:'Llama desde aquí a tres visitantes. Cada venta al grupo deja 3 monedas extra.',
 pair:'Cada variedad distinta que hornees sin quemar devuelve una levadura.',
 gold:'El horno conserva el dorado hasta que saques el pan.',
 loaf:'Cada hogaza vendida deja 3 monedas extra.',
 patient:'Los clientes tienen el doble de paciencia y dan 2 monedas más por un servicio rápido.',
 tide:'Desde las 14 h ganas 3 más por venta. Lleva la primera bandeja a la fonda antes de las 18 h. Las barcas pujan desde las 14 h.',
 wrap:'Los pedidos exactos llevan lazo. Cada lazo perfecto suma 3 monedas extra.',
};
export const tasks={
 sale:'Vende pan en el mostrador',steam:'Pulsa «¡Vapor ya!»',gold:'Saca una bandeja dorada',
 best:'Hornea una bandeja de 3 estrellas',crisp:'Acierta el vapor y saca esa bandeja dorada',
 soft:'Amasa a mano al 80 % o más',quick:'Vende en menos de 26 s de espera',
 find:'Recupera los sobres de Migas',party:'Vende a visitantes del grupo',
 tips:'Reúne monedas de propina',mix:'Vende variedades distintas',variety:'Hornea variedades sin quemarlas',
 loaf:'Vende hogazas',cargo:'Envía pan fresco en el globo',cargoLoaf:'Envía hogazas en el globo',duo:'Envía una barra y una hogaza',
};
export const plans={
 rise:['Viento a favor','Fermentación en la mitad de tiempo.','fermenta'],
 bulk:['Doble fondo','Una pieza más por hornada.','bandeja'],
 care:['Fuego manso','El pan se mantiene dorado.','horno2'],
 charm:['Flor en la solapa','Dos monedas más por venta perfecta.','girasol'],
 speed:['Botas de siete leguas','Te mueves un 30 % más rápido.','t_fama'],
 fuel:['Brasas eternas','El fuego nunca baja del 80 %.','t_lena'],
 pride:['Suerte de pato','Dos monedas de propina extra por pan de 3 estrellas.','farolillos'],
 friends:['Puertas abiertas','Cuatro clientes más y un 50 % más de paciencia.','terraza'],
};
export const upgrades=[
 [2,'Saquito de bienvenida','La primera venta del día te devuelve 2 de harina.','harina'],
 [5,'Asientos de mimbre','Tus clientes esperan un 20 % más.','terraza'],
 [9,'Campana de plata','Puedes llamar dos veces por hornada.','t_mostrador'],
 [14,'Estufa de viaje','El fuego baja un 25 % más despacio.','t_lena'],
 [21,'Cuchilla de oro','Cada pan con corteza crujiente da 2 monedas extra.','trenza'],
 [28,'Capitanía de Migas','Una pieza más en cada hornada y casco dorado para el globo.','estrella'],
];

export function episode(day){
  const index=(day-1)%28, lap=Math.floor((day-1)/28),season=Math.floor(index/7);
  const [who,title,from,reply,base,goals]=letters[index];
  const target={...goals};
  // El segundo año varían la escala del encargo y las condiciones de vuelo.
  const optional=['light','gold','patient','tide','loaf','pair','wrap'];
  const fixed=base==='speed'||base==='party'||base==='steam';
  let rule=base;
  if(lap){
    if(!fixed)rule=optional[(index+lap*3)%optional.length];
    const extra=['sale','quick','tips','gold','variety'][(index*3+lap)%5];
    target[extra]=extra==='tips'?10:extra==='sale'?5:extra==='quick'?3:extra==='variety'?2:1;
    if(target.cargo)target.cargo=3+(lap%2);
  }
  return {index,lap,season,who,title,from,reply,rule,target,finale:index%7===6};
}

// El visitante propone una elección, provisiones ahora o una segunda ayuda mañana.
const visits=[
  ['lana','He hecho sitio en mi cesta. ¿Me la llenas antes de cerrar?', 'sale',3,'bulk','harina',4],
  ['tejo','Tengo un saco de trigo a medias. Si haces crujir el pan, mañana te enseño mi truco.', 'crisp',1,'pride','integral',3],
  ['brinco','¡Te reto a una carrera! Yo doy una vuelta y tú atiendes a dos personas deprisa.', 'quick',2,'speed','semillas',3],
  ['charca','La cocina de la fonda es un caos. ¿Me enseñas a sacar el pan a tiempo?', 'gold',1,'care','aceitunas',2],
  ['pua','Estoy ahorrando para una bici. ¿Cuánto se consigue en propinas en una tarde?', 'tips',7,'charm','chocolate',2],
  ['zarza','Quiero contar por el camino dónde se hace la mejor miga. ¿Puedo probarla?', 'soft',1,'friends','levadura',4],
  ['ulular','Estoy preparando un artículo sobre la corteza. Me falta una hornada de matrícula.', 'best',1,'rise','mantequilla',2],
];
export function visitor(day){
  const cur=episode(day),tom=episode(day+1);
  let i=(day*3+Math.floor((day-1)/7))%visits.length;
  for(let n=0;n<visits.length;n++,i=(i+1)%visits.length){
    const [who,line,key,goal,gift,ing,num]=visits[i];
    if(cur.target[key]||who===cur.who||conflict(tom,gift))continue;
    return {who,line,key,goal,gift,ing,num};
  }
}
function conflict(d,k){
  return d.rule==='light'&&k==='rise'||d.rule==='speed'&&k==='speed'||d.rule==='gold'&&k==='care';
}

// ---------- quien pasa de noche ----------
// Lo que cada cual deja hecho a cambio de un pan. El segundo es para las noches
// en que el primero no serviría de nada al día siguiente.
export const OFICIO={
  lana:['charm','pride'],tejo:['bulk','fuel'],brinco:['speed','friends'],charca:['care','bulk'],
  pua:['rise','charm'],zarza:['friends','speed'],ulular:['fuel','care'],patos:['pride','charm'],
};
export function ayuda(nb,day,bonus){
  const d=episode(day);
  return [...OFICIO[nb],'bulk','charm'].find(k=>!(conflict(d,k)||k===bonus||day<3&&k==='fuel'));
}
/** Quién pasa a por ese pan: de los que lo adoran, quien lleve más noches sin venir. Lo que no quiere nadie, los patos. */
export function visita(S,pan,day,ocupados=[]){
  const vino=S.velada?.vino||{};
  const l=NEIGH_ORDER.filter(id=>pan&&S.met[id]&&NEIGH[id].favs.includes(pan)&&!ocupados.includes(id));
  const turno=id=>(vino[id]||0)*10+(NEIGH_ORDER.indexOf(id)+day)%7;
  return l.sort((a,b)=>turno(a)-turno(b))[0]||'patos';
}
export function beginPost(S){
  const post=S.post ||= {count:0,album:{}};
  const d=episode(S.day);
  if(post.day!==S.day){
    const cita=post.booking?.day===S.day?post.booking:{};
    const plan=cita.plan||null,bonus=cita.bonus||null,cena=cita.nb?{nb:cita.nb,pan:cita.pan}:null;
    Object.assign(post,{day:S.day,plan,bonus,cena,visit:null,power:post.count,progress:{},kinds:[],sales:[],called:0,won:false,booking:null});
  }
  const active=[post.plan,post.bonus].filter(k=>Object.hasOwn(plans,k));
  return {...d,active,guest:visitor(S.day),keep:d.rule==='gold'||active.includes('care'),
    rise:d.rule==='light'||active.includes('rise'),
    fast:d.rule==='speed'||active.includes('speed'),power:post.power};
}
export function markPost(post,d,key,n=1){
  if(post.won||!d.target[key])return false;
  const before=post.progress[key]||0;
  if(before>=d.target[key])return false;
  post.progress[key]=Math.min(d.target[key],before+n);
  if(Object.keys(d.target).every(k=>post.progress[k]===d.target[k])){
    post.won=true;
    post.count++;
    post.album[d.index]=(post.album[d.index]||0)+1;
  }
  return true;
}
export function tally(p,d){
  return [Object.keys(d.target).reduce((sum,k)=>sum+(p.progress[k]||0),0),
    Object.values(d.target).reduce((a,b)=>a+b,0)];
}
export const cargoKey=d=>['cargo','duo','cargoLoaf'].find(k=>d.target[k]);
export function parcel(R){
  const key=cargoKey(R.air);
  if(!key)return;
  const ids=key==='duo'?['barra','hogaza']:Array(R.air.target[key]).fill(
    key==='cargoLoaf'?'hogaza':R.air.index===1?'barra':null);
  const picked=[];
  // Se reserva antes el pan de menor valor para el envío. Nunca se envía pan de ayer o quemado.
  for(const id of ids){
    let best;
    for(const [k,stock] of Object.entries(R.shelf)){
      if((id&&k!==id)||k==='rosca'||!BREADS[k])continue;
      for(const loaf of stock){
        if(loaf.old||loaf.burnt||picked.some(p=>p.loaf===loaf))continue;
        const value=BREADS[k].price+loaf.q+(loaf.signature?2:0)+(loaf.crisp?1:0);
        if(!best||value<best.value)best={id:k,loaf,value};
      }
    }
    if(!best)return {key,ids};
    picked.push(best);
  }
  return {key,ids,picked};
}
