// Migas, a pie de calle. Dibujamos tejas, mosaicos y guijarros una sola vez.
import {rnd} from './gfx.js';
import {pieza} from './pueblo.js';
import {PI,cream,honey,dark,oak,red,sea,sage,ink,place,block,ball,rim,rod,paint,dot,label,petals,lantern,wellBasket} from './still.js';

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

export function tuft(p,x,z,s=1,y=0,c=sage){
  // Seis hojas de masa por mata. `c` queda para quien la quiera teñir.
  pieza('hierba',{parent:p,p:[x,y,z],r:x*5.3+z*2.9,s:[1.18*s,1.05*s,1.18*s],sombra:false});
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

export function field(sc){
  for(let i=0;i<7;i++){
    const f=place(sc,(i%2?-1:1)*(1+i*.447),0,1.283+Math.cos(i)*1.561);
    for(let j=0;j<4;j++){
      const x=Math.sin(3.12*j+i)*.267,z=j*.162,h=.879+.134*Math.sin(j*i);
      rod(f,[x,0,z],[x,h,z],.018,sage,false);
      petals(f,x,h,z,.122,j%2?'#f5724d':'#fff4c9',-.28);
    }
  }
}

