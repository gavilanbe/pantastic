// Decorado de la función en Migas. Se pinta al entrar o cambiar de tamaño.
// Unidades de dibujo independientes del tamaño del búfer de la pantalla.
import {rnd} from './gfx.js';

export function stageLayout(w,h){
  const u=h/1000, width=w/u;
  const portrait=width<880, short=h<480&&!portrait;
  const span=Math.min(width*.235,254),radius=Math.min(width*.206,192);
  const height=Math.min(short?382:portrait?320:425,width*.615),base=short?554:portrait?569:581;
  return {w,h,u,width,portrait,short,span,radius,height,base};
}
export function paintStage(canvas,layout){
  const {w,h,width:W,span,radius,base,portrait}=layout;
  const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(2950000/(w*h)));
  canvas.width=Math.max(2,Math.round(w*scale));canvas.height=Math.max(2,Math.round(h*scale));
  const g=canvas.getContext('2d',{alpha:false}),r=rnd(9807);
  const U=canvas.height/1000;
  g.setTransform(canvas.width/W,0,0,U,canvas.width*.5,0);
  g.lineJoin=g.lineCap='round';
  const half=W*.5;
  function paint(fill,stroke,lw=1,p){
    if(fill){g.fillStyle=fill;p?g.fill(p):g.fill();}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;p?g.stroke(p):g.stroke();}
  }
  function path(d,c,s,l){paint(c,s,l,new Path2D(d));}
  function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
  function oval(x,y,w,h,c,s,l){g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);paint(c,s,l);}
  function grad(x,y,a,b,...colors){
    const gr=g.createLinearGradient(x,y,a,b);
    colors.forEach((v,i)=>gr.addColorStop(i/(colors.length-1),v));return gr;
  }
  const vertical=(y,b,...colors)=>grad(0,y,0,b,...colors);
  function glow(x,y,size,c){
    const p=g.createRadialGradient(x,y,0,x,y,size);
    p.addColorStop(0,c);p.addColorStop(1,c.slice(0,7)+'00');box(x-size,y-size,size*2,size*2,p);
  }
  function drawAt(x,y,angle,scale,fn){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,Math.abs(scale));fn();g.restore();
  }
  function twinkle(x,y,size,col){
    drawAt(x,y,.12,size,()=>path('M0 -1Q.1 -.13 .79 0Q.1 .13 0 1Q-.1 .13 -.79 0Q-.1 -.13 0 -1Z',col));
  }
  // Salón azul noche y paisaje de Migas recortado al fondo.
  const horizon=base-107;
  box(-half,0,W,1000,vertical(0,horizon,'#16142f','#242952','#31577b','#a67b89'));
  glow(0,horizon*.99,490,'#e1a38347');
  for(let i=0;i<W*.075;i++){
    const x=(r()-.5)*W,y=r()*horizon,d=r();
    if(Math.abs(x)<290&&y<156)continue;
    if(d>.88)twinkle(x,y,r()*5+4,'#ffe9a3cc');
    else oval(x,y,1+d,1+d,'#fff3cb91');
  }
  const moonX=half*(portrait?.72:.46);
  glow(moonX,215,98,'#ffc47143');
  drawAt(moonX,215,-.3,portrait?.55:1,()=>path('M9 -33 A35 35 0 1 0 32 19 A32 32 0 0 1 9 -33Z','#ffdf94'));
  for(let i=0;i<3;i++){
    const y=horizon-95+i*38;
    for(let x=-half-170;x<half+105;x+=144)oval(x,y+100+Math.cos(x*.014+i)*18,170,74+r()*68,['#4a5074','#393b60','#302d50'][i]);
  }
  function cottage(x,y,s){
    drawAt(x,y,0,s,()=>{
      const roof=['#733c52','#3a496b','#894956','#52415b'][Math.floor(r()*4)];
      box(-27,-65,54,70,'#494060');box(10,-86,10,26,'#36334e');
      path('M-34 -61L0 -98L34 -61Z',roof,'#322c4b',4);
      path('M-32 -62L0 -98L30 -66',null,'#ad78815c',4);
      for(const k of [-1,1]){box(k*12-6,-46,12,17,r()>.4?'#efaa6e':'#8c6b67');box(k*12-1,-46,2,17,'#5b3e50');}
      glow(0,-36,43,'#ffb05b38');
    });
  }
  const millX=-Math.min(half*.56,492);
  if(!portrait)drawAt(millX,horizon,0,.92,()=>{
    path('M-32 0L-18 -143H18L36 0','#413752');
    path('M-29 -139L0 -175L29 -139','#663752');
    box(-6,-65,12,22,'#fbba74');
    drawAt(0,-135,.58,1,()=>{for(let i=0;i<4;i++){g.rotate(Math.PI*.5);box(-3,-74,6,74,'#242444');box(-17,-70,15,51,'#524764');}});
    oval(0,-135,6,6,'#efad65');
  });
  for(let x=-half-20;x<half+45;x+=53+r()*48)cottage(x,horizon+6,.6+r()*.62);
  for(let i=0;i<W/13;i++){
    const x=(r()-.5)*W,y=horizon-6-r()*19;
    oval(x,y,r()*28+9,r()*40+7,'#242640');
  }
  for(let i=0;i<W/17;i++){
    const x=(r()-.5)*W,y=horizon-15-r()*94,s=2+r()*5;
    glow(x,y,s*4,'#ff942c4e');oval(x,y,s,s,'#ffe49e71');
  }
  // Tablas del escenario, barniz y juntas en perspectiva.
  box(-half,horizon-6,W,545,vertical(horizon-6,975,'#3a223a','#965447','#7b403d','#431e32','#1c152d'));
  for(let j=0;j<7;j++){
    const y=horizon+j*29+j*j*7,dy=36+14*j;
    box(-half,y,W,dy,j%2?'#ffce8213':'#6d354715');
    box(-half,y,W,3,'#29132f75');box(-half,y+4,W,2,'#ffd3923b');
    for(let x=-half-100;x<half;x+=45+r()*165){
      const a=y+r()*(dy-9)+6;
      box(x,a,20+r()*120,1.3+r()*1.7,'#f08c4930');
      if(r()<.4)path(`M${x} ${y}l${x*.095} ${dy}`,null,'#29153063',3);
    }
  }
  for(let j=0;j<130;j++)oval((r()-.5)*W,horizon+r()*365,1+r()*3,1+r(),'#ffcd8433');
  box(-half,700,W,300,vertical(700,1000,'#1c112900','#1c11296c','#170f23aa'));
  // Cortinas de terciopelo recogidas por un cordón dorado.
  const curtain=Math.min(half*.315,Math.max(half-span-radius-24,half*.13),356);
  function wing(){
    const a=curtain;
    g.save();
    const silhouette=new Path2D(`M-12 -8H${a*1.52} C${a*1.31} 153 ${a*.65} 313 ${a*.34} 395 Q${a*.27} 426 ${a*.75} 690 L-12 785Z`);
    g.clip(silhouette);paint('#721f39',null,0,silhouette);
    for(let i=0;i<8;i++){
      const n=(8-i)/8;
      const d=new Path2D(`M-22 -40H${n*a*1.64} Q${n*a*1.32} 173 ${n*a*.322} 402 Q${n*a*.37} 502 ${n*a*.93} 761 L-22 840Z`);
      paint(vertical(0,700,'#d94c41','#a62f38','#762037','#8b2537','#431934'),null,0,d);
      paint(null,'#4e142f9c',a*.10,d);paint(null,'#f5624529',a*.042,d);
    }
    box(-4,0,a*1.55,790,grad(0,0,a*1.2,0,'#1c102953','#47051b00','#ff785720'));
    g.restore();
    const rim=`M${a*1.52} -8C${a*1.31} 153 ${a*.65} 313 ${a*.34} 395 Q${a*.27} 426 ${a*.75} 690`;
    path(rim,null,'#421a34',10);path(rim,null,'#d58142',5);
    for(let j=0;j<3;j++)path(`M-2 ${355+j*10}Q${a*.17} ${378+j*10} ${a*.35} ${389+j*7}`,null,j===1?'#ffe090':'#b7773a',11);
    drawAt(a*.34,394,-.14,Math.min(1,a/130),()=>{
      path('M0 0 Q28 26 21 60',null,'#db9243',8);
      path('M19 48L1 116Q22 129 49 109L28 50Z',grad(2,0,44,0,'#a04a28','#ffd660','#ed8a31','#9f4528'));
      oval(22,51,13,16,'#ffcc6c','#aa5427',4);oval(18,43,5,4,'#fff1c3');
    });
  }
  for(const dir of [-1,1])drawAt(dir*half,0,0,-dir,wing);
  // Guirnalda luminosa y remates teatrales en las esquinas.
  for(const d of [-1,1])drawAt(d*half,0,0,-d,()=>{
    const len=half*(portrait?1.03:.78);
    const yAt=t=>Math.sin(t*Math.PI)*(portrait?75:124)-t*64+13;
    g.beginPath();g.moveTo(-2,12);
    for(let i=0;i<=40;i++)g.lineTo(len*i/40,yAt(i/40));paint(null,'#23152e',5);
    const n=Math.max(5,Math.round(len/68));
    for(let i=0;i<n;i++){
      const t=(i+.6)/n,x=t*len,y=yAt(t);
      if(!portrait&&half-x<Math.min(506,W*.39)||portrait&&half-x<8)continue;
      box(x-4,y,8,12,'#603136');glow(x,y+16,36,'#ffb8497d');
      oval(x,y+15,7,9,'#ffb14f');oval(x,y+13,5.6,7,'#fff2bf');
    }
    const a=curtain*1.62;
    path(`M0 -4 V94 Q${a*.52} 179 ${a} -8Z`,vertical(0,122,'#812037','#ce3f3c','#84192d'),'#5a2033',9);
    path(`M0 83 Q${a*.52} 167 ${a} -22`,null,'#eeaa53',6);
    path(`M0 70 Q${a*.52} 152 ${a} -37`,null,'#ff9b5866',3);
  });
  // El borde frontal queda en penumbra como el patio de butacas.
  box(-half,655,W,345,vertical(655,971,'#230f2500','#29122855','#241024aa'));
  // Las peanas de madera y latón encajan con las dos placas táctiles.
  for(const dir of [-1,1])drawAt(dir*span,base,0,radius/180,()=>{
    oval(0,80,209,46,'#20132750');oval(0,73,190,43,'#20112485');
    const lip=(y,dep,fill)=>path(`M-180 ${y}v${dep}a180 45 0 0 0 360 0v-${dep}Z`,fill);
    lip(11,58,grad(-180,0,180,0,'#31162b','#923d2c','#c0693b','#963a30','#421429'));
    lip(10,48,grad(-180,0,180,0,'#964927','#ffb748','#fff290','#ffb83b','#94372d'));
    lip(5,45,grad(-180,0,180,0,'#4c1b21','#ae5538','#d87743','#b74931','#5b2024'));
    lip(0,16,grad(-180,0,180,0,'#a64522','#ffbe55','#ffe594','#ffb74b','#a6441e'));
    oval(0,0,180,45,vertical(-45,46,'#d97c37','#f5ae53','#bf5e2a'),'#ffcd6b',5);
    oval(0,0,162,39,vertical(-40,38,'#9b3633','#c25035','#ab3430'),'#7d332c',4);
    oval(0,0,148,34,null,'#e89854',2.4);
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const x=s*(115+i*24),y=32+43*Math.sqrt(1-(x/180)**2);
      oval(x,y,6-i,6,'#7c3028');oval(x,y-2,5-i,5,'#ffbe53');
    }
    oval(0,4,91,20,'#360e2a38');oval(0,4,71,13,'#350d233b');
  });
}
