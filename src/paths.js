// Lo que hay en medio en el pueblo, con los puestos y las obras que estén puestos hoy.
let ahora={walls:[],trees:[],sello:''};
// Pan salta por encima de lo que estorba poco; la gente lo rodea: las jardineras de la fachada, por ejemplo.
const POCO={jardin:w=>(w.macetas||[]).map(m=>[m.position.x-.56,3.06,m.position.x+.56,3.44])};
let deGente={sello:'',de:null};
function tapiasGente(world){
  const t=tapias(world),on=Object.keys(POCO).filter(k=>world.up[k]?.visible),sello=on.join();
  if(deGente.de!==t||deGente.sello!==sello)deGente={de:t,sello,walls:t.walls.concat(on.flatMap(k=>POCO[k](world))),trees:t.trees};
  return deGente;
}
function tapias(world){
  const on=Object.keys(world.cond).filter(k=>world.up[k].visible), luces=world.up.farolillos.visible;
  const sello=on.join()+luces+world.obstacles.length+'/'+world.circles.length;
  if(sello!==ahora.sello||ahora.mundo!==world)ahora={mundo:world,sello,
    walls:world.obstacles.concat(on.map(k=>world.cond[k])),trees:world.circles.concat(luces?world.condCircles.farolillos:[])};
  return ahora;
}
/** ¿Se puede ir en línea recta entre dos puntos sin rozar nada? `r` es lo que ocupa quien pasa. */
export function cabe(world,x0,z0,x1,z1,r=.30,otros){
  const {walls,trees}=tapiasGente(world),dx=x1-x0,dz=z1-z0,l2=dx*dx+dz*dz;
  const choca=(x,z,q)=>{const t=l2?Math.max(0,Math.min(1,((x-x0)*dx+(z-z0)*dz)/l2)):0,a=x0+dx*t-x,b=z0+dz*t-z;return a*a+b*b<q*q;};
  for(const [a,b,c,d] of walls){
    let t0=0,t1=1;
    for(const [p,v,lo,hi] of [[x0,dx,a-r,c+r],[z0,dz,b-r,d+r]]){
      if(Math.abs(v)<1e-6){if(p<=lo||p>=hi)t0=2;continue;}
      const u=(lo-p)/v,w=(hi-p)/v;t0=Math.max(t0,Math.min(u,w));t1=Math.min(t1,Math.max(u,w));
    }
    if(t0<t1)return false;
  }
  for(const [x,z,q] of trees)if(choca(x,z,q+r))return false;
  if(otros)for(const [x,z,q] of otros)if(choca(x,z,q+r))return false;
  return true;
}
/** Cuánto hay libre desde un punto hacia un lado (`a`, como el giro de una figura), hasta `largo`, para algo de medio ancho `m`. */
export function hueco(world,zone,x,z,a,largo,m=.26){
  const {walls,trees}=zone?{walls:zone.obst,trees:[]}:tapias(world),dx=Math.sin(a),dz=Math.cos(a),ix=Math.abs(dx)<1e-6?0:1/dx,iz=Math.abs(dz)<1e-6?0:1/dz;let libre=largo;
  for(let l=-1;l<2;l++){
    const px=x+dz*l*m,pz=z-dx*l*m;
    for(let i=0;i<walls.length;i++){
      const o=walls[i];let t0=0,t1=libre;
      if(ix){const u=(o[0]-px)*ix,w=(o[2]-px)*ix;t0=Math.max(t0,Math.min(u,w));t1=Math.min(t1,Math.max(u,w));}else if(px<=o[0]||px>=o[2])continue;
      if(t0>=t1)continue;
      if(iz){const u=(o[1]-pz)*iz,w=(o[3]-pz)*iz;t0=Math.max(t0,Math.min(u,w));t1=Math.min(t1,Math.max(u,w));}else if(pz<=o[1]||pz>=o[3])continue;
      if(t0<t1)libre=t0;
    }
  }
  for(const c of trees){const u=(c[0]-x)*dx+(c[1]-z)*dz,d=Math.abs((c[0]-x)*dz-(c[1]-z)*dx),r=c[2]+m*.6;if(u>0&&d<r)libre=Math.min(libre,Math.max(0,u-Math.sqrt(r*r-d*d)));}
  return libre;
}
/** Saca un punto de dentro de lo que haya en medio. Es el collide() del pueblo, sin límites y sin gastar memoria. */
export function aparta(world,x,z,r){
  const {walls,trees}=tapiasGente(world);
  for(const o of walls){
    const cx=Math.max(o[0],Math.min(x,o[2])),cz=Math.max(o[1],Math.min(z,o[3])),dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz);
    if(d>=r)continue;
    if(d>.0001){x=cx+dx/d*r;z=cz+dz/d*r;continue;}
    const l=x-o[0],q=o[2]-x,t=z-o[1],b=o[3]-z,m=Math.min(l,q,t,b);
    if(m===l)x=o[0]-r;else if(m===q)x=o[2]+r;else if(m===t)z=o[1]-r;else z=o[3]+r;
  }
  for(const c of trees){const dx=x-c[0],dz=z-c[1],d=Math.hypot(dx,dz),m=r+c[2];if(d<m&&d>.0001){x=c[0]+dx/d*m;z=c[1]+dz/d*m;}}
  return [x,z];
}
// Pasos de 25 cm. El mapa de colisiones se reconstruye al pedir una ruta,
// así que los puestos temporales y las obras nuevas bloquean desde el primer día.
// `otros` son estorbos de paso, [x, z, radio]: la gente que está parada en medio.
export function route(world, zone, from, to, otros, gente) {
  const [left,right,north,bottom] = zone?.b || [-23.6,23.6,-5.6,13.8];
  const {walls,trees} = zone ? {walls:zone.obst,trees:[]} : gente ? tapiasGente(world) : tapias(world);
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
  if(otros)for(const [x,z,r] of otros) block(x,z,x,z,r+pad);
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
