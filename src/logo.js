// Letras dibujadas a mano. La silueta funciona en el tejado y en el papel.
// Todas las superficies del obrador utilizan el mismo lienzo y la misma textura.
let master,url;
const ink='#57251d',edge='#fff4ce';
const forms={
 P:'M9 -217 Q9 -246 40 -252 C152 -277 216 -237 210 -156 Q206 -72 91 -76 L90 -20 Q89 5 51 6 Q7 7 8 -19 Z M89 -190 L90 -137 Q136 -132 135 -165 Q134 -193 89 -190 Z',
 a:'M103 -160 C117 -178 161 -171 162 -149 L160 -24 C160 2 126 12 104 -8 C47 27 1 -10 1 -80 C0 -151 55 -187 103 -160 Z M98 -105 C78 -124 62 -105 63 -82 C63 -55 83 -44 99 -60 Z',
 n:'M5 -145 C5 -173 47 -180 66 -162 C113 -194 162 -165 162 -103 L160 -22 Q159 4 128 3 Q94 3 94 -20 L95 -94 C94 -119 72 -117 68 -94 L68 -17 Q65 7 34 4 Q3 3 4 -20 Z',
 t:'M20 -173 L23 -201 C25 -227 86 -231 87 -201 L86 -171 L110 -171 C136 -169 130 -116 112 -114 L86 -112 L87 -70 Q87 -54 111 -58 C140 -64 139 -10 108 -1 Q21 23 19 -61 L20 -111 L10 -111 C-14 -111 -16 -166 9 -169 Z',
 s:'M117 -157 C143 -143 123 -101 101 -108 Q60 -123 64 -108 C69 -93 137 -107 136 -50 C135 4 58 20 12 -5 C-9 -16 -1 -64 24 -57 C44 -51 75 -44 72 -56 C70 -69 1 -58 2 -115 C2 -164 72 -188 117 -157 Z',
 i:'M6 -138 C6 -163 75 -167 73 -136 L71 -20 C71 11 5 10 5 -19 Z',
 c:'M126 -159 C150 -136 124 -97 105 -105 C61 -121 58 -53 96 -58 C145 -80 155 -19 123 -4 C62 25 0 -12 1 -87 C3 -156 69 -195 126 -159 Z',
 '!':'M12 -94 Q-3 -171 4 -220 C11 -265 113 -259 105 -208 L85 -91 C80 -62 20 -64 12 -94 Z M48 -55 C101 -56 99 13 48 13 C-3 13 -2 -54 48 -55 Z'
};
const letters=[
 ['P',90,-.16],['a',290,-.09],['n',458,-.06],['t',633,-.06],['a',768,.04],['s',940,.065],
 ['t',1091,.05],['i',1229,.07],['c',1311,.105],['!',1462,.24]
];
function paint(g,small=false){
  g.translate(-6,0);g.scale(.96,.96);
  g.lineJoin=g.lineCap='round';
  const grad=(y,b,...colors)=>{
    const v=g.createLinearGradient(0,y,0,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v;
  };
  function path(d,fill,stroke,w=1){
    const p=typeof d==='string'?new Path2D(d):d;
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p);}
    if(fill){g.fillStyle=fill;g.fill(p,'evenodd');}
  }
  function dot(x,y,w,h,c,angle=0){g.beginPath();g.ellipse(x,y,w,h,angle,0,Math.PI*2);g.fillStyle=c;g.fill();}
  function place(x,y,r,scale,draw){
    g.save();g.translate(x,y);g.rotate(r);g.scale(scale,Math.abs(scale));draw();g.restore();
  }
  function star(x,y,s,c='#ffe677',tilt=.12){
    place(x,y,tilt,s,()=>{
      const d='M0 -46 Q6 -7 37 0 Q6 7 0 46 Q-6 7 -37 0 Q-6 -7 0 -46Z';
      path(d,c,edge,18);path(d,c,ink,8);dot(-2,-5,4,9,'#fff6dc',.36);
    });
  }
  // Salida del horno, grano a grano.
  function wheat(x,y,flip){
    place(x,y,flip*.2,flip,()=>{
      const line='M66 138 Q-29 86 -168 -24';
      path(line,null,ink,23);path(line,null,'#ffb83d',11);
      for(let j=0;j<4;j++)for(const d of [1,-1]){
        place(-3-j*42,88-j*30,.59+d*.6,1,()=>{
          path('M7 0 Q-30 -38 -83 -4 Q-46 37 7 0Z',grad(-20,17,'#fff193','#ffc145','#ea791c'),ink,12);
          dot(-51,-7,15,4,'#fff4bf',-.11);
        });
      }
      place(-151,-18,.61,1,()=>path('M0 0 Q-27 -43 -93 0 Q-36 39 0 0',grad(-20,20,'#fff193','#ffaf23'),ink,12));
    });
  }
  wheat(561,199,1);wheat(1039,199,-1);
  // Hogacita con greñas tostadas y mejillas de harina.
  place(800,191,-.055,1.09,()=>{
    const loaf='M-185 38 C-199 -47 -129 -139 -11 -139 C108 -147 202 -67 186 44 C173 137 -170 137 -185 38Z';
    path(loaf,null,edge,40);
    path(loaf,grad(-127,95,'#ffe58c','#ffbe54','#ef8330','#b74e26'),ink,21);
    path('M-151 -30 Q-108 -119 -13 -116',null,'#fff2b3',9);
    for(const x of [-77,-3,71])place(x,-100,x*.002,1,()=>{
      path('M-25 -14 C4 -25 36 -1 33 37 Q-8 39 -25 -14Z','#bd5822');
      path('M-21 -12 Q13 -17 31 26 Q-4 23 -21 -12Z','#fff2ab');
    });
    for(const d of [-1,1]){
      dot(d*91,24,29,16,'#f57850');dot(d*98,20,7,3,'#ffbbb0');
      dot(d*64,1,13,20,ink);dot(d*64-3,-7,4.7,6,'#fff');
      dot(d*129,-28,6,3,'#ffe792');dot(d*137,-13,4,4,'#ffe792');
    }
    path('M-27 21 Q0 37 27 21 C22 60 -22 60 -27 21Z',ink,ink,7);
    path('M-15 40 Q0 27 15 39 Q1 53 -15 40Z','#ff9186');
  });
  star(275,203,.88);star(204,166,.4);star(1394,222,.78);star(1460,160,.42,'#fffbe6');
  // La cinta forma un arco bajo el nombre.
  for(const d of [-1,1])place(800,543,0,d,()=>{
    path('M309 26 L602 64 L542 107 L575 177 L321 133Z',grad(60,185,'#ab2929','#e94334'),ink,17);
    path('M338 121 L413 151 L434 85Z','#822122',ink,10);
    path('M468 94 L548 104 M457 147 L544 162',null,'#ff9b60',5);
  });
  const band='M378 524 Q800 420 1222 524 L1211 668 Q800 583 389 668Z';
  path(band,grad(510,681,'#a62827','#e34233','#ff7345'),ink,21);
  path('M397 644 Q800 564 1203 644',null,'#ffcb73',6);
  if(small){
    path('M531 593 Q800 552 1069 593',null,'#ffc075',11);
    star(800,567,.94);
  }else{
  g.save();g.font='800 61px "Baloo 2",sans-serif';g.textAlign='center';
  const caption='HORNO DE LEÑA',widths=Array.from(caption,c=>g.measureText(c).width+5);
  let u=-widths.reduce((x,y)=>x+y)/2;
  [...caption].forEach((c,j)=>{
    const x=u+widths[j]/2;u+=widths[j];
    place(800+x,594+x*x*.00023,x*.00046,1,()=>{
      g.fillStyle='#9f2926';g.fillText(c,0,5);g.fillStyle='#fff6d5';g.fillText(c,0,0);
    });
  });
  g.restore();
  }
  for(const d of [-1,1])place(800+d*324,588,0,d,()=>{
    path('M-36 0 Q-16 -6 0 -24 Q9 -6 36 0 Q12 6 0 24 Q-11 5 -36 0Z','#ffd574');
    dot(43,0,5,5,'#ffed97');
  });
  const layout=letters.map(([c,x,a],i)=>{
    const y=478+((x+60-800)/705)**2*79+(i%2?1:-8);
    return {p:new Path2D(forms[c]),c,x,y,a};
  });
  // Contorno continuo de galleta y profundidad de cada letra.
  function layer(fill,stroke,size,offset){
    for(const {p,x,y,a} of layout)place(x,y+offset,a,1,()=>path(p,fill,stroke,size));
  }
  layer(ink,ink,65,21);
  layer('#bc5428','#bc5428',38,18);
  layer('#ea8341','#ea8341',33,8);
  layer(ink,ink,26,0);
  layout.forEach(({p,c,x,y,a},i)=>place(x,y,a,1,()=>{
    const vanilla=i<3,red=c==='!',top=c==='P'||red?-252:c==='t'?-225:-168;
    path(p,red?'#ae2922':vanilla?'#e7aa65':'#c86019',ink,14);
    g.save();g.clip(p,'evenodd');g.translate(0,-12);
    path(p,red?grad(top,0,'#ffb06a','#ff6244','#ec362e'):vanilla?
      grad(top,0,'#fff','#fffde8','#ffedb9'):grad(top,0,'#fff6a6','#ffce46','#ff9424'));
    g.restore();
    g.save();g.clip(p,'evenodd');
    const glint={P:'M31 -186 L31 -211 Q31 -227 49 -230 L88 -234',a:'M23 -92 Q23 -122 51 -138',n:'M24 -98 L24 -132 Q24 -144 38 -146',t:'M43 -182 L43 -195 Q43 -201 56 -202',s:'M26 -111 Q29 -142 77 -147',i:'M24 -91 L24 -126',c:'M22 -83 Q26 -129 67 -143','!':'M25 -178 L26 -207 Q29 -227 46 -228'}[c];
    path(glint,null,red?'#ffe9bd':'#ffffffdb',12);
    if(c==='!')dot(36,-36,10,6,'#ffe9bc',-.56);
    if(i===0)for(let k=0;k<3;k++)dot(35+k*12,-42+k%2*13,4.2,3.8,'#ffd182');
    g.restore();
  }));
  star(1287,288,1.03,'#fff093',-.1);
}
export function logoCanvas(){
  if(!master){
    master=document.createElement('canvas');master.width=1600;master.height=720;
    paint(master.getContext('2d'));
  }
  return master;
}
let mark;
export function logoURL(small=false){
  if(!small)return url ||= logoCanvas().toDataURL('image/png');
  if(!mark){
    const c=document.createElement('canvas');c.width=500;c.height=225;
    const g=c.getContext('2d');g.scale(5/16,5/16);paint(g,true);
    mark=c.toDataURL('image/png');
  }
  return mark;
}
