// Migas, a pie de calle. Dibujamos tejas, mosaicos y guijarros una sola vez.
import {THREE,mesh,mat,basic,G,canvasTex,rnd} from './gfx.js';
import {PI,cream,honey,dark,cedar,oak,red,sea,sage,ink,place,block,ball,pot,rim,rod,panel,paint,dot,label,petals,plant,lantern,pennants,wellBasket,paintCloth} from './still.js';

export function pave(g,u,v,S){
  const r=rnd(304);
  g.save();g.translate(u(0),v(0));g.scale(S,S);
  function mosaic(x,z,radius,ring){
    g.save();g.translate(x,z);g.scale(radius,radius);
    if(!ring){
      dot(g,'#ba8260',0,0,1.016);dot(g,'#f6dfad',0,0,1);
      dot(g,'#fdf1c8',0,0,.73);dot(g,'#e2a35b',0,0,.66);
      for(let i=0;i<8;i++){g.rotate(PI/4);dot(g,'#ffecb9',0,.39,.118,.254);}
      dot(g,'#c45d3c',0,0,.245);dot(g,'#ffd366',0,0,.171);
    }else{
      g.lineWidth=.25;g.strokeStyle='#c1895f';g.beginPath();g.arc(0,0,.899,0,PI*2);g.stroke();
    }
    const n=ring?48:24;
    for(let i=0;i<n;i++){
      g.rotate(2*PI/n);const w=ring?.104:.202;
      paint(g,[sea,'#fff0c9','#cf6940','#fff0c9'][i%4],-w/2,.794,w,.208,.023);
      if(!(i%2))dot(g,'#ffdc83',0,.896,w*.22);
    }
    g.restore();
  }
  for(const s of [-1,1])for(let i=-55;i<=55;i++){
    const x=i*.424,z=4.25+.45*Math.sin(x*.22)+s*1.52;
    if((s<0&&((x>-10.91&&x<7.63)||(x>8.85&&x<11.38)))||Math.hypot(x+10.2,z-7)<3.29)continue;
    g.save();g.translate(x,z);g.rotate(.098*Math.cos(x*.22));
    paint(g,'#bc8962',-.205,-.105,.413,.225,.035);
    paint(g,i%4?'#e4b080':'#fff0c6',-.203,-.119,.396,.193,.038);
    paint(g,'#ffdfaa',-.184,-.117,.352,.039,.018);g.restore();
  }
  mosaic(-10.2,7,2.52,true);mosaic(.12,4.27,1.075,false);
  // Piedras de paso del río, la parada del colmado y el jardín de casa.
  for(const [x,z,b,e,n] of [[12.7,-3.04,12.12,-5.64,6],[12.33,-3.74,16.33,-2.61,9],[1.99,5.88,2,12.86,14],[-14.99,2.87,-15.04,1.35,4],[8.46,6.12,8.35,8.77,6],[-4.2,5.31,-4.21,8.32,7]]){
    g.save();g.translate(x,z);g.rotate(Math.atan2(x-b,e-z));
    const step=Math.hypot(x-b,z-e)/n;
    for(let j=0;j<n;j++){
      const y=j*step;
      for(let k=0;k<2;k++){
        const sx=(k?1:-1)*.321+(r()-.5)*.148,rx=.27+r()*.083;
        dot(g,'#8e624388',sx,y,rx+.017,step*.53);
        dot(g,j%3?'#ebd3a2':'#f9e3b9',sx,y-.04,rx,step*.5);
        dot(g,'#fff0c7',sx,y-.14,rx*.69,.046);
      }
    }
    g.restore();
  }
  // Salpicaduras de tréboles y pequeñas flores junto a los caminos.
  for(let i=0;i<270;i++){
    const x=r()*42-21,z=4.25+.45*Math.sin(x*.22)+(r()>.5?1:-1)*(1.77+r()*3);
    if((Math.abs(x)<8&&z<4)||Math.hypot(x+10.2,z-7)<3.32||Math.abs(x-10.15+z*.48)<2)continue;
    for(let j=0;j<4;j++)dot(g,'#50954a55',x+r()*.55,z+r()*.4,.057+r()*.07,.069);
    if(i%3===0){for(let j=0;j<5;j++)dot(g,i%2?cream:'#ffd27e',x+Math.cos(j*1.257)*.081,z+Math.sin(j*1.257)*.081,.065);dot(g,'#ec982c',x,z,.059);}
  }
  g.restore();
}

