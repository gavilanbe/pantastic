// Pasos de 25 cm. El mapa de colisiones se reconstruye al pedir una ruta,
// así que los puestos temporales y las obras nuevas bloquean desde el primer día.
export function route(world, zone, from, to) {
  const [left,right,north,bottom] = zone?.b || [-23.6,23.6,-5.6,13.8];
  const walls = zone ? zone.obst : world.obstacles.concat(
    Object.keys(world.cond).filter(k=>world.up[k].visible).map(k=>world.cond[k]));
  const trees = zone ? [] : world.circles.concat(world.up.farolillos.visible ? world.condCircles.farolillos : []);
  const step = .25, pad = .34;
  // El pasillo entre bancales solo admite el centro de una fila.
  const top=zone&&zone===world.zones?.huerta?Math.ceil(north/step)*step:north;
  const cols = Math.floor((right-left)/step)+1, rows = Math.floor((bottom-top)/step)+1;
  const pos = n => ({ x: left + (n%cols)*step, z: top + Math.floor(n/cols)*step });
  const blocked = new Uint8Array(cols*rows);
  // Solo probamos las celdas que se solapan con cada obstáculo.
  function block(x,z,x1,z1,r) {
    for(let i=Math.max(0,Math.floor((x-r-left)/step));i<cols && left+i*step<=x1+r;i++) {
      const dx=Math.max(x-left-i*step,0,left+i*step-x1);
      for(let j=Math.max(0,Math.floor((z-r-top)/step));j<rows && top+j*step<=z1+r;j++) {
        const dz=Math.max(z-top-j*step,0,top+j*step-z1);
        if(dx*dx+dz*dz<r*r) blocked[i+j*cols]=1;
      }
    }
  }
  for(const [x,z,x1,z1] of walls) block(x,z,x1,z1,pad);
  for(const [x,z,r] of trees) block(x,z,x,z,r+pad);
  const nearest = ({x,z}) => {
    let best=-1, d=Infinity;
    for(let n=0;n<blocked.length;n++) if(!blocked[n]) {
      const p=pos(n), k=(p.x-x)**2+(p.z-z)**2;
      if(k<d){best=n; d=k;}
    }
    return best;
  };
  const start=nearest(from), end=nearest(to);
  if(start<0 || end<0) return [];
  const dist=new Float32Array(blocked.length).fill(Infinity);
  const prev=new Int32Array(dist.length), open=[start];
  const score=new Float32Array(dist.length);
  dist[start]=0;
  while(open.length) {
    let best=0;
    for(let i=1;i<open.length;i++) if(score[open[i]]<score[open[best]]) best=i;
    const n=open[best]; open[best]=open[open.length-1]; open.pop();
    if(n===end) {
      // Simplificar las rectas, sin cortar esquinas en diagonal.
      const result=[pos(n)];
      for(let i=n;i!==start;){
        const j=prev[i];
        if(j!==start && i-j!==j-prev[j]) result.push(pos(j));
        i=j;
      }
      return result.reverse();
    }
    blocked[n]=2;
    for(let dx=-1;dx<=1;dx++) for(let dz=-1;dz<=1;dz++) {
      const j=n+dx+dz*cols;
      if(n%cols+dx<0 || n%cols+dx>=cols || j<0 || j>=dist.length || blocked[j]) continue;
      if(dx && dz && (blocked[n+dx]===1 || blocked[n+dz*cols]===1)) continue;
      const d=dist[n]+(dx && dz ? Math.SQRT2 : 1);
      if(d>=dist[j]) continue;
      if(!isFinite(dist[j])) open.push(j);
      dist[j]=d; prev[j]=n;
      score[j]=d+Math.hypot(j%cols-end%cols, Math.floor(j/cols)-Math.floor(end/cols));
    }
  }
  return [];
}
