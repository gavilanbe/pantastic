// Presupuesto para 60 Hz. Dos ventanas consecutivas con retraso reducen la
// carga. Recuperar la calidad requiere margen sostenido para evitar saltos.
export class FrameBudget {
  constructor(){this.reset();}
  reset(){
    this.level=0;this.slow=0;this.stable=0;this.recovery=8;this.restart();
  }
  restart(){this.total=0;this.frames=0;this.stalls=0;}
  add(seconds){
    if(!Number.isFinite(seconds)||seconds<=0){this.restart();return false;}
    // Una pausa aislada no baja la calidad. Si ni siquiera se llega a
    // siete imágenes por segundo, esperar ventanas normales no funciona.
    if(seconds>.15){
      this.total=this.frames=this.stable=0;
      if(++this.stalls<5||this.level===3)return false;
      this.restart();this.slow=0;this.level++;return true;
    }
    this.stalls=0;
    this.total+=seconds;this.frames++;
    if(this.total<.95)return false;
    const ms=1000*this.total/this.frames;
    this.restart();
    this.slow=ms>20?this.slow+1:0;
    this.stable=ms<17.45?this.stable+1:0;
    if(this.level<3&&(this.slow>=2||ms>31)){
      this.level++;this.slow=this.stable=0;return true;
    }
    if(this.level>0&&this.stable>=this.recovery){
      this.level--;this.slow=this.stable=0;
      this.recovery=Math.min(32,this.recovery+4);
      return true;
    }
    return false;
  }
}