let tileMap;
function tiles(){
  if(!tileMap)tileMap=canvasTex(512,512,g=>{
    const r=rnd(92);
    paint(g,'#a3988e',0,0,512,512);
    for(let i=-1;i<=8;i++)for(let j=-1;j<12;j++){
      const x=j*46.55+(i%2)*23,y=i*64;
      paint(g,'#945e4d',x,y,46.6,82,13);
      paint(g,['#efc5ad','#fff6e3','#e9d8bd','#ffdbc0','#ecc9b7'][Math.floor(r()*5)],x+1,y,43,76,13);
      paint(g,'#fff8df75',x+5,y+17,5,50,3);
      paint(g,'#fff0df54',x+8,y+65,26,4,2);
    }
  });
  return tileMap;
}
export function tuft(p,x,z,s=1,y=0,c=sage){
  for(let j=-1;j<=1;j++){
    mesh(G.ico(1,0),mat(j?c:'#acc859'),{parent:p,p:[x+j*s*.114,y+.11*s,z-.03*j*j],r:[.28,.6*j,-j*.76],s:[.073*s,(j?.172:.227)*s,.065*s],cast:false});
  }
}
function bayWindow(p,color,glow,home){
  block(p,0,1.45,.025,1.54,1.446,.12,dark,.061);
  block(p,0,1.471,.116,1.402,1.306,.128,cream,.055);
  block(p,0,1.472,.19,1.24,1.129,.068,glow,0);
  for(const d of [-1,1]){
    block(p,.957*d,1.464,.088,.366,1.294,.096,color);
    for(let i=0;i<6;i++)block(p,d*.959,1+i*.188,.149,.298,.137,.054,color,0,[-.3,0,0]);
    block(p,d*.235,1.472,.232,.053,1.193,.046,cream,0);
  }
  block(p,0,1.66,.224,1.28,.052,.045,cream,0);
  block(p,0,.827,.18,1.75,.121,.46,oak);
  block(p,0,.798,.315,1.576,.292,.35,cedar,.035);
  block(p,0,.897,.51,1.642,.066,.056,'#ffc075');
  for(let i=0;i<7;i++){
    const x=(i-3)*.214,y=1.025+(i%3)*.035;
    ball(p,x,y,.338,.186,.137,.178,i%2?'#529148':'#86a340',null,false);
    if(home||i%2===0)petals(p,x,y+.05,.491,.116,[cream,red,honey,'#ff998c'][i%4],.03);
  }
  if(home){
    for(let i=-4;i<=4;i++){
      const c=i%2?cream:red;
      block(p,i*.264,2.186,.232,.267,.063,.713,c,.011,[.29,0,0]);
      ball(p,i*.264,2.038,.585,.135,.113,.048,c);
    }
  }
}

