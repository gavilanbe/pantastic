import {openTask,clamp,dot,path,label,ball,len} from './studio.js';
import {porch,drift,badge} from './studioArt.js';
import {sfx,note} from './audio.js';

function rump(g,t,f){
  const orange=ball(g,0,290,172,'#ffc471','#e88c43','#bd6135');
  g.save();g.translate(0,Math.sin(t*3)*3);
  const x=168+Math.sin(t*(3+f*3))*36;
  g.beginPath();g.moveTo(118,341);g.bezierCurveTo(203,365,221,282,x,216+Math.cos(t*3)*21);
  g.lineWidth=49;g.strokeStyle='#7d422e';g.stroke();
  g.lineWidth=40;g.strokeStyle='#e28438';g.stroke();
  dot(g,x,215+Math.cos(t*3)*21,19,25,'#fff0c8',-.35);
  dot(g,0,295,167,90,orange,0,'#7d422e',5);
  for(const d of [-1,1]){
    dot(g,d*63,348,53,34,'#fff2d6',0,'#7d422e',4);
    for(let i=0;i<2;i++)dot(g,d*(47+i*24),370,3,10,'#c6865b');
  }
  g.restore();
}
function head(g,t,f,lean,purr){
  const dark='#7d422e';
  g.save();g.translate(lean*15,213+Math.sin(t*2.7)*3+(purr?Math.cos(t*18)*3:0));g.rotate(lean*.16);
  for(const d of [-1,1]){
    const x=(110+Math.sin(t*4)*6)*d;
    path(g,[d*119,-32,x,-126,d*28,-73],dark,11,'#eb9145');
    path(g,[d*108,-42,x*.92,-100,d*52,-60],null,0,'#ef8e80');
  }
  dot(g,0,0,138,111,ball(g,0,0,146,'#ffd688','#f4a54d','#d67639'),0,dark,5);
  for(let i=-1;i<=1;i++)dot(g,i*27,-81,9,24-Math.abs(i)*6,'#cf7536',i*.19);
  dot(g,0,48,88,56,'#fff3d4');
  for(const d of [-1,1]){
    if(purr||f>=1||t%4>3.84){
      g.beginPath();g.moveTo(33*d,-4);g.quadraticCurveTo(d*54,-31,d*75,-4);
      g.strokeStyle='#492c25';g.lineWidth=9;g.stroke();
    }else{
      dot(g,d*54,-6,16,24,'#422a25');
      dot(g,d*54-4,-16,6,7,'#fff');
      dot(g,d*54+5,4,3,3,'#fdf1c9');
    }
    dot(g,d*82,27,22,12,'#ff887b');
    for(let j=0;j<3;j++)path(g,[d*78,45+11*j,d*(151-j*5),27+28*j],'#78452d',3);
    g.beginPath();g.moveTo(0,36);g.quadraticCurveTo(d*13,57,d*27,39);g.strokeStyle='#6b3a31';g.lineWidth=5;g.stroke();
  }
  path(g,[-14,22,14,22,0,36],'#7a3d2c',5,'#ff9896');
  g.restore();
}
const badgeCat='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M7 32 6 6 24 16Q32 13 40 16L58 6 57 32C74 72 -8 72 7 32" fill="#ffb452" stroke="#743a28" stroke-width="3"/><ellipse cx="32" cy="45" rx="14" ry="11" fill="#ffedc3"/><path d="m27 39h10l-5 5z" fill="#a15142"/><g fill="#4a2d24"><ellipse cx="20" cy="32" rx="3" ry="5"/><ellipse cx="44" cy="32" rx="3" ry="5"/></g></svg>`);
export function pet(season,finish){
  openTask({kind:'gato',title:'Mimos al gato',where:'La plaza',icon:badgeCat,accent:'#954433',quick:'Una caricia'},a=>{
    let love=0,lean=0,purr=0;
    a.stage('pet');a.total('♡ ♡ ♡');
    a.hint('Acaríciale entre las orejas','Desliza de lado a lado o mantén E hasta que ronronee.');
    const touch=(d,x)=>{
      if(a.done)return;
      const n=Math.floor(love*3);
      love=clamp(love+d);lean=clamp((x-a.x)/140,-1,1);purr=.52;
      if(Math.floor(love*3)>n){
        sfx('purr');note(n+1,.05);a.total('♥ '.repeat(n+1)+'♡ '.repeat(2-n));
        a.particles(a.x+lean*90,148,['#ff9679','#ffca50','#fffad4'],17,.7,'star');
      }
      if(love===1){finish();a.finish('¡Rrrrrron!',1.22);}
    };
    a.down=p=>{if(len(p.x-a.x,p.y-216)<163)touch(.09,p.x);};
    a.move=(p,o)=>{if(len(p.x-a.x,p.y-216)<170)touch(Math.min(92,len(p.x-o.x,p.y-o.y))/497,p.x);};
    a.step=dt=>{
      purr-=dt;lean*=Math.exp(-dt*2);
      if(a.held&&!a.p)touch(dt*.65,a.x+Math.sin(a.t*5)*85);
    };
    a.assist=()=>{finish();a.finish(null,.1);};
    a.back=g=>{
      porch(g,a.w,season);
      dot(g,a.x,377,249,71,'#4e3b295e');dot(g,a.x,357,240,73,'#963e31',0,'#643322',5);
      dot(g,a.x,338,242,73,'#ed795c',0,'#ffce87',5);
      g.setLineDash([9,13]);dot(g,a.x,338,231,61,null,0,'#ffe7a7',4);g.setLineDash([]);

    };
    a.draw=g=>{
      if(!a.reduced)drift(g,a.w,a.t,season===3);
      g.save();g.translate(a.x,0);rump(g,a.t,love);head(g,a.t,love,lean,purr>0);g.restore();
      if(a.p&&purr>0)label(g,'♥',a.p.x,a.p.y-38,40,'#ff8395','#fff5d5');
      if(!love)badge(g,a.x,447,'←    Mimos    →','#974638');
      else for(let i=0;i<3;i++)label(g,'♥',a.x+55*(i-1),446+(purr>0?Math.cos(a.t*5+i)*6:0),42,i<love*3?'#fb795b':'#af855e','#fff6db');
    };
  });
}
