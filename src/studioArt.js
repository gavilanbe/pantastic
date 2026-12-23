import {box,path,dot,color,star,tau,ball,seed,label} from './studio.js';

export function planks(g,w,h=500,dark=false){
  const r=seed(131);
  const c=dark?['#c68052','#a86842','#8f5135']:['#ffc786','#e59c62','#d48b4e'];
  for(let y=-30;y<h;y+=103){
    g.fillStyle=color(g,y,100,...c);g.fillRect(0,y,w,104);
    path(g,[0,y,w,y],'#6c3727',4);path(g,[0,y+4,w,y+4],'#ffe5ab96',3);
    for(let i=0;i<42;i++){
      const x=r()*w,top=y+8+r()*83,l=13+r()*250;
      g.beginPath();g.moveTo(x,top);g.bezierCurveTo(x+l*.32,top-9,x+l*.4,top+8,x+l,top);
      g.strokeStyle=i%3?'#713e271a':'#ffe6ac39';g.lineWidth=r()*3+.6;g.stroke();
    }
    const nx=r()*w,ny=y+54;
    for(let i=0;i<4;i++)dot(g,nx,ny,7+i*10,3+i*3,null,.03,'#80392039',1.8);
    for(const x of [19,w-19])for(const dy of [22,85])dot(g,x,y+dy,4,4,'#65392783');
  }
}
export function leaf(g,x,y,s,angle,c='#629742',v='#a9c569'){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-27,-9,-24,-43,0,-58);g.bezierCurveTo(22,-37,23,-12,0,0);
  g.fillStyle=c;g.fill();
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-27,-9,-24,-43,0,-58);g.lineTo(0,0);g.fillStyle=v;g.fill();
  path(g,[0,3,-2,-18,0,-47],'#fcf9bd78',2.4);g.restore();
}
export function bloom(g,x,y,s,c='#fff6d8'){
  for(let i=0;i<6;i++)dot(g,x+Math.cos(i*tau/6)*s,y+Math.sin(i*tau/6)*s,s,s*.62,c,i*tau/6);
  dot(g,x,y,s*.78,s*.78,'#ffc540');
}
export function forest(g,w,season=0){
  const r=seed(81+season),autumn=season===2,winter=season===3;
  const shades=winter?['#adcfd2','#8db1b4','#5b9398']:autumn?['#ffcc6d','#cf884b','#ad6644']:['#c9dd88','#a3c471','#6c9d64'];
  g.fillStyle=color(g,0,500,winter?'#8ebbdc':'#95d6dc','#fff4ba',shades[1]);g.fillRect(0,0,w,500);
  dot(g,w*.7,50,45,45,'#fff8c4');dot(g,w*.7,50,62,62,'#fffbd64d');
  for(let n=0;n<3;n++)for(let i=-1;i<w/75+1;i++){
    const x=i*75+r()*50,y=r()*65+n*47;
    dot(g,x,y+60,100,77,shades[n]);
    const f=shades[Math.max(0,n-1)];
    for(let j=0;j<20;j++)dot(g,x+r()*107,y+r()*65,2+r()*10,2+r()*6,f,-r());
  }
  g.fillStyle=color(g,180,320,winter?'#f4fcf6':'#cdda7d',winter?'#8bb2c6':'#65875a');g.fillRect(0,181,w,319);
  for(let j=0;j<300;j++){
    const y=188+r()*320,x=r()*w;
    dot(g,x,y,6+r()*19,1+r()*4,j%3?'#464d321c':'#fff8954f',-.08);
  }
  // Troncos a contraluz, valla del fondo y pinceladas de luz.
  for(const sign of [-1,1]){
    g.save();if(sign===1){g.translate(w,0);g.scale(-1,1);}
    const x=w*.07;
    path(g,[x-79,-4,x+37,-4,x+22,113,x+28,192,x+73,231,x+11,218,x-34,249,x-39,207,x-89,213],null,0,color(g,0,251,'#69473c','#955836','#67402c'));
    for(let i=0;i<12;i++){
      const u=x+r()*78-63;
      path(g,[u+11,0,u,67+r()*44,u-2,168,u+13,200],i%2?'#59382963':'#ffb16b4b',3+r()*9);
    }
    for(let i=0;i<7;i++)dot(g,19+i*21,r()*28-33,57,51,shades[2]);
    g.restore();
  }
  for(const y of [134,180])box(g,-5,y,w+10,23,5,color(g,y,23,'#ffd392','#d2945f','#b47648'));
  for(let x=50;x<w;x+=120){
    box(g,x,115,31,104,7,'#bd794b');box(g,x,112,26,101,6,'#edb372');
    dot(g,x+13,145,3.8,3.8,'#875341');dot(g,x+13,190,3.8,3.8,'#875341');
  }
  for(let i=0;i<w/17;i++){
    const x=r()*w,y=206+r()*64;
    leaf(g,x,y,.25+r()*.65,(r()-.5)*2,'#507a4e',shades[1]);
    if(i%4===0)bloom(g,x,y-17,4+r()*4);
  }
  for(let i=0;i<6;i++){
    const x=r()*w;
    path(g,[x,0,x+40,0,x+267,500,x+110,500],null,0,'#fffaac1d');
  }
}
export function fringe(g,w){
  const r=seed(940);
  for(let i=0;i<27;i++){
    const x=(i%2?w:0)+(i%2?-1:1)*r()*w*.24,y=449+r()*90;
    leaf(g,x,y,.65+r()*1.23,r()*2-1,i%2?'#265c48':'#397248',i%3?'#559146':'#91b446');
    if(i%4===0)bloom(g,x,y-36,r()*7+7,i%3?'#fffbd6':'#fcaa5b');
  }
}
export function drift(g,w,t,winter=false){
  for(let i=0;i<15;i++){
    const x=(i*167+t*(11+i%6*5))%w,y=(i*113+t*19)%495;
    dot(g,x,y+Math.cos(t+i)*11,1+i%3,1+i%3,winter?'#fff':'#fffdd996');
  }
}
export function noise(g,w,h,amount=4100){
  const r=seed(942);
  for(let i=0;i<amount;i++){
    g.fillStyle=i%2?'#4b231414':'#fffee423';
    g.fillRect(w*r(),h*r(),r()*2+.4,r()*2+.35);
  }
}
export function basket(g,x,y,w=164,h=74){
  g.save();g.translate(x,y);g.scale(w/164,h/74);
  dot(g,0,34,77,13,'#401d2652');
  box(g,-74,-22,148,62,23,color(g,-22,62,'#7f3f23','#c88239','#884327'));
  for(let i=0;i<3;i++)for(let j=0;j<7;j++){
    const x=-68+19*j+(i%2?5:0),y=-9+14*i;
    box(g,x,y,18,11,4,color(g,y,11,'#ffd37b','#d48643','#b26130'));
  }
  dot(g,0,-22,82,18,'#8e4a2d',0,'#f1ae61',10);
  dot(g,0,-22,71,12,'#60352b');
  path(g,[-80,-25,-72,-30,-44,-35,7,-39,45,-36,70,-32,79,-24],'#ffda87',5);
  g.restore();
}
export function ring(g,x,y,r,f,fill='#ffcb56'){
  g.beginPath();g.arc(x,y,r,0,tau);g.lineWidth=12;g.strokeStyle='#52312f69';g.stroke();
  g.beginPath();g.arc(x,y,r,-tau/4,tau*(f-.25));g.lineWidth=8;g.strokeStyle=fill;g.stroke();
}
export function badge(g,x,y,text,c='#255e53'){
  g.font='800 21px "Baloo 2"';
  const w=g.measureText(text).width+36;
  box(g,x-w/2,y-18,w,38,19,c,'#fff4cd',3);label(g,text,x,y+3,21,'#fff8df',null);
}