export function dressHouse(W,g,w,h,d,o,x,z){
  const home=x===14.6, half=w/2+.35, rise=1.55, run=Math.hypot(half,rise), angle=Math.atan2(rise,half);
  const c=home?sea:o.door||['#447f87','#547653','#8a5656'][Math.abs(Math.floor(z))%3];
  const roof=mat(home?'#e37351':o.roof||'#ca674a',{map:tiles(),rough:1});
  const lit=mat('#80c1cd',{emissive:'#ffbc51',ei:0,nocache:true});W.windows.push(lit);
  for(const dir of [-1,1]){
    // Plano en la pendiente, con las tejas orientadas siempre hacia el alero.
    const top=place(g,dir*(half*.5+.047),h+.875,0,dir>0?PI:0);
    top.rotation.order='YXZ';top.rotation.z=angle;
    const slope=panel(top,0,0,0,d+.86,run+.207,roof,true);
    slope.rotation.order='YXZ';slope.rotation.y=-PI/2;
    block(g,dir*(half+.068),h-.042,0,.176,.208,d+.97,cedar);
    block(g,dir*(half+.07),h+.034,0,.184,.055,d+.976,'#efaa6c');
    const side=place(g,dir*(w/2+.04),0,0,dir*PI/2);
    block(side,0,.397,0,d+.09,.108,.122,oak,0);
    block(side,0,2.336,0,d+.07,.142,.156,cedar,0);
    for(const a of [-1,1]){
      block(side,a*(d/2-.133),1.3,0,.151,2.3,.142,cedar,0);
      block(side,a*(d/2-.133),.318,0,.224,.571,.214,'#ca9571',.026);
      rod(side,[a*(d/2-.145),1.857,0],[a*(d/2-.561),2.33,0],.066,cedar);
    }
    if(!o.rot||Math.sin(o.rot)*dir<0)bayWindow(side,c,lit,home);
    const front=place(g,0,0,dir*(d/2+.404),dir===1?0:PI);
    for(const j of [-1,1])block(front,half*j/2,h+.798,0,run+.207,.196,.137,dark,.012,[0,0,-angle*j]);
    pot(front,0,h+.576,.014,.366,.366,.117,cream,16,[PI/2,0,0]);
    pot(front,0,h+.576,.089,.29,.29,.07,c,16,[PI/2,0,0]);
    block(front,0,h+.576,.159,.048,.574,.039,cream,0);block(front,0,h+.576,.159,.591,.05,.039,cream,0);
  }
  for(let i=0;i<10;i++)pot(g,0,h+1.635,(i-4.5)*(d+.93)/10,.148,.165,(d+.94)/10,i%2?'#ca6543':'#e27c51',9,[PI/2,0,0]);
  const chimney=place(g,w*.25,h+1.47,-.3);
  block(chimney,0,.028,0,.535,.176,.526,cedar);pot(chimney,0,.21,0,.165,.173,.28,red);
  rim(chimney,0,.339,0,.165,.045,cedar);
  pot(chimney,0,.352,0,.133,.134,.016,ink);
  const door=place(g,-w*.18,0,d/2+.053);
  for(const j of [-1,1])block(door,j*.442,.736,0,.089,1.46,.125,cedar);
  block(door,0,1.441,.012,1.07,.098,.175,cedar);
  block(door,0,.071,.172,1.072,.125,.451,'#cd9273');
  for(let i=0;i<5;i++)block(door,(i-2)*.156,.737,.027,.148,1.282,.041,c,.01);
  ball(door,.268,.728,.106,.065,.065,.067,honey);
  block(door,0,1.072,.078,.297,.291,.053,cream,.024,[0,0,PI/4]);
  block(door,0,1.072,.114,.203,.208,.054,sea,.02,[0,0,PI/4]);
  if(home){
    lantern(door,.65,1.332,.189,.76);
    const front=place(g,w/2+.039,0,0,PI/2);
    for(const dir of [-1,1]){
      plant(front,dir*1.364,.002,.276,1.22,dir===1?sea:cedar,dir===1?honey:red);
      for(let j=0;j<9;j++){
        const y=.43+.19*j,px=dir*(1.385+.12*Math.sin(j));
        ball(front,px,y,.138,.142,.174,.095,j%2?'#3e8343':'#719f41',[0,0,dir*.87]);
        if(!(j%3))petals(front,px,y,.213,.124,'#ff8585',.34);
      }
    }
    // Buhardilla con óculo de latón y un sol tallado.
    const dorm=place(g,1.52,h+.96,.37,PI/2);
    block(dorm,0,.069,0,1.12,.87,.855,cream,.03);
    pot(dorm,0,.11,.44,.342,.342,.112,sea,24,[PI/2,0,0]);
    rim(dorm,0,.11,.506,.328,.04,honey,true);
    petals(dorm,0,.122,.548,.238,cream,.68);
    for(const j of [-1,1])block(dorm,j*.341,.543,0,.805,.138,1.297,sea,.032,[0,0,-j*.399]);
  }
}


export function waterPattern(g,col){
  const r=rnd(53);paint(g,col,0,0,512,512);
  // Formas que se repiten al desplazar la corriente, incluso en los bordes.
  for(let i=0;i<116;i++){
    const a=r()*512,b=r()*512,s=16+86*r();
    for(const dx of [-512,0,512])for(const dy of [-512,0,512]){
      const x=a+dx,y=b+dy;
      if(x<-s||x>512+s||y< -s||y>512+s)continue;
      if(i<78)dot(g,['#077ba02b','#00a18e3d','#aaffdc32','#337ebc30'][i%4],x,y,s,s*.263);
      else{
        g.strokeStyle=i%3?'#edfffcb6':'#bafff185';g.lineCap='round';g.lineWidth=i%3?2.45:4.7;
        g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+.19*s,y-7,x+s*.54,y-1);g.stroke();
        dot(g,'#fbfff5ce',x+.695*s,y-1,4,2);
        if(i%5===0){dot(g,'#fffbd9',x,y-8,2,8);dot(g,'#fffbd9',x,y-8,7,2);}
      }
    }
  }
}

