// Acuarela de suelo horneada una vez. No se repite debajo de cada árbol.
import {rnd} from './gfx.js';
const {cos,sin,PI}=Math;
export function lawn(g,u,v,S){
  const r=rnd(62714);
  g.save();g.translate(u(0),v(0));g.scale(S,S);
  const mark=(x,z,a,b,c,rot=0)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,z,a,b,rot,0,2*PI);g.fill();
  };
  // Claros irregulares, macizos y briznas siguiendo el viento.
  for(let i=0;i<680;i++){
    const x=r()*50-25,z=r()*39-21,rad=r()*1.23+.43;
    const c=['#d9ed7330','#f4e47226','#50aa6536','#5abb7247','#c8e77542'][i%5];
    g.beginPath();
    for(let j=0;j<10;j++){
      const a=j*2.39,b=rad*r(),cx=x+cos(a)*b,cz=z+sin(a)*b*.73;
      g.moveTo(cx,cz);g.ellipse(cx,cz,b*.65+.16,b*.43+.12,.26,0,2*PI);
    }
    g.fillStyle=c;g.fill();
  }
  for(let i=0;i<2120;i++){
    const x=r()*46-23,z=r()*29-14,shade=['#356f533b','#faf59c72','#faf59c3e','#447d4337'][i%4];
    const d=.55+.86*r();
    for(let j=0;j<4;j++)mark(x+(j-2)*.056*d,z+r()*.053,.023*d,(.033+r()*.057)*d,shade,(j-1)*.52);
    if(i%4===0){
      const size=.032+r()*.029;
      for(let j=0;j<3;j++)mark(x-.15+.041*cos(j*2.1),z+.11+.041*sin(j*2.1),size,size*.85,'#599f505e');
      if(i%8===0)mark(x+.12,z+.14,.034,.032,'#fff8c4de');
    }
  }
  // Sombra bajo los setos y raíces. Un sendero de pétalos bajo los almendros.
  for(const [x,z,bloom] of [[-11.5,1.2],[11.6,.6],[-14.5,9.4],[15.3,3.2],[3.2,8.6],[-4.5,9.6,1],[18.6,11.6],[-17.5,3.4,1],[-9,13],[9.28,12.59,1],[-1,12.32],[12.3,7.6],[6.2,9.4],[-7,10.5],[-15.8,6.3],[14.2,10.6],[17.5,6]]){
    const sh=g.createRadialGradient(x,z,.11,x,z,1.4);
    sh.addColorStop(0,'#2d5933a6');sh.addColorStop(.51,'#4e974d65');sh.addColorStop(1,'#4c885100');
    g.fillStyle=sh;g.fillRect(x-1.42,z-1.42,2.84,2.84);
    for(let j=0;j<65;j++){
      const a=r()*PI*2,b=.36+r()*(bloom?1.88:1);
      mark(x+b*cos(a),z+b*sin(a),.036+r()*.041,.026,bloom?j%3?'#ffc9a9':'#ffe6c8':j%3?'#eada6779':'#3474415b',r()*PI);
    }
  }
  g.restore();
}

// Juntas desplazadas, bordes biselados y piedras pequeñas en los intersticios.
export function setts(p,near,u,v,S){
  const r=rnd(29838);
  p.save();
  for(let row=0;row<62;row++){
    const z=-11+row*.379;
    for(let col=0;col<96;col++){
      const x=-25+col*.54+(row%2)*.27,px=u(x),py=v(z+.082*sin(x*.74+z*.3));
      if(!near(px,py))continue;
      const w=S*(.49+r()*.055),h=S*(.318+r()*.06);
      p.save();p.translate(px,py);p.rotate((r()-.5)*.177);
      const stone=(c,y,s)=>{
        p.fillStyle=c;p.beginPath();p.roundRect(-w*.5,y-h*.5,w,h,[s,s*.73,s*1.08,s*.86]);p.fill();
      };
      const b=5+r()*4;
      stone('#be906778',2,b);stone('#fff5d4',-.77,b);
      const c=['#f5e1b5','#ffe6b9','#eace9e','#f6dfb1','#f5e6bf','#f8eaca','#ebd2a9'][Math.floor(r()*7)];
      stone(c,1.1,b);
      p.fillStyle='#be915e45';
      for(let k=0;k<3;k++){
        p.beginPath();p.ellipse((r()-.5)*w*.73,(r()-.5)*h*.52,.8+r()*1.33,.81,0,0,2*PI);p.fill();
      }
      p.restore();
    }
  }
  p.restore();
}

// Rastros discretos en la tierra que invitan a seguir el paseo.
export function rambles(g,u,v,S){
  const r=rnd(442);
  g.save();g.translate(u(0),v(0));g.scale(S,S);
  const trail=(path,count)=>{
    for(let i=0;i<count;i++){
      const t=i/(count-1),[x,z]=path(t),[x1,z1]=path(t+.01);
      g.save();g.translate(x,z);g.rotate(Math.atan2(z1-z,x1-x));
      for(let d=-1;d<=1;d+=2){
        g.save();g.translate(.094*d,d*(.196+r()*.077));g.rotate((r()-.5)*.45);
        const w=.155+r()*.086,b=.114+r()*.072;
        for(const [col,off] of [['#977445c7',.033],['#fff5cf',-.026],[i%2?'#e7c990':'#ffdcac',0]]){
          g.fillStyle=col;g.beginPath();g.ellipse(0,off,w,b,0,0,PI*2);g.fill();
        }
        g.restore();
      }
      g.restore();
    }
  };
  trail(t=>[2.2+t*9.68,11.33+.85*sin(PI*t)+.21*cos(PI*t*3)],18);
  trail(t=>[11.8+4.18*t,11.37-.39*t-1.98*t*t],10);
  trail(t=>[-1.88-6.04*t,7.94+2.345*sin(t*PI*.794)],14);
  // Huellas de los patos junto a la bajada.
  for(let i=0;i<9;i++){
    const x=13.7+.23*i,z=11.94-.19*i+.106*sin(i*2.8);
    g.save();g.translate(x,z);g.rotate(.66+.19*sin(i*4));
    g.fillStyle='#83622893';g.beginPath();g.moveTo(-.09,-.04);g.lineTo(-.026,-.036);
    g.lineTo(0,-.106);g.lineTo(.023,-.036);g.lineTo(.09,-.039);g.lineTo(0,.086);g.fill();g.restore();
  }
  g.restore();
}