// El porche de la panadería. La manta del gato queda junto a las vitrinas.
export function porch(g,w,season){
  const r=seed(214);
  g.fillStyle=color(g,0,500,'#e3926b','#ffdead','#fdca70');g.fillRect(0,0,w,500);
  for(let i=0;i<38;i++){
    const x=r()*w,y=r()*240;
    box(g,x,y,32+r()*45,20,6,i%2?'#ea8e6560':'#fff4bf51');
  }
  for(const d of [-1,1]){
    const x=w/2+d*Math.min(w*.37,347);
    box(g,x-116,5,232,224,22,'#974d31','#793c34',6);
    box(g,x-101,20,202,192,15,color(g,30,190,'#563833','#a4653a','#f7a94c'));
    for(let i=0;i<2;i++){
      const y=131+i*72;
      for(let j=0;j<3;j++){
        const u=x-64+j*63;
        dot(g,u,y-24,29,25,ball(g,u,y-24,31,'#fee883','#f8ae43','#af542a'));
        for(let l=-1;l<=1;l++)dot(g,u+l*13,y-35,3,10,'#fff5b4',.51);
      }
      box(g,x-101,y-7,202,12,4,'#814128');
    }
    for(let j=0;j<3;j++)path(g,[x+j*24,55,x-59+j*24,144],'#ffefd033',j===0?17:6);
    box(g,x-127,211,254,21,6,'#ab5936','#e68a5b',3);
  }
  for(let x=-15,i=0;x<w+68;x+=65,i++){
    const c=i%2?'#de5342':'#fff4c9';
    box(g,x,-27,65,88,[0,0,31,31],'#6c322b55');
    box(g,x,-36,65,88,[0,0,31,31],c);
    path(g,[x+3,19,x+62,19],i%2?'#af3f37':'#ffc981',4);
  }
  for(let j=0;j<5;j++)for(let i=-1;i<w/140;i++){
    const y=256+j*54;
    box(g,i*140+(j%2)*70,y,141,55,12,j%2?'#d7855c':'#db805d','#a05a47',3);
    box(g,i*140+(j%2)*70,y,141,48,12,i%3?'#eba66c':'#f1ae7c','#ffc589',2);
  }
  for(const d of [-1,1]){
    const x=w/2+d*Math.min(332,w*.45);
    path(g,[x-50,203,x+50,203,x+35,287,x-35,287],'#7a4336',5,color(g,203,90,'#e86a45','#974729'));
    box(g,x-59,187,118,28,11,'#ea6745','#8c462e',4);
    for(let i=0;i<19;i++){
      const u=x+r()*87-43,y=186-r()*22;
      leaf(g,u,y,r()*.93+.55,r()*2.2-1.1,'#476d47','#7bac54');
      if(i%3===0)bloom(g,u,y-30,10,season===2?'#ffa650':'#fff4c7');
    }
  }
  noise(g,w,500);
}