export function dressSquare(F,Ca){
  if(F)for(let j=0;j<32;j++){
    const t=j*PI/16;
    block(F,Math.sin(t)*1.547,.536,Math.cos(t)*1.547,.291,.097,.225,j%2?'#f6d8b2':'#528f91',.019,[0,t,0]);
    block(F,Math.sin(t)*1.634,.308,Math.cos(t)*1.634,.131,.131,.05,j%4?honey:sea,0,[0,t,.785]);
  }
  if(F)rim(F,0,1.266,0,.601,.039,honey);
  // Carro del colmado
  for(let i=0;i<6;i++)ball(Ca,-.85+i*.34,2.284,.691,.172,.158,.054,i%2?cream:'#41aa91');
  for(const dir of [-1,1]){
    rim(Ca,dir*.7,.36,.617,.322,.036,ink,true);
    for(let i=0;i<4;i++)block(Ca,dir*.7,.36,.627,.605,.057,.032,oak,0,[0,0,i*PI/4]);
    ball(Ca,dir*.7,.36,.668,.089,.092,.04,honey);
  }
  block(Ca,0,.539,.529,1.846,.074,.071,dark);
  label(Ca,0,.801,.546,1.279,.298,'Casa Pipa',sea);
  wellBasket(Ca,.335,1.086,.334,.606,red);
  lantern(Ca,-.859,1.647,-.27,.641);
}


export function waysign(g,title){
  pot(g,0,.131,0,.158,.237,.247,'#a57b58',8);
  pot(g,0,.983,0,.059,.089,1.88,mat(dark,{post:true}),8);
  for(const y of [.336,1.391,1.957])pot(g,0,y,0,.094,.1,.066,honey,8);
  const c=title.includes('río')?'#317d93':title.includes('Molino')?'#a75131':sea;
  label(g,0,1.728,.123,1.46,.389,title,c);
  ball(g,0,2.073,0,.094,.116,.099,c);
  for(const d of [-1,1]){
    tuft(g,d*.244,.031,1.313);
    if(d===1)petals(g,.289,.215,.132,.093,honey);
  }
}
export function lamppost(p){
  for(const [h,w] of [[.33,.115],[.45,.082],[1.742,.074],[2.52,.083],[2.633,.204],[3.016,.226]]){
    pot(p,0,h,0,w,w,.041,honey,9);
  }
  for(const d of [-1,1]){
    rod(p,[.198*d,3.015,0],[.17*d,2.635,0],.024,ink);
    rod(p,[d*.33,2.363,0],[0,2.16,0],.032,ink);
    rod(p,[0,2.367,0],[.351*d,2.367,0],.032,ink);
    rod(p,[.337*d,2.373,0],[.337*d,1.885,0],.012,ink);
    pot(p,.335*d,1.83,0,.157,.082,.197,cedar,10);
    ball(p,.335*d,1.963,0,.183,.095,.173,sage,null,false);
    petals(p,.331*d,2.029,.056,.104,d===-1?cream:'#ffa083',-.114);
  }
  ball(p,0,3.241,0,.081,.097,.083,honey);
}
export function yardPost(mb){
  block(mb,0,.922,0,.563,.107,.628,cedar);
  block(mb,0,1.131,.255,.323,.218,.048,'#c64731',.046);
  block(mb,0,1.17,.284,.227,.039,.024,dark);
  block(mb,0,1.048,.291,.073,.043,.039,honey);
  pot(mb,0,.288,0,.089,.147,.508,sea,8);
  tuft(mb,-.193,.028,1.208);
  petals(mb,-.175,.32,.053,.12,cream);
}

export function field(sc){
  for(const d of [-1,1]){
    ball(sc,d*.095,2.187,.218,.031,.047,.03,ink);
    ball(sc,d*.149,2.102,.184,.042,.024,.021,'#ef8c63');
    pot(sc,d*.467,1.523,0,.131,.118,.41,'#cd513a',9,[0,0,d*1.72]);
    for(let i=0;i<5;i++)rod(sc,[d*.644,1.468,0],[d*(.74+.051*(i%3)),1.349+.061*i,.036*(i%2)],.016,honey,false);
    for(let i=0;i<4;i++)block(sc,d*.241,1.165+i*.116,.113,.048,.083,.012,cream,0);
  }
  for(let i=-2;i<=2;i++)ball(sc,i*.034,2.043+i*i*.008,.217,.015,.013,.013,dark);
  for(let i=0;i<3;i++)ball(sc,0,1.098+i*.173,.123,.04,.04,.021,honey);
  ball(sc,0,2.12,.245,.051,.041,.086,'#f28a30');
  pot(sc,0,2.333,0,.485,.508,.074,'#ffcb55',16);
  pot(sc,0,2.425,0,.284,.336,.086,red,16);
  petals(sc,-.234,2.438,.222,.122,cream,.321);
  rim(sc,0,1.908,0,.164,.069,sea);
  block(sc,0,1.81,0,.349,.203,.338,sea);
  block(sc,-.19,1.691,.174,.14,.578,.058,sea,.018,[0,0,-.415]);
  for(let i=0;i<7;i++){
    const f=place(sc,(i%2?-1:1)*(1+i*.447),0,1.283+Math.cos(i)*1.561);
    for(let j=0;j<4;j++){
      const x=Math.sin(3.12*j+i)*.267,z=j*.162,h=.879+.134*Math.sin(j*i);
      rod(f,[x,0,z],[x,h,z],.018,sage,false);
      petals(f,x,h,z,.122,j%2?'#f5724d':'#fff4c9',-.28);
    }
  }
}

