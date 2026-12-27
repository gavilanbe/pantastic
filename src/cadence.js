// Presupuesto para 60 Hz. Dos ventanas consecutivas con retraso reducen la
// carga. Recuperar la calidad requiere margen sostenido para evitar saltos.
// Tostadora queda por debajo de Ligeros. Auto solo llega hasta ahí si
// los efectos ya están apagados y aún falta tiempo para dibujar el mundo.
// El último recorte solo actúa en una caída por debajo de unos 18 Hz.
const ULTIMO = 5;
export class FrameBudget {
  constructor(){this.reset();}
  reset(minimo=0){
    this.minimo=minimo;this.level=minimo;this.slow=0;this.stable=0;this.recovery=8;this.restart();
  }
  restart(){this.total=0;this.frames=0;this.stalls=0;this.overdue=0;}
  add(seconds){
    if(!Number.isFinite(seconds)||seconds<=0){this.restart();return false;}
    // A 30 Hz o menos, ocho cuadros seguidos ya son al menos un cuarto
    // de segundo de retraso. No esperar un segundo entero para aliviar la GPU.
    // Una racha puede incluir pausas de más de 150 ms entre cuadros lentos.
    this.overdue=seconds>.031?this.overdue+1:0;
    // Tras el primer ajuste, medir un segundo a la nueva resolución antes
    // de volver a bajarla, salvo que sigan llegando bloqueos de más de 150 ms.
    if(this.overdue>=8&&this.level<ULTIMO&&(this.level===0||seconds>.15)){
      this.restart();this.slow=this.stable=0;this.level++;return true;
    }
    // Una pausa aislada no baja la calidad. Si ni siquiera se llega a
    // siete imágenes por segundo, esperar ventanas normales no funciona.
    if(seconds>.15){
      this.total=this.frames=this.stable=0;
      if(++this.stalls<5||this.level===ULTIMO)return false;
      this.restart();this.slow=0;this.level++;return true;
    }
    this.stalls=0;
    this.total+=seconds;this.frames++;
    if(this.total<1)return false;
    const ms=1000*this.total/this.frames;
    this.restart();
    this.slow=ms>20?this.slow+1:0;
    this.stable=ms<(this.level===5?29:17.45)?this.stable+1:0;
    // A 30 Hz, bajar indefinidamente la resolución no aumenta la frecuencia
    // de la pantalla. Reservar el último peldaño para retrasos claros.
    const umbral=this.level===4?55:this.level===3?35:31;
    if(this.level>=3 && ms<=umbral)this.slow=0;
    if(this.level<ULTIMO&&(this.slow>=2||ms>umbral)){
      this.level++;this.slow=this.stable=0;return true;
    }
    if(this.level>this.minimo&&this.stable>=this.recovery){
      this.level--;this.slow=this.stable=0;
      // En los niveles más bajos basta con recuperar margen. Aumentar
      // la espera al recuperar el suavizado y la resolución completa.
      if(this.level<2)this.recovery=Math.min(32,this.recovery+4);
      return true;
    }
    return false;
  }
}