export function meadow(g,w,season){
  const r=seed(48);
  g.fillStyle=color(g,0,300,'#8bd5de','#ffe9b8');g.fillRect(0,0,w,500);
  for(let i=0;i<12;i++){
    const x=r()*w,y=54+r()*111;
    dot(g,x,y,59,16,'#fff6d8');dot(g,x+3,y-10,32,28,'#fff6d8');
  }
  for(let i=0;i<6;i++)dot(g,i*w/5,305+r()*23,w*.42,r()*60+120,i%2?'#95be62':'#6aa35b');
  g.fillStyle=color(g,229,280,'#fae176','#b1bf48','#829a45');g.fillRect(0,229,w,271);
  for(let i=0;i<440;i++){
    const y=230+r()*277,x=r()*w;
    bloom(g,x,y,1+r()*(y-120)*.021,i%4?'#fff5a8':'#ffb74c');
  }
  for(const d of [-1,1]){
    const x=w/2+d*Math.min(w*.356,355);
    if(w>650){
      for(let j=0;j<3;j++){
        box(g,x-77,259-j*43,154,42,6,['#8ac096','#fff1c8','#f4bf57'][j],'#a0653c',3);
        box(g,x-18,274-j*43,36,8,4,'#794633');
      }
      path(g,[x-89,174,x,132,x+89,174],'#9c5030',10,'#df7449');
    }
    for(let i=0;i<17;i++){
      const u=x+r()*164-82,y=381+r()*119;
      leaf(g,u,y+41,1.4,d*.69,'#608840','#9bba43');
      bloom(g,u,y,9+r()*12,i%3?'#ffcd42':'#fff5e3');
    }
  }
  noise(g,w,500);
}