export function dressStalls(W){
  for(const x of [-6,-3.6,3.6,6]){
    const p=place(W.up.jardin,x,.2,3.25);
    for(const d of [-1,1]){
      block(p,d*.61,.011,.217,.088,.309,.047,dark,0);
      block(p,0,.092*d,.216,1.441,.029,.022,'#f3ac63',0);
    }
    block(p,0,0,.24,.137,.137,.031,sea,0,[0,0,PI/4]);
    for(let j=0;j<7;j++){
      const s=j%2===0?1:-1;
      ball(p,-.548+j*.181,.218,.129,.114,.066,.103,s>0?'#84b44e':'#41834b',[0,0,s*.619],false);
    }
  }
  const fresh=W.up.huerto;
  for(const d of [-1,1]){
    block(fresh,1.34*d,.116,0,.132,.204,2.164,oak,0);
    block(fresh,0,.116,1.029*d,2.684,.181,.113,cedar,0);
    for(const j of [-1,1]){
      block(fresh,1.318*d,.176,1.021*j,.185,.366,.172,dark);
      block(fresh,1.318*d,.368,1.021*j,.192,.07,.192,honey,0);
    }
  }
  label(fresh,0,.254,1.143,1.231,.266,'La huerta');
  const p=W.up.puesto;
  panel(p,0,.469,.487,2.235,.791,paintCloth(red));
  label(p,0,.497,.521,1.18,.32,'Pan del día');
  for(const j of [-1,1])lantern(p,j*.987,1.658,.147,.662);
  for(const [x,z,c] of [[9.9,1.2,red],[12.6,.6,sea]]){
    const t=place(W.up.terraza,x,0,z);
    pot(t,0,.758,0,.605,.617,.041,c,22);
    rim(t,0,.781,0,.542,.019,cream);
    pot(t,.29,.797,.123,.188,.19,.021,cream,12);
    pot(t,.29,.863,.123,.09,.08,.133,'#fff4dc',10);
    pot(t,.29,.932,.123,.074,.074,.013,dark,10);
    pot(t,-.261,.872,-.154,.075,.103,.188,sea,10);
    petals(t,-.261,1.01,-.154,.117,cream);
    ball(t,0,2.956,0,.096,.117,.096,honey);
    for(let i=0;i<12;i++){
      const a=i*PI/6+PI/12;
      ball(t,Math.cos(a)*1.286,2.376,Math.sin(a)*1.286,.346,.134,.033,i%2?c:cream,[0,PI/2-a,0],false);
    }
  }
}


export function clothBooth(g){
  block(g,0,.456,.279,2.065,.689,.583,'#7f482c');
  for(let i=0;i<7;i++)block(g,(i-3)*.286,.461,.59,.276,.653,.062,i%2?'#307c76':'#368e7b',0);
  for(const y of [.187,.763])block(g,0,y,.628,2.049,.057,.082,honey,0);
  label(g,0,.478,.649,1.387,.32,'La Percha','#a74043');
  for(const s of [-1,1]){
    block(g,s*1.141,.51,.559,.122,.134,.135,honey);
    block(g,s*1.141,2.022,.559,.122,.08,.135,honey);
    lantern(g,1.063*s,1.416,.41,.746);
  }
  for(let i=0;i<3;i++)block(g,.431,.917+i*.113,.344,.437,.106,.363,[red,cream,sea][i],.047,[0,i*.16,0]);
  rim(g,-.7,.978,.3,.139,.014,red);
  petals(g,-.595,1.008,.409,.061,cream);
  for(let j=0;j<6;j++){
    const x=-.848+.349*j;
    ball(g,x,1.45,-.04,.024,.024,.021,honey);
    block(g,x,1.636,-.066,.143,.06,.052,cream,.02);
  }
}
